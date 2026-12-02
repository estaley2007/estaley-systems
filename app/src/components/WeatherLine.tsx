"use client";

import { useEffect, useState } from "react";
import {
  describeWeather,
  fetchWeather,
  WEATHER_FAILURE_MESSAGES,
  type WeatherResult,
} from "@/lib/weatherClient";

// A short weather line on the mood screen. It loads on its own, so the rest of the
// screen works while it's loading or if it fails.
export default function WeatherLine() {
  const [result, setResult] = useState<WeatherResult | null>(null);

  useEffect(() => {
    let isCurrent = true;
    void fetchWeather().then((weatherResult) => {
      if (isCurrent) setResult(weatherResult);
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  let text = "Checking the weather in Spokane…";
  if (result?.ok) text = describeWeather(result.weather);
  else if (result) text = WEATHER_FAILURE_MESSAGES[result.reason];

  return (
    <p role="status" className="mb-4 font-sans text-[15px] text-muted">
      {text}
    </p>
  );
}
