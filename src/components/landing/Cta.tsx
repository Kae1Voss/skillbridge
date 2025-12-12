import Link from "next/link";
import { Button } from "@/components/ui/button";

export const Cta = () => {
  return (
    <section className="w-full py-24 lg:py-32 relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-background">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-brand/20 via-secondary-accent/20 to-primary-dark/20 animate-gradient-x" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] animate-pulse" />
      </div>
      
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="max-w-4xl mx-auto bg-card/30 backdrop-blur-xl rounded-[2rem] p-8 md:p-16 border border-white/10 shadow-2xl text-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          
          <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70">
            Ready to <span className="text-primary">Unlock</span> Your Potential?
          </h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            Join thousands of learners and professionals who are building their future with SkillBridge today.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Button asChild size="lg" className="h-14 text-lg px-8 rounded-full bg-primary hover:bg-primary/90 shadow-xl shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-1 transition-all duration-300">
              <Link href="/dashboard" prefetch={false}>
                Get Started for Free
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-14 text-lg px-8 rounded-full border-2 bg-transparent hover:bg-accent/50 hover:text-accent-foreground backdrop-blur-sm transition-all duration-300">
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
