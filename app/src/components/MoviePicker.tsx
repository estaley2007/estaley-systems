"use client";

import { useEffect, useState } from "react";
import StepLayout from "@/components/StepLayout";
import WeatherLine from "@/components/WeatherLine";
import { MAX_MOOD_LENGTH, MOOD_PHRASES } from "@/lib/mood";
import {
  loadSavedServices,
  saveSearch,
  saveServices,
  saveSuggestions,
} from "@/lib/savedData";
import { SERVICES } from "@/lib/services";
import type { Suggestion } from "@/lib/suggestions";
import { fetchSuggestions } from "@/lib/suggestionsClient";

// Shows why something failed in the browser console. It logs only the error's message,
// which says the step and Supabase's error code, never the user's typed text (S2-AC3).
function logError(step: string, error: unknown) {
  console.error(`${step} failed. ${error instanceof Error ? error.message : "Unknown error"}`);
}

type MoviePickerProps = {
  userId: string;
};

export default function MoviePicker({ userId }: MoviePickerProps) {
  // The open page keeps its current choices in React state. The user's services,
  // searches, and suggestions are also saved in Supabase.
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [servicesStatus, setServicesStatus] = useState<"loading" | "loaded" | "error">("loading");
  const [hasSavedServices, setHasSavedServices] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [showServiceError, setShowServiceError] = useState(false);
  const [moodText, setMoodText] = useState("");
  const [showEmptyError, setShowEmptyError] = useState(false);
  const [showLimitError, setShowLimitError] = useState(false);
  const isOverLimit = moodText.length > MAX_MOOD_LENGTH;
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [requestError, setRequestError] = useState<"save" | "ai" | null>(null);
  const [showNoResults, setShowNoResults] = useState(false);
  // The saved search waiting for suggestions, so Try again doesn't save it twice.
  const [savedSearchId, setSavedSearchId] = useState<string | null>(null);
  const [suggestionsNotSaved, setSuggestionsNotSaved] = useState(false);

  // Pre-selects the services the user saved on an earlier visit (S1-AC5).
  useEffect(() => {
    let isCurrent = true;
    loadSavedServices(userId)
      .then((saved) => {
        if (!isCurrent) return;
        setSelectedServices(saved);
        setHasSavedServices(saved.length > 0);
        setServicesStatus("loaded");
      })
      .catch((error: unknown) => {
        logError("Loading saved services", error);
        if (isCurrent) setServicesStatus("error");
      });
    return () => {
      isCurrent = false;
    };
  }, [userId]);

  function toggleService(service: string) {
    setShowServiceError(false);
    setSavedSearchId(null);
    setSelectedServices((current) =>
      current.includes(service)
        ? current.filter((item) => item !== service)
        : [...current, service],
    );
  }

  function continueToMood() {
    if (selectedServices.length === 0) {
      setShowServiceError(true);
      return;
    }
    setStep(2);
  }

  function changeMood(text: string) {
    setMoodText(text);
    setShowNoResults(false);
    setSavedSearchId(null);
    if (text.trim() !== "") setShowEmptyError(false);
    if (text.length <= MAX_MOOD_LENGTH) setShowLimitError(false);
  }

  // Adds to what is already typed so a click never erases the user's words.
  function addPhrase(phrase: string) {
    const current = moodText.trim();
    if (current.toLowerCase().includes(phrase.toLowerCase())) return;
    changeMood(current ? `${current}, ${phrase}` : phrase);
  }

  function submitMood() {
    if (moodText.trim() === "") {
      setShowLimitError(false);
      setShowEmptyError(true);
      return;
    }
    if (isOverLimit) {
      setShowLimitError(true);
      return;
    }
    void requestSuggestions();
  }

  async function requestSuggestions() {
    setIsLoading(true);
    setRequestError(null);
    setShowNoResults(false);
    setSuggestionsNotSaved(false);
    setStep(3);

    // Saves service changes and the search before asking for suggestions (S1-AC5, S2-AC3).
    // If this search was already saved, Try again reuses it.
    let searchId = savedSearchId;
    if (searchId === null) {
      try {
        await saveServices(userId, selectedServices);
        searchId = await saveSearch(userId, moodText);
        setSavedSearchId(searchId);
      } catch (error) {
        logError("Saving services and the search", error);
        setSuggestions([]);
        setRequestError("save");
        setIsLoading(false);
        return;
      }
    }

    try {
      const results = await fetchSuggestions(moodText, selectedServices);
      setSuggestions(results);
      // These results finish this search, so the next submit saves a new one.
      setSavedSearchId(null);
      if (results.length === 0) {
        setShowNoResults(true);
        setStep(2);
      } else {
        try {
          await saveSuggestions(userId, searchId, results);
        } catch (error) {
          logError("Saving suggestions", error);
          setSuggestionsNotSaved(true);
        }
      }
    } catch (error) {
      logError("Getting suggestions", error);
      setSuggestions([]);
      setRequestError("ai");
    } finally {
      setIsLoading(false);
    }
  }

  if (step === 3 && isLoading) {
    return (
      <StepLayout
        step={3}
        title="Finding ideas…"
        help="This can take up to 30 seconds."
      >
        <div role="status" className="flex items-center gap-3 font-sans text-[15px] text-muted">
          <span
            aria-hidden="true"
            className="size-5 animate-spin rounded-full border-2 border-line border-t-rust motion-reduce:animate-none"
          />
          Loading your suggestions
        </div>
      </StepLayout>
    );
  }

  if (step === 3 && requestError) {
    return (
      <StepLayout step={3} title="Something went wrong" help={`For “${moodText.trim()}”`}>
        <p role="alert" className="font-sans text-[15px] font-semibold text-[#a3261b]">
          {requestError === "save"
            ? "We couldn't save your search, so we didn't ask for suggestions. Your choices are still here, so please try again."
            : "We couldn't get suggestions right now. Your choices are still here, so please try again."}
        </p>
        <button
          type="button"
          onClick={() => void requestSuggestions()}
          className="mt-5 block w-full cursor-pointer rounded-lg bg-rust p-3.5 text-center font-sans text-base font-semibold text-white"
        >
          Try again
        </button>
        <button
          type="button"
          onClick={() => setStep(2)}
          className="mt-4 inline-block cursor-pointer font-sans text-sm text-muted underline"
        >
          ← Try different words
        </button>
      </StepLayout>
    );
  }

  if (step === 3) {
    const serviceNames = new Intl.ListFormat("en", { type: "conjunction" }).format(
      SERVICES.filter((service) => selectedServices.includes(service)),
    );

    return (
      <StepLayout
        step={3}
        title={suggestions.length === 1 ? "Here is 1 idea" : `Here are ${suggestions.length} ideas`}
        help={`For “${moodText.trim()}”`}
      >
        {suggestions.length < 10 && (
          <p className="mb-3 font-sans text-[15px] font-semibold text-ink">
            We found {suggestions.length} {suggestions.length === 1 ? "suggestion" : "suggestions"}{" "}
            instead of 10.
          </p>
        )}
        {suggestionsNotSaved && (
          <p role="alert" className="mb-3 font-sans text-[15px] font-semibold text-[#a3261b]">
            We couldn&apos;t save these suggestions to your account.
          </p>
        )}
        <p className="mb-[18px] rounded-md bg-[#fdf0c8] px-3.5 py-[11px] font-sans text-sm leading-[1.4] text-[#6e4a07]">
          We asked for titles on {serviceNames}, but we have not checked that they are
          available there.
        </p>
        <ol>
          {suggestions.map((suggestion, index) => (
            <li
              key={suggestion.title}
              className="flex items-baseline gap-3 border-b border-line px-0.5 py-3"
            >
              <span className="w-[22px] font-sans text-sm font-semibold text-rust">
                {index + 1}
              </span>
              <span className="flex-1 font-medium">{suggestion.title}</span>
              <span className="font-sans text-[13px] whitespace-nowrap text-muted">
                {suggestion.type === "movie" ? "Movie" : "Show"} · {suggestion.releaseYear}
              </span>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => setStep(2)}
          className="mt-4 inline-block cursor-pointer font-sans text-sm text-muted underline"
        >
          ← Try different words
        </button>
      </StepLayout>
    );
  }

  if (step === 2) {
    return (
      <StepLayout
        step={2}
        title="What are you in the mood for?"
        help="A genre, a plot, a feeling, or anything else."
      >
        <WeatherLine />
        <p className="mb-[18px] rounded-md bg-[#fdf0c8] px-3.5 py-[11px] font-sans text-sm leading-[1.4] text-[#6e4a07]">
          Don&apos;t enter personal information. Your text is sent to Google&apos;s AI.
          <br />
          Your searches are saved to your account, including what you type. Other users can&apos;t
          see them.
        </p>
        <p className="mb-2 font-sans text-sm font-semibold text-muted">Need an idea? Try one:</p>
        <div className="mb-[18px] flex flex-wrap gap-2">
          {MOOD_PHRASES.map((phrase) => (
            <button
              key={phrase}
              type="button"
              onClick={() => addPhrase(phrase)}
              className="cursor-pointer rounded-full border-[1.5px] border-line bg-white px-3 py-1.5 text-left font-sans text-sm text-ink hover:border-rust hover:bg-[#f7e6da]"
            >
              {phrase}
            </button>
          ))}
        </div>
        <textarea
          aria-label="What are you in the mood for?"
          value={moodText}
          onChange={(event) => changeMood(event.target.value)}
          className="h-[150px] w-full rounded-lg border-[1.5px] border-line bg-white p-3.5 text-[18px] leading-[1.45]"
        />
        <p
          className={`mt-1 text-right font-sans text-[13px] ${isOverLimit ? "font-semibold text-[#a3261b]" : "text-muted"}`}
        >
          {moodText.length} / {MAX_MOOD_LENGTH}
        </p>
        {showNoResults && (
          <p role="alert" className="mt-4 font-sans text-[15px] font-semibold text-[#a3261b]">
            We found 0 suggestions. Try different words.
          </p>
        )}
        {showEmptyError && (
          <p role="alert" className="mt-4 font-sans text-[15px] font-semibold text-[#a3261b]">
            Tell us what you&apos;re in the mood for.
          </p>
        )}
        {showLimitError && (
          <p role="alert" className="mt-4 font-sans text-[15px] font-semibold text-[#a3261b]">
            Please keep this to {MAX_MOOD_LENGTH} characters. You&apos;re at {moodText.length}.
          </p>
        )}
        <button
          type="button"
          onClick={submitMood}
          className="mt-5 block w-full cursor-pointer rounded-lg bg-rust p-3.5 text-center font-sans text-base font-semibold text-white"
        >
          Get 10 suggestions
        </button>
        <button
          type="button"
          onClick={() => {
            setShowNoResults(false);
            setStep(1);
          }}
          className="mt-4 inline-block cursor-pointer font-sans text-sm text-muted underline"
        >
          ← Change services
        </button>
      </StepLayout>
    );
  }

  return (
    <StepLayout
      step={1}
      title="Which services do you have?"
      help={
        hasSavedServices
          ? "We selected the services you saved last time. Change them if you like."
          : "Pick all that apply. We'll remember them for next time."
      }
      intro="Tell us what you're in the mood for and get 10 movie or show ideas."
    >
      {servicesStatus === "loading" && (
        <p role="status" className="mb-4 font-sans text-[15px] text-muted">
          Loading your saved services…
        </p>
      )}
      {servicesStatus === "error" && (
        <p role="alert" className="mb-4 font-sans text-[15px] font-semibold text-[#a3261b]">
          We couldn&apos;t load your saved services. Please pick them below.
        </p>
      )}
      {servicesStatus !== "loading" && (
        <ul>
          {SERVICES.map((service) => {
            const isSelected = selectedServices.includes(service);
            return (
              <li key={service}>
                <label className="mb-2 flex cursor-pointer items-center justify-between rounded-lg border-[1.5px] border-line bg-white px-4 py-[13px] font-sans has-checked:border-rust has-checked:bg-[#f7e6da] has-checked:font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-rust">
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={isSelected}
                    onChange={() => toggleService(service)}
                  />
                  {service}
                  <span className={`text-sm ${isSelected ? "text-rust" : "text-muted"}`}>
                    {isSelected ? "✓ Selected" : "Add"}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
      {showServiceError && (
        <p role="alert" className="mt-4 font-sans text-[15px] font-semibold text-[#a3261b]">
          Pick at least one service.
        </p>
      )}
      <button
        type="button"
        onClick={continueToMood}
        className="mt-5 block w-full cursor-pointer rounded-lg bg-rust p-3.5 text-center font-sans text-base font-semibold text-white"
      >
        Continue
      </button>
    </StepLayout>
  );
}
