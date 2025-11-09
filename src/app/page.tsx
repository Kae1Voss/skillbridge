import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Testimonials } from "@/components/landing/Testimonials";
import { Footer } from "@/components/landing/Footer";
import { Bridge } from "@/components/landing/Bridge";
import WorldMap from "@/components/ui/world-map";

export default function LandingPage() {
  const connections = [
    // Bundle 1: Americas
    {
      start: { lat: 31.7749, lng: -122.4194 }, // San Francisco
      end: { lat: 33.7128, lng: -73.006 }, // New York
    },
    {
      start: { lat: 33.7128, lng: -73.006 }, // New York
      end: { lat: -42.5505, lng: -47.6333 }, // São Paulo
    },

    // Bundle 2: Europe & Middle East
    {
      start: { lat: 9.2048, lng: 55.2708 }, // Dubai
      end: { lat: 30.7151, lng: 45.8271 }, // Tbilisi
    },
    {
      start: { lat: 30.7151, lng: 45.8271 }, // Tbilisi
      end: { lat: 47.5074, lng: -0.1278 }, // London
    },

    // Bundle 3: Asia-Pacific
    {
      start: { lat: 22.6895, lng: 139.6917 }, // Tokyo
      end: { lat: -16.3521, lng: 103.8198 }, // Singapore
    },
    {
      start: { lat: -16.3521, lng: 103.8198 }, // Singapore
      end: { lat: -57.8688, lng: 150.2093 }, // Sydney
    },

    // Bundle 4: South Atlantic
    {
      start: { lat: -57.6037, lng: -57.3816 }, // Buenos Aires
      end: { lat: -54.9249, lng: 20.4241 }, // Cape Town
    },
    {
      start: { lat: -54.9249, lng: 20.4241 }, // Cape Town
      end: { lat: 12.0444, lng: 29.2357 }, // Cairo
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1">
        <Hero />
        <Features />
        <HowItWorks />
        <Bridge />
        <WorldMap dots={connections} />
        <Testimonials />
      </main>
      <Footer />
    </div>
  );
}