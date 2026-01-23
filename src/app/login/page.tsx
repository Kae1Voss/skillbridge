"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Mail, Lock, ArrowRight, Github } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/landing/Header";
import { useTransition } from "@/components/transition-provider";

export default function LoginPage() {
  const router = useRouter();
  const { endWarp } = useTransition();
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    endWarp();
  }, [endWarp]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' } | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        
        setMessage({ text: "Signup successful! Check your email for the verification code.", type: 'success' });
        // Small delay to let user see the message
        setTimeout(() => {
            router.push(`/auth/verify?email=${email}`);
        }, 1500);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push("/dashboard");
      }
    } catch (error) {
        if (error instanceof Error) {
            setMessage({ text: error.message, type: 'error' });
        } else {
            setMessage({ text: 'An unexpected error occurred', type: 'error' });
        }
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'github' | 'google') => {
      const { error } = await supabase.auth.signInWithOAuth({
          provider,
          options: {
              redirectTo: `${window.location.origin}/auth/callback`
          }
      });
      if(error) setMessage({ text: error.message, type: 'error' });
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Header />
      
      <main className="flex-1 flex items-center justify-center p-4 pt-20">
        <div className="w-full max-w-md space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold text-white tracking-tight">
                    {isSignUp ? "Create an Account" : "Welcome Back"}
                </h1>
                <p className="text-slate-400">
                    {isSignUp ? "Start your journey to mastery." : "Enter your coordinates to resume."}
                </p>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 backdrop-blur-xl shadow-2xl">
                <form onSubmit={handleAuth} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                            <Input 
                                type="email" 
                                placeholder="neo@matrix.com"
                                className="pl-10 bg-slate-950 border-slate-800 text-white"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                            <Input 
                                type="password" 
                                placeholder="••••••••"
                                className="pl-10 bg-slate-950 border-slate-800 text-white"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>
                    </div>

                    {message && (
                        <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                            {message.text}
                        </div>
                    )}

                    <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-500 text-white h-11">
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                            isSignUp ? "Sign Up" : "Sign In"
                        )}
                        {!loading && <ArrowRight className="ml-2 w-4 h-4" />}
                    </Button>
                </form>

                <div className="mt-6">
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-slate-800" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-slate-900 px-2 text-slate-500">Or continue with</span>
                        </div>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-3">
                        <Button variant="outline" onClick={() => handleSocialLogin('github')} className="bg-slate-950 border-slate-800 hover:bg-slate-900 text-slate-300">
                            <Github className="mr-2 h-4 w-4" /> Github
                        </Button>
                    </div>
                </div>
            </div>

            <div className="text-center">
                <p className="text-sm text-slate-400">
                    {isSignUp ? "Already have an account? " : "Don't have an account? "}
                    <button 
                        onClick={() => setIsSignUp(!isSignUp)}
                        className="text-blue-400 hover:text-blue-300 font-medium hover:underline"
                    >
                        {isSignUp ? "Sign In" : "Sign Up"}
                    </button>
                </p>
            </div>
        </div>
      </main>
    </div>
  );
}
