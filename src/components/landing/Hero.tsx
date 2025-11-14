"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";

export const Hero = () => {
  return (
    <section className="relative w-full h-screen bg-background">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <div className="absolute top-0 left-0 -z-10 h-full w-full bg-gradient-to-br from-primary-ultralight via-transparent to-secondary-accent opacity-30 dark:opacity-10"></div>

      <div className="container mx-auto px-4 md:px-6 h-full">
        <div className="grid grid-cols-2 items-center h-full">
          <div className="flex flex-col justify-center space-y-4">
            <div className="space-y-4">
              <h1 className="text-4xl font-bold tracking-tighter text-foreground sm:text-5xl xl:text-6xl/none">
                Unlock Your Potential with SkillBridge
              </h1>
              <p className="max-w-[600px] text-muted-foreground md:text-xl">
                Our AI-powered platform helps you identify your skills, discover new career paths, and connect with
                top employers.
              </p>
            </div>
            <div className="flex flex-col gap-2 min-[400px]:flex-row">
              <Button asChild size="lg">
                <Link
                  href="/skill-map"
                  prefetch={false}
                >
                  Get Started
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link
                  href="#features"
                  prefetch={false}
                >
                  Learn More
                </Link>
              </Button>
            </div>
          </div>
          <div className="h-full">
            <Image
              src="/hero-background.jpg"
              alt="Hero"
              width="1200"
              height="800"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
