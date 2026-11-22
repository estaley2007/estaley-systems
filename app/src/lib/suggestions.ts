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
