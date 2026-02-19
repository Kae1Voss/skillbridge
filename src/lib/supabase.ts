import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Standard client (Subject to RLS - safe for client-side)
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Service client (Bypasses RLS - STRICTLY FOR SERVER-SIDE ONLY)
// If the service key is missing, it falls back to the anon client but will likely fail Master Graph writes.
export const supabaseService = (typeof window === 'undefined' && supabaseServiceKey)
  ? createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      }
    })
  : supabase;
