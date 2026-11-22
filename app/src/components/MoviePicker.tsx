"use client";

import { useState } from "react";
import StepLayout from "@/components/StepLayout";
import { MAX_MOOD_LENGTH, MOOD_PHRASES } from "@/lib/mood";
import { SERVICES } from "@/lib/services";
import type { Suggestion } from "@/lib/suggestions";
import { fetchSuggestions } from "@/lib/suggestionsClient";

export default function MoviePicker() {
  // Kept in browser memory only, so it is gone when the page reloads.
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [showServiceError, setShowServiceError] = useState(false);
  const [moodText, setMoodText] = useState("");
  const [showEmptyError, setShowEmptyError] = useState(false);
  const [showLimitError, setShowLimitError] = useState(false);
  const isOverLimit = moodText.length > MAX_MOOD_LENGTH;
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [hasRequestError, setHasRequestError] = useState(false);
  const [showNoResults, setShowNoResults] = useState(false);

  function toggleService(service: string) {
    setShowServiceError(false);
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
    setHasRequestError(false);
    setShowNoResults(false);
    setStep(3);
    try {
      const results = await fetchSuggestions(moodText, selectedServices);
      setSuggestions(results);
      if (results.length === 0) {
        setShowNoResults(true);
        setStep(2);
      }
    } catch {
      setSuggestions([]);
      setHasRequestError(true);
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

  if (step === 3 && hasRequestError) {
    return (
      <StepLayout step={3} title="Something went wrong" help={`For “${moodText.trim()}”`}>
        <p role="alert" className="font-sans text-[15px] font-semibold text-[#a3261b]">
          We couldn&apos;t get suggestions right now. Your choices are still here, so please try
          again.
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
        <p className="mb-[18px] rounded-md bg-[#fdf0c8] px-3.5 py-[11px] font-sans text-sm leading-[1.4] text-[#6e4a07]">
          Don&apos;t enter personal information. Your text is sent to Google&apos;s AI.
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
      help="Pick all that apply. No account needed."
      intro="Tell us what you're in the mood for and get 10 movie or show ideas."
    >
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
