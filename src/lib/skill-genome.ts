import { supabase, supabaseService } from '@/lib/supabase';
import { ingestOccupationGraph } from './atlas-ingestor';
import { GoogleGenerativeAI } from '@google/generative-ai';

export interface SkillNode {
  id: string;
  label: string;
  description: string;
  capability: string;
  category: 'language' | 'framework' | 'tool' | 'concept' | 'soft-skill';
  clusterLabel: string;
  atomicity: 'atomic' | 'composite';
  demo_type: 'quiz' | 'coding_challenge' | 'project';
  market_score: number;
  provenance: {
    source_type: 'official_docs' | 'job_description' | 'curriculum_consensus';
    method: string;
    verification_status: 'draft' | 'verified';
  };
  dependencies: any[]; // Flexible for parsing
}

export interface SkillGraphData {
  nodes: SkillNode[];
  edges: any[]; 
  mainRole: string;
}

export function getSlug(text: string): string {
    return text.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

async function callGemini(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is missing from environment variables.");
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text().replace(/```json/g, '').replace(/```/g, '').trim();
}

export async function generateSkillGenome(
  occupation: string,
  specialization?: string,
  experienceLevel?: 'beginner' | 'intermediate' | 'advanced'
): Promise<SkillGraphData> {
  
  const canonicalSlug = getSlug(occupation);

  // 1. Check Cache
  try {
    const { data: cachedMap } = await supabaseService.from('skill_maps').select('*').eq('canonical_slug', canonicalSlug).maybeSingle();
    if (cachedMap) {
      console.log('✅ Cache Hit. Syncing...');
      await ingestOccupationGraph(occupation, cachedMap.skills_data as SkillGraphData);
      return cachedMap.skills_data as SkillGraphData;
    }
  } catch (err) { console.warn("Cache check failed", err); }

  // 2. Generate
  const prompt = `
    Build a HIERARCHICAL Skill Tech Tree for "${occupation}" ${specialization ? `(Focus: ${specialization})` : ''}.
    Experience Level: ${experienceLevel || 'beginner'}.

    CRITICAL: Group related skills into 4-6 high-level "Clusters" (Modules).
    Every node MUST have a "clusterLabel" (e.g. "Basics", "Advanced UI", "Server Logic").
    
    Nodes (~20): 
    - id (kebab-slug), label, description, capability, category, atomicity, demo_type, market_score, clusterLabel.
    - dependencies: [{ id, rationale }]
    
    Return valid JSON ONLY.
  `;

  try {
    const text = await callGemini(prompt);
    const parsed = JSON.parse(text);
    const nodes = (parsed.nodes || []).map((n: any) => ({
        ...n,
        clusterLabel: n.clusterLabel || n.category || "General"
    }));
    
    const edges: any[] = [];
    nodes.forEach((node: any) => {
      if (node.dependencies) {
        node.dependencies.forEach((dep: any) => {
          const parentId = typeof dep === 'string' ? dep : (dep.id || dep.slug);
          if (parentId) {
            edges.push({
              source: parentId,
              target: node.id,
              type: 'hard_req',
              logic_type: 'AND',
              rationale: (typeof dep === 'object' ? dep.rationale : null) || 'Essential prerequisite.',
              provenance_logic: 'Technical necessity'
            });
          }
        });
      }
    });

    const graphData = { nodes, edges, mainRole: occupation };
    
    // 3. Ingest
    const success = await ingestOccupationGraph(occupation, graphData);
    if (!success) throw new Error("Failed to ingest roadmap into Master Graph. Is the cluster_label column added?");

    // 4. Cache
    await supabaseService.from('skill_maps').upsert({
      occupation_title: occupation,
      specialization_query: specialization || '',
      canonical_slug: canonicalSlug, 
      skills_data: graphData
    }, { onConflict: 'canonical_slug' });

    return graphData;
  } catch (error: any) {
    console.error("❌ Generation Error:", error.message);
    throw error;
  }
}
