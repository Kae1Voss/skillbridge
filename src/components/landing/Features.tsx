"use client";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { motion } from "framer-motion";

export const Features = () => {
  const features = [
    {
      title: "Personalized Skill Atlas",
      description: "Visualize your career path with our interactive Skill Atlas, which maps out the skills you need to succeed in your chosen field.",
      icon: "/globe.svg",
      gradient: "from-blue-500/20 to-cyan-500/20",
      border: "hover:border-blue-500/50"
    },
    {
      title: "AI-Powered Recommendations",
      description: "Get personalized course recommendations from top platforms like Coursera, Udemy, and Pluralsight to help you acquire new skills.",
      icon: "/file.svg",
      gradient: "from-purple-500/20 to-pink-500/20",
      border: "hover:border-purple-500/50"
    },
    {
      title: "Progress Tracking",
      description: "Track your progress, earn badges, and stay motivated with our gamified learning experience.",
      icon: "/window.svg",
      gradient: "from-orange-500/20 to-yellow-500/20",
      border: "hover:border-orange-500/50"
    }
  ];

  return (
    <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-secondary/5 relative overflow-hidden">
       {/* Background Decoration */}
       <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-secondary-accent/5 rounded-full blur-[100px]" />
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
              Key Features
            </div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-foreground">
              Unlock Your Career Potential
            </h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              SkillBridge provides a comprehensive platform to help you navigate your career path, from skill
              development to landing your dream job.
            </p>
          </motion.div>
        </div>
        
        <div className="mx-auto grid max-w-6xl items-stretch gap-8 py-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className="h-full"
            >
              <Card className={`h-full bg-card/50 backdrop-blur-sm border-neutral-border/50 transition-all duration-300 ${feature.border} hover:shadow-xl relative overflow-hidden group`}>
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                
                <CardHeader className="relative z-10">
                  <div className="bg-primary/10 text-primary-brand w-14 h-14 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-sm">
                    <Image
                      src={feature.icon}
                      alt={feature.title}
                      width={28}
                      height={28}
                      className="text-primary-brand"
                    />
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="relative z-10">
                  <CardDescription className="text-base leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};