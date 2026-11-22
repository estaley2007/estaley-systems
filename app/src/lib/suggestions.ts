export type Suggestion = {
  title: string;
  type: "movie" | "show";
  releaseYear: number;
};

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
export async function getFakeSuggestions(): Promise<Suggestion[]> {
  await new Promise((resolve) => setTimeout(resolve, 1500));

  if (process.env.NODE_ENV === "development") {
    const fakeMode = new URLSearchParams(window.location.search).get("fake");
    if (fakeMode === "error" && !hasFailedOnce) {
      hasFailedOnce = true;
      throw new Error("Simulated AI failure");
    }
    if (fakeMode !== null && /^\d$/.test(fakeMode)) {
      return FAKE_SUGGESTIONS.slice(0, Number(fakeMode));
    }
  }

  return FAKE_SUGGESTIONS;
}
