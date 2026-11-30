import { createClient, SupabaseClient } from '@supabase/supabase-js';

export function isSupabaseConfigured(): boolean {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    '';

  return Boolean(
    supabaseUrl &&
      supabaseUrl.startsWith('https://') &&
      supabaseKey &&
      supabaseKey.length > 10 &&
      !supabaseUrl.includes('your-project')
  );
}

/**
 * Returns a Supabase Client.
 * When a Clerk session token is provided, passes it as Bearer token
 * to enforce Supabase Row Level Security (RLS) based on Clerk user claims.
 */
export function getSupabaseClient(clerkToken?: string): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!;

  const options: any = {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  };

  if (clerkToken) {
    options.global = {
      headers: {
        Authorization: `Bearer ${clerkToken}`,
      },
    };
  }

  return createClient(supabaseUrl, supabaseKey, options);
}
