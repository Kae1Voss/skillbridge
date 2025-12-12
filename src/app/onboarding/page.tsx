"use client";

import { useEffect } from "react";
import { OnboardingWizard, ExperienceLevel } from "@/components/skill-atlas/OnboardingWizard";
import { useRouter } from "next/navigation";
import { Header } from "@/components/landing/Header";
import { useTransition } from "@/components/transition-provider";

export default function OnboardingPage() {
  const router = useRouter();
  const { endWarp } = useTransition();

  useEffect(() => {
    endWarp();
  }, [endWarp]);

  const handleOnboardingComplete = (data: { skills: string[]; occupation: string; specialization: string; experience: ExperienceLevel }) => {
    // Save to local storage (legacy method, will be replaced by DB)
    localStorage.setItem("skillbridge_goal", data.occupation);
    localStorage.setItem("skillbridge_specialization", data.specialization);
    localStorage.setItem("skillbridge_experience", data.experience);
    localStorage.setItem("skillbridge_user_skills", JSON.stringify([]));
    
    // Redirect to the new dashboard
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans selection:bg-blue-500/30 overflow-hidden flex flex-col">
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center relative w-full pt-20">
         <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
             <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[150px] rounded-full" />
             <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[150px] rounded-full" />
         </div>
        <OnboardingWizard onComplete={handleOnboardingComplete} />
      </main>
    </div>
  );
}
