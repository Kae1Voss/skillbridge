"use client";

import { useEffect } from "react";
import { motion, AnimatePresence, useMotionValue } from "framer-motion";
import { AtlasNode } from "@/lib/atlas-service";
import { cn } from "@/lib/utils";
import { Lock, CheckCircle2, Circle, Sparkles, Brain, Zap, Terminal, Box, Layers } from "lucide-react";

interface SkillCardProps {
  node: AtlasNode;
  isSelected: boolean;
  isHighlighted?: boolean;
  isDimmed?: boolean;
  onClick: () => void;
  onDrag?: (id: string, x: number, y: number) => void;
}

const CategoryIcon = ({ category, className }: { category: string, className?: string }) => {
    const iconMap: Record<string, any> = {
        'language': Terminal,
        'framework': Layers,
        'tool': Box,
        'concept': Brain,
        'soft-skill': Sparkles
    };
    const Icon = iconMap[category.toLowerCase()] || Zap;
    return <Icon className={className} />;
};

export const SkillCard = ({ node, isSelected, isHighlighted, isDimmed, onClick, onDrag }: SkillCardProps) => {
  const isLocked = node.status === 'locked';
  const isCompleted = node.status === 'completed';
  const isInProgress = node.status === 'in-progress';

  const x = useMotionValue(node.x || 0);
  const y = useMotionValue(node.y || 0);

  // Sync motion values when node position changes from parent (e.g., Tidy Up)
  useEffect(() => {
    x.set(node.x || 0);
    y.set(node.y || 0);
  }, [node.x, node.y, x, y]);
  
  return (
    <motion.div
      drag
      dragMomentum={false}
      onDrag={(_, info) => {
        if (onDrag) {
          // Calculate the new center position
          const newX = x.get() + info.delta.x;
          const newY = y.get() + info.delta.y;
          onDrag(node.id, newX, newY);
        }
      }}
      className={cn(
        "absolute flex items-center bg-[#1a1a1a] border rounded-xl shadow-xl group",
        "w-[280px] h-[70px] cursor-grab active:cursor-grabbing", 
        "transition-[border-color,background-color,box-shadow] duration-300",
        
        // n8n style colors
        isLocked ? "border-white/5 opacity-40" : 
        isCompleted ? "border-emerald-500/40 shadow-emerald-500/5" : 
        isInProgress ? "border-blue-500/40 shadow-blue-500/5" : 
        "border-white/10 hover:border-white/30",
        
        isSelected && "ring-1 ring-blue-500 border-blue-500/50 z-50 bg-[#222]"
      )}
      style={{
        x,
        y,
        left: -140, // Offset to center the card on its x,y coordinate
        top: -35,
      }}
      initial={{ opacity: 0 }}
      animate={{ 
        opacity: isDimmed ? 0.15 : 1,
        scale: isSelected ? 1.02 : 1
      }}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
    >
      {/* Left Icon Section (n8n Block Style) */}
      <div className={cn(
          "w-16 h-full flex items-center justify-center rounded-l-xl border-r border-white/5",
          isCompleted ? "bg-emerald-500/10" : isInProgress ? "bg-blue-500/10" : "bg-white/5"
      )}>
          <div className={cn(
              "w-10 h-10 rounded-lg flex items-center justify-center shadow-inner",
              isCompleted ? "bg-emerald-500/20 text-emerald-400" : 
              isInProgress ? "bg-blue-500/20 text-blue-400" : 
              "bg-white/5 text-slate-400"
          )}>
              <CategoryIcon category={node.category} className="w-5 h-5" />
          </div>
          
          {/* Status Indicator Dot (n8n Trigger style) */}
          {isInProgress && (
              <div className="absolute top-2 left-2 w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse shadow-[0_0_8px_#3b82f6]" />
          )}
      </div>

      {/* Main Content */}
      <div className="flex-1 px-4 py-2 overflow-hidden">
          <div className={cn(
              "font-bold text-[13px] truncate",
              isLocked ? "text-slate-500" : "text-slate-100"
          )}>
            {node.name}
          </div>
          <div className="text-[10px] text-slate-500 font-medium truncate mt-0.5 uppercase tracking-wider opacity-60">
            {node.category || 'Capability'} {node.status === 'completed' && '• Completed'}
          </div>
      </div>

      {/* Connection Ports (n8n Style Handles) */}
      <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-[#1a1a1a] border border-white/20 rounded-full z-10 flex items-center justify-center">
          <div className="w-1 h-1 bg-white/20 rounded-full" />
      </div>
      <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-[#1a1a1a] border border-white/20 rounded-full z-10 flex items-center justify-center">
          <div className="w-1 h-1 bg-white/20 rounded-full" />
      </div>

      {/* Hover Selection Ring */}
      {isSelected && (
          <div className="absolute -inset-1 rounded-2xl border border-blue-500/20 pointer-events-none animate-pulse" />
      )}
    </motion.div>
  );
};
