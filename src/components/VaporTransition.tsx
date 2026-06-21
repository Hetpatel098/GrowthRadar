import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cpu, Eye, Activity, Sparkles, Key } from 'lucide-react';

const STATES = [
  {
    title: "AI LEAD FINDER",
    subtitle: "SYSTEM RESOLVING COLD CONVERSATIONS VIA REDDIT & TWITTER RADAR",
    metric: "14.2k active daily signals monitored",
    speed: "0.2s latency",
    color: "text-blue-400 border-blue-500/30 shadow-blue-500/10",
    icon: Activity
  },
  {
    title: "SAAS IDEA VALIDATOR",
    subtitle: "RUNNING CRITICAL SWOT VIABILITY ANALYSIS & AUDIENCE SEGMENTATION",
    metric: "98.4% historical success score",
    speed: "1.4s compute time",
    color: "text-purple-400 border-purple-500/30 shadow-purple-500/10",
    icon: Cpu
  },
  {
    title: "OPPORTUNITY ENGINE",
    subtitle: "MINING HIGH VALUE HIGH TICKET UNTAPPED MICRO-SaaS OPPORTUNITIES",
    metric: "32 sectors fully indexed",
    speed: "Real-time updates",
    color: "text-teal-400 border-teal-500/30 shadow-teal-500/10",
    icon: Sparkles
  }
];

export default function VaporTransition() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % STATES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const currentState = STATES[index];
  const Icon = currentState.icon;

  return (
    <div className="relative w-full overflow-hidden border-y border-zinc-800/60 bg-black/60 backdrop-blur-md py-8 my-10 px-4">
      {/* Decorative lines */}
      <div className="absolute top-0 left-0 w-32 h-[1px] bg-gradient-to-r from-blue-500 to-transparent" />
      <div className="absolute bottom-0 right-0 w-32 h-[1px] bg-gradient-to-l from-purple-500 to-transparent" />
      
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
        <div className="flex items-center gap-4">
          {/* Glowing pulse indicator */}
          <div className="relative flex h-12 w-12 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800">
            <div className="absolute inset-0 rounded-lg bg-blue-500/5 animate-pulse" />
            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                initial={{ rotate: -90, opacity: 0, scale: 0.8 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.3 }}
                className={`${currentState.color.split(' ')[0]}`}
              >
                <Icon size={22} className="stroke-[1.5]" />
              </motion.div>
            </AnimatePresence>
          </div>

          <div>
            <div className="font-mono text-xs text-zinc-500 tracking-widest flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-ping" />
              GROWTHRADAR AGENT COGNITION STATUS
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
              >
                <h3 className="text-xl md:text-2xl font-extrabold font-display tracking-tight text-white mt-0.5">
                  {currentState.title}
                </h3>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Transitioning specs panel */}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-l border-zinc-800/80 pl-6 h-full md:w-auto w-full">
          <div>
            <div className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">Target Task</div>
            <AnimatePresence mode="wait">
              <motion.div 
                key={index}
                initial={{ opacity: 0, filter: 'blur(2px)' }}
                animate={{ opacity: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, filter: 'blur(2px)' }}
                className="text-xs text-zinc-300 font-mono mt-0.5"
              >
                {currentState.subtitle}
              </motion.div>
            </AnimatePresence>
          </div>
          <div>
            <div className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">Telemetry</div>
            <AnimatePresence mode="wait">
              <motion.div 
                key={index}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs text-blue-400 font-mono mt-0.5"
              >
                {currentState.metric}
              </motion.div>
            </AnimatePresence>
          </div>
          <div>
            <div className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">Performance</div>
            <AnimatePresence mode="wait">
              <motion.div 
                key={index}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs text-purple-400 font-mono mt-0.5"
              >
                {currentState.speed}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
