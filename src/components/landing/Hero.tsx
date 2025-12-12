"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { motion } from "framer-motion";
import { useTransition } from "@/components/transition-provider";
import { ArrowRight, Sparkles } from "lucide-react";

export const Hero = () => {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);
  const { startWarp } = useTransition();

  useEffect(() => {
    router.prefetch("/dashboard");
  }, [router]);

  const handleGetStarted = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsNavigating(true);
    startWarp();
    
    setTimeout(() => {
      router.push("/dashboard");
    }, 2000);
  };

  return (
    <section className="relative w-full min-h-screen flex items-center justify-center bg-background overflow-hidden pt-20 lg:pt-0">
      {/* Dynamic Background */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-background">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary/20 opacity-20 blur-[100px]"></div>
        <div className="absolute right-0 bottom-0 -z-10 h-[400px] w-[400px] rounded-full bg-secondary-accent/20 opacity-20 blur-[120px]"></div>
      </div>

      <motion.div 
        className="container mx-auto px-4 md:px-6 relative z-10"
        animate={isNavigating ? { 
            scale: 0.9, 
            opacity: 0,
            filter: "blur(10px)",
        } : { 
            scale: 1, 
            opacity: 1,
            filter: "blur(0px)",
        }}
        transition={{ 
            duration: 0.8, 
            ease: [0.22, 1, 0.36, 1]
        }}
      >
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          <div className="flex flex-col justify-center space-y-8 text-center lg:text-left">
            <div className="space-y-6">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary w-fit mx-auto lg:mx-0 backdrop-blur-sm"
              >
                <Sparkles className="mr-2 h-3.5 w-3.5" />
                <span>AI-Powered Career Intelligence</span>
              </motion.div>
              
              <h1 className="text-4xl font-bold tracking-tighter sm:text-6xl xl:text-7xl/none bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70">
                Unlock Your Potential with <span className="text-primary">SkillBridge</span>
              </h1>
              
              <p className="max-w-[600px] mx-auto lg:mx-0 text-muted-foreground md:text-xl leading-relaxed">
                Map your skills, discover new career paths, and connect with top employers using our advanced AI technology.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button 
                size="lg" 
                onClick={handleGetStarted} 
                className="group relative overflow-hidden bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25 transition-all duration-300 hover:scale-105"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
                <span className="relative z-10 flex items-center">
                  Get Started <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-2 hover:bg-accent hover:text-accent-foreground transition-all duration-300">
                <Link href="#features">
                  Learn More
                </Link>
              </Button>
            </div>
            
            <div className="flex items-center justify-center lg:justify-start gap-4 text-sm text-muted-foreground pt-4">
              <div className="flex -space-x-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-8 w-8 rounded-full border-2 border-background bg-muted overflow-hidden">
                    <Image src={`/avatar${i}.png`} alt="User" width={32} height={32} className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
              <p>Trusted by 10,000+ learners</p>
            </div>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative lg:h-[600px] flex items-center justify-center"
          >
            <div className="relative w-full aspect-square max-w-[500px] lg:max-w-none">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-secondary-accent/30 rounded-3xl blur-3xl -z-10 transform rotate-6 scale-90 opacity-60 animate-pulse" />
              <div className="relative h-full w-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-card/10 backdrop-blur-sm">
                 <Image
                  src="/hero-background.jpg"
                  alt="Dashboard Preview"
                  fill
                  className="object-cover"
                  priority
                />
                
                {/* Floating Elements */}
                <motion.div 
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-8 left-8 p-4 bg-background/80 backdrop-blur-md rounded-xl border border-white/20 shadow-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full bg-green-500" />
                    <span className="font-medium text-sm">React Mastery: 85%</span>
                  </div>
                </motion.div>

                <motion.div 
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute bottom-8 right-8 p-4 bg-background/80 backdrop-blur-md rounded-xl border border-white/20 shadow-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full bg-blue-500" />
                    <span className="font-medium text-sm">New Job Match: Senior Dev</span>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

