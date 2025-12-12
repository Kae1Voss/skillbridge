"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Map,
  BookOpen,
  LineChart,
  Settings,
  LogOut,
  User,
  Cpu
} from "lucide-react";
import { Button } from "@/components/ui/button";

import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { useAuth } from "@/components/auth-provider";

const navItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Skill Atlas", href: "/dashboard/atlas", icon: Map },
  { label: "My Path", href: "/dashboard/learning", icon: BookOpen },
  { label: "Career Insights", href: "/dashboard/career", icon: LineChart },
];

export function Sidebar() {
  const pathname = usePathname();
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  }

  return (
    <div className="w-64 border-r border-slate-800 bg-slate-950/50 backdrop-blur-xl h-[calc(100vh-2.5rem)] flex flex-col fixed left-0 top-10 z-50">
      <div className="flex h-[65px] items-center border-b border-slate-800 px-6">
        <Link href="/dashboard" className="flex items-center">
            <Image src="/logo.png" alt="SkillBridge" width={120} height={30} priority />
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-2 py-4">
        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-2 mb-2">Platform</div>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group",
                isActive
                  ? "bg-blue-600/10 text-blue-400 border border-blue-600/20"
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-900"
              )}
            >
              <item.icon className={cn("w-4 h-4", isActive ? "text-blue-400" : "text-slate-500 group-hover:text-slate-300")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-2">
         <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-2 mb-2">Account</div>
         <Link
            href="/dashboard/profile"
            className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group",
                pathname === "/dashboard/profile"
                  ? "bg-blue-600/10 text-blue-400 border border-blue-600/20"
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-900"
              )}
         >
            <User className="w-4 h-4 text-slate-500 group-hover:text-slate-300" />
            Profile
         </Link>
         <a
            href="mailto:hello@skillbrid.ge?subject=SkillBridge Feedback"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group text-slate-400 hover:text-slate-100 hover:bg-slate-900"
         >
            <div className="flex items-center justify-center w-4 h-4 rounded-full border border-slate-500 group-hover:border-slate-300">
                <span className="text-[10px] font-bold">?</span>
            </div>
            Help & Feedback
         </a>
         <div className="flex items-center justify-between">
            <Button onClick={handleSignOut} variant="ghost" className="w-full justify-start text-slate-400 hover:text-red-400 hover:bg-red-950/20 px-3">
                <LogOut className="w-4 h-4 mr-3" />
                Sign Out
            </Button>
            <AnimatedThemeToggler />
         </div>
      </div>
    </div>
  );
}
