import { NumberTicker } from "@/components/ui/number-ticker";
import { Users, Book, Briefcase } from "lucide-react";

export const Stats = () => {
  const stats = [
    {
      value: 10000,
      label: "Learners Enrolled",
      icon: <Users className="w-12 h-12 text-primary" />,
    },
    {
      value: 500,
      label: "Courses Available",
      icon: <Book className="w-12 h-12 text-primary" />,
    },
    {
      value: 100,
      label: "Partner Companies",
      icon: <Briefcase className="w-12 h-12 text-primary" />,
    },
  ];

  return (
    <section className="w-full py-12 md:py-24 lg:py-32 bg-muted dark:bg-muted">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="flex flex-col items-center text-center p-8 rounded-lg bg-card shadow-lg"
            >
              <div className="mb-4">{stat.icon}</div>
              <h3 className="text-5xl font-bold text-card-foreground">
                <NumberTicker value={stat.value} />+
              </h3>
              <p className="text-lg text-muted-foreground mt-2">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
