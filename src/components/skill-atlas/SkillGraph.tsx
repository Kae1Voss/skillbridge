"use client";

import { useRef, useEffect, useMemo, useState } from "react";
import { motion, useMotionValue } from "framer-motion";
import { SkillNode as GenomeNode, SkillGraphData } from "@/lib/skill-genome";
import { cn } from "@/lib/utils";
import { Lock, Trophy, LayoutGrid, Orbit } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SkillGraphProps {
  graphData: SkillGraphData;
  userSkills: string[]; 
  inProgressSkills: string[];
  onSkillSelect: (skillId: string) => void;
  selectedSkillId?: string | null;
}

// --- Vertical Tree Layout Algorithm ---
const calculateTreeLayout = (nodes: GenomeNode[]) => {
  const layout = new Map<string, { x: number; y: number; angle?: number; orbitRadius?: number; orbitIndex?: number }>();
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

// --- Solar System Layout Algorithm ---
const calculateSolarLayout = (nodes: GenomeNode[]) => {
    const layout = new Map<string, { x: number; y: number; angle: number; orbitRadius: number; orbitIndex: number }>();
    if (nodes.length === 0) return layout;

    // 1. Identify Center (Target/Sun)
    const dependentCounts = new Map<string, number>();
    nodes.forEach(n => {
        n.dependencies?.forEach(dep => {
            dependentCounts.set(dep, (dependentCounts.get(dep) || 0) + 1);
        });
    });

    // Pick the "Sink" (Goal)
    const sinks = nodes.filter(n => !dependentCounts.has(n.id) || dependentCounts.get(n.id) === 0);
    let centerNode = sinks[0];
    if (sinks.length > 1) {
        let maxDeps = -1;
        sinks.forEach(sink => {
             // Quick BFS to count total prerequisites
             let count = 0;
             const q = [sink.id];
             const visited = new Set([sink.id]);
             while(q.length) {
                 const curr = q.shift()!;
                 const node = nodes.find(n => n.id === curr);
                 if(node?.dependencies) {
                     node.dependencies.forEach(d => {
                         if(!visited.has(d)) {
                             visited.add(d);
                             q.push(d);
                             count++;
                         }
                     });
                 }
             }
             if (count > maxDeps) {
                 maxDeps = count;
                 centerNode = sink;
             }
        });
    }
    if (!centerNode) centerNode = nodes[nodes.length - 1]; // Fallback

    layout.set(centerNode.id, { x: 0, y: 0, angle: 0, orbitRadius: 0, orbitIndex: 0 });

    // 2. Assign Orbits (BFS from Center backwards)
    const distances = new Map<string, number>();
    distances.set(centerNode.id, 0);
    
    const queue = [centerNode.id];
    const visited = new Set([centerNode.id]);

    while (queue.length > 0) {
        const currentId = queue.shift()!;
        const currentDist = distances.get(currentId)!;
        const currentNode = nodes.find(n => n.id === currentId);

        if (currentNode && currentNode.dependencies) {
            currentNode.dependencies.forEach(depId => {
                 if (!visited.has(depId)) {
                     distances.set(depId, currentDist + 1);
                     visited.add(depId);
                     queue.push(depId);
                 }
            });
        }
    }

    // Handle disconnected nodes
    const maxDist = Math.max(...Array.from(distances.values()), 0);
    nodes.forEach(n => {
        if (!distances.has(n.id)) distances.set(n.id, maxDist + 1);
    });

    // 3. Position on Orbits
    const orbits = new Map<number, string[]>();
    distances.forEach((dist, id) => {
        if (!orbits.has(dist)) orbits.set(dist, []);
        orbits.get(dist)?.push(id);
    });

    const BASE_RADIUS = 140; 
    const ORBIT_GAP = 120; // Slightly wider for better separation

    orbits.forEach((ids, dist) => {
        if (dist === 0) return; // Center already set
        
        const radius = BASE_RADIUS + (dist - 1) * ORBIT_GAP;
        const orbitRandomOffset = Math.random() * Math.PI * 2;
        
        ids.forEach((id, index) => {
            const angleStep = (2 * Math.PI) / ids.length;
            const angleJitter = (Math.random() - 0.5) * 0.5;
            // No radius jitter, strictly on the line
            const angle = index * angleStep + orbitRandomOffset + angleJitter;

            layout.set(id, {
                x: Math.cos(angle) * radius,
                y: Math.sin(angle) * radius,
                angle,
                orbitRadius: radius,
                orbitIndex: dist
            });
        });
    });

    return layout;
}

export const SkillGraph = ({ graphData, userSkills, inProgressSkills, onSkillSelect, selectedSkillId }: SkillGraphProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<'solar' | 'roadmap'>('solar');

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(0.6); // Slightly zoomed out default
  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const lastTouchDist = useRef<number | null>(null);

  const layout = useMemo(() => {
    if (graphData.nodes.length > 0) {
      return viewMode === 'solar' 
        ? calculateSolarLayout(graphData.nodes)
        : calculateTreeLayout(graphData.nodes);
    }
    return new Map<string, { x: number; y: number; angle?: number; orbitRadius?: number; orbitIndex?: number }>();
  }, [graphData.nodes, viewMode]);

  // Find Final Node for Styling
  const finalNodeId = useMemo(() => {
      // In solar, the node at (0,0) is the center/goal
      if (viewMode === 'solar') {
         for (const [id, pos] of layout.entries()) {
             if (pos.x === 0 && pos.y === 0) return id;
         }
      }
      // Fallback or Tree view
      let topNodeId: string | null = null;
      let minY = 0;
      layout.forEach((pos, id) => {
          if (pos.y < minY) {
              minY = pos.y;
              topNodeId = id;
          }
      });
      return topNodeId;
  }, [layout, viewMode]);

  // Max orbit for rendering rings
  const maxOrbit = useMemo(() => {
      let max = 0;
      layout.forEach(l => { if(l.orbitIndex && l.orbitIndex > max) max = l.orbitIndex; });
      return max;
  }, [layout]);

  // Center View logic ...
  useEffect(() => {
    if (layout.size > 0 && containerRef.current) {
      const centerX = containerRef.current.offsetWidth / 2;
      const centerY = containerRef.current.offsetHeight / 2;
      x.set(centerX);
      y.set(viewMode === 'solar' ? centerY : containerRef.current.offsetHeight - 150);
      scale.set(viewMode === 'solar' ? 0.6 : 0.7);
    }
  }, [layout, x, y, viewMode, scale]);
  
  // ... (Interaction Handlers: Scroll, Touch, Drag - SAME AS BEFORE) ...
  // Scroll handling
  useEffect(() => {
      const preventDefault = (e: WheelEvent) => { e.preventDefault(); };
      const container = containerRef.current;
      if (container) container.addEventListener('wheel', preventDefault, { passive: false });
      return () => { if (container) container.removeEventListener('wheel', preventDefault); };
  }, []);

  const handleWheel = (e: React.WheelEvent) => {
    const newScale = Math.min(Math.max(scale.get() - e.deltaY * 0.001, 0.1), 3.0);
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
          const newScale = Math.min(Math.max(scale.get() * ratio, 0.1), 3.0);
          scale.set(newScale);
          lastTouchDist.current = currentDist;
          e.preventDefault(); 
      }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
    if (containerRef.current) containerRef.current.style.cursor = "grabbing";
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    x.set(x.get() + (e.clientX - lastMousePos.current.x));
    y.set(y.get() + (e.clientY - lastMousePos.current.y));
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging.current && e.target === containerRef.current) {
        onSkillSelect("");
    }
    isDragging.current = false;
    lastTouchDist.current = null; 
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
        {/* Backgrounds */}
        {viewMode === 'roadmap' ? (
             <div className="absolute inset-0 opacity-10 pointer-events-none" 
             style={{ 
                 backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', 
                 backgroundSize: '50px 50px',
                 maskImage: 'radial-gradient(circle at center, black, transparent 90%)'
             }} 
            />
        ) : (
             <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#0f172a] via-[#020617] to-black">
                 <div className="absolute inset-0 bg-[url('/noise.png')] opacity-20 mix-blend-overlay"></div>
                 {/* Stars */}
                 <div className="absolute w-[1px] h-[1px] bg-white top-1/4 left-1/4 shadow-[0_0_2px_white] opacity-60"></div>
                 <div className="absolute w-[2px] h-[2px] bg-blue-400 top-1/3 left-2/3 shadow-[0_0_4px_cyan] opacity-40"></div>
                 <div className="absolute w-[1px] h-[1px] bg-white top-2/3 left-1/3 opacity-50"></div>
                 <div className="absolute w-[2px] h-[2px] bg-purple-400 top-3/4 left-3/4 shadow-[0_0_4px_purple] opacity-30"></div>
             </div>
        )}

        {/* View Toggle */}
        <div className="absolute top-4 right-4 z-50 flex gap-2 bg-slate-900/80 p-1 rounded-lg border border-slate-800 backdrop-blur-md">
            <Button 
                variant={viewMode === 'solar' ? 'secondary' : 'ghost'} 
                size="sm" 
                onClick={() => setViewMode('solar')}
                className={cn("h-8 text-xs gap-2 transition-all", viewMode === 'solar' && "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20")}
            >
                <Orbit className="w-4 h-4" />
                Solar
            </Button>
            <Button 
                variant={viewMode === 'roadmap' ? 'secondary' : 'ghost'} 
                size="sm" 
                onClick={() => setViewMode('roadmap')}
                className={cn("h-8 text-xs gap-2 transition-all", viewMode === 'roadmap' && "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20")}
            >
                <LayoutGrid className="w-4 h-4" />
                Roadmap
            </Button>
        </div>

        <motion.div
            className="absolute top-0 left-0 origin-center z-10"
            style={{ x, y, scale }}
        >
            {/* Solar Visible Orbit Lines (Circles) */}
            {viewMode === 'solar' && Array.from({length: maxOrbit}, (_, i) => i + 1).map(i => {
                const r = 140 + (i-1)*120; // Must match calculation
                return (
                    <div 
                        key={`orbit-ring-${i}`} 
                        className="absolute rounded-full border border-blue-500/10 pointer-events-none"
                        style={{
                            width: r * 2,
                            height: r * 2,
                            left: -r,
                            top: -r,
                        }}
                    />
                );
            })}

            {/* Edges - Only for Roadmap */}
            {viewMode === 'roadmap' && (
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
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 1 }}
                            />
                        );
                    })}
                </svg>
            )}

            {/* Nodes */}
            {graphData.nodes.map((node) => {
                const pos = layout.get(node.id);
                if (!pos) return null;

                const isCore = node.positionHint === 'core';
                const isFinal = node.id === finalNodeId;
                const isCompleted = userSkills.includes(node.id);
                const isInProgress = inProgressSkills.includes(node.id);
                const isSelected = selectedSkillId === node.id;
                const isLocked = !isCompleted && !isInProgress && node.dependencies?.some(dep => !userSkills.includes(dep));

                // Solar Sizing
                const size = viewMode === 'solar'
                    ? (isFinal ? 180 : isCore ? 80 : 90) 
                    : (isFinal ? 220 : isCore ? 160 : 180);
                
                // Orbit Animation
                // Inner planets (low orbitIndex) orbit faster.
                // Period = k * r^1.5 (Kepler) or just linear factor.
                const orbitDuration = viewMode === 'solar' && pos.orbitIndex 
                    ? 40 + (pos.orbitIndex * 20) 
                    : 0;

                return (
                    <motion.div
                        key={node.id}
                        layout={viewMode === 'roadmap'} // Only use layout transition for roadmap shifts
                        className={cn(
                            "absolute flex flex-col items-center justify-center p-3 transition-all duration-300 cursor-pointer backdrop-blur-md",
                            // Shape
                            viewMode === 'solar' ? "rounded-full aspect-square text-center shadow-2xl" : "rounded-2xl h-[90px]",
                            viewMode === 'roadmap' && isCore && "h-[100px]",
                            viewMode === 'roadmap' && isFinal && "h-[120px]",

                            // Solar Specific Colors
                            viewMode === 'solar' && !isFinal && !isCore && "bg-slate-900/60 border-slate-700/50 hover:bg-slate-800/80 hover:border-blue-400/50",
                            viewMode === 'solar' && isCore && "bg-amber-900/20 border-amber-500/20",
                            viewMode === 'solar' && isFinal && "bg-orange-500/5 border-orange-500/30",

                            // Roadmap Colors
                            viewMode === 'roadmap' && isCore && "border-amber-500/30 bg-amber-950/30",
                            viewMode === 'roadmap' && isFinal && "border-purple-400/50 bg-purple-900/30",
                            viewMode === 'roadmap' && !isCore && !isFinal && "border border-slate-700 bg-slate-950/80",

                            // State Overrides
                            isSelected ? "z-50 scale-110 ring-2 ring-blue-400 bg-slate-900" : "z-10 hover:scale-105",
                            isCompleted ? "border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.1)]" :
                            isInProgress ? "border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.1)]" :
                            isLocked ? "opacity-60 grayscale-[0.5]" : ""
                        )}
                        style={{
                            // In Solar, we use transform origin to orbit.
                            // Start pos is already on the ring due to layout.
                            // But layout.x/y is static.
                            // We set x/y for initial position.
                            left: pos.x - size/2, 
                            top: pos.y - (viewMode === 'solar' ? size/2 : (isFinal ? 60 : isCore ? 50 : 45)),
                            width: size,
                            ...(viewMode === 'solar' ? { 
                                height: size,
                                // IMPORTANT: Set Origin to Center of Universe relative to this node's Top/Left
                                // Node Top/Left = pos.y - size/2, pos.x - size/2
                                // Center = 0,0
                                // Delta X = 0 - (pos.x - size/2) = -pos.x + size/2
                                // Delta Y = 0 - (pos.y - size/2) = -pos.y + size/2
                                transformOrigin: `${-pos.x + size/2}px ${-pos.y + size/2}px`
                            } : {})
                        }}
                        // Animate Rotation if Solar
                        animate={viewMode === 'solar' && !isFinal ? { rotate: 360 } : { rotate: 0 }}
                        transition={viewMode === 'solar' ? {
                            rotate: { duration: orbitDuration, repeat: Infinity, ease: "linear" }
                        } : {}}
                        
                        onClick={(e) => {
                            e.stopPropagation();
                            onSkillSelect(node.id);
                        }}
                    >
                        {/* Wrapper to Counter-Rotate Content so it stays upright */}
                        <motion.div 
                            className="flex flex-col items-center justify-center w-full h-full"
                            animate={viewMode === 'solar' && !isFinal ? { rotate: -360 } : { rotate: 0 }}
                            transition={viewMode === 'solar' ? {
                                rotate: { duration: orbitDuration, repeat: Infinity, ease: "linear" }
                            } : {}}
                        >
                            {/* Sun Glow */}
                            {viewMode === 'solar' && isFinal && (
                                <>
                                    <div className="absolute inset-0 rounded-full bg-orange-500/20 blur-2xl animate-pulse"></div>
                                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-orange-400/10 to-purple-500/10"></div>
                                </>
                            )}
                            
                            {/* Final Trophy (Roadmap) */}
                            {viewMode === 'roadmap' && isFinal && (
                                <div className="absolute -top-10 flex flex-col items-center animate-bounce-slow">
                                    <Trophy className="w-10 h-10 text-purple-400 drop-shadow-[0_0_15px_rgba(168,85,247,0.8)]" />
                                </div>
                            )}

                            <div className="text-[9px] uppercase font-black tracking-[0.2em] mb-1 opacity-60" style={{ color: isCore ? '#FCD34D' : isFinal ? (viewMode === 'solar' ? '#FDBA74' : '#C084FC') : '#94A3B8' }}>
                                {node.category}
                            </div>
                            
                            <div className={cn("font-bold leading-tight relative z-10", 
                                isCore ? "text-lg text-amber-100" : isFinal ? "text-xl text-white" : "text-sm text-slate-200",
                                viewMode === 'solar' && "text-xs"
                            )}>
                                {node.label}
                            </div>

                            {isLocked && (
                                <div className="absolute -bottom-2 bg-slate-950 rounded-full p-1 border border-slate-800 shadow-xl z-20">
                                    <Lock className="w-3 h-3 text-slate-600" />
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                );
            })}
        </motion.div>
    </div>
  );
};