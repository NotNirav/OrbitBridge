import { NextResponse } from "next/server";

export type JsonParseResult =
  | { ok: true; data: unknown }
  | { ok: false; response: NextResponse };

/**
 * Safely parses a JSON request body, returning a structured HTTP 400 response
 * instead of throwing an unhandled SyntaxError (HTTP 500) on malformed input.
 */
export async function parseJsonBody(request: Request): Promise<JsonParseResult> {
  try {
    const data: unknown = await request.json();
    if (data === null || typeof data !== "object") {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Request body must be a valid JSON object." },
          { status: 400 }
        ),
      };
    }
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Malformed JSON in request body." },
        { status: 400 }
      ),
    };
  }
}
