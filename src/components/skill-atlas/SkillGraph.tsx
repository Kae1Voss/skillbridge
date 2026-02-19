"use client";

import { useRef, useEffect, useState, useMemo } from "react";
import { motion, useMotionValue, animate, AnimatePresence } from "framer-motion";
import { AtlasGraph, computeWorldLayout, computeClusterDetailLayout, AtlasCluster } from "@/lib/atlas-service";
import { SkillCard } from "./SkillCard";
import { ClusterIsland } from "./ClusterIsland";
import { ZoomIn, ZoomOut, Globe2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SkillGraphProps {
  graphData: AtlasGraph;
  onSkillSelect: (skillId: string) => void;
  selectedSkillId?: string | null;
}

export const SkillGraph = ({ graphData, onSkillSelect, selectedSkillId }: SkillGraphProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Navigation State
  const [viewMode, setViewMode] = useState<'world' | 'cluster'>('world');
  const [layoutGraph, setLayoutGraph] = useState<AtlasGraph | null>(null);
  const [worldLayout, setWorldLayout] = useState<{ clusters: AtlasCluster[], edges: any[] } | null>(null);
  const lastGraphStructure = useRef<string>("");

  // Viewport State
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(0.6);
  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  // 1. Initial World Layout
  useEffect(() => {
    if (graphData.nodes.length > 0) {
      const world = computeWorldLayout(graphData);
      setWorldLayout(world);
      
      const currentStructure = graphData.nodes.map(n => n.id).sort().join(",");
      // Initial Center on World Map
      if (containerRef.current && world.clusters.length > 0 && currentStructure !== lastGraphStructure.current) {
          lastGraphStructure.current = currentStructure;
          const root = world.clusters[0];
          animate(x, (containerRef.current.offsetWidth * 0.2) - (root.x * 0.6), { duration: 1.5 });
          animate(y, (containerRef.current.offsetHeight / 2) - (root.y * 0.6), { duration: 1.5 });
      }
    }
  }, [graphData]);

  // 2. Cluster Entry
  const enterCluster = (clusterId: string) => {
    const detail = computeClusterDetailLayout(graphData, clusterId);
    setLayoutGraph(detail);
    setViewMode('cluster');
    
    if (containerRef.current && detail.nodes.length > 0) {
        const root = detail.nodes[0];
        animate(x, (containerRef.current.offsetWidth * 0.2) - (root.x! * 0.8), { duration: 1 });
        animate(y, (containerRef.current.offsetHeight / 2) - (root.y! * 0.8), { duration: 1 });
        animate(scale, 0.8, { duration: 1 });
    }
  };

  const backToWorld = () => {
    setViewMode('world');
    onSkillSelect("");
    animate(scale, 0.6, { duration: 1 });
  };

  const tidyUp = () => {
    if (viewMode === 'world') {
      setWorldLayout(computeWorldLayout(graphData));
    } else if (layoutGraph?.nodes[0]?.cluster_label) {
      setLayoutGraph(computeClusterDetailLayout(graphData, layoutGraph.nodes[0].cluster_label));
    }
  };

  const onNodeDrag = (nodeId: string, newX: number, newY: number) => {
    if (!layoutGraph) return;
    setLayoutGraph({
      ...layoutGraph,
      nodes: layoutGraph.nodes.map(n => n.id === nodeId ? { ...n, x: newX, y: newY } : n)
    });
  };

  const onClusterDrag = (clusterId: string, newX: number, newY: number) => {
    if (!worldLayout) return;
    setWorldLayout({
      ...worldLayout,
      clusters: worldLayout.clusters.map(c => c.id === clusterId ? { ...c, x: newX, y: newY } : c)
    });
  };

  // Prevent browser zoom globally when on this page
  useEffect(() => {
    const handleGlobalWheel = (e: WheelEvent) => {
      if (e.ctrlKey && containerRef.current?.contains(e.target as Node)) {
        e.preventDefault();
      }
    };

    window.addEventListener('wheel', handleGlobalWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleGlobalWheel);
  }, []);

  return (
    <div 
        ref={containerRef} 
        className="relative w-full h-full bg-[#0a0a0a] overflow-hidden cursor-default touch-none select-none"
        onWheel={(e) => { 
            if (e.ctrlKey) {
                // Custom zoom logic
                scale.set(Math.min(Math.max(scale.get() - e.deltaY * 0.001, 0.15), 2.5));
            }
        }}
        onPointerDown={(e) => { if (e.button === 1) { isDragging.current = true; lastMousePos.current = { x: e.clientX, y: e.clientY }; if (containerRef.current) containerRef.current.style.cursor = "grabbing"; } }}
        onPointerMove={(e) => { if (!isDragging.current) return; x.set(x.get() + (e.clientX - lastMousePos.current.x)); y.set(y.get() + (e.clientY - lastMousePos.current.y)); lastMousePos.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={(e) => { if (e.button === 1) { isDragging.current = false; if (containerRef.current) containerRef.current.style.cursor = "default"; } }}
        onContextMenu={(e) => e.preventDefault()}
    >
        {/* Background Layer (Moved inside panned area for n8n feel) */}
        <motion.div 
            className="absolute inset-0 pointer-events-none opacity-[0.08]" 
            style={{ 
                x, y, scale,
                backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', 
                backgroundSize: '32px 32px',
                width: '10000px', // Large enough to cover panning
                height: '10000px',
                left: '-5000px',
                top: '-5000px'
            }} 
        />

        {/* View Controls */}
        <div className="absolute bottom-8 right-8 z-50 flex gap-2">
            <div className="flex gap-1 p-1 bg-[#1a1a1a]/80 backdrop-blur-md border border-white/10 rounded-xl shadow-2xl">
                <Button variant="ghost" size="icon" onClick={tidyUp} title="Tidy Up Layout" className="h-9 w-9 text-slate-400 hover:bg-white/5 hover:text-white transition-colors">
                    <Wand2 className="w-4.5 h-4.5" />
                </Button>
            </div>
            {viewMode === 'cluster' && (
                <Button onClick={backToWorld} className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl gap-2 font-bold px-6 shadow-2xl transition-all">
                    <Globe2 className="w-4 h-4" /> Back to World Map
                </Button>
            )}
            <div className="flex gap-1 p-1 bg-[#1a1a1a]/80 backdrop-blur-md border border-white/10 rounded-xl shadow-2xl">
                <Button variant="ghost" size="icon" onClick={() => scale.set(Math.min(scale.get() + 0.2, 2.5))} className="h-9 w-9 text-slate-400 hover:bg-white/5 hover:text-white transition-colors"><ZoomIn className="w-4.5 h-4.5" /></Button>
                <Button variant="ghost" size="icon" onClick={() => scale.set(Math.max(scale.get() - 0.2, 0.2))} className="h-9 w-9 text-slate-400 hover:bg-white/5 hover:text-white transition-colors"><ZoomOut className="w-4.5 h-4.5" /></Button>
            </div>
        </div>

        <motion.div className="absolute top-0 left-0" style={{ x, y, scale }}>
            <AnimatePresence mode="wait">
                {viewMode === 'world' ? (
                    <motion.div key="world" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        {/* World Edges Layer */}
                        <svg className="absolute overflow-visible pointer-events-none" style={{ width: 1, height: 1 }}>
                            {worldLayout?.edges.map(edge => {
                                const s = worldLayout.clusters.find(c => c.id === edge.source);
                                const e = worldLayout.clusters.find(c => c.id === edge.target);
                                if (!s || !e) return null;
                                const midX = s.x + (e.x - s.x) / 2;
                                return (
                                    <path key={edge.id} d={`M ${s.x + 150} ${s.y} L ${midX} ${s.y} L ${midX} ${e.y} L ${e.x - 150} ${e.y}`} stroke="#222" strokeWidth="2" fill="none" />
                                );
                            })}
                        </svg>
                        {/* World Clusters Layer */}
                        {worldLayout?.clusters.map(cluster => (
                            <ClusterIsland key={cluster.id} cluster={cluster} onClick={() => enterCluster(cluster.id)} onDrag={onClusterDrag} />
                        ))}
                    </motion.div>
                ) : (
                    <motion.div key="detail" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        {/* Local Edges Layer */}
                        <svg className="absolute overflow-visible pointer-events-none" style={{ width: 1, height: 1 }}>
                            {layoutGraph?.edges.map(edge => {
                                const s = layoutGraph.nodes.find(n => n.id === edge.source);
                                const e = layoutGraph.nodes.find(n => n.id === edge.target);
                                if (!s || !e) return null;
                                const midX = s.x! + (e.x! - s.x!) / 2;
                                const isCompleted = s.status === 'completed';
                                return (
                                    <g key={edge.id}>
                                        <path d={`M ${s.x! + 140} ${s.y!} L ${midX} ${s.y!} L ${midX} ${e.y!} L ${e.x! - 140} ${e.y!}`} stroke={isCompleted ? "#10b981" : "#222"} strokeWidth="1.5" fill="none" />
                                        <circle cx={s.x! + 140} cy={s.y!} r="2.5" fill={isCompleted ? "#10b981" : "#333"} />
                                        <circle cx={e.x! - 140} cy={e.y!} r="2.5" fill={isCompleted ? "#10b981" : "#333"} />
                                    </g>
                                );
                            })}
                        </svg>
                        {/* Local Nodes Layer */}
                        {layoutGraph?.nodes.map(node => (
                            <SkillCard key={node.id} node={node} isSelected={selectedSkillId === node.id} onClick={() => onSkillSelect(node.id)} onDrag={onNodeDrag} />
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    </div>
  );
};

