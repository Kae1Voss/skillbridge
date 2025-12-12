"use client";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { motion } from "framer-motion";

export const Testimonials = () => {
  const testimonials = [
    {
      name: "Sarah Jones",
      role: "Data Analyst",
      quote: "SkillBridge helped me identify the exact skills I needed for my dream job and guided me through the learning process. I couldn't be happier!",
      image: "/avatar1.png",
    },
    {
      name: "Michael Chen",
      role: "Frontend Developer",
      quote: "The Skill Atlas is a game-changer. It gave me a clear roadmap to follow and kept me motivated throughout my career transition.",
      image: "/avatar2.png",
    },
    {
      name: "David Rodriguez",
      role: "Hiring Manager",
      quote: "As an employer, SkillBridge is invaluable. It helps us find candidates with verified skills, saving us time and resources in the hiring process.",
      image: "/avatar3.png",
    },
  ];

  return (
    <section id="testimonials" className="w-full py-24 lg:py-32 bg-background relative overflow-hidden">
       <div className="absolute top-0 left-0 w-full h-full -z-10">
          <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-secondary-highlight/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-1/4 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px]" />
       </div>

      <div className="container px-4 md:px-6 mx-auto">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-2"
          >
            <div className="inline-block rounded-full bg-accent/50 border border-accent/20 px-3 py-1 text-sm text-accent-foreground font-medium backdrop-blur-sm">
              Testimonials
            </div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-foreground">
              What Our Users Say
            </h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">
              Hear from professionals who have transformed their careers with SkillBridge.
            </p>
          </motion.div>
        </div>
        <div className="mx-auto grid max-w-6xl items-stretch gap-8 md:gap-12 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -8 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="h-full"
            >
              <Card className="h-full bg-card/40 backdrop-blur-md border-white/10 dark:border-white/5 hover:border-primary/20 hover:shadow-xl transition-all duration-300 relative group overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                <CardContent className="flex flex-col items-center text-center p-8 h-full justify-between relative z-10">
                  <div>
                    <div className="relative w-24 h-24 mb-6 rounded-full overflow-hidden border-4 border-background shadow-lg mx-auto ring-2 ring-primary/20">
                      <Image
                        src={testimonial.image}
                        alt={testimonial.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <p className="text-muted-foreground mb-6 italic text-lg leading-relaxed">
                      &quot;{testimonial.quote}&quot;
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground text-xl">{testimonial.name}</h4>
                    <p className="text-sm text-primary font-medium">{testimonial.role}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
