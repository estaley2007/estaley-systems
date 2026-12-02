// Lab 6: checks the RLS policies by signing in as one test user and counting the rows
// that user can see in each table. Only user_ids are fetched and printed, no other data.
//
// The Supabase URL and publishable key come from app/.env.local.
// The email and password come from the TEST_EMAIL and TEST_PASSWORD environment variables.

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { parseEnv } from "node:util";

// @supabase/supabase-js is installed in app/, so load it from there.
const appRequire = createRequire(new URL("../../app/package.json", import.meta.url));
const { createClient } = appRequire("@supabase/supabase-js");

// Read only the two Supabase settings. Other values in .env.local, like the Gemini key, are ignored.
const appEnv = parseEnv(readFileSync(new URL("../../app/.env.local", import.meta.url), "utf8"));
const url = appEnv.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = appEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !publishableKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in app/.env.local.",
  );
  process.exit(1);
}

const email = process.env.TEST_EMAIL;
const password = process.env.TEST_PASSWORD;
if (!email || !password) {
  console.error("Set TEST_EMAIL and TEST_PASSWORD before running this script.");
  process.exit(1);
}

// Don't save the session anywhere. This script only needs it while it runs.
const supabase = createClient(url, publishableKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data: signIn, error: signInError } = await supabase.auth.signInWithPassword({
  email,
  password,
});
if (signInError) {
  console.error(`Sign-in failed: ${signInError.message}`);
  process.exit(1);
}
const signedInId = signIn.user.id;
console.log(`Signed in as user_id ${signedInId}\n`);

let foundOtherUsers = false;

for (const table of ["user_services", "searches", "suggestions"]) {
  // Ask only for user_id, so no mood text, titles, or other data is fetched.
  const { data: rows, error } = await supabase.from(table).select("user_id");
  if (error) {
    console.log(`${table}: error: ${error.message}`);
    foundOtherUsers = true;
    continue;
  }

  const userIds = [...new Set(rows.map((row) => row.user_id))];
  console.log(`${table}: ${rows.length} rows`);
  for (const userId of userIds) {
    const isOwn = userId === signedInId;
    if (!isOwn) foundOtherUsers = true;
    console.log(`  ${userId} ${isOwn ? "(signed-in user)" : "(ANOTHER USER: RLS problem)"}`);
  }
}

await supabase.auth.signOut();

console.log(
  foundOtherUsers
    ? "\nFAIL: an error happened, or rows from another user were visible."
    : "\nPASS: every visible row belongs to the signed-in user.",
);
process.exitCode = foundOtherUsers ? 1 : 0;
