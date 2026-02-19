"use client";

import { motion } from "framer-motion";
import { Rocket as RocketIcon } from "lucide-react";

interface RocketProps {
  x: number;
  y: number;
  rotation: number;
}

export const Rocket = ({ x, y, rotation }: RocketProps) => {
  return (
    <motion.div
      className="absolute z-50 pointer-events-none"
      initial={false}
      animate={{ 
        x: x - 12, 
        y: y - 12,
        rotate: rotation 
      }}
      transition={{ 
        type: "spring", 
        stiffness: 50, 
        damping: 20,
        x: { duration: 2 },
        y: { duration: 2 }
      }}
    >
      <div className="relative">
          <RocketIcon className="w-6 h-6 text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" fill="currentColor" />
          {/* Engine Flame */}
          <motion.div 
            className="absolute top-full left-1/2 -translate-x-1/2 w-1.5 h-4 bg-orange-500 rounded-full blur-[2px]"
            animate={{ height: [4, 8, 4], opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 0.1 }}
          />
      </div>
    </motion.div>
  );
};
