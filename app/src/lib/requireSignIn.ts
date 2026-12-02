import { createClient } from "@supabase/supabase-js";

// Server only: checks that a request comes from a signed-in user before the
// suggestions route calls Gemini. The browser sends the user's access token in
// the Authorization header, and Supabase Auth checks that it's real and current.
// This uses the publishable key, not the secret key.
export async function isSignedIn(request: Request): Promise<boolean> {
  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer (\S+)$/.exec(header);
  if (!match) {
    console.warn(
      `Sign-in check failed: ${header ? "the Authorization header isn't in the form \"Bearer <token>\"" : "no Authorization header"}`,
    );
    return false;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
  }

  // A new client for each request, so one user's sign-in is never shared with another's.
  const supabase = createClient(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase.auth.getUser(match[1]);
  if (error || !data.user) {
    // Logs why the check failed, never the token itself.
    console.warn(
      `Sign-in check failed: ${error ? `${error.name} (status ${error.status ?? "none"}): ${error.message}` : "no user"}`,
    );
    return false;
  }
  return true;
}
