"use client";

import { useState, useEffect } from "react";
import PillNav, { PillNavItem } from "@/components/ui/PillNav";

export const Header = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems: PillNavItem[] = [
    { label: "Features", href: "#features" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "Testimonials", href: "#testimonials" },
    { label: "Get Started", href: "/skill-map" },
  ];

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-md"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto flex justify-center">
        <PillNav
          logo="/logo-icon.png"
          logoAlt="SkillBridge"
          items={navItems}
                          baseColor="#426adf"
                          pillColor="#f0f0f0"
                          hoveredPillTextColor="#f0f0f0"
                          pillTextColor="#426adf"        />
      </div>
    </header>
  );
};
