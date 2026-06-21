import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface VaporTextProps {
  words?: string[];
  intervalMs?: number;
}

export default function VaporText({ 
  words = ["Find Leads", "Validate Ideas", "Discover Opportunities", "Scale Faster"], 
  intervalMs = 3000 
}: VaporTextProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % words.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [words, intervalMs]);

  const currentWord = words[index];

  return (
    <div className="h-16 flex items-center justify-center overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentWord}
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={{
            hidden: { opacity: 0, scale: 0.95 },
            visible: {
              opacity: 1,
              scale: 1,
              transition: {
                staggerChildren: 0.04,
                delayChildren: 0.1
              }
            },
            exit: {
              opacity: 0,
              filter: 'blur(10px)',
              scale: 1.05,
              transition: {
                staggerChildren: 0.02,
                staggerDirection: -1,
                duration: 0.5,
                ease: 'easeInOut'
              }
            }
          }}
          className="flex space-x-1"
        >
          {currentWord.split('').map((char, charIdx) => (
            <motion.span
              key={`${char}-${charIdx}`}
              variants={{
                hidden: { 
                  opacity: 0, 
                  filter: 'blur(8px)', 
                  y: 10,
                  scale: 0.8
                },
                visible: { 
                  opacity: 1, 
                  filter: 'blur(0px)', 
                  y: 0,
                  scale: 1,
                  transition: { 
                    type: 'spring', 
                    stiffness: 100, 
                    damping: 12 
                  } 
                },
                exit: { 
                  opacity: 0, 
                  filter: 'blur(12px)', 
                  y: -10,
                  scale: 1.2,
                  transition: { duration: 0.4 } 
                }
              }}
              className="inline-block text-2xl md:text-4xl font-extrabold font-display bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent drop-shadow-[0_2px_15px_rgba(59,130,246,0.3)] whitespace-pre"
            >
              {char}
            </motion.span>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
