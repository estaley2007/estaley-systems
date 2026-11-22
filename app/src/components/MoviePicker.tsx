"use client";

import { useState } from "react";
import StepLayout from "@/components/StepLayout";
import { SERVICES } from "@/lib/services";

export default function MoviePicker() {
  // Kept in browser memory only, so it is gone when the page reloads.
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [showServiceError, setShowServiceError] = useState(false);
  const [moodText, setMoodText] = useState("");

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
        <textarea
          aria-label="What are you in the mood for?"
          value={moodText}
          onChange={(event) => setMoodText(event.target.value)}
          className="h-[150px] w-full rounded-lg border-[1.5px] border-line bg-white p-3.5 text-[18px] leading-[1.45]"
        />
        <button
          type="button"
          onClick={() => setStep(1)}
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
