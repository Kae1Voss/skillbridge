import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: Request) {
  const { name, email, goal } = await request.json();

  try {
    // ESCO API integration removed as per new "Master Graph" system requirements.
    // We now rely on Gemini-driven taxonomy generation.
    
    const { error } = await supabase
      .from('users')
      .insert([{ name, email, goal }]);

    if (error) {
      console.error('Error inserting into Supabase:', error);
      return NextResponse.json({ success: false, error: 'Failed to save user data.' }, { status: 500 });
    }

    console.log('Onboarding data saved:', { name, email, goal });
    return NextResponse.json({ success: true, redirect: '/dashboard' });

  } catch (error) {
    console.error('Onboarding API Error:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
