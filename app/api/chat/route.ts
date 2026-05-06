import { NextRequest } from "next/server";
import { callMimo, passthroughStream, resolveAuth, ChatRequest } from "@/lib/mimo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest): Promise<Response> {
  let body: ChatRequest;
  try {
    body = (await req.json()) as ChatRequest;
  } catch {
    return Response.json(
      { error: { type: "bad_request", message: "Invalid JSON body." } },
      { status: 400 },
    );
  }

  if (!body.model || !Array.isArray(body.messages) || body.messages.length === 0) {
    return Response.json(
      {
        error: {
          type: "bad_request",
          message: "Both `model` and a non-empty `messages` array are required.",
        },
      },
      { status: 400 },
    );
  }

  const auth = resolveAuth(req);
  const upstream = await callMimo(body, auth);

  if (body.stream) {
    return passthroughStream(upstream);
  }

  const text = await upstream.text();
  return new Response(text, {
    status: upstream.status,
    headers: { "content-type": "application/json" },
  });
}
