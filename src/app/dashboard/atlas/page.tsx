"use client";

import { useEffect, useState, useCallback } from "react";
import { SkillGraph } from "@/components/skill-atlas/SkillGraph";
import { CoursePanel } from "@/components/skill-atlas/CoursePanel";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { generateSkillGenome, SkillGraphData } from '@/lib/skill-genome';
import { ExperienceLevel } from "@/components/skill-atlas/OnboardingWizard";
import { useAuth } from "@/components/auth-provider";
import { getProfile } from "@/lib/profile-service";
import { getUserSkills, updateUserSkill } from "@/lib/user-data";

export default function AtlasPage() {
  const router = useRouter();
  const { user } = useAuth();
  
  const [goal, setGoal] = useState<string | null>(null);
  const [userSkills, setUserSkills] = useState<string[]>([]); // Completed IDs
  const [inProgressSkills, setInProgressSkills] = useState<string[]>([]); // In Progress IDs
  const [graphData, setGraphData] = useState<SkillGraphData>({ nodes: [], edges: [], mainRole: "" });
  const [loading, setLoading] = useState(true); // Start loading
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [specialization, setSpecialization] = useState<string | null>(null);

  // Hoisted fetchSkills function
  const fetchSkills = useCallback(async (
    occupationTitle: string,
    specialization?: string,
    experience?: ExperienceLevel
  ) => {
    setLoading(true);
    try {
      const data = await generateSkillGenome(occupationTitle, specialization, experience);
      setGraphData(data);
      // Cache graph only
      localStorage.setItem("skillbridge_graph_data", JSON.stringify(data));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load state from DB
  useEffect(() => {
    async function init() {
        if (!user) return;

        try {
            const [profile, dbSkills] = await Promise.all([
                getProfile(user.id),
                getUserSkills(user.id)
            ]);
            
            if (!profile || !profile.occupation) {
                router.push("/onboarding");
                return;
            }

            setGoal(profile.occupation);
            if (profile.specialization) setSpecialization(profile.specialization);

            // Parse DB Skills
            const completed = dbSkills.filter(s => s.status === 'completed').map(s => s.skill_id);
            const inProgress = dbSkills.filter(s => s.status === 'in-progress').map(s => s.skill_id);
            setUserSkills(completed);
            setInProgressSkills(inProgress);

            // Load Graph
            const savedGraphData = JSON.parse(localStorage.getItem("skillbridge_graph_data") || "null");
            
            if (savedGraphData && savedGraphData.mainRole.toLowerCase().includes(profile.occupation.toLowerCase())) {
                setGraphData(savedGraphData);
                setLoading(false);
            } else {
                fetchSkills(profile.occupation, profile.specialization || undefined, profile.experience_level || undefined);
            }

        } catch (error) {
            console.error("Failed to load profile", error);
        }
    }

    init();
  }, [user, router, fetchSkills]);

  const handleUpdateSkillStatus = async (skillId: string, status: 'not-started' | 'in-progress' | 'completed') => {
    if (!user) return;

    // Optimistic UI Update
    let newUserSkills = [...userSkills];
    let newInProgressSkills = [...inProgressSkills];

    if (status === 'completed') {
      if (!newUserSkills.includes(skillId)) newUserSkills.push(skillId);
      newInProgressSkills = newInProgressSkills.filter(id => id !== skillId);
    } else if (status === 'in-progress') {
      if (!newInProgressSkills.includes(skillId)) newInProgressSkills.push(skillId);
      newUserSkills = newUserSkills.filter(id => id !== skillId);
    } else {
      newUserSkills = newUserSkills.filter(id => id !== skillId);
      newInProgressSkills = newInProgressSkills.filter(id => id !== skillId);
    }

    setUserSkills(newUserSkills);
    setInProgressSkills(newInProgressSkills);

    // Persist to DB
    await updateUserSkill(user.id, skillId, status);
  };

  const handleRegenerate = () => {
      if(goal) fetchSkills(goal, specialization || undefined);
  }

  // Find selected node object
  const selectedNode = graphData.nodes.find(n => n.id === selectedSkillId) || null;
  
  const isSelectedNodeLocked = selectedNode
      ? !userSkills.includes(selectedNode.id) &&
        !inProgressSkills.includes(selectedNode.id) &&
        selectedNode.dependencies?.some(dep => !userSkills.includes(dep))
      : false;

  if (loading && !graphData.nodes.length) {
       return (
           <div className="h-full flex flex-col items-center justify-center">
               <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
               <p className="text-slate-400 animate-pulse">Consulting the Oracle...</p>
           </div>
       );
  }
  
  // If not loading and no goal (should have redirected, but just in case)
  if (!goal) return null;

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
       <div className="flex justify-between items-center mb-6">
           <div>
               <h1 className="text-3xl font-bold text-white tracking-tight">Skill Atlas</h1>
               <p className="text-slate-400">Interactive dependency map for <span className="text-blue-400">{specialization} {goal}</span></p>
           </div>
           <Button variant="outline" size="sm" onClick={handleRegenerate} disabled={loading} className="border-slate-800 bg-slate-900 text-slate-400 hover:text-white">
               {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <RefreshCw className="w-4 h-4 mr-2" />}
               Regenerate Map
           </Button>
       </div>

       <div className="flex-1 bg-slate-900/50 border border-slate-800 rounded-3xl overflow-hidden relative shadow-2xl">
            {loading ? (
                 <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm z-50">
                     <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
                     <p className="text-slate-400 animate-pulse">Consulting the Oracle...</p>
                 </div>
            ) : (
                <SkillGraph 
                    graphData={graphData}
                    userSkills={userSkills}
                    inProgressSkills={inProgressSkills}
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
            ? userSkills.includes(selectedNode.id) ? 'completed' 
            : inProgressSkills.includes(selectedNode.id) ? 'in-progress' 
            : 'not-started'
            : 'not-started'
        }
        onUpdateStatus={(status) => selectedNode && handleUpdateSkillStatus(selectedNode.id, status)}
       />
    </div>
  );
}
