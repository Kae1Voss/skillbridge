"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, Search, User as UserIcon, Briefcase, Sparkles, Zap, Shield, Crown, Lock, Mail, Loader2, Save } from "lucide-react";
import { suggestOccupations, EscoSearchResult } from "@/lib/esco";
import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

interface OnboardingWizardProps {
  onComplete: (data: { skills: string[]; occupation: string; specialization: string; experience: ExperienceLevel }) => void;
  initialOccupation?: string;
}

const STEPS = [
  { id: 1, title: "Identity", desc: "Target Role", icon: UserIcon },
  { id: 2, title: "Focus", desc: "Specialization", icon: Sparkles },
  { id: 3, title: "Calibration", desc: "Current Level", icon: Zap },
  { id: 4, title: "Access", desc: "Save Profile", icon: Lock },
];

export const OnboardingWizard = ({ onComplete, initialOccupation }: OnboardingWizardProps) => {
  const [step, setStep] = useState(1);
  const [occupationSearch, setOccupationSearch] = useState(initialOccupation || "");
  const [occupationSuggestions, setOccupationSuggestions] = useState<EscoSearchResult[]>([]);
  const [specialization, setSpecialization] = useState("");
  const [experience, setExperience] = useState<ExperienceLevel>('beginner');
  const router = useRouter();
  
  // Auth State
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
      supabase.auth.getUser().then(({ data: { user } }) => {
          setUser(user);
      });
  }, []);

  // Step 1: Occupation Search
  const handleOccupationChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setOccupationSearch(val);
    if (val.length > 2) {
      const results = await suggestOccupations(val);
      setOccupationSuggestions(results);
    } else {
      setOccupationSuggestions([]);
    }
  };

  const selectOccupation = (title: string) => {
    setOccupationSearch(title);
    setOccupationSuggestions([]);
    setStep(2);
  };

  const handleComplete = async () => {
    setLoading(true);
    setAuthError(null);

    try {
      let userId = user?.id;

      if (!userId) {
          // 1. Sign Up if not logged in
          const { data: { user: newUser }, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                full_name: fullName,
              }
            }
          });

          if (error) throw error;
          
          router.push(`/auth/verify?email=${email}`);
          return; // Stop execution here until OTP is verified
      }

      if (userId) {
        // 2. Update Profile with Career Data
        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            occupation: occupationSearch,
            specialization: specialization || "General",
            experience_level: experience
          })
          .eq('id', userId);

        if (updateError) {
             console.error("Profile update failed", updateError);
             throw updateError;
        }

        // 3. Complete
        onComplete({
            skills: [], 
            occupation: occupationSearch, 
            specialization: specialization || "General",
            experience
        });
      }
    } catch (err) {
        if (err instanceof Error) {
            setAuthError(err.message || "An error occurred.");
        } else {
            setAuthError("An unexpected error occurred.");
        }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-8 relative z-10">
      {/* Steps Header */}
      <div className="flex justify-between items-center mb-12 relative px-10">
        <div className="absolute top-1/2 left-10 right-10 h-0.5 bg-slate-800 -z-10" />
        <div className="absolute top-1/2 left-10 h-0.5 bg-blue-600 -z-10 transition-all duration-500" style={{ width: `${((step - 1) / 3) * 100}%` }} />
        
        {STEPS.map((s) => (
            <div key={s.id} className="relative flex flex-col items-center gap-3 cursor-pointer" onClick={() => step > s.id && setStep(s.id)}>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border-2 transition-all duration-500 ${step >= s.id ? 'bg-slate-900 border-blue-500 text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.3)]' : 'bg-slate-950 border-slate-800 text-slate-600'}`}>
                    <s.icon className="w-5 h-5" />
                </div>
                <span className={`text-xs uppercase font-bold tracking-wider transition-colors duration-300 ${step >= s.id ? 'text-white' : 'text-slate-600'}`}>{s.title}</span>
            </div>
        ))}
      </div>

      {/* Card Content */}
      <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-[2rem] p-10 min-h-[500px] flex flex-col justify-center shadow-2xl relative overflow-hidden">
        {/* Ambient Background */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-0 left-1/4 w-1/2 h-1/2 bg-blue-500/10 blur-[100px] rounded-full" />
            <div className="absolute bottom-0 right-1/4 w-1/2 h-1/2 bg-purple-500/10 blur-[100px] rounded-full" />
        </div>
        
        <AnimatePresence mode="wait">
            {step === 1 && (
                <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-8 text-center relative z-10"
                >
                    <div className="space-y-2">
                        <h2 className="text-4xl font-black text-white tracking-tight">Target Identification</h2>
                        <p className="text-slate-400 text-lg">Select the primary role you wish to analyze.</p>
                    </div>
                    
                    <div className="relative max-w-lg mx-auto group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur opacity-30 group-hover:opacity-70 transition duration-500" />
                        <div className="relative flex items-center bg-slate-950 rounded-2xl border border-slate-800">
                            <Search className="ml-4 text-slate-500 w-6 h-6" />
                            <Input 
                                autoFocus
                                className="pl-4 h-16 bg-transparent border-0 text-xl text-white focus-visible:ring-0 placeholder:text-slate-600"
                                placeholder="e.g. Software Engineer..."
                                value={occupationSearch}
                                onChange={handleOccupationChange}
                            />
                        </div>
                        
                        {occupationSuggestions.length > 0 && (
                            <div className="absolute top-full left-0 w-full mt-2 bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-2xl z-50 text-left">
                                {occupationSuggestions.map(occ => (
                                    <div 
                                        key={occ.uri}
                                        onClick={() => selectOccupation(occ.title)}
                                        className="p-4 hover:bg-slate-800 cursor-pointer border-b border-slate-800/50 last:border-0 text-slate-300 hover:text-white transition-colors flex items-center gap-3"
                                    >
                                        <Briefcase className="w-4 h-4 opacity-50 text-blue-400" />
                                        {occ.title}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    
                    {occupationSearch.length > 3 && occupationSuggestions.length === 0 && (
                        <Button onClick={() => setStep(2)} className="mt-4 px-8 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700">
                            Confirm &quot;{occupationSearch}&quot; <ArrowRight className="ml-2 w-4 h-4" />
                        </Button>
                    )}
                </motion.div>
            )}

            {step === 2 && (
                <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="space-y-8 text-center relative z-10"
                >
                    <div className="space-y-2">
                        <h2 className="text-4xl font-black text-white tracking-tight">Tactical Focus</h2>
                        <p className="text-slate-400 text-lg">Refine your map with a specific tech stack or industry.</p>
                    </div>
                    
                    <div className="relative max-w-lg mx-auto group">
                         <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl blur opacity-30 group-hover:opacity-70 transition duration-500" />
                         <Input 
                            autoFocus
                            className="relative w-full h-16 bg-slate-950 border-slate-800 text-xl text-white rounded-2xl text-center focus-visible:ring-0"
                            placeholder="e.g. React, Fintech, Mobile..."
                            value={specialization}
                            onChange={(e) => setSpecialization(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && setStep(3)}
                        />
                    </div>

                    <div className="flex justify-center gap-4 pt-4">
                        <Button variant="ghost" onClick={() => setStep(1)} className="text-slate-500 hover:text-white">Back</Button>
                        <Button onClick={() => setStep(3)} className="bg-white text-slate-900 hover:bg-slate-200 px-8 h-12 rounded-xl font-bold">
                            Continue <ArrowRight className="ml-2 w-4 h-4" />
                        </Button>
                    </div>
                </motion.div>
            )}

            {step === 3 && (
                <motion.div
                    key="step3"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.1 }}
                    className="space-y-8 text-center relative z-10"
                >
                    <div className="space-y-2">
                        <h2 className="text-4xl font-black text-white tracking-tight">Initial Calibration</h2>
                        <p className="text-slate-400 text-lg">We&apos;ll pre-complete foundational nodes based on your level.</p>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto">
                        {[
                            { id: 'beginner', label: 'Novice', sub: '0-1 Years', icon: UserIcon, color: 'text-emerald-400', border: 'border-emerald-500/30', hover: 'hover:bg-emerald-950/30' },
                            { id: 'intermediate', label: 'Proficient', sub: '2-4 Years', icon: Shield, color: 'text-blue-400', border: 'border-blue-500/30', hover: 'hover:bg-blue-950/30' },
                            { id: 'advanced', label: 'Expert', sub: '5+ Years', icon: Crown, color: 'text-amber-400', border: 'border-amber-500/30', hover: 'hover:bg-amber-950/30' }
                        ].map((lvl) => (
                            <button
                                key={lvl.id}
                                onClick={() => setExperience(lvl.id as ExperienceLevel)}
                                className={`relative p-6 rounded-2xl border transition-all duration-300 group flex flex-col items-center gap-4 ${experience === lvl.id ? `bg-slate-800 ring-2 ring-offset-2 ring-offset-slate-950 ring-${lvl.color.split('-')[1]}-500 border-transparent` : `bg-slate-950/50 border-slate-800 ${lvl.hover}`}`}
                            >
                                <div className={`p-3 rounded-full bg-slate-900 group-hover:scale-110 transition-transform ${lvl.color}`}>
                                    <lvl.icon className="w-6 h-6" />
                                </div>
                                <div>
                                    <div className="font-bold text-white text-lg">{lvl.label}</div>
                                    <div className="text-xs text-slate-500 font-medium uppercase tracking-wider mt-1">{lvl.sub}</div>
                                </div>
                            </button>
                        ))}
                    </div>

                    <div className="pt-8">
                        <Button size="lg" onClick={() => setStep(4)} className="w-full max-w-sm h-14 rounded-xl bg-white text-slate-900 hover:bg-slate-200 border-0 text-lg font-bold">
                            Next: {user ? "Save Path" : "Create Profile"} <ArrowRight className="ml-2 w-5 h-5" />
                        </Button>
                    </div>
                </motion.div>
            )}

            {step === 4 && (
                <motion.div
                    key="step4"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="space-y-6 text-center relative z-10 max-w-md mx-auto"
                >
                    <div className="space-y-2">
                        <h2 className="text-3xl font-black text-white tracking-tight">
                            {user ? "Confirm Your Path" : "Secure Your Access"}
                        </h2>
                        <p className="text-slate-400">
                            {user ? "Ready to generate your new Skill Atlas?" : "Create an account to save your personalized map."}
                        </p>
                    </div>
                    
                    {!user && (
                        <div className="space-y-4 text-left">
                            <div>
                                <label className="text-sm font-bold text-slate-300 ml-1">Full Name</label>
                                <div className="relative mt-1">
                                    <UserIcon className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                                    <Input 
                                        placeholder="John Doe"
                                        className="pl-10 bg-slate-950 border-slate-800 text-white h-11"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-bold text-slate-300 ml-1">Email</label>
                                <div className="relative mt-1">
                                    <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                                    <Input 
                                        type="email"
                                        placeholder="john@example.com"
                                        className="pl-10 bg-slate-950 border-slate-800 text-white h-11"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-bold text-slate-300 ml-1">Password</label>
                                <div className="relative mt-1">
                                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                                    <Input 
                                        type="password"
                                        placeholder="••••••••"
                                        className="pl-10 bg-slate-950 border-slate-800 text-white h-11"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {authError && (
                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                            {authError}
                        </div>
                    )}

                    <div className="pt-4 space-y-3">
                        <Button size="lg" onClick={handleComplete} disabled={loading} className="w-full h-14 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 border-0 text-lg font-bold shadow-lg shadow-blue-900/20">
                            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : (
                                <>
                                    {user ? "Save & Launch Atlas" : "Initialize Skill Atlas"} 
                                    <Sparkles className="ml-2 w-5 h-5 animate-pulse" />
                                </>
                            )}
                        </Button>
                        <Button variant="ghost" onClick={() => setStep(3)} className="text-slate-500 hover:text-white">Back</Button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
      </div>
    </div>
  );
};