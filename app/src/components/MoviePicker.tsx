"use client";

import { useState } from "react";
import StepLayout from "@/components/StepLayout";
import { SERVICES } from "@/lib/services";

export default function MoviePicker() {
  // Kept in browser memory only, so it is gone when the page reloads.
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  function toggleService(service: string) {
    setSelectedServices((current) =>
      current.includes(service)
        ? current.filter((item) => item !== service)
        : [...current, service],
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
    </StepLayout>
  );
}
