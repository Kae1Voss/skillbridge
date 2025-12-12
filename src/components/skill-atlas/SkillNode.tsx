"use client";

import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Skill } from '@/lib/skill-refiner';

interface SkillNodeProps {
  skill: Skill;
  onClick: () => void;
  isSelected: boolean;
  status: 'missing' | 'in-progress' | 'acquired';
  x: number;
  y: number;
  delay: number;
  index: number;
}

export const SkillNode = ({ skill, onClick, isSelected, status, x, y, delay, index }: SkillNodeProps) => {
  // Slow down float duration (range 6s - 9s)
  const floatDuration = 6 + (index % 3) * 1.5; 
  const size = isSelected ? 80 : 50;
  
  return (
    <motion.div
      className="absolute z-20"
      style={{
        left: x - (size / 2),
        top: y - (size / 2),
        width: size,
        height: size,
      }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ 
        scale: 1, 
        opacity: 1,
      }}
      transition={{
        scale: { type: "spring", stiffness: 260, damping: 20 },
        opacity: { duration: 0.5, delay: delay },
      }}
    >
      {/* The Node (Planet) */}
      <motion.div
        className={cn(
          "w-full h-full rounded-full cursor-pointer transition-all duration-500 relative group",
          // Status Styles
          status === 'acquired'
            ? "bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 shadow-[0_0_20px_rgba(245,158,11,0.6)] border-2 border-amber-200/50"
            : status === 'in-progress'
            ? "bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-700 shadow-[0_0_20px_rgba(99,102,241,0.6)] border-2 border-indigo-300/50 animate-pulse-slow"
            : skill.type === 'essential' 
               ? "bg-gradient-to-br from-slate-600 via-slate-700 to-slate-800 shadow-[0_0_15px_rgba(148,163,184,0.3)] border-2 border-slate-500/30 hover:shadow-[0_0_25px_rgba(59,130,246,0.6)] hover:border-blue-400/50"
               : "bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 shadow-[0_0_10px_rgba(148,163,184,0.2)] border-2 border-slate-600/30 hover:shadow-[0_0_20px_rgba(20,184,166,0.5)] hover:border-teal-400/50"
        )}
        animate={{
          y: [0, -8, 0],
        }}
        transition={{
          y: {
            duration: floatDuration,
            repeat: Infinity,
            ease: "easeInOut",
            delay: index * 0.5
          }
        }}
        onClick={onClick}
      >
          {/* Surface Texture / Shine */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/40 to-transparent opacity-50 pointer-events-none" />
          
          {/* Status Indicator (Icon) */}
          {status === 'in-progress' && (
             <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center shadow-lg border border-white/20 animate-bounce">
                <div className="w-1.5 h-1.5 bg-white rounded-full" />
             </div>
          )}
          
          {/* Orbit System */}
          <AnimatePresence mode="wait">
            {isSelected && (
              <>
                 {/* Inner Ring (Fast, Dashed) */}
                 <motion.div
                    initial={{ opacity: 0, scale: 0.8, rotate: 0 }}
                    animate={{ opacity: 1, scale: 1, rotate: 360 }}
                    exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.3 } }}
                    transition={{ 
                        rotate: { duration: 8, repeat: Infinity, ease: "linear" },
                        scale: { type: "spring", stiffness: 300, damping: 20 },
                        opacity: { duration: 0.2 }
                    }}
                    className={cn(
                      "absolute -inset-[15px] rounded-full border-2 border-dashed pointer-events-none",
                      status === 'acquired' ? "border-amber-400/60" 
                      : status === 'in-progress' ? "border-indigo-400/60"
                      : "border-slate-400/60"
                    )}
                  />
                  
                  {/* Outer Ring (Slow, Solid/Fine) */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, rotate: 360 }}
                    animate={{ opacity: 0.6, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 1.1, transition: { duration: 0.3 } }}
                    transition={{ 
                        rotate: { duration: 15, repeat: Infinity, ease: "linear" },
                        scale: { type: "spring", stiffness: 200, damping: 25, delay: 0.1 },
                        opacity: { duration: 0.3 }
                    }}
                    className={cn(
                      "absolute -inset-[24px] rounded-full border-[1px] pointer-events-none",
                      status === 'acquired' ? "border-amber-200/40" 
                      : status === 'in-progress' ? "border-indigo-200/40"
                      : "border-slate-200/40"
                    )}
                  />
              </>
            )}
          </AnimatePresence>
      </motion.div>

      {/* Label (Floating below) */}
      <motion.div 
        className={cn(
            "absolute top-full left-1/2 -translate-x-1/2 mt-4 px-3 py-1.5 rounded-lg backdrop-blur-md border border-white/10 text-center min-w-[100px] pointer-events-none transition-all duration-300",
            isSelected 
                ? "bg-slate-900/90 text-white scale-110 shadow-xl z-50" 
                : "bg-slate-900/60 text-slate-300 scale-100 opacity-80 group-hover:opacity-100 group-hover:scale-105 group-hover:bg-slate-900/80"
        )}
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: delay + 0.2 }}
      >
         <p className="text-[10px] font-bold uppercase tracking-wider leading-none mb-0.5 opacity-70">
            {status === 'acquired' ? "Acquired" : status === 'in-progress' ? "In Progress" : skill.type}
         </p>
         <p className="text-xs font-medium leading-tight">
            {skill.title}
         </p>
      </motion.div>
    </motion.div>
  );
};
