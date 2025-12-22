import { supabase } from '@/lib/supabase';

// The "Genome" Node Structure
export interface SkillNode {
  id: string;
  label: string;
  description: string;
  category: 'core' | 'framework' | 'tool' | 'concept' | 'soft-skill';
  weight: number; // 1-100 importance
  dependencies: string[]; // IDs of prerequisite skills
  roles: string[]; // Just ["target"] essentially
  positionHint?: 'core' | 'target'; // Simplified hints
  status?: 'locked' | 'unlocked' | 'in-progress' | 'completed'; 
}

export interface SkillGraphData {
  nodes: SkillNode[];
  edges: { source: string; target: string }[]; 
  mainRole: string;
}

// Helper to normalize user input into a cache key
async function getCanonicalSlug(occupation: string, specialization?: string): Promise<string> {
  const prompt = `
    Task: Normalize this job search query into a standardized, hyphenated "Canonical Slug".
    
    Input Occupation: "${occupation}"
    Input Specialization: "${specialization || 'General'}"

    Rules:
    1. Combine the intent. If occupation is "Web Dev" and specialization is "React", the role is "React Developer".
    2. Output a clean, kebab-case slug. (e.g., "react-frontend-developer", "python-backend-engineer", "fullstack-javascript").
    3. Be specific but standard. "Next.js Developer" -> "nextjs-developer".
    4. Return ONLY the slug string. No JSON, no explanation.
  `;

  try {
    // Get current session for auth token
    const { data: { session } } = await supabase.auth.getSession();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (session?.access_token) {
      headers['Authorization'] = `Bearer ${session.access_token}`;
    }

    const response = await fetch('/api/gemini', {
      method: 'POST',
      headers,
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) return `${occupation}-${specialization || ''}`.toLowerCase().replace(/\s+/g, '-');

    const data = await response.json();
    return data.text.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
  } catch (e) {
    console.error("Normalization failed", e);
    return `${occupation}-${specialization || ''}`.toLowerCase().replace(/\s+/g, '-');
  }
}

export async function generateSkillGenome(
  occupation: string,
  specialization?: string,
  experienceLevel?: 'beginner' | 'intermediate' | 'advanced'
): Promise<SkillGraphData> {
  
  // 1. Normalize inputs to find a Cache Key
  const canonicalSlug = await getCanonicalSlug(occupation, specialization);
  console.log(`Canonical Cache Key: ${canonicalSlug}`);

  // 2. Check Cache
  try {
    const { data: cachedMap } = await supabase
      .from('skill_maps')
      .select('*')
      .eq('canonical_slug', canonicalSlug)
      .limit(1)
      .maybeSingle();

    if (cachedMap) {
      console.log('Skill Genome Cache Hit!');
      return cachedMap.skills_data as SkillGraphData;
    }
  } catch (err) {
    console.warn("Cache lookup failed, proceeding to generate.", err);
  }

  // 3. Generate if Miss
  const prompt = `
    Role: Senior CTO and Curriculum Architect.
    Task: Create a definitive "Skill Tech Tree" (Dependency Graph) for a user wanting to become a "${occupation}"${specialization ? ` specializing in "${specialization}"` : ''}.

    Topology:
    1. **CORE (Roots):** Universal, fundamental skills (e.g., "Computer Science Basics", "Git", "Terminal", "HTTP"). Tag with "positionHint": "core".
    2. **TARGET PATH (Tree):** The specific, progressive path to mastery. Tag with "positionHint": "target".

    Instructions:
    - **Generate ~20-30 Nodes total.**
    - **Core:** 4-6 nodes. These are the foundation.
    - **Target Path:** 15-20 nodes. This path must be deep and detailed.
      * Start with basics of the role.
      * Move to intermediate tools/frameworks.
      * End with advanced concepts and mastery.
      * **CRITICAL:** The final node MUST be named "Senior ${occupation}" (or similar mastery title) and represent the end goal.
    
    Dependencies:
    - Create a logical flow. You cannot learn the Framework before the Language.
    - Ensure the graph is fully connected (no orphans).
    - **DAG Structure:** Directed Acyclic Graph.

    Experience Level Calibration ("${experienceLevel || 'beginner'}"):
    - Just generate the full map. The UI handles the pre-completion visuals.

    Output JSON Schema:
    {
      "nodes": [
        {
          "id": "kebab-id",
          "label": "Short Name",
          "description": "Why it matters.",
          "category": "core" | "framework" | "tool" | "concept",
          "dependencies": ["parent-id"],
          "positionHint": "core" | "target"
        }
      ]
    }
  `;

  try {
    // Get current session for auth token
    const { data: { session } } = await supabase.auth.getSession();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (session?.access_token) {
      headers['Authorization'] = `Bearer ${session.access_token}`;
    }

    const response = await fetch('/api/gemini', {
      method: 'POST',
      headers,
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
        console.error(`API call failed: ${response.statusText}`);
        return {
            nodes: [],
            edges: [],
            mainRole: occupation
        };
    }

    const data = await response.json();
    const jsonStr = data.text;
    const parsed = JSON.parse(jsonStr);
    
    const nodes: SkillNode[] = parsed.nodes;

    // Auto-generate edges
    const edges: { source: string; target: string }[] = [];
    nodes.forEach(node => {
      if (node.dependencies) {
        node.dependencies.forEach(depId => {
          if (nodes.find(n => n.id === depId)) {
            edges.push({ source: depId, target: node.id });
          }
        });
      }
    });

    const graphData: SkillGraphData = { nodes, edges, mainRole: occupation };

    // 4. Save to Cache
    try {
      await supabase.from('skill_maps').upsert({
        occupation_title: occupation,
        specialization_query: specialization || '',
        canonical_slug: canonicalSlug, 
        skills_data: graphData
      }, { onConflict: 'canonical_slug' });
      
      console.log('Skill Genome Saved to Cache.');
    } catch (e) {
      console.error("Failed to cache genome:", e);
    }

    return graphData;

  } catch (error) {
    console.error("Genome Generation Failed:", error);
    return {
        nodes: [],
        edges: [],
        mainRole: occupation
    };
  }
}