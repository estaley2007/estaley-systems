import type { Weather, WeatherFailureReason } from "@/lib/weather";

export type WeatherResult =
  | { ok: true; weather: Weather }
  | { ok: false; reason: WeatherFailureReason };

// Longer than the server's 5-second limit, so the server can report a timeout first.
const REQUEST_TIMEOUT_MS = 8_000;
const REASONS: readonly string[] = ["unavailable", "timeout", "unexpected"];

function isWeather(value: unknown): value is Weather {
  const weather = value as Partial<Weather> | null;
  return (
    typeof weather?.temperatureF === "number" &&
    typeof weather.isRaining === "boolean" &&
    typeof weather.isDaytime === "boolean"
  );
}

// Asks this app's server for the weather. The browser never contacts Open-Meteo directly.
// This never throws, so a weather problem can't break the rest of the app.
export async function fetchWeather(): Promise<WeatherResult> {
  // On your own computer only, ?weather=down, slow, or bad in the address forces a failure.
  const testMode =
    process.env.NODE_ENV === "development"
      ? new URLSearchParams(window.location.search).get("weather")
      : null;
  const url = testMode ? `/api/weather?weather=${encodeURIComponent(testMode)}` : "/api/weather";

  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const body = (await response.json().catch(() => null)) as {
      weather?: unknown;
      error?: unknown;
    } | null;

    if (!response.ok) {
      const reason = typeof body?.error === "string" && REASONS.includes(body.error)
        ? (body.error as WeatherFailureReason)
        : "unavailable";
      return { ok: false, reason };
    }
    if (!isWeather(body?.weather)) return { ok: false, reason: "unexpected" };
    return { ok: true, weather: body.weather };
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    return { ok: false, reason: timedOut ? "timeout" : "unavailable" };
  }
}

// Builds the line shown on the mood screen, for example
// "Rainy and 41°F tonight — good night for something cozy."
export function describeWeather({ temperatureF, isRaining, isDaytime }: Weather): string {
  const when = isDaytime ? "today" : "tonight";
  return isRaining
    ? `Rainy and ${temperatureF}°F ${when} — good ${isDaytime ? "day" : "night"} for something cozy.`
    : `No rain and ${temperatureF}°F ${when} in Spokane.`;
}

export const WEATHER_FAILURE_MESSAGES: Record<WeatherFailureReason, string> = {
  unavailable: "No weather right now: we couldn't reach the weather service.",
  timeout: "No weather right now: the weather service took too long to answer.",
  unexpected: "No weather right now: the weather service sent something we couldn't read.",
};
