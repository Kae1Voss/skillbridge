"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AtlasNode } from "@/lib/atlas-service";
import { cn } from "@/lib/utils";
import { Lock, CheckCircle2, Circle, Sparkles, Terminal, Box, Layers, Brain, Zap } from "lucide-react";

interface PlanetNodeProps {
  node: AtlasNode;
  isSelected: boolean;
  isDimmed?: boolean;
  onClick: () => void;
}

const CategoryPlanet = ({ category, status }: { category: string, status: string }) => {
    const isCompleted = status === 'completed';
    const isInProgress = status === 'in-progress';
    const isLocked = status === 'locked';

    // Different gradients for different categories (Atmosphere)
    const gradients: Record<string, string> = {
        'language': "from-orange-400 to-red-600",
        'framework': "from-blue-400 to-indigo-600",
        'tool': "from-slate-400 to-slate-600",
        'concept': "from-purple-400 to-pink-600",
        'soft-skill': "from-emerald-400 to-teal-600"
    };

    const gradient = gradients[category.toLowerCase()] || "from-blue-400 to-indigo-600";

    return (
        <div className={cn(
            "w-full h-full rounded-full relative overflow-hidden transition-all duration-700 shadow-2xl",
            isLocked ? "bg-slate-900 grayscale opacity-40" : `bg-gradient-to-br ${gradient}`,
            isCompleted && "ring-4 ring-emerald-500/30",
            isInProgress && "ring-4 ring-blue-500/30 animate-pulse"
        )}>
            {/* Texture / Clouds */}
            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] scale-150" />
            {/* Shine */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/30 to-transparent pointer-events-none" />
            {/* Shadow */}
            <div className="absolute inset-0 bg-gradient-to-bl from-transparent to-black/60 pointer-events-none" />
        </div>
    );
};

export const PlanetNode = ({ node, isSelected, isDimmed, onClick }: PlanetNodeProps) => {
  const isLocked = node.status === 'locked';
  
  return (
    <motion.div
      className={cn(
        "absolute flex flex-col items-center group cursor-pointer z-20",
        isDimmed && "opacity-20 grayscale pointer-events-none scale-90"
      )}
      style={{ left: node.x! - 50, top: node.y! - 50, width: 100, height: 100 }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: isSelected ? 1.2 : 1, opacity: 1 }}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
    >
      {/* The Planet */}
      <div className="w-16 h-16 mb-3 relative">
          <CategoryPlanet category={node.category} status={node.status} />
          
          {/* Orbital Rings for selected or special nodes */}
          {isSelected && (
              <motion.div 
                className="absolute -inset-4 border border-blue-500/30 rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              />
          )}
      </div>

      {/* Label */}
      <div className="text-center w-[160px]">
          <div className={cn(
              "font-black text-[11px] uppercase tracking-widest transition-colors",
              isLocked ? "text-slate-600" : "text-white group-hover:text-blue-400"
          )}>
            {node.name}
          </div>
          {isSelected && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }} 
                animate={{ opacity: 1, y: 0 }}
                className="text-[9px] text-slate-400 mt-1 font-bold italic"
              >
                  {node.capability}
              </motion.div>
          )}
      </div>
    </motion.div>
  );
};
