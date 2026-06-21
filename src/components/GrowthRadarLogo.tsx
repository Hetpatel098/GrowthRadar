import React from "react";
import { motion } from "motion/react";

interface GrowthRadarLogoProps {
  /**
   * The height and width of the logo container. Defaults to 160.
   */
  size?: number;
  /**
   * Whether to display the arched "Coming Soon" label under the rings. Defaults to true.
   */
  showComingSoon?: boolean;
  /**
   * Additional custom CSS classes for the outer wrapper.
   */
  className?: string;
  /**
   * Animation toggle. If true, the rings and core will have a elegant slow spinning/breathing motion effect.
   */
  animate?: boolean;
}

/**
 * A highly polished, pixel-perfect transparent SVG replica of the official GrowthRadar Logo.
 * Background has been removed, returning a clean, modern, scalable asset supporting light/dark layouts.
 */
export default function GrowthRadarLogo({
  size = 180,
  showComingSoon = true,
  className = "",
  animate = true,
}: GrowthRadarLogoProps) {
  // Glow animation variants
  const pulseVariants = {
    initial: { scale: 1 },
    beat: {
      scale: [1, 1.015, 1],
      filter: [
        "drop-shadow(0 0 10px rgba(16, 185, 129, 0.15))",
        "drop-shadow(0 0 18px rgba(168, 85, 247, 0.35))",
        "drop-shadow(0 0 10px rgba(16, 185, 129, 0.15))"
      ],
      transition: {
        duration: 4.5,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  const spinCoreVariants = {
    initial: { rotate: 0 },
    spin: {
      rotate: 360,
      transition: {
        duration: 25,
        repeat: Infinity,
        ease: "linear"
      }
    }
  };

  return (
    <motion.div
      className={`inline-flex flex-col items-center justify-center select-none cursor-default ${className}`}
      variants={animate ? pulseVariants : undefined}
      initial="initial"
      animate="beat"
      style={{ width: size, height: size }}
      id="growth-radar-main-logo"
    >
      <svg
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_0_20px_rgba(168,85,247,0.15)]"
      >
        <defs>
          {/* Inner Teal/Green Lobe Gradient */}
          <linearGradient id="centralGreenGrad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#047857" />     {/* Deep Emerald */}
            <stop offset="60%" stopColor="#10b981" />    {/* Teal-Green */}
            <stop offset="100%" stopColor="#34d399" />   {/* Bright Mint */}
          </linearGradient>

          {/* Inner Purple Lobe Gradient */}
          <linearGradient id="centralPurpleGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4a1d4a" />     {/* Deep Eggplant */}
            <stop offset="40%" stopColor="#833276" />    {/* Rich Royal Purple */}
            <stop offset="100%" stopColor="#d946ef" />   {/* Futuristic Neon Magenta */}
          </linearGradient>

          {/* Outer Ring Gradients */}
          <linearGradient id="whiteRingGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="70%" stopColor="#e4e4e7" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#71717a" stopOpacity="0.2" />
          </linearGradient>

          <linearGradient id="darkRingGrad" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#a1a1aa" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="brightTealRingGrad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>

          {/* SVG filter for the glowing title text of Growth Radar */}
          <filter id="neonGlowEffect" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* ==================== BACKGROUND TRANSPARENT CORE GRID ==================== */}
        {/* Transparent depth circles providing alignment guides */}
        <circle cx="120" cy="110" r="54" stroke="#ffffff" strokeOpacity="0.04" strokeWidth="1" />
        <circle cx="120" cy="110" r="68" stroke="#ffffff" strokeOpacity="0.03" strokeWidth="1" />
        <circle cx="120" cy="110" r="82" stroke="#ffffff" strokeOpacity="0.02" strokeWidth="1" />

        {/* ==================== HOVERABLE SPINNING CENTRAL EMBLEM ==================== */}
        <motion.g
          variants={animate ? spinCoreVariants : undefined}
          initial="initial"
          animate="spin"
          style={{ transformOrigin: "120px 110px" }}
        >
          {/* Central back-sphere drop shadow shield */}
          <circle cx="120" cy="110" r="42" fill="#000000" fillOpacity="0.45" />

          {/* Purple lobe - Top-right design swoosh */}
          <path
            d="M 120 68 
               A 42 42 0 0 1 162 110 
               A 21 21 0 0 1 120 110 
               C 120 110 120 89 120 68 Z"
            fill="url(#centralPurpleGrad)"
          />

          {/* Green/Teal lobe - Bottom-left design swoosh */}
          <path
            d="M 120 152 
               A 42 42 0 0 1 78 110 
               A 21 21 0 0 1 120 110 
               C 120 110 120 131 120 152 Z"
            fill="url(#centralGreenGrad)"
          />

          {/* Twin dividing aesthetic highlights */}
          <path d="M 120 110 Q 120 89 120 68" stroke="#ffffff" strokeOpacity="0.15" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M 120 110 Q 120 131 120 152" stroke="#ffffff" strokeOpacity="0.15" strokeWidth="1.5" strokeLinecap="round" />
        </motion.g>

        {/* ==================== MIDDLE RINGS & ORBITS ==================== */}
        {/* Lower aesthetic teal semicircular orbit ring (Lower right - green to neon teal) */}
        <path
          d="M 82 152 
             A 62 62 0 0 0 200 132"
          stroke="url(#brightTealRingGrad)"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          strokeDasharray="140"
          strokeDashoffset="10"
        />

        {/* Upper-left high contrast White Ring Track */}
        <path
          d="M 158 56 
             A 75 75 0 0 0 82 136"
          stroke="url(#whiteRingGrad)"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        {/* Upper-right auxiliary charcoal shading/reflection ring */}
        <path
          d="M 120 32 
             A 78 78 0 0 1 198 110"
          stroke="url(#darkRingGrad)"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* ==================== "COMMING SOON" TEXT ARC ==================== */}
        {showComingSoon && (
          <>
            {/* Guide path for arched lowercase lettering curve underneath logo */}
            <path
              id="comingSoonTextPath"
              d="M 64 162 A 74 74 0 0 0 176 162"
              fill="none"
              stroke="none"
            />
            <text className="font-mono text-[9px] uppercase tracking-[0.22em] font-medium opacity-85">
              <textPath
                href="#comingSoonTextPath"
                startOffset="50%"
                textAnchor="middle"
                fill="#b69cdb"
              >
                comming soon
              </textPath>
            </text>
          </>
        )}
      </svg>
    </motion.div>
  );
}
