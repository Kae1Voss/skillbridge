import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 md:p-12">
        <div className="max-w-4xl mx-auto space-y-8">
            <Link href="/">
                <Button variant="ghost" className="pl-0 text-slate-400 hover:text-white mb-8">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
                </Button>
            </Link>

            <h1 className="text-4xl font-bold text-white">Privacy Policy</h1>
            <p className="text-slate-500">Last updated: December 10, 2025</p>

            <ScrollArea className="h-[60vh] rounded-xl border border-slate-800 bg-slate-900/30 p-8">
                <div className="space-y-6 text-sm leading-relaxed">
                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">1. Introduction</h2>
                        <p>
                            Welcome to SkillBridge. We respect your privacy and are committed to protecting your personal data. 
                            This privacy policy will inform you as to how we look after your personal data when you visit our website 
                            and tell you about your privacy rights.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">2. Data We Collect</h2>
                        <ul className="list-disc pl-5 space-y-2">
                            <li><strong>Identity Data:</strong> Name, username, avatar image.</li>
                            <li><strong>Contact Data:</strong> Email address.</li>
                            <li><strong>Profile Data:</strong> Your occupation, specialization, skill progress, and learning history.</li>
                            <li><strong>Usage Data:</strong> Information about how you use our website, including generated skill maps and clicked resources.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">3. How We Use Your Data</h2>
                        <p>We usage your data to:</p>
                        <ul className="list-disc pl-5 space-y-2">
                            <li>Personalize your skill tree and learning path recommendations.</li>
                            <li>Provide AI-driven career insights.</li>
                            <li>Track your progress on the leaderboard.</li>
                            <li>Improve our AI models and service quality.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">4. Third-Party Services</h2>
                        <p>We share data with:</p>
                        <ul className="list-disc pl-5 space-y-2">
                            <li><strong>Google Gemini:</strong> To generate AI content. (Anonymized prompts).</li>
                            <li><strong>Supabase:</strong> For database and authentication services.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">5. Contact Us</h2>
                        <p>If you have questions, please contact us at support@skillbridge.ai.</p>
                    </section>
                </div>
            </ScrollArea>
        </div>
    </div>
  );
}
