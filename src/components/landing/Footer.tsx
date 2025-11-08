import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Footer = () => {
  return (
    <footer className="bg-primary text-white py-12 md:py-16">
      <div className="container grid grid-cols-1 md:grid-cols-4 gap-8 mx-auto">
        <div className="flex flex-col gap-4">
          <Link href="#" className="flex items-center gap-2" prefetch={false}>
            <Image src="/logo.png" alt="SkillBridge" width={32} height={32} />
            <span className="text-lg font-semibold">SkillBridge</span>
          </Link>
          <p className="text-gray-200">
            Unlock your potential with our AI-powered career development platform.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8">
          <div className="flex flex-col gap-2">
            <h4 className="font-semibold">Navigate</h4>
            <Link href="#features" className="text-gray-200 hover:text-white" prefetch={false}>
              Features
            </Link>
            <Link href="#how-it-works" className="text-gray-200 hover:text-white" prefetch={false}>
              How It Works
            </Link>
            <Link href="#testimonials" className="text-gray-200 hover:text-white" prefetch={false}>
              Testimonials
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            <h4 className="font-semibold">Follow Us</h4>
            <Link href="#" className="text-gray-200 hover:text-white" prefetch={false}>
              Twitter
            </Link>
            <Link href="#" className="text-gray-200 hover:text-white" prefetch={false}>
              LinkedIn
            </Link>
            <Link href="#" className="text-gray-200 hover:text-white" prefetch={false}>
              GitHub
            </Link>
          </div>
        </div>
        <div className="col-span-1 md:col-span-2 flex flex-col gap-4">
          <h4 className="font-semibold">Stay Updated</h4>
          <p className="text-gray-200">Subscribe to our newsletter for the latest news and updates.</p>
          <form className="flex gap-2">
            <Input
              type="email"
              placeholder="Enter your email"
              className="flex-1 bg-primary border-gray-200 text-white"
            />
            <Button type="submit" variant="secondary" className="bg-white text-primary hover:bg-gray-200">
              Subscribe
            </Button>
          </form>
        </div>
      </div>
      <div className="container mt-8 text-center text-gray-200">
        <p>&copy; 2024 SkillBridge. All rights reserved.</p>
      </div>
    </footer>
  );
};
