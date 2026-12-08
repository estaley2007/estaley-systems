import { describe, expect, it } from "vitest";
import { getUsableSuggestions } from "@/lib/suggestions";

// Builds a usable suggestion, so each test only spells out what matters to it.
function movie(title: string, releaseYear = 2001) {
  return { title, type: "movie", releaseYear };
}

describe("getUsableSuggestions", () => {
  it("S3-AC3: keeps 10 different titles, each with a type and release year", () => {
    const raw = Array.from({ length: 12 }, (_, i) => movie(`Movie ${i + 1}`));
    raw.splice(1, 0, movie("movie 1!")); // a near-duplicate of "Movie 1"

    const usable = getUsableSuggestions(raw);

    expect(usable).toHaveLength(10);
    expect(new Set(usable.map((s) => s.title)).size).toBe(10);
    expect(usable[0]).toEqual({ title: "Movie 1", type: "movie", releaseYear: 2001 });
    expect(usable.map((s) => s.title)).not.toContain("movie 1!");
  });

  it("S3-AC6: keeps only the usable suggestions when some are broken", () => {
    const raw = [
      movie("Paddington 2", 2017),
      { title: "", type: "movie", releaseYear: 2010 }, // blank title
      { title: "Severance", type: "podcast", releaseYear: 2022 }, // not a movie or show
      { title: "Future Film", type: "movie", releaseYear: 3000 }, // year in the future
      { title: "Severance", type: "show", releaseYear: 2022 },
    ];

    const usable = getUsableSuggestions(raw);

    expect(usable).toEqual([
      { title: "Paddington 2", type: "movie", releaseYear: 2017 },
      { title: "Severance", type: "show", releaseYear: 2022 },
    ]);
  });

  it("S3-AC6: finds 0 suggestions when Gemini's answer isn't a list", () => {
    expect(getUsableSuggestions({ error: "something went wrong" })).toEqual([]);
    expect(getUsableSuggestions(null)).toEqual([]);
  });
});
