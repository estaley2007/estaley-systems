export type Suggestion = {
  title: string;
  type: "movie" | "show";
  releaseYear: number;
};

const MAX_SUGGESTIONS = 10;
const FIRST_FILM_YEAR = 1888;

// Makes "Paddington 2", "paddington  2", and "Paddington 2!" count as the same title.
function titleKey(title: string): string {
  const key = title
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
  return key || title.toLowerCase();
}

// Applies Decision 11 in specs/v1-spec.md: keeps the first 10 suggestions with a
// non-blank title, a type of movie or show, a realistic year, and no duplicate title.
export function getUsableSuggestions(raw: unknown): Suggestion[] {
  if (!Array.isArray(raw)) return [];

  const currentYear = new Date().getFullYear();
  const usable: Suggestion[] = [];
  const seenTitles = new Set<string>();

  for (const item of raw) {
    if (usable.length === MAX_SUGGESTIONS) break;
    if (typeof item !== "object" || item === null) continue;

    const { title, type, releaseYear } = item as Record<string, unknown>;
    if (typeof title !== "string" || title.trim() === "") continue;
    if (type !== "movie" && type !== "show") continue;
    if (
      typeof releaseYear !== "number" ||
      !Number.isInteger(releaseYear) ||
      releaseYear < FIRST_FILM_YEAR ||
      releaseYear > currentYear
    ) {
      continue;
    }

    const key = titleKey(title);
    if (seenTitles.has(key)) continue;
    seenTitles.add(key);
    usable.push({ title: title.trim(), type, releaseYear });
  }

  return usable;
}

// Sample titles from mockup A, used until the app is connected to Gemini.
export const FAKE_SUGGESTIONS: Suggestion[] = [
  { title: "Paddington 2", type: "movie", releaseYear: 2017 },
  { title: "The Great British Baking Show", type: "show", releaseYear: 2010 },
  { title: "The Mitchells vs. the Machines", type: "movie", releaseYear: 2021 },
  { title: "Abbott Elementary", type: "show", releaseYear: 2021 },
  { title: "School of Rock", type: "movie", releaseYear: 2003 },
  { title: "Nailed It!", type: "show", releaseYear: 2018 },
  { title: "The Princess Bride", type: "movie", releaseYear: 1987 },
  { title: "Hunt for the Wilderpeople", type: "movie", releaseYear: 2016 },
  { title: "Parks and Recreation", type: "show", releaseYear: 2009 },
  { title: "Enola Holmes", type: "movie", releaseYear: 2020 },
];

let hasFailedOnce = false;

// Pretends to wait for the AI so the loading state can be seen.
// On your own computer only, adding ?fake=error to the address makes the
// first request fail, so the error screen and Try again can be checked.
// Adding ?fake=4 (or any single digit, including 0) returns that many titles.
// Adding ?fake=messy mixes in bad data, and ?fake=many returns 12 good titles.
export async function getFakeSuggestions(): Promise<Suggestion[]> {
  await new Promise((resolve) => setTimeout(resolve, 1500));

  if (process.env.NODE_ENV === "development") {
    const fakeMode = new URLSearchParams(window.location.search).get("fake");
    if (fakeMode === "error" && !hasFailedOnce) {
      hasFailedOnce = true;
      throw new Error("Simulated AI failure");
    }
    if (fakeMode !== null && /^\d$/.test(fakeMode)) {
      return getUsableSuggestions(FAKE_SUGGESTIONS.slice(0, Number(fakeMode)));
    }
    if (fakeMode === "messy") {
      return getUsableSuggestions([
        { title: "Paddington 2", type: "movie", releaseYear: 2017 },
        { title: "paddington  2!", type: "movie", releaseYear: 2017 }, // duplicate
        { title: "   ", type: "movie", releaseYear: 2020 }, // blank title
        { title: "Abbott Elementary", type: "show", releaseYear: 2021 },
        { title: "Serial", type: "podcast", releaseYear: 2014 }, // wrong type
        { title: "School of Rock", type: "movie", releaseYear: 2003 },
        { title: "Movie From the Future", type: "movie", releaseYear: 3000 }, // bad year
        { title: "Movie Before Film", type: "movie", releaseYear: 1700 }, // bad year
        { title: "Year As Text", type: "movie", releaseYear: "2017" }, // bad year
        null, // not a suggestion
        { type: "show", releaseYear: 2018 }, // missing title
        { title: "Nailed It!", type: "show", releaseYear: 2018 },
        { title: "  The Princess Bride  ", type: "movie", releaseYear: 1987 },
      ]);
    }
    if (fakeMode === "many") {
      return getUsableSuggestions([
        ...FAKE_SUGGESTIONS,
        { title: "Extra Title 11", type: "movie", releaseYear: 2011 },
        { title: "Extra Title 12", type: "show", releaseYear: 2012 },
      ]);
    }
  }

  return getUsableSuggestions(FAKE_SUGGESTIONS);
}
