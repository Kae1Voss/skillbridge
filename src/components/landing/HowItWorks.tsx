

export const HowItWorks = () => {
  return (
    <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <div className="inline-block rounded-lg bg-gray-200 px-3 py-1 text-sm">
              How It Works
            </div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Your Path to Success</h2>
            <p className="max-w-[900px] text-gray-500 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              SkillBridge simplifies your career development journey. Here&apos;s how you can get started.
            </p>
          </div>
        </div>
        <div className="relative mt-12 grid gap-12 lg:grid-cols-3">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-300" />
          <div className="relative flex flex-col items-center text-center">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary text-white mb-4 z-10">
              1
            </div>
            <h3 className="text-xl font-bold">Choose Your Career Goal</h3>
            <p className="text-gray-500">
              Select your target occupation, and we&apos;ll map out the skills you need.
            </p>
          </div>
          <div className="relative flex flex-col items-center text-center">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary text-white mb-4 z-10">
              2
            </div>
            <h3 className="text-xl font-bold">Build Your Skill Atlas</h3>
            <p className="text-gray-500">
              Follow our AI-powered recommendations to learn from the best courses.
            </p>
          </div>
          <div className="relative flex flex-col items-center text-center">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary text-white mb-4 z-10">
              3
            </div>
            <h3 className="text-xl font-bold">Connect with Employers</h3>
            <p className="text-gray-500">
              Showcase your verified skills and get discovered by top companies.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
