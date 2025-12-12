"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/animate-ui/components/radix/accordion";
import { motion } from "framer-motion";

const faqItems = [
  {
    question: "What is SkillBridge?",
    answer: "SkillBridge is an AI-powered career development and talent-matching platform that helps learners build the exact skills required for real jobs, while giving employers access to candidates with verified, data-backed skill progress.",
  },
  {
    question: "How does SkillBridge use AI?",
    answer: "SkillBridge uses AI to provide personalized course recommendations, map out skill pathways, and connect learners with relevant job opportunities based on their skill development.",
  },
  {
    question: "What is the Skill Atlas?",
    answer: "The Skill Atlas is an interactive visual roadmap that displays skills as interconnected nodes. It helps learners visualize their career path, track progress, and discover relevant course recommendations.",
  },
  {
    question: "How do I track my progress?",
    answer: "Learners can track their progress for each skill, earn badges, and achieve completion levels. The Skill Atlas visually updates to show your completed roadmap sections.",
  },
  {
    question: "Can employers find me through SkillBridge?",
    answer: "Yes, employers can explore roles and see candidates progressing toward those skills. Your completed skills and learning analytics are visible to employers, allowing them to discover skill-verified talent.",
  },
];

export const Faq = () => {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32 bg-background relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,var(--primary-ultralight)_0%,transparent_70%)] opacity-10 dark:opacity-5 pointer-events-none" />
      <div className="container mx-auto px-4 md:px-6 relative">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-foreground">
              Frequently Asked Questions
            </h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              Find answers to the most common questions about SkillBridge.
            </p>
          </div>
        </div>
        <div className="mx-auto w-full max-w-3xl mt-12">
          <Accordion type="single" collapsible className="w-full space-y-4">
            {faqItems.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <AccordionItem value={`item-${index}`} className="border rounded-lg px-4 bg-card/30 backdrop-blur-sm">
                  <AccordionTrigger className="text-lg font-medium text-foreground hover:no-underline hover:text-primary transition-colors py-4">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-base pb-4">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};
