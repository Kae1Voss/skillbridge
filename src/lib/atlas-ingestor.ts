import { supabaseService as supabase } from '@/lib/supabase';
import { SkillGraphData } from './skill-genome';

/**
 * Resilient Ingestor: Transforms AI JSON into the Structured Master Graph.
 */
export async function ingestOccupationGraph(occupationTitle: string, graphData: SkillGraphData) {
  console.log(`🚀 Ingesting Clustered Roadmap: ${occupationTitle}`);

  const occupationSlug = occupationTitle.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

  try {
    // 1. Ensure Occupation exists
    const { data: occupation, error: occError } = await supabase
      .from('occupations')
      .upsert({
        slug: occupationSlug,
        name: occupationTitle,
        description: `AI Roadmap for ${occupationTitle}`
      }, { onConflict: 'slug' })
      .select('id')
      .single();

    if (occError || !occupation) {
      console.error("❌ DB Error (Occupations):", occError?.message);
      return false;
    }

    const occupationId = occupation.id;
    const skillIdMap: Record<string, string> = {}; 

    // 2. Upsert all Skills
    for (const node of graphData.nodes) {
      const skillSlug = node.id || (node as any).slug;
      const skillName = node.label || (node as any).name || (node as any).title;
      
      if (!skillSlug || !skillName) continue;

      const { data: skill, error: skillError } = await supabase
        .from('skills')
        .upsert({
          slug: skillSlug,
          name: skillName,
          description: node.description || '',
          capability: node.capability || '',
          category: node.category || 'concept',
          cluster_label: node.clusterLabel || (node as any).cluster_label || 'General',
          atomicity: node.atomicity || 'atomic',
          demo_type: node.demo_type || 'quiz',
          market_score: node.market_score || 50,
          provenance: { ...(node.provenance || {}), verification_status: 'draft' }
        }, { onConflict: 'slug' })
        .select('id')
        .single();

      if (skillError) {
        console.error(`❌ DB Error (Skills) for [${skillSlug}]:`, skillError.message);
        return false;
      }

      skillIdMap[skillSlug] = skill!.id;

      // 3. Link to Occupation
      await supabase.from('occupation_skills').upsert({
        occupation_id: occupationId,
        skill_id: skill!.id,
        is_primary: node.label.toLowerCase().includes(occupationTitle.toLowerCase())
      }, { onConflict: 'occupation_id,skill_id' });
    }

    // 4. Upsert Relationships
    const edgesToProcess = [...(graphData.edges || [])];
    for (const edge of edgesToProcess) {
      const parentUuid = skillIdMap[edge.source];
      const childUuid = skillIdMap[edge.target];

      if (!parentUuid || !childUuid) continue;

      const { error: relError } = await supabase
        .from('skill_relationships')
        .upsert({
          prerequisite_skill_id: parentUuid,
          target_skill_id: childUuid,
          type: edge.type || 'hard',
          logic_type: edge.logic_type || 'AND',
          rationale: edge.rationale || 'Necessary foundation.',
          provenance_logic: edge.provenance_logic || 'Technical order.'
        }, { onConflict: 'prerequisite_skill_id,target_skill_id' });

      if (relError && !relError.message.includes('unique constraint')) {
         console.error(`❌ DB Error (Relationships):`, relError.message);
      }
    }

    console.log(`✅ Ingestion Successful for: ${occupationTitle}`);
    return true;

  } catch (error: any) {
    console.error("❌ Ingestor Critical Failure:", error.message);
    return false;
  }
}
