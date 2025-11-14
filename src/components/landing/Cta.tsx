import Link from "next/link";
import { Button } from "@/components/ui/button";

export const Cta = () => {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32 bg-background">
      <div className="container mx-auto px-4 md:px-6 text-center">
        <div className="space-y-4">
          <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
            Ready to Unlock Your Potential?
          </h2>
          <p className="max-w-[900px] mx-auto text-muted-foreground md:text-xl">
            Join SkillBridge today and start building the skills that matter for your career.
          </p>
          <div className="flex flex-col gap-2 min-[400px]:flex-row justify-center">
            <Button asChild size="lg">
              <Link href="/skill-map" prefetch={false}>
                Get Started for Free
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#how-it-works" prefetch={false}>
                Learn More
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
