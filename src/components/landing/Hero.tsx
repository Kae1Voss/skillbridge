
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";

export const Hero = () => {
  return (
    <section className="relative w-full py-24 md:py-32 lg:py-40 xl:py-48 bg-background">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <div className="absolute top-0 left-0 -z-10 h-full w-full bg-gradient-to-br from-primary-ultralight via-transparent to-secondary-accent opacity-30 dark:opacity-10"></div>

      <div className="container px-4 md:px-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px] mx-auto">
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
          <Image
            src="/hero-background.jpg"
            alt="Hero"
            width="1200"
            height="800"
            className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last lg:aspect-square shadow-2xl"
          />
        </div>
      </div>
    </section>
  );
};
