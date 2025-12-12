"use client";

import { useState, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mockCompany } from "@/lib/employer-mock-data";
import { Building, Globe, Users, Text, ShieldCheck } from "lucide-react";
import Image from 'next/image';

export default function CompanyPage() {
  const [company, setCompany] = useState(mockCompany);

  const profileStrength = useMemo(() => {
    let score = 0;
    if (company.name) score += 20;
    if (company.website) score += 20;
    if (company.industry) score += 20;
    if (company.size) score += 20;
    if (company.description && company.description.length > 50) score += 20;
    return score;
  }, [company]);

  return (
    <div className="space-y-8 animate-in fade-in max-w-4xl mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white">Company Profile</h1>
        <p className="text-slate-400">This information will be visible to potential candidates.</p>
      </div>

      <div className="grid md:grid-cols-[1fr_300px] gap-8 items-start">
        <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-2xl space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Industry</label>
                    <div className="relative">
                        <Building className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                        <Input 
                            value={company.industry} 
                            onChange={(e) => setCompany({...company, industry: e.target.value})}
                            className="pl-10 bg-slate-950 border-slate-800 text-white h-11" 
                        />
                    </div>
                </div>
                 <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Company Size</label>
                    <div className="relative">
                        <Users className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                        <Input 
                            value={company.size} 
                            onChange={(e) => setCompany({...company, size: e.target.value})}
                            className="pl-10 bg-slate-950 border-slate-800 text-white h-11" 
                        />
                    </div>
                </div>
            </div>
            
            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Company Description</label>
                <div className="relative">
                    <Text className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <textarea 
                        className="w-full min-h-[120px] p-3 pl-10 rounded-md bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={company.description}
                        onChange={(e) => setCompany({...company, description: e.target.value})}
                    />
                </div>
                <p className="text-xs text-slate-500 pl-1">A brief, engaging description of your company&apos;s mission and culture.</p>
            </div>

            <div className="flex justify-end pt-4">
                <Button className="bg-blue-600 hover:bg-blue-500 text-white">Save Changes</Button>
            </div>
        </div>

        <div className="space-y-6">
            <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl">
                <div className="flex items-center gap-4">
                    <Image src={company.logo} alt={company.name} width={60} height={60} className="rounded-lg border-2 border-slate-700 bg-slate-800" />
                    <div>
                        <h3 className="font-bold text-white">{company.name}</h3>
                        <div className="flex items-center gap-2 text-xs text-blue-400 cursor-pointer hover:underline">
                            <Globe className="w-3 h-3" />
                            <span>{company.website}</span>
                        </div>
                    </div>
                </div>
            </div>
            <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Profile Strength</h3>
                <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16">
                        <svg className="w-full h-full" viewBox="0 0 36 36">
                            <path
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                className="stroke-current text-slate-700"
                                strokeWidth="3" fill="none"
                            />
                            <path
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                className="stroke-current text-emerald-500"
                                strokeWidth="3" fill="none"
                                strokeDasharray={`${profileStrength}, 100`}
                                strokeLinecap="round"
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xl font-bold text-white">{profileStrength}%</span>
                        </div>
                    </div>
                    <p className="flex-1 text-sm text-slate-300">Complete your profile to attract the best talent.</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}