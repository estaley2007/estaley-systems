import { createClient } from "@supabase/supabase-js";

// These come from app/.env.local on your computer and from Vercel's environment variables
// when deployed. They must be written out in full so Next.js can include them in browser code.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Add them to app/.env.local.",
  );
}

// The publishable key is safe in the browser because the RLS policies in
// architecture/policies.sql limit each signed-in user to their own rows.
// Never put the secret key here or in any variable that starts with NEXT_PUBLIC_.
export const supabase = createClient(supabaseUrl, supabasePublishableKey);
