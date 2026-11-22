import { validateSuggestionRequest } from "@/lib/suggestionRequest";
import { FAKE_SUGGESTIONS, getUsableSuggestions } from "@/lib/suggestions";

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

  // Task 16 replaces these sample titles with a real Gemini request.
  return Response.json({ suggestions: getUsableSuggestions(FAKE_SUGGESTIONS) });
}
