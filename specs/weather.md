# Feature spec: weather line on the mood screen

Added in Lab 6. Written up for Sprint 2.

## Intent

When a group is picking what to watch, the weather is part of the mood ("it's raining, let's
watch something cozy"). The mood screen shows one short line with Spokane's current weather, so
the group can use it when they type what they're in the mood for.

## How it works

- `WeatherLine.tsx` on the mood screen calls this app's own route, `GET /api/weather`.
- The route (`app/src/app/api/weather/route.ts`) calls Open-Meteo on the server
  (`app/src/lib/weather.ts`). The browser never contacts Open-Meteo directly, and no API key
  is needed.
- The server keeps only three fields: temperature in °F, whether it is raining, and whether it is
  daytime. The location is fixed to Spokane, WA.

## Acceptance criteria

- **W-AC1:** When the weather loads, the line reads like "Rainy and 41°F tonight — good night for
  something cozy." or "No rain and 55°F today in Spokane."
- **W-AC2:** The weather loads on its own. If it is slow or fails, the rest of the mood screen
  still works (`fetchWeather` never throws).
- **W-AC3:** If Open-Meteo can't be reached, the line says the weather service couldn't be reached.
- **W-AC4:** If Open-Meteo takes more than 5 seconds, the server stops waiting and the line says
  the weather service took too long.
- **W-AC5:** If Open-Meteo answers in a format the app doesn't expect, the line says so instead of
  showing wrong numbers.
- **W-AC6:** The weather is never cached, so it is current each time the page loads.

## How to test it

On your own computer only (`npm run dev`), add `?weather=down`, `?weather=slow`, or
`?weather=bad` to the address to force each failure (W-AC3 to W-AC5). These test modes are
turned off in the deployed app.

## Out of scope

- Choosing a location other than Spokane.
- Passing the weather into the AI prompt automatically.
