"use client";
import { useScroll, useTransform } from "framer-motion";
import React from "react";
import { GoogleGeminiEffect } from "@/components/ui/google-gemini-effect";

export const Bridge = () => {
  const ref = React.useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const pathLengthFirst = useTransform(scrollYProgress, [0, 0.8], [0.2, 1.2]);
  const pathLengthSecond = useTransform(scrollYProgress, [0, 0.8], [0.15, 1.2]);
  const pathLengthThird = useTransform(scrollYProgress, [0, 0.8], [0.1, 1.2]);
  const pathLengthFourth = useTransform(scrollYProgress, [0, 0.8], [0.05, 1.2]);
  const pathLengthFifth = useTransform(scrollYProgress, [0, 0.8], [0, 1.2]);

  const bridgeItems = [
    {
      skill: "Data Analysis",
      job: "Data Scientist",
      colorClass: "text-primary-dark", // text-primary-dark
    },
    {
      skill: "Machine Learning",
      job: "AI Engineer",
      colorClass: "text-primary-brand", // text-primary-brand
    },
    {
      skill: "Project Management",
      job: "Product Manager",
      colorClass: "text-primary-light",
    },
    {
      skill: "UI/UX Design",
      job: "UX Designer",
      colorClass: "text-secondary-highlight", // text-secondary-highlight
    },
    {
      skill: "Cloud Computing",
      job: "DevOps Engineer",
      colorClass: "text-secondary-accent", // text-secondary-accent
    },
  ];

  return (
    <div
      className="h-[400vh] bg-background w-full rounded-md relative pt-40 overflow-clip"
      ref={ref}
    >
      <GoogleGeminiEffect
        pathLengths={[
          pathLengthFirst,
          pathLengthSecond,
          pathLengthThird,
          pathLengthFourth,
          pathLengthFifth,
        ]}
        items={bridgeItems}
        scrollYProgress={scrollYProgress}
      />
    </div>
  );
};
