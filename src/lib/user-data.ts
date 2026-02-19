import { supabase } from "@/lib/supabase";

export interface UserSkill {
  id: string;
  skill_id: string;
  status: 'locked' | 'unlocked' | 'in-progress' | 'completed';
  updated_at: string;
}

export async function getUserSkills(userId: string): Promise<UserSkill[]> {
  const { data, error } = await supabase
    .from('user_skill_progress')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error("Error fetching user skills:", error);
    return [];
  }
  return (data as any) || [];
}

export async function updateUserSkill(userId: string, skillId: string, status: 'in-progress' | 'completed' | 'not-started' | 'unlocked' | 'locked') {
  if (status === 'not-started' || status === 'locked') {
    // Delete the progress record to reset to default/locked state
    await supabase.from('user_skill_progress').delete().match({ user_id: userId, skill_id: skillId });
  } else {
    // Upsert
    await supabase.from('user_skill_progress').upsert({
      user_id: userId,
      skill_id: skillId,
      status: status
    }, { onConflict: 'user_id,skill_id' });
  }
}

export interface LearningResource {
    id: string;
    skill_id: string;
    title: string;
    url: string;
    provider?: string;
    type?: string;
}

export async function saveLearningResource(userId: string, resource: Omit<LearningResource, 'id'>) {
    const { error } = await supabase.from('learning_resources').insert({
        user_id: userId,
        ...resource
    });
    if (error) console.error("Failed to save resource", error);
}

export async function getLearningResources(userId: string): Promise<LearningResource[]> {
    const { data } = await supabase.from('learning_resources').select('*').eq('user_id', userId).order('created_at', { ascending: false });
    return data || [];
}
