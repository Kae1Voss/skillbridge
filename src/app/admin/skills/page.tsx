"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle, 
  AlertCircle, 
  ExternalLink, 
  Search, 
  Filter,
  Loader2,
  Database,
  ShieldCheck,
  BrainCircuit
} from "lucide-react";
import { Input } from "@/components/ui/input";

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "draft" | "verified">("draft");

  useEffect(() => {
    fetchSkills();
  }, [filter]);

  async function fetchSkills() {
    setLoading(true);
    let query = supabase
      .from("skills")
      .select("*")
      .order("created_at", { ascending: false });

    if (filter !== "all") {
      query = query.contains("provenance", { verification_status: filter });
    }

    const { data, error } = await query;
    if (!error) setSkills(data || []);
    setLoading(false);
  }

  async function verifySkill(id: string, currentProvenance: any) {
    const newProvenance = {
      ...currentProvenance,
      verification_status: "verified",
      verified_at: new Date().toISOString(),
      verified_by: "admin"
    };

    const { error } = await supabase
      .from("skills")
      .update({ provenance: newProvenance })
      .eq("id", id);

    if (!error) {
      setSkills(prev => prev.filter(s => s.id !== id));
    }
  }

  const filteredSkills = skills.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2">
            <BrainCircuit className="text-blue-500 w-8 h-8" />
            Human-in-the-Loop: Skills Registry
          </h2>
          <p className="text-slate-400 mt-1">Review and verify AI-generated taxonomy nodes for the Master Graph.</p>
        </div>
        
        <div className="flex gap-2">
           <Button 
            variant={filter === 'draft' ? 'default' : 'outline'} 
            onClick={() => setFilter('draft')}
            className={filter === 'draft' ? 'bg-blue-600' : ''}
           >
             Pending Review ({skills.length})
           </Button>
           <Button 
            variant={filter === 'verified' ? 'default' : 'outline'} 
            onClick={() => setFilter('verified')}
            className={filter === 'verified' ? 'bg-emerald-600' : ''}
           >
             Verified
           </Button>
           <Button 
            variant={filter === 'all' ? 'default' : 'outline'} 
            onClick={() => setFilter('all')}
           >
             All Atoms
           </Button>
        </div>
      </div>

      <div className="flex gap-4 items-center bg-slate-900/50 p-4 rounded-xl border border-slate-800">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <Input 
            placeholder="Search skills by name or slug..." 
            className="pl-10 bg-slate-950 border-slate-800"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="text-sm text-slate-500 font-medium">
          Showing {filteredSkills.length} nodes
        </div>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <Table>
          <TableHeader className="bg-slate-950">
            <TableRow className="hover:bg-transparent border-slate-800">
              <TableHead className="w-[250px]">Skill Node</TableHead>
              <TableHead>Capability & Description</TableHead>
              <TableHead className="w-[150px]">Provenance</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="h-64 text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-500 mb-2" />
                  <p className="text-slate-400">Loading Registry...</p>
                </TableCell>
              </TableRow>
            ) : filteredSkills.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-64 text-center">
                   <div className="flex flex-col items-center gap-2 text-slate-500">
                      <ShieldCheck className="w-12 h-12 opacity-20" />
                      <p>No skills matching your criteria.</p>
                   </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredSkills.map((skill) => (
                <TableRow key={skill.id} className="border-slate-800 hover:bg-slate-800/20 transition-colors">
                  <TableCell>
                    <div className="font-bold text-white">{skill.name}</div>
                    <code className="text-[10px] text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded">{skill.slug}</code>
                    <div className="mt-2 flex gap-1 flex-wrap">
                       <Badge variant="outline" className="text-[10px] uppercase border-slate-700">{skill.category}</Badge>
                       <Badge variant="outline" className="text-[10px] uppercase border-slate-700 bg-slate-950">{skill.atomicity}</Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-slate-200 line-clamp-2 italic mb-1">
                      &quot;{skill.capability}&quot;
                    </div>
                    <div className="text-xs text-slate-400 line-clamp-2">
                      {skill.description}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-[10px] uppercase font-bold text-slate-500 mb-1">Method:</div>
                    <div className="text-xs text-slate-300 mb-2">{skill.provenance?.method || 'Unknown'}</div>
                    {skill.provenance?.source_url && (
                      <a 
                        href={skill.provenance.source_url} 
                        target="_blank" 
                        className="text-blue-400 hover:text-blue-300 text-[10px] flex items-center gap-1"
                      >
                        Docs <ExternalLink className="w-2 h-2" />
                      </a>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {skill.provenance?.verification_status === 'draft' ? (
                      <Button 
                        size="sm" 
                        className="bg-emerald-600 hover:bg-emerald-500 text-white gap-2 shadow-lg shadow-emerald-900/20"
                        onClick={() => verifySkill(skill.id, skill.provenance)}
                      >
                        <CheckCircle className="w-4 h-4" />
                        Verify Node
                      </Button>
                    ) : (
                      <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                        Verified
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
