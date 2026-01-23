"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, KeyRound } from "lucide-react";
import { Header } from "@/components/landing/Header";

function VerifyOTP() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email");

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' } | null>(null);

  useEffect(() => {
    if (!email) {
      router.push("/login");
    }
  }, [email, router]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !otp) return;

    setLoading(true);
    setMessage(null);

    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type: "signup",
    });

    if (error) {
      setMessage({ text: error.message, type: 'error' });
    } else if (data.session) {
      setMessage({ text: "Verification successful! Redirecting to dashboard...", type: 'success' });
      // The onAuthStateChange in AuthProvider should handle the redirect
      // but we can force it just in case.
      router.push("/dashboard");
    }
    setLoading(false);
  };
  
  const handleResend = async () => {
      if (!email) return;
      setResending(true);
      setMessage(null);
      
      const { error } = await supabase.auth.resend({
          type: 'signup',
          email: email,
      });

      if (error) {
          setMessage({ text: `Failed to resend OTP: ${error.message}`, type: 'error' });
      } else {
          setMessage({ text: "A new OTP has been sent to your email.", type: 'success' });
      }
      setResending(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Header />
      
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-8 text-center">
            <div className="inline-block p-4 bg-slate-900/50 border border-slate-800 rounded-full">
                <KeyRound className="w-8 h-8 text-blue-400" />
            </div>
            <div className="space-y-2">
                <h1 className="text-3xl font-bold text-white tracking-tight">
                    Check Your Email
                </h1>
                <p className="text-slate-400">
                    We&apos;ve sent a verification code to <strong className="text-white">{email}</strong>. It expires in 5 minutes.
                </p>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 backdrop-blur-xl shadow-2xl">
                <form onSubmit={handleVerify} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300 text-left block">Verification Code</label>
                        <Input 
                            placeholder="Enter Code"
                            className="text-center tracking-[0.5em] text-2xl h-16 bg-slate-950 border-slate-800 text-white"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                            required
                            maxLength={8}
                        />
                    </div>
                    
                    {message && (
                        <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                            {message.text}
                        </div>
                    )}

                    <Button type="submit" disabled={loading || otp.length < 6} className="w-full bg-blue-600 hover:bg-blue-500 text-white h-12 text-base font-bold">
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify Account"}
                    </Button>
                </form>
            </div>

            <div className="text-center text-sm text-slate-500 flex flex-col gap-2">
                <div>
                    Didn&apos;t receive the code?{' '}
                    <Button onClick={handleResend} variant="link" disabled={resending} className="text-blue-400 hover:text-blue-300 p-0 h-auto">
                        {resending ? 'Resending...' : 'Resend OTP'}
                    </Button>
                </div>
                <Button onClick={() => router.push('/login')} variant="link" className="text-slate-500 hover:text-slate-400 p-0 h-auto">
                    Back to Login
                </Button>
            </div>
        </div>
      </main>
    </div>
  );
}

export default function VerifyPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <VerifyOTP />
        </Suspense>
    )
}
