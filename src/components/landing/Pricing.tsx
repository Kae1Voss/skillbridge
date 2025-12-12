"use client";
import { Button } from "@/components/ui/button";
import { CheckIcon } from "lucide-react";
import { motion } from "framer-motion";

export const Pricing = () => {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32 bg-background relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-grid-black/[0.02] dark:bg-grid-white/[0.02] -z-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-primary/5 rounded-full blur-[150px] -z-10" />

      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
          <motion.div 
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             className="space-y-2"
          >
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-foreground">
              Simple, Transparent Pricing
            </h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              Choose the plan that&apos;s right for you, whether you&apos;re an individual learner or a large enterprise.
            </p>
          </motion.div>
        </div>
        <div className="grid grid-cols-1 gap-8 mt-12 md:grid-cols-3 lg:gap-8">
          {/* Basic Plan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            whileHover={{ y: -10 }}
            className="flex flex-col p-6 bg-card/40 backdrop-blur-md rounded-2xl shadow-lg border border-border/50 justify-between relative group hover:border-primary/30 transition-all duration-300"
          >
            <div>
              <h3 className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors">Basic</h3>
              <p className="mt-2 text-muted-foreground">For individuals starting their journey.</p>
              <div className="mt-4 text-4xl font-bold text-foreground">Free</div>
              <ul className="mt-6 space-y-3">
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-green-500" />
                  Access to Skill Atlas
                </li>
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-green-500" />
                  Basic course recommendations
                </li>
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-green-500" />
                  Progress tracking
                </li>
              </ul>
            </div>
            <Button className="mt-8 w-full" variant="outline">Get Started</Button>
          </motion.div>

          {/* Pro Plan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            whileHover={{ y: -10 }}
            className="relative flex flex-col p-6 bg-card/60 backdrop-blur-xl rounded-2xl shadow-2xl border-2 border-primary justify-between z-10 overflow-hidden"
          >
            <div className="absolute inset-0 bg-primary/5 blur-2xl -z-10 rounded-2xl" />
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
            
            <div className="absolute -top-4 right-4 bg-primary text-primary-foreground text-sm font-bold px-4 py-1 rounded-full shadow-lg shadow-primary/30">
              Most Popular
            </div>
            <div>
              <h3 className="text-2xl font-bold text-foreground">Pro</h3>
              <p className="mt-2 text-muted-foreground">For professionals accelerating their career.</p>
              <div className="mt-4 text-4xl font-bold text-foreground">$5.55<span className="text-lg text-muted-foreground font-medium">/mo</span></div>
              <ul className="mt-6 space-y-3">
                <li className="flex items-center text-foreground font-medium">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  All Basic features
                </li>
                <li className="flex items-center text-foreground font-medium">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  Advanced AI recommendations
                </li>
                <li className="flex items-center text-foreground font-medium">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  Premium course access
                </li>
                <li className="flex items-center text-foreground font-medium">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  Employer visibility
                </li>
              </ul>
            </div>
            <Button className="mt-8 w-full bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300">Start Pro Trial</Button>
          </motion.div>

          {/* Enterprise Plan */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            whileHover={{ y: -10 }}
            className="flex flex-col p-6 bg-card/40 backdrop-blur-md rounded-2xl shadow-lg border border-border/50 justify-between relative group hover:border-primary/30 transition-all duration-300"
          >
            <div>
              <h3 className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors">Enterprise</h3>
              <p className="mt-2 text-muted-foreground">For teams and organizations.</p>
              <div className="mt-4 text-4xl font-bold text-foreground">Custom</div>
              <ul className="mt-6 space-y-3">
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-green-500" />
                  All Pro features
                </li>
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-green-500" />
                  Dedicated account manager
                </li>
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-green-500" />
                  Custom integrations
                </li>
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-green-500" />
                  Team analytics
                </li>
              </ul>
            </div>
            <Button className="mt-8 w-full" variant="outline">Contact Sales</Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
