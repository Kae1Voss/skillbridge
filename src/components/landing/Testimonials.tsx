import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";

export const Testimonials = () => {
  return (
    <section id="testimonials" className="w-full py-12 md:py-24 lg:py-32 bg-background">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <div className="inline-block rounded-lg bg-accent px-3 py-1 text-sm text-accent-foreground font-medium">
              Testimonials
            </div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-foreground">
              What Our Users Say
            </h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              Hear from professionals who have transformed their careers with SkillBridge.
            </p>
          </div>
        </div>
        <div className="mx-auto grid max-w-5xl items-center gap-8 py-12 sm:grid-cols-2 md:gap-12 lg:grid-cols-3">
          <Card className="bg-card">
            <CardContent className="flex flex-col items-center text-center p-6">
              <Image
                src="/avatar1.png"
                alt="Avatar"
                width={80}
                height={80}
                className="rounded-full mb-4"
              />
              <p className="text-muted-foreground mb-4">
                &quot;SkillBridge helped me identify the exact skills I needed for my dream job and guided me through the
                learning process. I couldn&quot;t be happier!&quot;
              </p>
              <h4 className="font-semibold text-foreground">Sarah Jones</h4>
              <p className="text-sm text-muted-foreground">Data Analyst</p>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="flex flex-col items-center text-center p-6">
              <Image
                src="/avatar2.png"
                alt="Avatar"
                width={80}
                height={80}
                className="rounded-full mb-4"
              />
              <p className="text-muted-foreground mb-4">
                &quot;The Skill Atlas is a game-changer. It gave me a clear roadmap to follow and kept me motivated
                throughout my career transition.&quot;
              </p>
              <h4 className="font-semibold text-foreground">Michael Chen</h4>
              <p className="text-sm text-muted-foreground">Frontend Developer</p>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="flex flex-col items-center text-center p-6">
              <Image
                src="/avatar3.png"
                alt="Avatar"
                width={80}
                height={80}
                className="rounded-full mb-4"
              />
              <p className="text-muted-foreground mb-4">
                &quot;As an employer, SkillBridge is invaluable. It helps us find candidates with verified skills, saving
                us time and resources in the hiring process.&quot;
              </p>
              <h4 className="font-semibold text-foreground">David Rodriguez</h4>
              <p className="text-sm text-muted-foreground">Hiring Manager</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};
