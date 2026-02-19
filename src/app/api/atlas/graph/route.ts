import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { generateSkillGenome, getSlug } from '@/lib/skill-genome';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawOccupationSlug = searchParams.get('occupation');
    const occupationTitle = searchParams.get('title');

    if (!rawOccupationSlug) {
      return NextResponse.json({ error: 'Missing occupation slug' }, { status: 400 });
    }

    // CRITICAL FIX: Normalize the slug immediately so it matches what's in the DB
    const occupationSlug = getSlug(occupationTitle || rawOccupationSlug.replace(/-/g, ' '));

    // 1. Setup Supabase Client
    const authHeader = request.headers.get('Authorization');
    const cookieHeader = request.headers.get('cookie');

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: {
        headers: {
           ...(authHeader ? { Authorization: authHeader } : {}),
           ...(cookieHeader ? { cookie: cookieHeader } : {}),
        },
      },
    });

    const { data: { user } } = await supabase.auth.getUser();
    const userId = user?.id || null;

    // 2. Try Fetch via RPC
    console.log(`📡 Fetching projected graph for: ${occupationSlug}`);
    const { data, error } = await supabase.rpc('get_projected_graph', {
      p_occupation_slug: occupationSlug,
      p_user_id: userId
    });

    if (error) {
      console.error('❌ RPC Error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // 3. SEAMLESS GENERATION: If no nodes, trigger AI
    if (!data.nodes || data.nodes.length === 0) {
      console.log(`🌑 No roadmap found for [${occupationSlug}]. Starting AI generation...`);
      
      const targetTitle = occupationTitle || rawOccupationSlug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      
      try {
        // AWAIT AI Generation AND Ingestion
        const graphData = await generateSkillGenome(targetTitle);

        if (!graphData.nodes || graphData.nodes.length === 0) {
            console.error("❌ AI returned empty roadmap.");
            return NextResponse.json({ error: 'AI generation returned no results.' }, { status: 500 });
        }

        // 4. Final Verification: Query after ingestion using the normalized slug
        const { data: finalData, error: finalError } = await supabase.rpc('get_projected_graph', {
          p_occupation_slug: occupationSlug,
          p_user_id: userId
        });

        if (finalError) {
          console.error('❌ Final RPC Error:', finalError);
          return NextResponse.json({ error: finalError.message }, { status: 500 });
        }

        return NextResponse.json(finalData);
      } catch (genError: any) {
        console.error("❌ Generation Failure:", genError.message);
        return NextResponse.json({ error: genError.message || 'Generation failed' }, { status: 500 });
      }
    }

    return NextResponse.json(data);

  } catch (error: any) {
    console.error('❌ Atlas Graph API Fatal Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
