"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, ExternalLink, X, CheckCircle2, Circle, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { SkillNode } from '@/lib/skill-genome';
import { useAuth } from "@/components/auth-provider";
import { saveLearningResource, getLearningResources } from "@/lib/user-data";

interface Course {
  id: number;
  title: string;
  description: string;
  platform?: string;
  url?: string;
}

interface CoursePanelProps {
  skill: SkillNode | null;
  occupation: string | null;
  specialization?: string | null;
  isOpen: boolean;
  isLocked?: boolean;
  onClose: () => void;
  status?: 'not-started' | 'in-progress' | 'completed';
  onUpdateStatus?: (status: 'not-started' | 'in-progress' | 'completed') => void;
}

export const CoursePanel = ({ skill, occupation, specialization, isOpen, isLocked = false, onClose, status = 'not-started', onUpdateStatus }: CoursePanelProps) => {
  const { user, session } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCourses, setShowCourses] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load existing saved courses for this skill
  useEffect(() => {
      if (isOpen && user && skill) {
          getLearningResources(user.id).then(resources => {
              const relevant = resources.filter(r => r.skill_id === skill.id);
              if (relevant.length > 0) {
                  setCourses(relevant.map((r, i) => ({
                      id: i,
                      title: r.title,
                      description: "Saved Resource",
                      platform: r.provider,
                      url: r.url
                  })));
                  setShowCourses(true);
              }
          });
      }
  }, [isOpen, user, skill]);

  const handleClose = () => {
    setCourses([]);
    setShowCourses(false);
    setError(null);
    onClose();
  }

  const fetchCourses = () => {
    if (skill && occupation && user) {
      setLoading(true);
      setShowCourses(true);
      setError(null);
      
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (session?.access_token) {
        headers['Authorization'] = `Bearer ${session.access_token}`;
      }
      
      fetch('/api/gemini', {
        method: 'POST',
        headers,
        body: JSON.stringify({ skill: skill.label, occupation, specialization }),
      })
      .then(async res => {
          if (!res.ok) {
             const data = await res.json();
             throw new Error(data.message || data.error || "Failed to fetch courses");
          }
          return res.json();
      })
      .then(async data => {
        if (data.courses) {
          const newCourses = data.courses.map((c: Omit<Course, 'id'>, i: number) => ({ ...c, id: i }));
          setCourses(newCourses);
          
          // Persist to DB automatically
          for (const c of newCourses) {
              await saveLearningResource(user.id, {
                  skill_id: skill.id,
                  title: c.title,
                  url: c.url || `https://www.google.com/search?q=${encodeURIComponent(c.platform + " " + c.title)}`,
                  provider: c.platform || "Web",
                  type: "course"
              });
          }
        }
      })
      .catch(err => {
          console.error(err);
          setError(err.message);
      })
      .finally(() => setLoading(false));
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop - Invisible but catches clicks */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-40 bg-transparent" 
          />
          
          {/* Glass Panel */}
          <motion.div
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-4 top-24 bottom-8 w-full sm:w-[450px] bg-slate-900/90 backdrop-blur-2xl border border-slate-700/50 shadow-2xl z-50 rounded-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-700/50 bg-slate-900/50 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-bold text-white">{skill?.label}</h2>
                  <p className="text-slate-400 text-xs uppercase tracking-wider font-medium mt-1">Skill Analysis & Resources</p>
                </div>
                <Button variant="ghost" size="icon" onClick={handleClose} className="text-slate-400 hover:text-white hover:bg-slate-800">
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              {/* Description */}
              {skill?.description && (
                  <p className="text-sm text-slate-300 leading-relaxed bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
                      {skill.description}
                  </p>
              )}

              {/* Status Controls */}
              {isLocked ? (
                  <div className="flex gap-2 p-3 bg-slate-950/50 rounded-lg border border-slate-800 items-center justify-center text-slate-500">
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="text-xs font-medium">Complete prerequisites to unlock</span>
                  </div>
              ) : (
                  <div className="flex gap-2 p-1 bg-slate-800/80 rounded-lg">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className={cn(
                            "flex-1 text-xs h-8 hover:bg-slate-700 hover:text-white transition-all",
                            status === 'not-started' && "bg-slate-700 text-white shadow-sm"
                        )}
                        onClick={() => onUpdateStatus?.('not-started')}
                      >
                          <Circle className="w-3 h-3 mr-2" />
                          To Do
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className={cn(
                            "flex-1 text-xs h-8 hover:bg-blue-900/40 hover:text-blue-200 transition-all",
                            status === 'in-progress' && "bg-blue-600 text-white shadow-sm hover:bg-blue-600 hover:text-white"
                        )}
                        onClick={() => onUpdateStatus?.('in-progress')}
                      >
                          <Clock className="w-3 h-3 mr-2" />
                          In Progress
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className={cn(
                            "flex-1 text-xs h-8 hover:bg-emerald-900/40 hover:text-emerald-200 transition-all",
                            status === 'completed' && "bg-emerald-600 text-white shadow-sm hover:bg-emerald-600 hover:text-white"
                        )}
                        onClick={() => onUpdateStatus?.('completed')}
                      >
                          <CheckCircle2 className="w-3 h-3 mr-2" />
                          Done
                      </Button>
                  </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
              {!showCourses && !error ? (
                 <div className="flex flex-col items-center justify-center h-full text-center space-y-4 p-8 opacity-80">
                    <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                        <ExternalLink className="w-8 h-8 text-blue-400" />
                    </div>
                    <div>
                        <h3 className="text-slate-200 font-semibold mb-1">Find Learning Resources</h3>
                        <p className="text-slate-400 text-xs">Generate a personalized list of courses and tutorials for this skill using AI.</p>
                    </div>
                    <Button disabled={isLocked} onClick={fetchCourses} className="w-full bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 disabled:cursor-not-allowed">
                        {isLocked ? "Locked" : "Generate Learning Path"}
                    </Button>
                 </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4 p-8">
                     <div className="w-16 h-16 rounded-full bg-red-900/20 flex items-center justify-center border border-red-800">
                        <X className="w-8 h-8 text-red-500" />
                    </div>
                    <div>
                        <h3 className="text-red-400 font-semibold mb-1">Generation Failed</h3>
                        <p className="text-slate-400 text-sm">{error}</p>
                    </div>
                     <Button onClick={handleClose} variant="secondary" className="mt-4">Close</Button>
                </div>
              ) : loading ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                  <p className="text-sm animate-pulse">Scanning learning database...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {courses.length > 0 ? courses.map((course) => (
                    <Card key={course.id} className="bg-slate-800/30 border-slate-700/50 hover:bg-slate-800 transition-colors group">
                      <CardHeader className="pb-2 p-4">
                        <div className="flex justify-between items-start">
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-1">
                                    {course.platform}
                                </span>
                                <h3 className="text-sm font-semibold text-slate-100 leading-tight group-hover:text-blue-300 transition-colors">
                                    {course.title}
                                </h3>
                            </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-4 pt-0">
                        <p className="text-xs text-slate-400 line-clamp-2 mb-3 leading-relaxed">
                            {course.description}
                        </p>
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          className="w-full h-8 text-xs bg-slate-700 text-slate-200 hover:bg-blue-600 hover:text-white border border-slate-600 hover:border-blue-500 transition-all"
                          asChild
                        >
                          <a 
                            href={course.url || `https://www.google.com/search?q=${encodeURIComponent(course.platform + " " + course.title)}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2"
                          >
                            Start Learning <ExternalLink className="w-3 h-3 opacity-70" />
                          </a>
                        </Button>
                      </CardContent>
                    </Card>
                  )) : (
                      <div className="text-center text-slate-500 py-10">
                          <p>No specific courses found yet.</p>
                      </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};