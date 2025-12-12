"use client";

import { useRef, useEffect, useMemo } from "react";
import { motion, useMotionValue } from "framer-motion";
import { SkillNode as GenomeNode, SkillGraphData } from "@/lib/skill-genome";
import { cn } from "@/lib/utils";
import { Lock, Trophy } from "lucide-react";

interface SkillGraphProps {
  graphData: SkillGraphData;
  userSkills: string[]; 
  inProgressSkills: string[];
  onSkillSelect: (skillId: string) => void;
  selectedSkillId?: string | null;
}

// --- Vertical Tree Layout Algorithm ---
const calculateTreeLayout = (nodes: GenomeNode[]) => {
  const layout = new Map<string, { x: number; y: number }>();
  const SPACING_X = 200;
  const SPACING_Y = 180;

  // 1. Leveling (Topological Sort)
  const levels = new Map<string, number>();
  
  // Roots (Core) start at 0
  nodes.forEach(n => {
    if (!n.dependencies || n.dependencies.length === 0) {
      levels.set(n.id, 0);
    }
  });

  let changed = true;
  let iterations = 0;
  while (changed && iterations < 20) {
    changed = false;
    nodes.forEach(node => {
      if (levels.has(node.id)) return;
      
      const parents = node.dependencies || [];
      const parentLevels = parents.map(p => levels.get(p));
      
      if (parentLevels.every(l => l !== undefined)) {
        const maxParentLevel = Math.max(...(parentLevels as number[]));
        levels.set(node.id, maxParentLevel + 1);
        changed = true;
      }
    });
    iterations++;
  }
  // Fallback
  nodes.forEach(n => { if (!levels.has(n.id)) levels.set(n.id, 0); });

  // 2. Grouping & Positioning
  const levelGroups = new Map<number, string[]>();
  levels.forEach((lvl, id) => {
    if (!levelGroups.has(lvl)) levelGroups.set(lvl, []);
    levelGroups.get(lvl)?.push(id);
  });

  levelGroups.forEach((ids, lvl) => {
    ids.forEach((id, index) => {
      // Center horizontally
      const rowWidth = (ids.length - 1) * SPACING_X;
      const xOffset = rowWidth / 2;
      
      // Simple centering + zigzag
      const x = (index * SPACING_X) - xOffset;
      // Negative Y to grow UPWARDS
      const y = -(lvl * SPACING_Y); 

      layout.set(id, { x, y });
    });
  });

  return layout;
};

