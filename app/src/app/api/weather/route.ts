import { connection } from "next/server";
import { getSpokaneWeather, WeatherFailure, type WeatherTestMode } from "@/lib/weather";

const TEST_MODES: readonly string[] = ["down", "slow", "bad"];

// GET /api/weather: Spokane's current temperature and whether it's raining.
// The browser calls only this route. The server calls Open-Meteo.
export async function GET(request: Request) {
  // The weather changes, so always run at request time, never once during the build.
  await connection();

  // On your own computer only, ?weather=down, slow, or bad forces each failure.
  const mode =
    process.env.NODE_ENV === "development"
      ? new URL(request.url).searchParams.get("weather")
      : null;
  const testMode = mode && TEST_MODES.includes(mode) ? (mode as WeatherTestMode) : null;

  try {
    const weather = await getSpokaneWeather(testMode);
    return Response.json({ weather }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const reason = error instanceof WeatherFailure ? error.reason : "unexpected";
    console.warn(`Weather request failed: ${error instanceof Error ? error.message : reason}`);
    return Response.json(
      { error: reason },
      { status: reason === "timeout" ? 504 : 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
