/**
 * Server-side helpers for talking to the Xiaomi MiMo API.
 *
 * MiMo speaks the OpenAI Chat Completions dialect. We wrap a minimal
 * subset (chat + streaming + TTS + vision) so the API routes can stay
 * thin and the UI can keep its types straight.
 */

const DEFAULT_BASE = "https://api.xiaomimimo.com/v1";

export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | ContentPart[];
  name?: string;
  tool_calls?: unknown;
  tool_call_id?: string;
}

export interface ContentPart {
  type: "text" | "image_url" | "input_audio";
  text?: string;
  image_url?: { url: string; detail?: "low" | "high" | "auto" };
}

export interface ChatRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
  stream?: boolean;
  reasoning_effort?: "low" | "medium" | "high";
  audio?: { voice: string; format?: string; style?: string };
  modalities?: string[];
}

export interface AuthOptions {
  apiKey?: string;
  baseUrl?: string;
}

export function resolveAuth(req: Request): { apiKey: string; baseUrl: string } {
  const headerKey = req.headers.get("x-mimo-key") || "";
  const envKey = process.env.MIMO_API_KEY || "";
  const apiKey = headerKey || envKey;
  const baseUrl =
    req.headers.get("x-mimo-base-url") ||
    process.env.MIMO_BASE_URL ||
    DEFAULT_BASE;
  return { apiKey, baseUrl };
}

export async function callMimo(
  body: ChatRequest,
  auth: { apiKey: string; baseUrl: string },
): Promise<Response> {
  if (!auth.apiKey) {
    return new Response(
      JSON.stringify({
        error: {
          type: "missing_api_key",
          message:
            "No MiMo API key found. Click the lock icon in the header to add yours, or set MIMO_API_KEY on the server.",
        },
      }),
      { status: 401, headers: { "content-type": "application/json" } },
    );
  }

  const url = `${auth.baseUrl.replace(/\/$/, "")}/chat/completions`;
  return fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${auth.apiKey}`,
      accept: body.stream ? "text/event-stream" : "application/json",
    },
    body: JSON.stringify(body),
  });
}

/**
 * Pipe an upstream SSE response straight to the browser. Used by the
 * streaming chat route. We don't parse — we just forward bytes so the
 * browser can use the same EventSource-style protocol.
 */
export function passthroughStream(upstream: Response): Response {
  if (!upstream.ok || !upstream.body) {
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { "content-type": "application/json" },
    });
  }
  return new Response(upstream.body, {
    status: 200,
    headers: {
      "content-type": "text/event-stream",
      "cache-control": "no-cache, no-transform",
      "x-accel-buffering": "no",
    },
  });
}
