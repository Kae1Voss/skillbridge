"use client";
import { NumberTicker } from "@/components/ui/number-ticker";
import { Users, Book, Briefcase } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

export const Stats = () => {
  const stats = [
    {
      value: 10000,
      label: "Learners Enrolled",
      icon: <Users className="w-8 h-8 text-white" />,
      gradient: "from-blue-500 to-cyan-400",
      border: "hover:border-blue-500/30",
      shadow: "hover:shadow-blue-500/20"
    },
    {
      value: 500,
      label: "Courses Available",
      icon: <Book className="w-8 h-8 text-white" />,
      gradient: "from-purple-500 to-pink-500",
      border: "hover:border-purple-500/30",
      shadow: "hover:shadow-purple-500/20"
    },
    {
      value: 100,
      label: "Partner Companies",
      icon: <Briefcase className="w-8 h-8 text-white" />,
      gradient: "from-orange-500 to-yellow-400",
      border: "hover:border-orange-500/30",
      shadow: "hover:shadow-orange-500/20"
    },
  ];

  return (
    <section className="w-full py-12 md:py-24 lg:py-32 bg-background relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -z-10" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-secondary-accent/10 rounded-full blur-[100px] -z-10" />

      <div className="container mx-auto px-4 md:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
            >
              <Card className={`bg-card/30 backdrop-blur-md border-border/50 hover:border-primary/50 transition-all duration-500 group relative overflow-hidden ${stat.border} ${stat.shadow} hover:shadow-2xl`}>
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />
                <CardContent className="flex flex-col items-center text-center p-8 relative z-10">
                  <div className={`mb-6 p-4 rounded-2xl bg-gradient-to-br ${stat.gradient} shadow-lg transform group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 ring-4 ring-background`}>
                    {stat.icon}
                  </div>
                  <h3 className="text-5xl md:text-6xl font-bold tracking-tighter text-foreground mb-2">
                    <NumberTicker value={stat.value} />+
                  </h3>
                  <p className="text-lg font-medium text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
