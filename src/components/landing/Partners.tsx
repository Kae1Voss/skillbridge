"use client";

import { useTheme } from "next-themes";
import Image from "next/image";
import { useEffect, useState } from "react";
import Marquee from "@/components/ui/marquee";

const partners = [
  { name: "Coursera", logo: "coursera.svg" },
  { name: "Udemy", logo: "udemy.svg" },
  { name: "Skillshare", logo: "skillshare.svg" },
  { name: "edX", logo: "edx.svg" },
  { name: "Pluralsight", logo: "pluralsight.svg" },
  { name: "LinkedIn Learning", logo: "linkedin-learning.svg" },
];

export const Partners = () => {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  return (
    <section className="w-full py-12 md:py-20 overflow-hidden">
      <div className="container mx-auto px-4 md:px-6 mb-8">
        <p className="text-center text-sm font-medium text-muted-foreground uppercase tracking-widest">
          Trusted by leading learning platforms
        </p>
      </div>
      
      <div className="relative flex w-full flex-col items-center justify-center overflow-hidden">
        <Marquee pauseOnHover className="[--duration:20s]">
          {partners.map((partner) => {
            const src =
              resolvedTheme === "dark"
                ? `/logos/dark/${partner.logo.replace(".svg", "-dark.svg")}`
                : `/logos/${partner.logo}`;

            return (
              <div key={partner.name} className="mx-8 flex items-center justify-center grayscale hover:grayscale-0 transition-all duration-300 opacity-70 hover:opacity-100">
                {mounted ? (
                  <Image
                    src={src}
                    alt={partner.name}
                    width={140}
                    height={40}
                    className="object-contain h-10 w-auto"
                  />
                ) : (
                  <div className="h-10 w-32 bg-muted/20 animate-pulse rounded" />
                )}
              </div>
            );
          })}
        </Marquee>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-background dark:from-background"></div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-background dark:from-background"></div>
      </div>
    </section>
  );
};