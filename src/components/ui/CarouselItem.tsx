"use client";

import { useTransform, MotionValue } from "framer-motion";
import React from "react";

export const CarouselItem = ({
  children,
  index,
  length,
  scrollYProgress,
}: {
  children: React.ReactNode;
  index: number;
  length: number;
  scrollYProgress: MotionValue<number>;
}) => {
  const childScrollProgress = useTransform(
    scrollYProgress,
    [index / length, (index + 1) / length],
    [0, 1]
  );

  return (
    <div className="w-screen h-full flex-shrink-0">
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      {React.cloneElement(children as React.ReactElement<any>, {
        scrollProgress: childScrollProgress,
      })}
    </div>
  );
};
