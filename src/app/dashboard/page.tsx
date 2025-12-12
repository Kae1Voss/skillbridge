"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Trophy, Zap, Target, PlayCircle, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useTransition } from "@/components/transition-provider";
import { useAuth } from "@/components/auth-provider";
import { getProfile, Profile, getWeeklyLeaderboard, LeaderboardEntry } from "@/lib/profile-service";
import { getUserSkills, updateUserSkill } from "@/lib/user-data";
import { SkillGraphData, SkillNode } from "@/lib/skill-genome";

export default function DashboardOverview() {
  const { endWarp } = useTransition();
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
      completed: 0,
      inProgress: 0,
      total: 0,
      xp: 0
  });
  const [recommendations, setRecommendations] = useState<SkillNode[]>([]);
  const [leaderboard, setLeaderboard] = useState<(LeaderboardEntry & { rank: number; highlight?: boolean })[]>([]);

  useEffect(() => {
    endWarp();
    
    async function loadData() {
        if (!user) return;
        
        try {
            // 1. Fetch Profile, Skills, and Leaderboard in parallel
            const [profileData, dbSkills, leaderboardData] = await Promise.all([
                getProfile(user.id),
                getUserSkills(user.id),
                getWeeklyLeaderboard()
            ]);
            setProfile(profileData);

            // Process Leaderboard
            let processedLeaderboard = leaderboardData.map((entry, index) => ({
                ...entry,
                rank: index + 1,
                highlight: entry.user_id === user.id
            }));

            // Check if user is in leaderboard
            const userInLeaderboard = processedLeaderboard.find(e => e.user_id === user.id);
            
            if (!userInLeaderboard && profileData) {
                // Calculate local weekly XP
                const sevenDaysAgo = new Date();
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
                
                const myWeeklyXp = dbSkills.reduce((acc, skill) => {
                    const updatedAt = skill.updated_at ? new Date(skill.updated_at) : new Date(0);
                    if (updatedAt > sevenDaysAgo) {
                         return acc + (skill.status === 'completed' ? 100 : 20);
                    }
                    return acc;
                }, 0);

                processedLeaderboard.push({
                    user_id: user.id,
                    full_name: profileData.full_name || "You",
                    avatar_url: profileData.avatar_url,
                    weekly_xp: myWeeklyXp,
                    rank: -1, // Indicates outside top list
                    highlight: true
                });
            }
            
            // Limit to top 5 for display, but ensure user is visible if they are in the list
            // If user is rank 50, we probably just want to show Top 3 + User.
            // Let's show Top 4 + User if User is not in Top 4.
            
            let displayList = processedLeaderboard.slice(0, 5);
            const userEntry = processedLeaderboard.find(e => e.highlight);
            
            if (userEntry && !displayList.find(e => e.user_id === userEntry.user_id)) {
                displayList.push(userEntry);
            }
            
            setLeaderboard(displayList);


            // 2. Load Graph Data (Cached)
            const savedGraphData: SkillGraphData | null = JSON.parse(localStorage.getItem("skillbridge_graph_data") || "null");

            if (savedGraphData) {
                const completedSkills = dbSkills.filter(s => s.status === 'completed').map(s => s.skill_id);
                const inProgressSkills = dbSkills.filter(s => s.status === 'in-progress').map(s => s.skill_id);
                
                const completed = completedSkills.length;
                const inProgress = inProgressSkills.length;
                const total = savedGraphData.nodes.length;
                const xp = (completed * 100) + (inProgress * 20);
                
                setStats({ completed, inProgress, total, xp });

                // 3. Calculate Recommendations
                // Logic: Find nodes that are NOT completed/in-progress BUT have all dependencies met.
                const recs = savedGraphData.nodes.filter(node => {
                    if (completedSkills.includes(node.id) || inProgressSkills.includes(node.id)) return false;
                    
                    // Check dependencies
                    if (!node.dependencies || node.dependencies.length === 0) return true; // Roots are unlocked
                    return node.dependencies.every(depId => completedSkills.includes(depId));
                }).slice(0, 3); // Take top 3

                setRecommendations(recs);
            }
        } catch(e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }

    loadData();
  }, [endWarp, user]);

  const handleQuickAction = async (nodeId: string, action: 'start' | 'complete') => {
      if(!user) return;
      
      // Update UI optimistically
      setRecommendations(prev => prev.filter(n => n.id !== nodeId));
      
      const newStatus = action === 'start' ? 'in-progress' : 'completed';
      await updateUserSkill(user.id, nodeId, newStatus);
      
      // Refresh logic would ideally go here, or we use a context
      // For now, simple alert or reload
      window.location.reload(); 
  };

  if (loading) {
      return (
          <div className="flex items-center justify-center h-[50vh]">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          </div>
      );
  }

  if (!profile || !profile.occupation) {
      return (
          <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-6 animate-in fade-in">
              <div className="p-6 rounded-full bg-slate-900/50 border border-slate-800">
                  <Target className="w-12 h-12 text-slate-500" />
              </div>
              <h2 className="text-2xl font-bold text-white">No active career goal.</h2>
              <p className="text-slate-400 max-w-md">You haven&apos;t set a target occupation yet. Start your journey to generate a personalized skill map.</p>
              <Link href="/onboarding">
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-500 text-white">
                      Start New Path <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
              </Link>
          </div>
      );
  }

  const progressPercent = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
  const goal = profile.occupation;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       {/* Welcome Banner */}
       <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-900/40 via-purple-900/20 to-slate-900 border border-blue-500/20 p-8 md:p-12">
           <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
               <Trophy className="w-64 h-64 text-white" />
           </div>
           
           <div className="relative z-10 max-w-2xl space-y-4">
               <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider">
                   <Zap className="w-3 h-3" /> Daily Briefing
               </div>
               <h1 className="text-4xl font-black text-white tracking-tight">
                   Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">{profile.full_name || "Traveler"}</span>.
               </h1>
               <p className="text-lg text-slate-300 leading-relaxed">
                   You are currently <strong className="text-white">{progressPercent}%</strong> of the way to becoming a <strong className="text-white">{goal}</strong>. 
                   Your momentum is building.
               </p>
               <div className="pt-4 flex gap-4">
                   <Link href="/dashboard/atlas">
                       <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-200 font-bold">
                           Continue Learning <ArrowRight className="ml-2 w-4 h-4" />
                       </Button>
                   </Link>
               </div>
           </div>
       </div>

       {/* Stats Grid */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
           {[
               { label: "Total XP", value: stats.xp.toLocaleString(), icon: Trophy, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" },
               { label: "Skills Mastered", value: stats.completed, icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
               { label: "In Progress", value: stats.inProgress, icon: PlayCircle, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
               { label: "Current Streak", value: "3 Days", icon: Zap, color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20" },
           ].map((stat, i) => (
               <div key={i} className={`p-6 rounded-2xl bg-slate-900/50 border ${stat.border} flex items-center gap-4`}>
                   <div className={`p-3 rounded-xl ${stat.bg}`}>
                       <stat.icon className={`w-6 h-6 ${stat.color}`} />
                   </div>
                   <div>
                       <div className="text-2xl font-bold text-white">{stat.value}</div>
                       <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">{stat.label}</div>
                   </div>
               </div>
           ))}
       </div>

       {/* Recent Activity / Recommendations */}
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 space-y-6">
               <div className="flex items-center justify-between">
                   <h3 className="text-xl font-bold text-white">Recommended Actions</h3>
               </div>
               <div className="space-y-4">
                   {recommendations.length > 0 ? recommendations.map((node) => (
                       <div key={node.id} className="group p-4 rounded-xl bg-slate-900/30 border border-slate-800 hover:border-slate-700 transition-all flex items-center gap-4">
                           <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center text-slate-500 group-hover:text-blue-400 transition-colors">
                               <PlayCircle className="w-6 h-6" />
                           </div>
                           <div className="flex-1">
                               <h4 className="font-bold text-white group-hover:text-blue-400 transition-colors">{node.label}</h4>
                               <p className="text-sm text-slate-500 line-clamp-1">{node.description}</p>
                           </div>
                           <div className="flex gap-2">
                               <Button size="sm" variant="secondary" onClick={() => handleQuickAction(node.id, 'start')}>
                                   Start
                               </Button>
                               <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500" onClick={() => handleQuickAction(node.id, 'complete')}>
                                   Complete (+100 XP)
                               </Button>
                           </div>
                       </div>
                   )) : (
                       <div className="p-8 text-center border border-dashed border-slate-800 rounded-xl text-slate-500">
                           <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                           <p>All unlocked skills completed! Check the Atlas for more.</p>
                       </div>
                   )}
               </div>
           </div>

           <div className="space-y-6">
                <div className="flex items-center justify-between">
                   <h3 className="text-xl font-bold text-white">Weekly Leaderboard</h3>
               </div>
               <div className="p-6 rounded-2xl bg-slate-900/30 border border-slate-800 space-y-6">
                   {leaderboard.length > 0 ? leaderboard.map((user, i) => (
                       <div key={i} className={`flex items-center gap-3 ${user.highlight ? "bg-white/5 -mx-2 px-2 py-2 rounded-lg" : ""}`}>
                           <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${user.rank > 0 && user.rank <= 3 ? "bg-amber-500 text-slate-900" : "bg-slate-800 text-slate-500"}`}>
                               {user.rank > 0 ? user.rank : "-"}
                           </div>
                           <div className="flex-1">
                               <div className={`font-bold ${user.highlight ? "text-white" : "text-slate-400"}`}>
                                   {user.highlight ? "You" : user.full_name || "Anonymous"}
                               </div>
                           </div>
                           <div className="text-sm font-mono text-slate-500">{user.weekly_xp.toLocaleString()} XP</div>
                       </div>
                   )) : (
                       <div className="text-center text-slate-500 py-4">
                           No activity this week yet. Be the first!
                       </div>
                   )}
               </div>
           </div>
       </div>
    </div>
  );
}