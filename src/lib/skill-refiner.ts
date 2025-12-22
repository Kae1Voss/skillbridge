import { supabase } from '@/lib/supabase';
import { getOccupationSkills, EscoSkill as RawEscoSkill } from '@/lib/esco';

export interface Skill {
  title: string;
  uri: string;
  type: 'essential' | 'optional';
  originalEscoUri?: string; // To link back to the generic ESCO skill if it was refined
}

interface SkillMapCacheEntry {
  occupation_title: string;
  specialization_query: string;
  skills_data: Skill[];
}

// Function to refine ESCO skills based on specialization using AI
export async function refineSkills(
  occupationTitle: string,
  occupationUri: string,
  specialization: string
): Promise<Skill[]> {
  // 1. Check cache first
  const { data: cachedMap, error: cacheError } = await supabase
    .from('skill_maps')
    .select('*')
    .eq('occupation_title', occupationTitle)
    .eq('specialization_query', specialization)
    .limit(1)
    .single();

  if (cachedMap && !cacheError) {
    console.log('Skill map found in cache.');
    return cachedMap.skills_data as Skill[];
  }

  // 2. If not in cache, fetch raw ESCO skills
  console.log('Skill map not in cache, fetching from ESCO and refining...');
  const rawEscoSkills = await getOccupationSkills(occupationUri);

  const refinedSkills: Skill[] = [];
  const genericSkillPrompts: { skill: RawEscoSkill; prompt: string }[] = [];

  // Identify generic skills that need AI refinement
  for (const skill of rawEscoSkills) {
    const lowerTitle = skill.title.toLowerCase();
    if (
      lowerTitle.includes('frameworks') ||
      lowerTitle.includes('programming languages') ||
      lowerTitle.includes('tools') ||
      lowerTitle.includes('platforms') ||
      lowerTitle.includes('technologies') ||
      lowerTitle.includes('methods') ||
      lowerTitle.includes('design concepts') ||
      lowerTitle.includes('development') ||
      // Add more keywords for generic skills
      skill.type === 'optional' // Often optional skills are too generic too
    ) {
      const prompt = `Given the ESCO skill "${skill.title}" for the occupation "${occupationTitle}", and the user's desired specialization is "${specialization}", break down or refine this skill into 3-5 more specific, modern technical skills. Focus on popular and highly relevant terms. Return only a JSON array of strings, where each string is a refined skill title. Example: ["React.js", "Vue.js", "Angular"]. Ensure the output is *only* the JSON array, nothing else.`;
      genericSkillPrompts.push({ skill, prompt });
    } else {
      refinedSkills.push(skill); // Keep non-generic skills as is
    }
  }

  // Process generic skills with Gemini (batching could be an optimization here)
  const { data: { session } } = await supabase.auth.getSession();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (session?.access_token) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  }

  for (const { skill: genericEscoSkill, prompt } of genericSkillPrompts) {
    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers,
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        console.error(`Gemini API call failed for skill "${genericEscoSkill.title}":`, response.statusText);
        // Fallback: Add the original generic skill if refinement fails
        refinedSkills.push({ ...genericEscoSkill, originalEscoUri: genericEscoSkill.uri });
        continue;
      }

      const data = await response.json();
      const aiGeneratedSkills = data.text; // Assuming 'text' contains the JSON string

      if (aiGeneratedSkills) {
        try {
          const parsedSkills: string[] = JSON.parse(aiGeneratedSkills);
          for (const refinedTitle of parsedSkills) {
            refinedSkills.push({
              title: refinedTitle,
              uri: `${genericEscoSkill.uri}/${refinedTitle.toLowerCase().replace(/[^a-z0-9]/g, '-')}`, // Create a derived URI
              type: genericEscoSkill.type,
              originalEscoUri: genericEscoSkill.uri,
            });
          }
        } catch (parseError) {
          console.error('Failed to parse AI generated skills:', parseError);
          // Fallback: Add the original generic skill if parsing fails
          refinedSkills.push({ ...genericEscoSkill, originalEscoUri: genericEscoSkill.uri });
        }
      } else {
        // Fallback: Add the original generic skill if no AI text
        refinedSkills.push({ ...genericEscoSkill, originalEscoUri: genericEscoSkill.uri });
      }
    } catch (apiError) {
      console.error(`Error refining skill "${genericEscoSkill.title}" with Gemini:`, apiError);
      // Fallback: Add the original generic skill if API call fails
      refinedSkills.push({ ...genericEscoSkill, originalEscoUri: genericEscoSkill.uri });
    }
  }

  // 3. Store in cache
  const { error: insertError } = await supabase.from('skill_maps').insert({
    occupation_title: occupationTitle,
    specialization_query: specialization,
    skills_data: refinedSkills,
  } as SkillMapCacheEntry); // Type assertion for correct data shape

  if (insertError) {
    console.error('Failed to save skill map to cache:', insertError);
  } else {
    console.log('Skill map saved to cache.');
  }

  return refinedSkills;
}
