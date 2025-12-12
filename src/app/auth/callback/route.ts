// import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');

  if (code) {
    // const cookieStore = cookies();
    // const supabase = createRouteHandlerClient({ cookies: () => cookieStore });
    // await supabase.auth.exchangeCodeForSession(code);
    console.warn("Auth callback skipped: @supabase/auth-helpers-nextjs missing or incompatible.");
  }

  // URL to redirect to after sign in process completes
  return NextResponse.redirect(requestUrl.origin + '/dashboard');
}
