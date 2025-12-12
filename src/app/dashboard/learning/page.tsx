"use client";

import { useEffect, useState } from "react";
import { Loader2, BookOpen, ExternalLink, PlayCircle, FileText } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { getLearningResources, LearningResource } from "@/lib/user-data";
import { Button } from "@/components/ui/button";

export default function LearningPage() {
  const { user } = useAuth();
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      getLearningResources(user.id).then(data => {
        setResources(data);
        setLoading(false);
      });
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (resources.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-6 animate-in fade-in">
        <div className="p-6 rounded-full bg-slate-900/50 border border-slate-800">
          <BookOpen className="w-12 h-12 text-slate-500" />
        </div>
        <h2 className="text-2xl font-bold text-white">Your Library is Empty</h2>
        <p className="text-slate-400 max-w-md">
          Go to the Skill Atlas, select a node, and click &quot;Generate Learning Path&quot; to save resources here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white">Learning Hub</h1>
        <p className="text-slate-400">Your curated collection of learning materials.</p>
      </div>

      <div className="grid gap-4">
        {resources.map((res) => (
          <div key={res.id} className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center gap-4 hover:border-slate-700 transition-colors">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
               {res.type === 'video' ? <PlayCircle className="w-6 h-6 text-red-400" /> : <FileText className="w-6 h-6 text-blue-400" />}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-white truncate">{res.title}</h3>
              <p className="text-sm text-slate-500 truncate">{res.provider} • {res.type}</p>
            </div>
            <Button asChild size="sm" variant="outline" className="border-slate-700 hover:bg-slate-800">
              <a href={res.url} target="_blank" rel="noopener noreferrer">
                Open <ExternalLink className="ml-2 w-3 h-3" />
              </a>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}