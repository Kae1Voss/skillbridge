import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 md:p-12">
        <div className="max-w-4xl mx-auto space-y-8">
            <Link href="/">
                <Button variant="ghost" className="pl-0 text-slate-400 hover:text-white mb-8">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
                </Button>
            </Link>

            <h1 className="text-4xl font-bold text-white">Terms of Service</h1>
            <p className="text-slate-500">Last updated: December 10, 2025</p>

            <ScrollArea className="h-[60vh] rounded-xl border border-slate-800 bg-slate-900/30 p-8">
                <div className="space-y-6 text-sm leading-relaxed">
                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">1. Agreement to Terms</h2>
                        <p>
                            By accessing or using SkillBridge, you agree to be bound by these Terms of Service. 
                            If you disagree with any part of the terms, you may not access the service.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">2. AI Disclaimer</h2>
                        <p>
                            SkillBridge uses Artificial Intelligence (Google Gemini) to generate career advice, skill trees, and course recommendations.
                            While we strive for accuracy, AI can hallucinate or provide outdated information. You acknowledge that:
                        </p>
                        <ul className="list-disc pl-5 space-y-2 mt-2">
                            <li>SkillBridge is an educational tool, not a professional career counselor.</li>
                            <li>You should verify critical career information from official sources (e.g., job postings, university curricula).</li>
                            <li>We are not responsible for decisions made based on AI-generated advice.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">3. User Accounts</h2>
                        <p>
                            You are responsible for safeguarding the password that you use to access the service and for any activities or actions under your password.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">4. Content Ownership</h2>
                        <p>
                            You retain rights to your personal profile data. SkillBridge retains rights to the generated &quot;Skill Genomes&quot; and platform architecture.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">5. Termination</h2>
                        <p>We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever.</p>
                    </section>
                </div>
            </ScrollArea>
        </div>
    </div>
  );
}
