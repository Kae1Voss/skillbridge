"use client";

import { useEffect, useState, useCallback } from "react";
import { SkillGraph } from "@/components/skill-atlas/SkillGraph";
import { CoursePanel } from "@/components/skill-atlas/CoursePanel";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, LayoutGrid } from "lucide-react";
import { useRouter } from "next/navigation";
import { fetchAtlasGraph, AtlasGraph } from '@/lib/atlas-service';
import { useAuth } from "@/components/auth-provider";
import { getProfile } from "@/lib/profile-service";
import { updateUserSkill } from "@/lib/user-data";
import { supabase } from "@/lib/supabase";
import { motion } from "framer-motion";

export default function AtlasPage() {
  const router = useRouter();
  const { user } = useAuth();
  
  const [goal, setGoal] = useState<string | null>(null);
  const [specialization, setSpecialization] = useState<string | null>(null);
  const [graphData, setGraphData] = useState<AtlasGraph>({ nodes: [], edges: [], clusters: [] });
  const [loading, setLoading] = useState(true);
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);

  const fetchSkills = useCallback(async (occupationSlug: string, occupationTitle?: string) => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const data = await fetchAtlasGraph(occupationSlug, occupationTitle, session?.access_token);
      setGraphData(data);
    } catch (err) {
      console.error("Failed to fetch atlas graph:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function init() {
        if (!user) return;
        try {
            const profile = await getProfile(user.id);
            if (!profile || !profile.occupation) {
                router.push("/onboarding");
                return;
            }
            setGoal(profile.occupation);
            if (profile.specialization) setSpecialization(profile.specialization);
            const slug = profile.occupation.toLowerCase().replace(/\s+/g, '-');
            fetchSkills(slug, profile.occupation);
        } catch (error) {
            console.error("Failed to load profile", error);
            setLoading(false);
        }
    }
    init();
  }, [user, router, fetchSkills]);

  const handleUpdateSkillStatus = async (skillId: string, status: 'not-started' | 'in-progress' | 'completed') => {
    if (!user) return;
    setGraphData(prev => ({
        ...prev,
        nodes: prev.nodes.map(n => n.id === skillId ? { ...n, status: (status === 'completed' ? 'completed' : status === 'in-progress' ? 'in-progress' : 'unlocked') as any } : n)
    }));

    let dbStatus = status === 'completed' ? 'completed' : status === 'in-progress' ? 'in-progress' : 'unlocked';
    await updateUserSkill(user.id, skillId, dbStatus as any);
    
    if (status === 'completed' && goal) {
        const slug = goal.toLowerCase().replace(/\s+/g, '-');
        fetchSkills(slug, goal);
    }
  };

  const handleRegenerate = () => {
      if(goal) {
          const slug = goal.toLowerCase().replace(/\s+/g, '-');
          fetchSkills(slug, goal);
      }
  }

  const selectedNode = graphData.nodes.find(n => n.id === selectedSkillId) || null;
  const isSelectedNodeLocked = selectedNode ? selectedNode.status === 'locked' : false;

  if (loading && !graphData.nodes.length) {
       return (
           <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-950">
               <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
               <p className="text-slate-400 animate-pulse font-medium tracking-widest uppercase text-xs">Initializing Neural Map...</p>
           </div>
       );
  }
  
  if (!goal) return null;

  const totalSkills = graphData.nodes.length;
  const completedSkills = graphData.nodes.filter(n => n.status === 'completed').length;
  const progressPercent = totalSkills > 0 ? Math.round((completedSkills / totalSkills) * 100) : 0;

  return (
    <div className="fixed inset-0 left-[280px] bg-[#020617] z-0 font-sans">
       {/* Floating Header */}
       <div className="absolute top-8 left-8 right-8 z-50 pointer-events-none flex justify-between items-start">
           <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-5 rounded-[1.5rem] shadow-2xl pointer-events-auto flex items-center gap-5 min-w-[400px]">
               <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20">
                   <LayoutGrid className="w-6 h-6 text-blue-400" />
               </div>
               <div className="flex-1">
                   <h1 className="text-base font-black text-white uppercase tracking-wider mb-1">{goal}</h1>
                   <div className="flex items-center gap-3">
                       <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                           <motion.div 
                                className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                                initial={{ width: 0 }}
                                animate={{ width: `${progressPercent}%` }}
                                transition={{ duration: 1, ease: "easeOut" }}
                           />
                       </div>
                       <span className="text-[10px] font-black text-blue-400 tabular-nums">{progressPercent}%</span>
                   </div>
               </div>
           </div>

           <div className="flex gap-2 pointer-events-auto">
               <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleRegenerate} 
                    disabled={loading} 
                    className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 text-slate-400 hover:text-white rounded-xl h-12 px-6 font-bold uppercase tracking-widest text-[10px]"
                >
                   {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RefreshCw className="w-4 h-4 mr-2" />}
                   Sync Neural Map
               </Button>
           </div>
       </div>

       {/* Immersive Graph */}
       <div className="w-full h-full">
            {loading ? (
                 <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/50 backdrop-blur-sm z-40">
                     <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
                 </div>
            ) : (
                <SkillGraph 
                    graphData={graphData}
                    onSkillSelect={(skillId) => setSelectedSkillId(skillId)}
                    selectedSkillId={selectedSkillId}
                />
            )}
       </div>

       <CoursePanel 
        skill={selectedNode} 
        occupation={goal}
        specialization={specialization}
        isOpen={!!selectedNode} 
        isLocked={isSelectedNodeLocked}
        onClose={() => setSelectedSkillId(null)}
        status={
            selectedNode 
            ? (selectedNode.status === 'completed' ? 'completed' : selectedNode.status === 'in-progress' ? 'in-progress' : 'not-started')
            : 'not-started'
        }
        onUpdateStatus={(status) => selectedNode && handleUpdateSkillStatus(selectedNode.id, status)}
       />
    </div>
  );
}
