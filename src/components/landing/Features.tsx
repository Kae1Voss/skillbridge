import Image from "next/image";

export const Features = () => {
  return (
    <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-neutral-surface">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <div className="inline-block rounded-lg bg-primary-ultralight px-3 py-1 text-sm text-primary-dark font-medium">
              Key Features
            </div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-neutral-text-primary">
              Unlock Your Career Potential
            </h2>
            <p className="max-w-[900px] text-neutral-text-secondary md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              SkillBridge provides a comprehensive platform to help you navigate your career path, from skill
              development to landing your dream job.
            </p>
          </div>
        </div>
        <div className="mx-auto grid max-w-5xl items-start gap-8 py-12 sm:grid-cols-2 md:gap-12 lg:grid-cols-3">
          <div className="grid gap-2">
            <div className="flex items-center gap-4">
              <div className="bg-primary-brand rounded-md p-3 flex items-center justify-center">
                <Image
                  src="/globe.svg"
                  alt="Personalized Skill Atlas"
                  width={32}
                  height={32}
                  className="text-white"
                />
              </div>
              <h3 className="text-xl font-bold text-neutral-text-primary">Personalized Skill Atlas</h3>
            </div>
            <p className="text-neutral-text-secondary">
              Visualize your career path with our interactive Skill Atlas, which maps out the skills you need to
              succeed in your chosen field.
            </p>
          </div>
          <div className="grid gap-2">
            <div className="flex items-center gap-4">
              <div className="bg-primary-brand rounded-md p-3 flex items-center justify-center">
                <Image src="/file.svg" alt="AI-Powered Course Recommendations" width={32} height={32} />
              </div>
              <h3 className="text-xl font-bold text-neutral-text-primary">AI-Powered Course Recommendations</h3>
            </div>
            <p className="text-neutral-text-secondary">
              Get personalized course recommendations from top platforms like Coursera, Udemy, and Pluralsight to help
              you acquire new skills.
            </p>
          </div>
          <div className="grid gap-2">
            <div className="flex items-center gap-4">
              <div className="bg-primary-brand rounded-md p-3 flex items-center justify-center">
                <Image src="/window.svg" alt="Progress Tracking & Gamification" width={32} height={32} />
              </div>
              <h3 className="text-xl font-bold text-neutral-text-primary">Progress Tracking & Gamification</h3>
            </div>
            <p className="text-neutral-text-secondary">
              Track your progress, earn badges, and stay motivated with our gamified learning experience.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};