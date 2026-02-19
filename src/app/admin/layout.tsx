"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      // Check role in profiles
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role === "admin") {
        setAuthorized(true);
      } else {
        router.push("/dashboard"); // Redirect unauthorized users
      }
      setLoading(false);
    }
    checkAdmin();
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950 text-white">
        <Loader2 className="w-8 h-8 animate-spin mr-2" />
        Checking Authorization...
      </div>
    );
  }

  if (!authorized) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <h1 className="text-xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
                SkillBridge Admin
             </h1>
             <nav className="flex gap-4 text-sm font-medium">
                <a href="/admin" className="hover:text-white text-slate-400 transition-colors">Occupations</a>
                <a href="/admin/skills" className="hover:text-white text-slate-400 transition-colors">Skills Library</a>
             </nav>
          </div>
          <div className="flex items-center gap-4">
             <a href="/dashboard" className="text-sm text-slate-400 hover:text-white">Back to App</a>
             <Button variant="outline" size="sm" onClick={() => supabase.auth.signOut().then(() => router.push("/login"))}>
                Sign Out
             </Button>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
