import { describe, expect, it } from "vitest";
import { validateSuggestionRequest } from "@/lib/suggestionRequest";

// These check the server's copy of the input rules, which stop a bad request
// before it reaches Gemini. They don't check the messages shown on screen.
describe("validateSuggestionRequest", () => {
  it("S2-AC2: accepts typed text and one selected service", () => {
    const result = validateSuggestionRequest({
      moodText: "  funny and cozy for the family  ",
      selectedServices: ["Netflix"],
    });

    expect(result).toEqual({
      ok: true,
      value: { moodText: "funny and cozy for the family", selectedServices: ["Netflix"] },
    });
  });

  it("S2-AC4: rejects an empty box", () => {
    const result = validateSuggestionRequest({ moodText: "", selectedServices: ["Netflix"] });

    expect(result).toEqual({ ok: false, error: "empty_mood" });
  });

  it("S2-AC4: rejects a box with only spaces", () => {
    const result = validateSuggestionRequest({ moodText: "   \n\t ", selectedServices: ["Netflix"] });

    expect(result).toEqual({ ok: false, error: "empty_mood" });
  });

  it("S2-AC5: rejects more than 500 characters", () => {
    const result = validateSuggestionRequest({
      moodText: "a".repeat(501),
      selectedServices: ["Netflix"],
    });

    expect(result).toEqual({ ok: false, error: "mood_too_long" });
  });

  it("S2-AC5: accepts exactly 500 characters", () => {
    const result = validateSuggestionRequest({
      moodText: "a".repeat(500),
      selectedServices: ["Netflix"],
    });

    expect(result.ok).toBe(true);
  });

  it("S1-AC4: rejects a request with no services selected", () => {
    const result = validateSuggestionRequest({ moodText: "sci-fi", selectedServices: [] });

    expect(result).toEqual({ ok: false, error: "invalid_services" });
  });
});
