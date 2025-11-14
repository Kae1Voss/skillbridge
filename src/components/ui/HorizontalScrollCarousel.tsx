"use client";

import { motion, useTransform, useScroll } from "framer-motion";
import { useRef } from "react";
import React from "react";
import { CarouselItem } from "./CarouselItem";

export const HorizontalScrollCarousel = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const targetRef = useRef<HTMLDivElement | null>(null);
  const childrenArray = React.Children.toArray(children);

  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end start"],
  });

  const x = useTransform(
    scrollYProgress,
    [0, 1],
    ["1%", `-${(childrenArray.length - 1) * 100}vw`]
  );

  return (
    <section
      ref={targetRef}
      className="relative bg-background"
      style={{ height: "600vh" }}
    >
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <motion.div style={{ x }} className="flex gap-4">
          {childrenArray.map((child, index) => (
            <CarouselItem
              key={index}
              index={index}
              length={childrenArray.length}
              scrollYProgress={scrollYProgress}
            >
              {child}
            </CarouselItem>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
