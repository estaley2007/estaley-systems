import { getGeminiSuggestions } from "@/lib/gemini";
import { isSignedIn } from "@/lib/requireSignIn";
import { validateSuggestionRequest } from "@/lib/suggestionRequest";

// Lets Vercel run this route for the full 30-second limit (S3-AC5).
export const maxDuration = 30;

// Enough for 500 characters plus the service list, even with escaped characters.
const MAX_BODY_LENGTH = 8000;

function errorResponse(error: string, status: number) {
  return Response.json({ error }, { status });
}

// Never log the request body or moodText here (S2-AC3).
export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return errorResponse("invalid_request", 415);
  }

  // Only signed-in users can use Gemini through this route (S1-AC1, NFR-3).
  if (!(await isSignedIn(request))) {
    return errorResponse("not_signed_in", 401);
  }

  if (Number(request.headers.get("content-length")) > MAX_BODY_LENGTH) {
    return errorResponse("request_too_large", 413);
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_LENGTH) return errorResponse("request_too_large", 413);
    body = JSON.parse(text);
  } catch {
    return errorResponse("invalid_request", 400);
  }

  const result = validateSuggestionRequest(body);
  if (!result.ok) return errorResponse(result.error, 400);

  try {
    // On your own computer only, ?fake=... simulates Gemini results and failures.
    const testMode =
      process.env.NODE_ENV === "development"
        ? new URL(request.url).searchParams.get("fake")
        : null;
    const suggestions = await getGeminiSuggestions(result.value, testMode);
    return Response.json({ suggestions });
  } catch (error) {
    // Logs why Gemini failed, such as "Gemini returned status 503", never the typed text (S2-AC3).
    // A JSON error can quote Gemini's answer, so only its type is logged.
    const reason =
      error instanceof SyntaxError
        ? "Gemini's answer wasn't valid JSON"
        : error instanceof Error
          ? error.message
          : "unknown error";
    console.warn(`Suggestions failed: ${reason}`);
    return errorResponse("ai_failed", 502);
  }
}
