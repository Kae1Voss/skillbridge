import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: Request) {
  const { name, email, goal } = await request.json();

  try {
    const escoResponse = await fetch(`https://ec.europa.eu/esco/api/search?text=${encodeURIComponent(goal)}&language=en`);
    if (!escoResponse.ok) {
      throw new Error(`ESCO API request failed with status ${escoResponse.status}`);
    }
    const escoData = await escoResponse.json();
    console.log('ESCO API response:', escoData);
  } catch (error) {
    console.error('Error fetching from ESCO API:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch occupation data.' }, { status: 500 });
  }

  const { error } = await supabase
    .from('users')
    .insert([{ name, email, goal }]);

  if (error) {
    console.error('Error inserting into Supabase:', error);
    return NextResponse.json({ success: false, error: 'Failed to save user data.' }, { status: 500 });
  }

  console.log('Onboarding data:', { name, email, goal });

  return NextResponse.json({ success: true, redirect: '/dashboard' });
}