export const SkillGraph = ({ graphData, userSkills, inProgressSkills, onSkillSelect, selectedSkillId }: SkillGraphProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(0.7);
  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const lastTouchDist = useRef<number | null>(null);

  const layout = useMemo(() => {
    if (graphData.nodes.length > 0) {
      return calculateTreeLayout(graphData.nodes);
    }
    return new Map<string, { x: number; y: number }>();
  }, [graphData.nodes]);

  // Find Final Node (Highest Y)
  const finalNodeId = useMemo(() => {
      let topNodeId: string | null = null;
      let minY = 0;
      layout.forEach((pos, id) => {
          if (pos.y < minY) {
              minY = pos.y;
              topNodeId = id;
          }
      });
      return topNodeId;
  }, [layout]);

  // Center View
  useEffect(() => {
    if (layout.size > 0 && containerRef.current) {
      x.set(containerRef.current.offsetWidth / 2);
      y.set(containerRef.current.offsetHeight - 150);
    }
  }, [layout, x, y]);

  // Scroll handling
  useEffect(() => {
      const preventDefault = (e: WheelEvent) => { e.preventDefault(); };
      const container = containerRef.current;
      if (container) container.addEventListener('wheel', preventDefault, { passive: false });
      return () => { if (container) container.removeEventListener('wheel', preventDefault); };
  }, []);

  // -- Interaction --
  const handleWheel = (e: React.WheelEvent) => {
    const newScale = Math.min(Math.max(scale.get() - e.deltaY * 0.001, 0.2), 2.5);
    scale.set(newScale);
  };

  const getTouchDist = (touches: React.TouchList) => {
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
      if (e.touches.length === 2) {
          lastTouchDist.current = getTouchDist(e.touches);
      }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
      if (e.touches.length === 2 && lastTouchDist.current !== null) {
          const currentDist = getTouchDist(e.touches);
          const ratio = currentDist / lastTouchDist.current;
          
          const newScale = Math.min(Math.max(scale.get() * ratio, 0.2), 2.5);
          scale.set(newScale);
          
          lastTouchDist.current = currentDist;
          e.preventDefault(); // Prevent native zoom
      }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
    if (containerRef.current) containerRef.current.style.cursor = "grabbing";
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    // Don't drag if pinching (2 touches)
    // Pointer events might fire for touches, so we need to be careful.
    // However, the touch move handler will likely fire first or we can check simple condition
    
    x.set(x.get() + (e.clientX - lastMousePos.current.x));
    y.set(y.get() + (e.clientY - lastMousePos.current.y));
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging.current && e.target === containerRef.current) {
        onSkillSelect("");
    }
    isDragging.current = false;
    lastTouchDist.current = null; // Reset pinch
    if (containerRef.current) containerRef.current.style.cursor = "grab";
  };

  return (
    <div 
        ref={containerRef} 
        className="relative w-full h-full bg-slate-950 overflow-hidden cursor-grab touch-none group/graph"
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => { isDragging.current = false; }}
    >
        {/* Grid Background */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
             style={{ 
                 backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', 
                 backgroundSize: '50px 50px',
                 maskImage: 'radial-gradient(circle at center, black, transparent 90%)'
             }} 
        />

        <motion.div
            className="absolute top-0 left-0 origin-center z-10"
            style={{ x, y, scale }}
        >
            {/* Edges */}
            <svg className="absolute overflow-visible pointer-events-none" style={{ width: 1, height: 1 }}>
                <defs>
                    <linearGradient id="tree-edge" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#60A5FA" stopOpacity="1" />
                        <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.3" />
                    </linearGradient>
                </defs>
                {graphData.edges.map((edge) => {
                    const start = layout.get(edge.source);
                    const end = layout.get(edge.target);
                    if (!start || !end) return null;

                    const isSourceCompleted = userSkills.includes(edge.source);

                    return (
                        <motion.path
                            key={`${edge.source}-${edge.target}`}
                            d={`M ${start.x} ${start.y} C ${start.x} ${start.y - 80}, ${end.x} ${end.y + 80}, ${end.x} ${end.y}`}
                            stroke={isSourceCompleted ? "url(#tree-edge)" : "#334155"}
                            strokeWidth={isSourceCompleted ? 3 : 1}
                            fill="none"
                            strokeDasharray={isSourceCompleted ? "none" : "6,6"}
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={{ duration: 1 }}
                        />
                    );
                })}
            </svg>

            {/* Nodes */}
            {graphData.nodes.map((node, index) => {
                const pos = layout.get(node.id);
                if (!pos) return null;

                const isCore = node.positionHint === 'core';
                const isFinal = node.id === finalNodeId;

                const isCompleted = userSkills.includes(node.id);
                const isInProgress = inProgressSkills.includes(node.id);
                const isSelected = selectedSkillId === node.id;
                
                const isLocked = !isCompleted && !isInProgress && node.dependencies?.some(dep => !userSkills.includes(dep));

                return (
                    <motion.div
                        key={node.id}
                        className={cn(
                            "absolute flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-300 cursor-pointer backdrop-blur-sm",
                            // Size & Shape
                            isCore ? "w-[160px] h-[100px] border-amber-500/30 bg-amber-950/30" : 
                            isFinal ? "w-[220px] h-[120px] border-purple-400/50 bg-purple-900/30 shadow-[0_0_60px_rgba(168,85,247,0.3)]" : 
                            "w-[180px] h-[90px]",

                            // State Styling
                            isSelected ? "z-50 scale-110 ring-4 ring-blue-500/50 bg-slate-900" : "z-10 hover:scale-105 bg-slate-950/80",
                            
                            isCompleted ? "border-emerald-500/60 shadow-[0_0_30px_rgba(16,185,129,0.15)]" :
                            isInProgress ? "border-blue-500/60 shadow-[0_0_30px_rgba(59,130,246,0.15)]" :
                            isLocked ? "border-slate-800 opacity-70" : "border-slate-700"
                        )}
                        style={{
                            left: pos.x - (isFinal ? 110 : isCore ? 80 : 90), 
                            top: pos.y - (isFinal ? 60 : isCore ? 50 : 45),
                        }}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: "spring", delay: index * 0.03 }}
                        onClick={(e) => {
                            e.stopPropagation();
                            onSkillSelect(node.id);
                        }}
                    >
                        {/* Core Halo */}
                        {isCore && <div className="absolute inset-0 rounded-2xl border border-amber-500/10 animate-pulse" />}
                        
                        {/* Final Trophy */}
                        {isFinal && (
                            <div className="absolute -top-10 flex flex-col items-center animate-bounce-slow">
                                <Trophy className="w-10 h-10 text-purple-400 drop-shadow-[0_0_15px_rgba(168,85,247,0.8)]" />
                            </div>
                        )}

                        <div className="text-[9px] uppercase font-black tracking-[0.2em] mb-1 opacity-50" style={{ color: isCore ? '#FCD34D' : isFinal ? '#C084FC' : '#94A3B8' }}>
                            {node.category}
                        </div>
                        
                        <div className={cn("font-bold text-center leading-snug", isCore ? "text-lg text-amber-100" : isFinal ? "text-xl text-purple-100" : "text-sm text-slate-200")}>
                            {node.label}
                        </div>

                        {isLocked && (
                            <div className="absolute -bottom-3 bg-slate-950 rounded-full p-1.5 border border-slate-800 shadow-xl">
                                <Lock className="w-3 h-3 text-slate-600" />
                            </div>
                        )}
                    </motion.div>
                );
            })}
        </motion.div>
    </div>
  );
};