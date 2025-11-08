"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface Skill {
  uri: string;
  label: string;
}

interface Course {
  id: number;
  title: string;
  description: string;
}

interface EscoSkillLink {
  uri: string;
  title: string;
}

function CourseRecommendations({ skill }: { skill: Skill }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch(`/api/courses?skill=${encodeURIComponent(skill.label)}`);
        if (!response.ok) throw new Error('Failed to fetch courses.');
        const data = await response.json();
        setCourses(data);
      } catch (err: Error) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [skill]);

  if (loading) return <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading courses...</p>;
  if (error) return <p className="text-sm text-red-500">{error}</p>;

  return (
    <ul className="list-disc list-inside ml-4 mt-2">
      {courses.map((course) => (
        <li key={course.id} className="text-base text-zinc-500 dark:text-zinc-400">
          <strong>{course.title}:</strong> {course.description}
        </li>
      ))}
    </ul>
  );
}

export default function SkillMap() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [goal, setGoal] = useState<string | null>(null);

  useEffect(() => {
    const fetchGoalAndSkills = async () => {
      try {
        const { data: users, error: userError } = await supabase
          .from('users')
          .select('goal')
          .order('created_at', { ascending: false })
          .limit(1);

        if (userError) throw new Error(userError.message);
        if (!users || users.length === 0) throw new Error('No user goal found.');

        const userGoal = users[0].goal;
        setGoal(userGoal);

        const escoResponse = await fetch(`https://ec.europa.eu/esco/api/search?text=${encodeURIComponent(userGoal)}&language=en&type=occupation`);
        if (!escoResponse.ok) throw new Error(`ESCO API request failed with status ${escoResponse.status}`);
        
        const escoData = await escoResponse.json();
        const occupationUri = escoData._embedded.results[0].uri;

        const skillsResponse = await fetch(`https://ec.europa.eu/esco/api/resource/occupation?uri=${encodeURIComponent(occupationUri)}&language=en`);
        if (!skillsResponse.ok) throw new Error(`ESCO skills request failed with status ${skillsResponse.status}`);

        const skillsData = await skillsResponse.json();
        const essentialSkills = skillsData._links.hasEssentialSkill.map((skill: EscoSkillLink) => ({
          uri: skill.uri,
          label: skill.title,
        }));
        setSkills(essentialSkills);

      } catch (err: Error) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchGoalAndSkills();
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-center py-32 px-16 bg-white dark:bg-black sm:items-start">
        <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mb-6">
          Your Skill Map for {goal || '...'}
        </h1>
        {loading && <p>Loading your skill map...</p>}
        {error && <p className="text-red-500">{error}</p>}
        {skills.length > 0 && (
          <ul className="list-none">
            {skills.map((skill) => (
              <li key={skill.uri} className="text-lg text-zinc-600 dark:text-zinc-400 mb-4">
                <span className="font-semibold">{skill.label}</span>
                <CourseRecommendations skill={skill} />
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
