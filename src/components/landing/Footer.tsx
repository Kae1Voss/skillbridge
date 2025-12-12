import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Github, Linkedin, Twitter } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-neutral-950 text-neutral-200 py-16 md:py-24 border-t border-neutral-800">
      <div className="container grid grid-cols-1 lg:grid-cols-4 gap-12 mx-auto px-4 md:px-6">
        
        {/* Brand & Description */}
        <div className="flex flex-col gap-6">
          <Link href="/" className="flex items-center gap-2 group" prefetch={false}>
            <Image src="/logo-icon.png" alt="SkillBridge" width={32} height={32} className="group-hover:opacity-80 transition-opacity" />
            <span className="text-xl font-bold tracking-tight text-white">SkillBridge</span>
          </Link>
          <p className="text-neutral-400 leading-relaxed">
            Unlock your potential with our AI-powered career development platform. Building the bridge between learning and earning.
          </p>
          <div className="flex gap-4 mt-2">
            <Link href="#" className="text-neutral-400 hover:text-white transition-colors">
              <Twitter className="w-5 h-5" />
              <span className="sr-only">Twitter</span>
            </Link>
            <Link href="#" className="text-neutral-400 hover:text-white transition-colors">
              <Linkedin className="w-5 h-5" />
              <span className="sr-only">LinkedIn</span>
            </Link>
            <Link href="#" className="text-neutral-400 hover:text-white transition-colors">
              <Github className="w-5 h-5" />
              <span className="sr-only">GitHub</span>
            </Link>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="grid grid-cols-2 gap-8 lg:col-span-2">
          <div className="flex flex-col gap-4">
            <h4 className="font-semibold text-white text-lg">Product</h4>
            <Link href="#features" className="text-neutral-400 hover:text-primary transition-colors hover:translate-x-1 transform duration-200" prefetch={false}>
              Features
            </Link>
            <Link href="#how-it-works" className="text-neutral-400 hover:text-primary transition-colors hover:translate-x-1 transform duration-200" prefetch={false}>
              How It Works
            </Link>
            <Link href="#testimonials" className="text-neutral-400 hover:text-primary transition-colors hover:translate-x-1 transform duration-200" prefetch={false}>
              Testimonials
            </Link>
            <Link href="/pricing" className="text-neutral-400 hover:text-primary transition-colors hover:translate-x-1 transform duration-200" prefetch={false}>
              Pricing
            </Link>
          </div>
          <div className="flex flex-col gap-4">
            <h4 className="font-semibold text-white text-lg">Company</h4>
            <Link href="/about" className="text-neutral-400 hover:text-primary transition-colors hover:translate-x-1 transform duration-200" prefetch={false}>
              About Us
            </Link>
            <Link href="/careers" className="text-neutral-400 hover:text-primary transition-colors hover:translate-x-1 transform duration-200" prefetch={false}>
              Careers
            </Link>
            <Link href="/blog" className="text-neutral-400 hover:text-primary transition-colors hover:translate-x-1 transform duration-200" prefetch={false}>
              Blog
            </Link>
            <Link href="mailto:hello@skillbrid.ge" className="text-neutral-400 hover:text-primary transition-colors hover:translate-x-1 transform duration-200" prefetch={false}>
              hello@skillbrid.ge
            </Link>
          </div>
        </div>

        {/* Newsletter */}
        <div className="flex flex-col gap-4">
          <h4 className="font-semibold text-white text-lg">Stay Updated</h4>
          <p className="text-neutral-400">Subscribe to our newsletter for the latest news and updates.</p>
          <form className="flex flex-col gap-3">
            <Input
              type="email"
              placeholder="Enter your email"
              className="bg-neutral-900 border-neutral-800 text-white placeholder:text-neutral-500 focus:ring-primary focus:border-primary"
            />
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90">
              Subscribe
            </Button>
          </form>
        </div>
      </div>
      
      <div className="container mt-16 pt-8 border-t border-neutral-800 flex flex-col md:flex-row justify-between items-center gap-4 text-neutral-500 text-sm mx-auto px-4 md:px-6">
        <p>&copy; {new Date().getFullYear()} SkillBridge. All rights reserved.</p>
        <div className="flex gap-6">
          <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
};


