import { getUsableSuggestions, type Suggestion } from "@/lib/suggestions";
import { supabase } from "@/lib/supabaseClient";

// The full time limit from S3-AC3 and S3-AC5.
const REQUEST_TIMEOUT_MS = 30_000;

let hasFailedOnce = false;

// On your own computer only, ?fake=... in the address simulates AI results.
// ?fake=error fails the first request, so Try again can be checked.
function getTestMode(): string | null {
  if (process.env.NODE_ENV !== "development") return null;

  const fakeMode = new URLSearchParams(window.location.search).get("fake");
  if (fakeMode !== "error") return fakeMode;
  if (hasFailedOnce) return "many";
  hasFailedOnce = true;
  return "503";
}

// Asks this app's server for suggestions. The browser never contacts Gemini directly.
export async function fetchSuggestions(
  moodText: string,
  selectedServices: string[],
): Promise<Suggestion[]> {
  // The server only answers signed-in users, so send the user's current access token.
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;
  if (!accessToken) throw new Error("The user isn't signed in");

  const testMode = getTestMode();
  const url = testMode
    ? `/api/suggestions?fake=${encodeURIComponent(testMode)}`
    : "/api/suggestions";

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ moodText, selectedServices }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`The suggestion request failed with status ${response.status}`);
  }

  const body: unknown = await response.json();
  const suggestions = (body as { suggestions?: unknown } | null)?.suggestions;
  if (!Array.isArray(suggestions)) throw new Error("The suggestion response was not usable");

  return getUsableSuggestions(suggestions);
}
