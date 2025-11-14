import { Button } from "@/components/ui/button";
import { CheckIcon } from "lucide-react";

export const Pricing = () => {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32 bg-muted">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-foreground">
              Simple, Transparent Pricing
            </h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              Choose the plan that&apos;s right for you, whether you&apos;re an individual learner or a large enterprise.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 mt-12 md:grid-cols-3 lg:gap-8">
          <div className="flex flex-col p-6 bg-card rounded-lg shadow-lg justify-between">
            <div>
              <h3 className="text-2xl font-bold text-card-foreground">Basic</h3>
              <p className="mt-2 text-muted-foreground">For individuals starting their journey.</p>
              <div className="mt-4 text-4xl font-bold text-card-foreground">Free</div>
              <ul className="mt-4 space-y-2">
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  Access to Skill Atlas
                </li>
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  Basic course recommendations
                </li>
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  Progress tracking
                </li>
              </ul>
            </div>
            <Button className="mt-8 w-full">Get Started</Button>
          </div>
          <div className="relative flex flex-col p-6 bg-card rounded-lg shadow-lg justify-between border-2 border-primary">
            <div className="absolute -top-3 right-3 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
              Popular
            </div>
            <div>
              <h3 className="text-2xl font-bold text-card-foreground">Pro</h3>
              <p className="mt-2 text-muted-foreground">For professionals accelerating their career.</p>
              <div className="mt-4 text-4xl font-bold text-card-foreground">$19<span className="text-lg text-muted-foreground">/month</span></div>
              <ul className="mt-4 space-y-2">
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  All Basic features
                </li>
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  Advanced AI recommendations
                </li>
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  Premium course access
                </li>
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  Employer visibility
                </li>
              </ul>
            </div>
            <Button className="mt-8 w-full">Start Pro Trial</Button>
          </div>
          <div className="flex flex-col p-6 bg-card rounded-lg shadow-lg justify-between">
            <div>
              <h3 className="text-2xl font-bold text-card-foreground">Enterprise</h3>
              <p className="mt-2 text-muted-foreground">For teams and organizations.</p>
              <div className="mt-4 text-4xl font-bold text-card-foreground">Custom</div>
              <ul className="mt-4 space-y-2">
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  All Pro features
                </li>
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  Dedicated account manager
                </li>
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  Custom integrations
                </li>
                <li className="flex items-center text-muted-foreground">
                  <CheckIcon className="w-5 h-5 mr-2 text-primary" />
                  Team analytics
                </li>
              </ul>
            </div>
            <Button className="mt-8 w-full" variant="outline">Contact Sales</Button>
          </div>
        </div>
      </div>
    </section>
  );
};
