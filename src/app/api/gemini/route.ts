import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { createClient } from '@supabase/supabase-js';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const DAILY_LIMIT = 5;

export async function POST(request: Request) {
  try {
    // 1. Authenticate User
    const authHeader = request.headers.get('Authorization');
    const cookieHeader = request.headers.get('cookie');

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        headers: {
           ...(authHeader ? { Authorization: authHeader } : {}),
           ...(cookieHeader ? { cookie: cookieHeader } : {}),
        },
      },
    });

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    // Determine Feature Type
    const feature = body.prompt ? 'skill_generation' : 'course_recommendation';

    // 2. Check & Increment Usage Limit
    const { data: usageCount, error: usageError } = await supabase.rpc('increment_daily_usage', {
        p_user_id: user.id,
        p_feature: feature
    });

    if (usageError) {
        console.error("Rate limit check failed:", usageError);
        // Fail open or closed? Let's fail closed for safety, but log it.
        return NextResponse.json({ error: 'Rate limit check failed' }, { status: 500 });
    }

    if (usageCount > DAILY_LIMIT) {
        return NextResponse.json({ 
            error: 'Daily limit reached', 
            message: `You have reached your daily limit of ${DAILY_LIMIT} ${feature === 'course_recommendation' ? 'course recommendations' : 'generations'}. Please try again tomorrow.` 
        }, { status: 429 });
    }

    // Mode 1: Raw Prompt (for Skill Refiner)
    if (body.prompt) {
        const result = await model.generateContent(body.prompt);
        const response = await result.response;
        const text = response.text();
        // Clean up markdown code blocks if present (Refiner expects pure JSON string in 'text')
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return NextResponse.json({ text: cleanedText, usage: usageCount, limit: DAILY_LIMIT });
    }

    // Mode 2: Course Recommendations (Legacy / UI)
    const { skill, occupation, specialization } = body;

    if (!skill || !occupation) {
      return NextResponse.json({ error: 'Missing skill or occupation' }, { status: 400 });
    }

    let prompt = `
      Act as an expert career coach and curriculum designer.
      I need 3 highly relevant, high-quality course recommendations or learning resources for a user aiming to become a "${occupation}".
      The specific skill to focus on is "${skill}".
    `;

    if (specialization && specialization !== 'general') {
        prompt += `The user is specializing in "${specialization}". Please tailor the recommendations to this specialization.\n`;
    }

    prompt += `
      For each recommendation, provide:
      1. A catchy, realistic Title.
      2. A concise, persuasive Description (why this specific course helps with this skill for this job).
      3. A Platform name (e.g., Coursera, Udemy, edX, Pluralsight, YouTube, Official Documentation).
      4. A direct URL to the course/resource (or a valid search URL for that platform if a specific one isn't known).

      Return the response as a valid JSON array of objects with keys: "title", "description", "platform", "url".
      Do not include markdown formatting or explanations outside the JSON.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean up markdown code blocks if present
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    let courses = [];
    try {
      courses = JSON.parse(jsonStr);
    } catch {
      console.error("Failed to parse JSON from Gemini:", text);
      return NextResponse.json({ error: 'Failed to generate recommendations' }, { status: 500 });
    }

    return NextResponse.json({ courses, usage: usageCount, limit: DAILY_LIMIT });
  } catch (error) {
    console.error('Gemini API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
