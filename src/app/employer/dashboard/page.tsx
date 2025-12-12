"use client";

import { Building, Users, Search, BarChart2, Briefcase, FileText, Video, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import Link from "next/link";
import { mockCandidates, mockCompany } from "@/lib/employer-mock-data";

// Standalone, robust Bar Chart Component
const SimpleBarChart = ({ data, title }: { data: { name: string, value: number }[], title: string }) => {
    // Guard against empty or invalid data
    if (!data || data.length === 0) {
        return (
            <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 flex flex-col h-64 justify-center items-center">
                <p className="text-slate-500">No data available for chart.</p>
            </div>
        );
    }

    const maxValue = Math.max(...data.map(d => d.value));
    const maxBarHeightPx = 180;

    return (
        <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 flex flex-col h-64">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">{title}</h3>
                <BarChart2 className="w-5 h-5 text-slate-500" />
            </div>
            <div className="relative flex-1 w-full min-h-0">
              <div className="absolute inset-0 flex justify-around items-end gap-2 px-2">
                  {data.map((item, i) => (
                      <div key={i} className="w-full flex flex-col items-center gap-2 group">
                          <div 
                              className="w-3/4 bg-blue-700 group-hover:bg-blue-600 transition-colors rounded-t-md relative"
                              style={{ height: `${maxValue > 0 ? (item.value / maxValue) * maxBarHeightPx : 0}px` }}
                          >
                              <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity">{item.value}</span>
                          </div>
                          <span className="text-xs text-slate-500 font-medium">{item.name}</span>
                      </div>
                  ))}
              </div>
            </div>
        </div>
    )
}

// Mock data for new sections
const openRoles = [
    { title: "React Frontend Developer", candidates: 28, type: "Full-time" },
    { title: "Python Backend Engineer", candidates: 15, type: "Full-time" },
    { title: "Unreal Engine Developer", candidates: 9, type: "Contract" },
    { title: "UI/UX Designer", candidates: 35, type: "Part-time" },
];

const hiringPipeline = [
    { stage: "Sourced", count: 125, icon: Search },
    { stage: "Screening", count: 48, icon: FileText },
    { stage: "Interview", count: 16, icon: Video },
    { stage: "Offer", count: 3, icon: UserCheck },
];

export default function EmployerDashboardPage() {
  const matchingCandidates = mockCandidates.slice(0, 3);
  
  // Correct, non-empty data for the chart
  const monthlyCandidatesData = [
      { name: "Jan", value: 32 },
      { name: "Feb", value: 45 },
      { name: "Mar", value: 67 },
      { name: "Apr", value: 55 },
      { name: "May", value: 82 },
      { name: "Jun", value: 95 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white">Employer Dashboard</h1>
        <p className="text-slate-400">Welcome back, {mockCompany.name}.</p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
            <SimpleBarChart data={monthlyCandidatesData} title="New Candidates per Month" />

            <div className="space-y-4">
                <h2 className="text-xl font-bold text-white">Open Roles</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {openRoles.map(role => (
                        <div key={role.title} className="p-4 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-800/50 transition-colors">
                            <div className="flex justify-between items-start">
                                <h3 className="font-bold text-white">{role.title}</h3>
                                <Badge variant={role.type === 'Full-time' ? 'default' : 'secondary'} className={role.type === 'Full-time' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}>{role.type}</Badge>
                            </div>
                            <p className="text-sm text-slate-400 mt-2">{role.candidates} active candidates</p>
                            <Button size="sm" variant="outline" className="mt-4 w-full h-8 text-xs border-slate-700 hover:bg-slate-700">View Candidates</Button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
        
        {/* Right Column */}
        <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Hiring Pipeline</h3>
                <div className="space-y-4">
                    {hiringPipeline.map(stage => (
                        <div key={stage.stage} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-800/50 rounded-md">
                                    <stage.icon className="w-4 h-4 text-slate-400"/>
                                </div>
                                <span className="font-semibold text-slate-300">{stage.stage}</span>
                            </div>
                            <span className="font-bold text-white">{stage.count}</span>
                        </div>
                    ))}
                </div>
            </div>
            <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Candidate Spotlight</h3>
                <div className="space-y-3">
                    {matchingCandidates.map(candidate => (
                        <div key={candidate.id} className="flex items-center gap-3 group">
                            <Image src={candidate.avatar} alt={candidate.name} width={40} height={40} className="rounded-full border-2 border-slate-700" />
                            <div className="flex-1">
                                <p className="font-bold text-white text-sm group-hover:text-blue-400 transition-colors cursor-pointer">{candidate.name}</p>
                                <p className="text-xs text-slate-500">{candidate.role}</p>
                            </div>
                            <div className="text-xs font-bold text-blue-400">{candidate.progress}%</div>
                        </div>
                    ))}
                </div>
                 <Link href="/employer/candidates" className="w-full">
                    <Button variant="outline" size="sm" className="border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 w-full mt-4">
                        <Search className="w-3 h-3 mr-2" />
                        Find Talent
                    </Button>
                </Link>
            </div>
        </div>
      </div>
    </div>
  );
}
