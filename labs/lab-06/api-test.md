# Lab 6 Part E: Weather API test

Tested `GET /api/weather` on December 2, 2026. It's this app's own server route, which gets
Spokane's current weather from Open-Meteo. The browser calls only this route.

I tested in Chrome at `localhost:3001`, with DevTools Network filtered to "weather". The status
codes are from my route, `/api/weather`, not from Open-Meteo. The `?weather=` options only work
when the app runs on my computer.

| Test | How I forced it | What the user saw | Status |
|---|---|---|---|
| Normal, about 2:35 PM | `?fake=many` | A weather line (not recorded) | 200 (~300 ms) |
| Real outage, about 3:00 PM | No forced failure | "No weather right now: the weather service took too long to answer." | 504 |
| API down | `?weather=down` | "No weather right now: we couldn't reach the weather service." | 502 |
| API slow | `?weather=slow` | "No weather right now: the weather service took too long to answer." (after about 5 seconds) | 504 |
| Unexpected response | `?weather=bad` | "No weather right now: the weather service sent something we couldn't read." | 502 |

In every failure, the rest of the mood screen still worked.

At about 3:00 PM, the real Open-Meteo call timed out without a forced failure. So the 5-second
timeout handled a real outage, not just the test.

**Note:** Claude Code's own network couldn't reach Open-Meteo (connection reset), but my dev
server could.

## Why the browser never calls Open-Meteo directly

When I filtered the Network tab for meteo, the result was nothing. The browser was only talking to /api/weather. The server picks only the fields the app needs and then checks the data, so one bad response can't break the entire page. The server gives up after five seconds and turns failures into clear messages that I can read and understand.
