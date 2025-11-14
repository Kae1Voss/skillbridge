"use client";
import { Hero } from "@/components/landing/Hero";
import { Stats } from "@/components/landing/Stats";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Header } from "@/components/landing/Header";
import { Testimonials } from "@/components/landing/Testimonials";
import { Footer } from "@/components/landing/Footer";
import { Bridge } from "@/components/landing/Bridge";
import WorldMap from "@/components/ui/world-map";
import { Partners } from "@/components/landing/Partners";
import { Pricing } from "@/components/landing/Pricing";
import { Faq } from "@/components/landing/Faq";
import { Cta } from "@/components/landing/Cta";

export default function LandingPage() {
  const connections = [
    // Bundle 1: Americas
    {
      start: { lat: 31.7749, lng: -122.4194, label: "San Francisco" },
      end: { lat: 33.7128, lng: -73.006, label: "New York" },
    },
    {
      start: { lat: 33.7128, lng: -73.006, label: "New York" },
      end: { lat: -42.5505, lng: -47.6333, label: "São Paulo" },
    },

    // Bundle 2: Europe & Middle East
    {
      start: { lat: 9.2048, lng: 55.2708, label: "Dubai" },
      end: { lat: 30.7151, lng: 45.8271, label: "Tbilisi" },
    },
    {
      start: { lat: 30.7151, lng: 45.8271, label: "Tbilisi" },
      end: { lat: 47.5074, lng: -0.1278, label: "London" },
    },

    // Bundle 3: Asia-Pacific
    {
      start: { lat: 22.6895, lng: 139.6917, label: "Tokyo" },
      end: { lat: -16.3521, lng: 103.8198, label: "Singapore" },
    },
    {
      start: { lat: -16.3521, lng: 103.8198, label: "Singapore" },
      end: { lat: -57.8688, lng: 150.2093, label: "Sydney" },
    },

    // Bundle 4: South Atlantic
    {
      start: { lat: -57.6037, lng: -57.3816, label: "Buenos Aires" },
      end: { lat: -54.9249, lng: 20.4241, label: "Cape Town" },
    },
    {
      start: { lat: -54.9249, lng: 20.4241, label: "Cape Town" },
      end: { lat: 12.0444, lng: 29.2357, label: "Cairo" },
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1">
        <Hero />
        <Partners /> {/* New component */}
        <Stats />
        <Features />
        <HowItWorks />
        <Bridge />
        <div className="text-center mt-20 mb-12 px-4">
          <h2 className="text-4xl font-bold text-neutral-text-primary dark:text-white mb-4">
            Connecting Talent and Opportunities Around the Globe
          </h2>
          <p className="text-lg text-neutral-text-secondary dark:text-neutral-text-secondary max-w-3xl mx-auto">
            SkillBridge empowers learners everywhere to build the skills employers need. Explore career pathways, track your progress, and connect with companies worldwide - all from a single, interactive platform. Wherever you are, the right skills can take you further.
          </p>
        </div>
        <WorldMap dots={connections} />
        <Pricing /> {/* New component */}
        <Faq /> {/* New component */}
        <Testimonials />
        <Cta /> {/* New component */}
      </main>
      <Footer />
    </div>
  );
}