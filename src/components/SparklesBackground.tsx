import React, { useEffect, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
}

export default function SparklesBackground() {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    // Generate high-fidelity floating particles on component mount
    const initialParticles: Particle[] = Array.from({ length: 45 }).map((_, index) => ({
      id: index,
      x: Math.random() * 100, // percentage width
      y: Math.random() * 100, // percentage height
      size: Math.random() * 2.5 + 1, // width in pixels
      duration: Math.random() * 25 + 15, // seconds for animation
      delay: Math.random() * -20 // start immediately at random offset
    }));
    setParticles(initialParticles);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Radial soft ambient backdrop glows */}
      <div className="absolute top-[10%] left-[50%] -translate-x-[50%] w-[80vw] h-[60vh] rounded-full bg-blue-900/10 dark:bg-blue-900/10 blur-[130px] opacity-75" />
      <div className="absolute top-[40%] left-[20%] w-[50vw] h-[40vh] rounded-full bg-purple-900/10 dark:bg-purple-900/10 blur-[140px] opacity-60" />
      <div className="absolute top-[70%] right-[10%] w-[40vw] h-[50vh] rounded-full bg-teal-950/10 dark:bg-emerald-950/5 blur-[120px] opacity-50" />

      {/* Grid pattern overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06] pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.15) 1px, transparent 1px)`,
          backgroundSize: '24px 24px'
        }}
      />

      {/* Floating particles */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full bg-blue-400 dark:bg-blue-300 pointer-events-none"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            boxShadow: `0 0 ${p.size * 3}px rgba(59, 130, 246, 0.8)`,
            animation: `float-particle ${p.duration}s linear infinite`,
            animationDelay: `${p.delay}s`,
            opacity: 0
          }}
        />
      ))}
    </div>
  );
}
