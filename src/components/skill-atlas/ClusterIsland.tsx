"use client";

import { useEffect } from "react";
import { motion, useMotionValue } from "framer-motion";
import { AtlasCluster } from "@/lib/atlas-service";
import { cn } from "@/lib/utils";
import { ArrowRight, Box } from "lucide-react";

interface ClusterIslandProps {
  cluster: AtlasCluster;
  onClick: () => void;
  onDrag?: (id: string, x: number, y: number) => void;
}

export const ClusterIsland = ({ cluster, onClick, onDrag }: ClusterIslandProps) => {
  const progress = Math.round((cluster.completedCount / cluster.nodeCount) * 100);
  
  const x = useMotionValue(cluster.x);
  const y = useMotionValue(cluster.y);

  // Sync motion values when node position changes from parent (e.g., Tidy Up)
  useEffect(() => {
    x.set(cluster.x);
    y.set(cluster.y);
  }, [cluster.x, cluster.y, x, y]);

  return (
    <motion.div
      drag
      dragMomentum={false}
      onDrag={(_, info) => {
        if (onDrag) {
          const newX = x.get() + info.delta.x;
          const newY = y.get() + info.delta.y;
          onDrag(cluster.id, newX, newY);
        }
      }}
      className={cn(
        "absolute flex flex-col bg-[#1a1a1a] border border-white/10 rounded-[2rem] p-6 cursor-grab active:cursor-grabbing group hover:border-blue-500/50 hover:bg-[#222] shadow-2xl",
        "w-[300px] h-[180px]",
        "transition-[border-color,background-color] duration-300"
      )}
      style={{
        x,
        y,
        left: -150, // Offset to center on coordinate
        top: -90,
      }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
    >
      {/* Port Handles (Macro style) */}
      <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-[#1a1a1a] border-2 border-white/20 rounded-full flex items-center justify-center">
          <div className="w-1.5 h-1.5 bg-white/20 rounded-full" />
      </div>
      <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-[#1a1a1a] border-2 border-white/20 rounded-full flex items-center justify-center">
          <div className="w-1.5 h-1.5 bg-white/20 rounded-full" />
      </div>

      <div className="flex justify-between items-start mb-4">
          <div className="p-3 bg-blue-500/10 rounded-2xl">
              <Box className="w-6 h-6 text-blue-400" />
          </div>
          <div className="text-right">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Module</span>
              <div className="text-lg font-black text-white leading-tight">{cluster.label}</div>
          </div>
      </div>

      <div className="mt-auto space-y-3">
          <div className="flex justify-between items-end">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                  {cluster.completedCount} / {cluster.nodeCount} Skills
              </div>
              <div className="text-xs font-black text-blue-400">{progress}%</div>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
              <motion.div 
                className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1 }}
              />
          </div>
      </div>

      <div className="absolute bottom-4 right-6 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all flex items-center gap-2 text-blue-400">
          <span className="text-[10px] font-black uppercase tracking-widest">Enter Cluster</span>
          <ArrowRight className="w-3 h-3" />
      </div>
    </motion.div>
  );
};
