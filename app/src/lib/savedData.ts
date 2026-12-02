import { SERVICES } from "@/lib/services";
import type { Suggestion } from "@/lib/suggestions";
import { supabase } from "@/lib/supabaseClient";

// Reads and saves the signed-in user's data in Supabase (architecture/schema.sql).
// The RLS policies already limit each user to their own rows. Each query also
// filters by user_id so it only asks for those rows.

type SupabaseError = { code?: string; message: string };

// Turns a Supabase error into one with the step, code, and message.
// It leaves out Supabase's "details", which can include row data such as mood text (S2-AC3).
function stepFailed(step: string, error: SupabaseError): Error {
  return new Error(`${step} failed: ${error.code ?? "no code"}: ${error.message}`);
}

// Checks that the Supabase client has a signed-in session for this user. Without one,
// requests run as a signed-out visitor, and RLS and grants block them.
async function requireSession(userId: string): Promise<void> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw stepFailed("Checking the session", error);
  if (!data.session) throw new Error("No signed-in session in the Supabase client.");
  if (data.session.user.id !== userId) {
    throw new Error("The session's user doesn't match the user the app is saving for.");
  }
}

// Gets the user's saved services, in the app's order (S1-AC5).
export async function loadSavedServices(userId: string): Promise<string[]> {
  await requireSession(userId);
  const { data, error } = await supabase
    .from("user_services")
    .select("service_name")
    .eq("user_id", userId);
  if (error) throw stepFailed("Loading services", error);

  const saved = data.map((row) => row.service_name as string);
  return SERVICES.filter((service) => saved.includes(service));
}

// Makes the saved services match what the user selected (S1-AC5, Decision 13).
// It removes services the user unselected and adds ones they selected.
export async function saveServices(userId: string, selectedServices: string[]): Promise<void> {
  const saved = await loadSavedServices(userId);
  const removed = saved.filter((service) => !selectedServices.includes(service));
  const added = selectedServices.filter((service) => !saved.includes(service));

  if (removed.length > 0) {
    const { error } = await supabase
      .from("user_services")
      .delete()
      .eq("user_id", userId)
      .in("service_name", removed);
    if (error) throw stepFailed("Removing services", error);
  }

  if (added.length > 0) {
    const { error } = await supabase
      .from("user_services")
      .insert(added.map((service) => ({ user_id: userId, service_name: service })));
    if (error) throw stepFailed("Adding services", error);
  }
}

// Saves a search, including what the user typed, and returns its ID (S2-AC3).
export async function saveSearch(userId: string, moodText: string): Promise<string> {
  await requireSession(userId);
  const { data, error } = await supabase
    .from("searches")
    .insert({ user_id: userId, mood_text: moodText.trim() })
    .select("id")
    .single();
  if (error) throw stepFailed("Saving the search", error);
  return data.id as string;
}

// Saves the suggestions shown for a search. The app's releaseYear becomes release_year.
export async function saveSuggestions(
  userId: string,
  searchId: string,
  suggestions: Suggestion[],
): Promise<void> {
  if (suggestions.length === 0) return;

  await requireSession(userId);
  const { error } = await supabase.from("suggestions").insert(
    suggestions.map((suggestion) => ({
      search_id: searchId,
      user_id: userId,
      title: suggestion.title,
      type: suggestion.type,
      release_year: suggestion.releaseYear,
    })),
  );
  if (error) throw stepFailed("Saving suggestions", error);
}
