"use client";

import { useTheme } from "next-themes";
import Image from "next/image";
import { useEffect, useState } from "react";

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
    setMounted(true);
  }, []);

  return (
    <section className="w-full py-12 md:py-24 lg:py-32">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-foreground">
              Our Partners
            </h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              We partner with the world&apos;s leading learning platforms to bring you the best courses.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center justify-center mt-12">
          {partners.map((partner) => {
            const src =
              resolvedTheme === "dark"
                ? `/logos/dark/${partner.logo.replace(".svg", "-dark.svg")}`
                : `/logos/${partner.logo}`;

            return (
              <div key={partner.name} className="flex justify-center">
                {mounted ? (
                  <Image
                    src={src}
                    alt={partner.name}
                    width={150}
                    height={50}
                    className="object-contain"
                  />
                ) : (
                  <div style={{ width: 150, height: 50 }} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};