import { MAX_MOOD_LENGTH } from "@/lib/mood";
import { SERVICES } from "@/lib/services";

export type SuggestionRequest = {
  moodText: string;
  selectedServices: string[];
};

export type SuggestionRequestError =
  | "invalid_request"
  | "empty_mood"
  | "mood_too_long"
  | "invalid_services";

type ValidationResult =
  | { ok: true; value: SuggestionRequest }
  | { ok: false; error: SuggestionRequestError };

// Repeats the browser's rules on the server, because anyone can send a request
// directly to the API without using the app's screens (S2-AC4, S2-AC5, S1-AC4).
export function validateSuggestionRequest(body: unknown): ValidationResult {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "invalid_request" };
  }

  const { moodText, selectedServices } = body as Record<string, unknown>;

  if (typeof moodText !== "string") return { ok: false, error: "invalid_request" };
  if (moodText.trim() === "") return { ok: false, error: "empty_mood" };
  if (moodText.length > MAX_MOOD_LENGTH) return { ok: false, error: "mood_too_long" };

  const knownServices: readonly string[] = SERVICES;
  if (
    !Array.isArray(selectedServices) ||
    selectedServices.length === 0 ||
    !selectedServices.every(
      (service) => typeof service === "string" && knownServices.includes(service),
    )
  ) {
    return { ok: false, error: "invalid_services" };
  }

  return {
    ok: true,
    value: {
      moodText: moodText.trim(),
      selectedServices: [...new Set(selectedServices as string[])],
    },
  };
}
