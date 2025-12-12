"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Home } from "lucide-react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service (e.g. Sentry)
    console.error("Global Error Caught:", error);
  }, [error]);

  return (
    <html>
      <body className="bg-slate-950 text-white min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-6">
            <div className="w-20 h-20 bg-red-900/20 border border-red-500/50 rounded-full flex items-center justify-center mx-auto animate-pulse">
                <AlertTriangle className="w-10 h-10 text-red-500" />
            </div>
            
            <div>
                <h2 className="text-2xl font-bold">Something went wrong.</h2>
                <p className="text-slate-400 mt-2">
                    We&apos;ve logged this issue and our engineering team (AI agents) are looking into it.
                </p>
                {error.digest && (
                    <div className="mt-4 p-2 bg-slate-900 rounded font-mono text-xs text-slate-500">
                        Error ID: {error.digest}
                    </div>
                )}
            </div>

            <div className="flex gap-4 justify-center">
                <Button variant="secondary" onClick={() => reset()}>
                    Try Again
                </Button>
                <Link href="/dashboard">
                    <Button>
                        <Home className="w-4 h-4 mr-2" />
                        Go Home
                    </Button>
                </Link>
            </div>
        </div>
      </body>
    </html>
  );
}
