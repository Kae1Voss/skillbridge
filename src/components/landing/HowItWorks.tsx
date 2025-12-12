"use client";
import { motion } from "framer-motion";
import { CheckCircle2, Map, Trophy } from "lucide-react";

export const HowItWorks = () => {
  const steps = [
    {
      icon: <Map className="w-6 h-6 text-white" />,
      title: "Choose Your Career Goal",
      description: "Select your target occupation, and we'll map out the skills you need using our advanced AI analysis.",
      color: "bg-blue-500",
      shadow: "shadow-blue-500/50"
    },
    {
      icon: <CheckCircle2 className="w-6 h-6 text-white" />,
      title: "Build Your Skill Atlas",
      description: "Follow our personalized recommendations to learn from the best courses across multiple platforms.",
      color: "bg-purple-500",
      shadow: "shadow-purple-500/50"
    },
    {
      icon: <Trophy className="w-6 h-6 text-white" />,
      title: "Connect with Employers",
      description: "Showcase your verified skills and get discovered by top companies looking for your exact talent.",
      color: "bg-green-500",
      shadow: "shadow-green-500/50"
    },
  ];

  return (
    <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32 bg-background overflow-hidden relative">
       {/* Background Elements */}
       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] -z-10" />

      <div className="container px-4 md:px-6 mx-auto">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
          <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             className="space-y-2"
          >
            <div className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm text-primary font-medium border border-primary/20">
              How It Works
            </div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-foreground">
              Your Path to Success
            </h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">
              SkillBridge simplifies your career development journey into three clear steps.
            </p>
          </motion.div>
        </div>

        <div className="relative max-w-4xl mx-auto">
          {/* Vertical Line */}
          <div className="absolute left-[27px] md:left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 via-purple-500 to-green-500 md:-translate-x-1/2 rounded-full opacity-50">
             <div className="absolute inset-0 bg-gradient-to-b from-blue-500 via-purple-500 to-green-500 blur-md opacity-50" />
          </div>

          <div className="space-y-20 relative">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className={`flex flex-col md:flex-row gap-8 items-center ${
                  index % 2 === 0 ? "md:flex-row-reverse" : ""
                }`}
              >
                {/* Content */}
                <div className={`flex-1 text-center md:text-left ${index % 2 === 0 ? "md:text-right" : ""}`}>
                  <h3 className="text-3xl font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">{step.title}</h3>
                  <p className="text-muted-foreground text-lg leading-relaxed">{step.description}</p>
                </div>

                {/* Icon Bubble */}
                <div className="relative z-10 shrink-0">
                  <div className={`flex items-center justify-center w-14 h-14 rounded-full ${step.color} shadow-lg ${step.shadow} relative z-10`}>
                    {step.icon}
                  </div>
                   <div className={`absolute inset-0 rounded-full ${step.color} blur-md opacity-60 animate-pulse`} />
                   <div className={`absolute inset-0 rounded-full ${step.color} blur-xl opacity-30`} />
                </div>

                {/* Spacer for opposite side */}
                <div className="flex-1 hidden md:block" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};