"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export const Header = () => {
  const { scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useMotionValueEvent(scrollYProgress, "change", (current) => {
    if (typeof current === "number") {
      const direction = current - lastScrollY.current;
      if (scrollYProgress.get() < 0.05) {
        setVisible(true);
      } else {
        if (direction < 0) {
          setVisible(true);
        } else {
          setVisible(false);
        }
      }
      lastScrollY.current = current;
    }
  });

  const navItems = [
    { label: "Features", href: "#features" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "Testimonials", href: "#testimonials" },
  ];

  return (
    <AnimatePresence mode="wait">
      <motion.header
        initial={{
          y: -100,
          opacity: 0,
        }}
        animate={{
          y: visible ? 0 : -100,
          opacity: visible ? 1 : 0,
        }}
        transition={{
          duration: 0.2,
        }}
        className={cn(
          "fixed top-14 inset-x-0 mx-auto z-50 w-[95%] md:w-3/4 lg:w-2/3 max-w-5xl",
          "bg-background/60 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl rounded-full px-6 py-3 transition-all duration-300 hover:bg-background/80"
        )}
      >
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center" prefetch={false}>
            <div className="relative h-9 w-36 hover:opacity-80 transition-opacity">
              <Image 
                src="/logo.png" 
                alt="SkillBridge" 
                fill
                priority 
                className="object-contain"
              />
            </div>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors hover:scale-105 transform duration-200"
                prefetch={false}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Button asChild variant="default" size="sm" className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-6 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300">
              <Link href="/dashboard">Get Started</Link>
            </Button>
            <AnimatedThemeToggler />
          </div>
        </div>
      </motion.header>
    </AnimatePresence>
  );
};
