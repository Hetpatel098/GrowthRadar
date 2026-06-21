import React, { useState } from "react";
import { motion, useAnimation } from "motion/react";

interface VapourTextEffectProps {
  /**
   * The text to apply the vapour dispersion effect on.
   */
  text: string;
  /**
   * Additional wrapper className style rules.
   */
  className?: string;
  /**
   * Typography and class styles for each letter.
   */
  letterClassName?: string;
  /**
   * Enables a clean high-end glowing background drop shadow to make the letters resemble neon tubes or glassmorphism.
   */
  glow?: boolean;
  /**
   * Hover animation duration in seconds. Higher = slower, floating vapor.
   */
  duration?: number;
  /**
   * Customizable glow accent color. Defaults to blue/purple styling.
   */
  glowColor?: string;
}

/**
 * An individual interactive letter component.
 * When hovered, the letter vaporizes upward with custom physics-like dispersion,
 * then gracefully reforms and reconstitutes into its resting place.
 */
function VapourLetter({
  char,
  className,
  duration = 0.85,
  glow = true,
  glowColor = "rgba(59, 130, 246, 0.45)",
}: {
  key?: string;
  char: string;
  className?: string;
  duration?: number;
  glow?: boolean;
  glowColor?: string;
}) {
  const [isVaporizing, setIsVaporizing] = useState(false);
  const controls = useAnimation();

  const handleMouseEnter = async () => {
    if (isVaporizing) return;
    setIsVaporizing(true);

    // Randomize offsets to look like natural smoke drifting
    const randomX = (Math.random() - 0.5) * 45; // Drift left or right
    const randomRotate = (Math.random() - 0.5) * 50; // Random twist

    // Sequence 1: Disperse upwards and fade into mist/steam
    await controls.start({
      y: -60,
      x: randomX,
      rotate: randomRotate,
      scale: 1.6,
      opacity: 0,
      filter: "blur(14px)",
      textShadow: glow ? `0 0 25px ${glowColor}, 0 0 50px ${glowColor}` : "none",
      transition: {
        duration: duration,
        ease: [0.16, 1, 0.3, 1], // Clean ease-out
      },
    });

    // Sequence 2: Instant reset to bottom of the coordinate space
    controls.set({
      y: 35,
      x: 0,
      rotate: 0,
      scale: 0.7,
      filter: "blur(8px)",
      opacity: 0,
    });

    // Sequence 3: Gracefully float back and condense from the mist
    await controls.start({
      y: 0,
      x: 0,
      rotate: 0,
      scale: 1,
      filter: "blur(0px)",
      opacity: 1,
      transition: {
        duration: duration * 0.75,
        ease: [0.34, 1.56, 0.64, 1], // Subtle spring-back bounce
      },
    });

    setIsVaporizing(false);
  };

  // If character is a space, render it simply to preserve text bounds
  if (char === " ") {
    return <span className="inline-block">&nbsp;</span>;
  }

  // Set default glowing text shadow if enabled
  const restingShadow = glow 
    ? { textShadow: `0 0 8px ${glowColor}, 0 2px 10px rgba(0,0,0,0.5)` } 
    : undefined;

  return (
    <motion.span
      onMouseEnter={handleMouseEnter}
      animate={controls}
      style={{
        display: "inline-block",
        cursor: "default",
        userSelect: "none",
        transformOrigin: "center center",
        willChange: "transform, filter, opacity",
        ...restingShadow,
      }}
      className={className}
    >
      {char}
    </motion.span>
  );
}

/**
 * VapourTextEffect: A gorgeous, high-end text dispersion typographic effect
 * inspired by classic SVG/Framer-Motion smoke effects.
 */
export function VapourTextEffect({
  text,
  className = "",
  letterClassName = "text-5xl md:text-8xl font-black font-display tracking-tight text-white",
  glow = true,
  duration = 0.85,
  glowColor = "rgba(59, 130, 246, 0.4)",
}: VapourTextEffectProps) {
  return (
    <div className={`flex flex-wrap items-center justify-center select-none ${className}`}>
      {text.split("").map((char, index) => (
        <VapourLetter
          key={`${char}-${index}`}
          char={char}
          className={letterClassName}
          duration={duration}
          glow={glow}
          glowColor={glowColor}
        />
      ))}
    </div>
  );
}
