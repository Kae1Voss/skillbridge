"use client";

import { Sidebar } from "@/components/dashboard/Sidebar";
import { useAuth } from "@/components/auth-provider";
import { useTransition } from "@/components/transition-provider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const { endWarp } = useTransition();
  const router = useRouter();

  useEffect(() => {
    // If we are done loading, we can stop the warp
    if (!loading) {
       endWarp();
    }
    
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router, endWarp]);

  if (loading) {
    return (
      <div className="h-screen w-full bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (!user) return null; // Will redirect

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex pt-10">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 overflow-y-auto h-[calc(100vh-2.5rem)] relative">
        <div className="max-w-7xl mx-auto">
            {children}
        </div>
        
        {/* Background Gradients */}
        <div className="fixed inset-0 pointer-events-none z-[-1]">
             <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue-600/5 blur-[120px] rounded-full" />
             <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] bg-purple-600/5 blur-[120px] rounded-full" />
        </div>
      </main>
    </div>
  );
}
