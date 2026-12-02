// Server only: gets Spokane's current weather from Open-Meteo (no API key needed)
// and keeps only the fields the app uses.

export type Weather = {
  temperatureF: number;
  isRaining: boolean;
  isDaytime: boolean;
};

// unavailable: Open-Meteo couldn't be reached or returned an error status.
// timeout: Open-Meteo didn't answer within 5 seconds.
// unexpected: Open-Meteo answered, but not in the format this app expects.
export type WeatherFailureReason = "unavailable" | "timeout" | "unexpected";

export class WeatherFailure extends Error {
  constructor(
    public readonly reason: WeatherFailureReason,
    detail: string,
  ) {
    super(`${reason}: ${detail}`);
  }
}

// Local development only: ?weather=down, slow, or bad forces each failure.
export type WeatherTestMode = "down" | "slow" | "bad";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
// .invalid is a reserved domain that never exists, so requests to it always fail.
const BROKEN_URL = "https://api.open-meteo.invalid/v1/forecast";
const TIMEOUT_MS = 5_000;

// Fixed location for now: Spokane, WA.
const SPOKANE = { latitude: "47.6588", longitude: "-117.426" };

// Open-Meteo weather codes for drizzle (51-57), rain (61-67), rain showers (80-82),
// and thunderstorms (95-99).
const RAIN_CODES = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99]);

function forecastUrl(base: string): string {
  const url = new URL(base);
  url.search = new URLSearchParams({
    ...SPOKANE,
    current: "temperature_2m,rain,showers,weather_code,is_day",
    temperature_unit: "fahrenheit",
    timezone: "America/Los_Angeles",
  }).toString();
  return url.toString();
}

// Waits until the timeout stops it, like a server that never answers.
function neverAnswers(signal: AbortSignal): Promise<Response> {
  return new Promise((_, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason));
  });
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

// Checks the answer has every field this app uses, with the right types.
function readWeather(body: unknown): Weather {
  const current = (body as { current?: Record<string, unknown> } | null)?.current;
  if (typeof current !== "object" || current === null) {
    throw new WeatherFailure("unexpected", "no current weather in the answer");
  }

  const { temperature_2m, rain, showers, weather_code, is_day } = current;
  if (
    !isNumber(temperature_2m) ||
    !isNumber(rain) ||
    !isNumber(showers) ||
    !isNumber(weather_code) ||
    (is_day !== 0 && is_day !== 1)
  ) {
    throw new WeatherFailure("unexpected", "missing or wrongly typed fields");
  }

  return {
    temperatureF: Math.round(temperature_2m),
    isRaining: RAIN_CODES.has(weather_code) || rain > 0 || showers > 0,
    isDaytime: is_day === 1,
  };
}

export async function getSpokaneWeather(testMode: WeatherTestMode | null = null): Promise<Weather> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);

  let response: Response;
  try {
    if (testMode === "slow") {
      response = await neverAnswers(signal);
    } else if (testMode === "bad") {
      // An answer in the wrong format: the temperature is text and other fields are missing.
      response = Response.json({ current: { temperature_2m: "warm" } });
    } else {
      response = await fetch(forecastUrl(testMode === "down" ? BROKEN_URL : FORECAST_URL), {
        cache: "no-store",
        signal,
      });
    }
  } catch (error) {
    if (signal.aborted) throw new WeatherFailure("timeout", "no answer within 5 seconds");
    // fetch only says "fetch failed". The cause has the network error code, like ENOTFOUND.
    const cause = (error as { cause?: { code?: unknown; message?: unknown } } | null)?.cause;
    const causeText = cause ? ` (${String(cause.code ?? cause.message ?? "no details")})` : "";
    throw new WeatherFailure(
      "unavailable",
      `${error instanceof Error ? error.message : "the request failed"}${causeText}`,
    );
  }

  if (!response.ok) {
    throw new WeatherFailure("unavailable", `Open-Meteo returned status ${response.status}`);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    if (signal.aborted) throw new WeatherFailure("timeout", "the answer took over 5 seconds");
    throw new WeatherFailure("unexpected", "the answer wasn't JSON");
  }

  return readWeather(body);
}
