"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Building,
  CreditCard,
  LogOut,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";

const navItems = [
  { label: "Dashboard", href: "/employer/dashboard", icon: LayoutDashboard },
  { label: "Candidates", href: "/employer/candidates", icon: Users },
  { label: "Company", href: "/employer/company", icon: Building },
  { label: "Billing", href: "#", icon: CreditCard },
];

function EmployerSidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 border-r border-slate-800 bg-slate-950/50 backdrop-blur-xl h-screen flex flex-col fixed left-0 top-0 z-50">
      <div className="flex h-[65px] items-center border-b border-slate-800 px-6">
        <Link href="/employer/dashboard" className="flex items-center gap-2">
            <Image src="/logo.png" alt="SkillBridge" width={120} height={30} priority />
            <span className="ml-2 inline-flex items-center rounded-md bg-blue-500/10 px-2 py-1 text-xs font-medium text-blue-400 ring-1 ring-inset ring-blue-500/20">
              Employer
            </span>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-2 py-4">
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
         <div className="flex items-center justify-between">
            <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-red-400 hover:bg-red-950/20 px-3">
                <LogOut className="w-4 h-4 mr-3" />
                Sign Out
            </Button>
            <AnimatedThemeToggler />
         </div>
      </div>
    </div>
  );
}


export default function EmployerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      <EmployerSidebar />
      <main className="flex-1 ml-64 p-8 overflow-y-auto h-screen relative">
        <div className="max-w-7xl mx-auto">
            {children}
        </div>
      </main>
    </div>
  );
}
