import { supabase } from "@/lib/supabase";
import { ExperienceLevel } from "@/components/skill-atlas/OnboardingWizard";

export interface Profile {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  website: string | null;
  biography: string | null;
  occupation: string | null;
  specialization: string | null;
  experience_level: ExperienceLevel | null;
  xp: number;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
  return data;
}

export async function updateProfile(userId: string, updates: Partial<Profile>) {
  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId);

  if (error) {
    throw error;
  }
}

export interface LeaderboardEntry {
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  weekly_xp: number;
}

export async function getWeeklyLeaderboard(): Promise<LeaderboardEntry[]> {
  const { data, error } = await supabase.rpc('get_weekly_leaderboard');
  
  if (error) {
    console.error('Error fetching leaderboard:', error);
    return [];
  }
  
  return data as LeaderboardEntry[];
}
