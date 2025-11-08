import { NextResponse } from 'next/server';

const mockCourses = [
  { id: 1, title: 'Introduction to Python', description: 'A beginner-friendly introduction to Python.' },
  { id: 2, title: 'Advanced JavaScript', description: 'Deep dive into advanced JavaScript concepts.' },
  { id: 3, title: 'Data Structures and Algorithms', description: 'Learn the fundamentals of data structures and algorithms.' },
  { id: 4, title: 'Machine Learning for Beginners', description: 'An introduction to the world of machine learning.' },
  { id: 5, title: 'Web Development with React', description: 'Build modern web applications with React.' },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const skill = searchParams.get('skill');

  console.log('Fetching courses for skill:', skill);

  // In a real application, you would filter courses based on the skill.
  // For this mock API, we'll just return all courses.
  return NextResponse.json(mockCourses);
}
