import { NextRequest } from "next/server";
import { callMimo, resolveAuth } from "@/lib/mimo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface TTSBody {
  text: string;
  voice?: string;
  style?: string;
  format?: "mp3" | "wav";
  model?: string;
}

export async function POST(req: NextRequest): Promise<Response> {
  let body: TTSBody;
  try {
    body = (await req.json()) as TTSBody;
  } catch {
    return Response.json(
      { error: { type: "bad_request", message: "Invalid JSON body." } },
      { status: 400 },
    );
  }

  if (!body.text || !body.text.trim()) {
    return Response.json(
      { error: { type: "bad_request", message: "`text` is required." } },
      { status: 400 },
    );
  }

  const auth = resolveAuth(req);
  const userContent = body.style
    ? `[style: ${body.style}]\n${body.text}`
    : body.text;

  const upstream = await callMimo(
    {
      model: body.model || "mimo-v2.5-tts",
      messages: [{ role: "user", content: userContent }],
      modalities: ["audio"],
      audio: {
        voice: body.voice || "default_en",
        format: body.format || "mp3",
        ...(body.style ? { style: body.style } : {}),
      },
      stream: false,
    },
    auth,
  );

  if (!upstream.ok) {
    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: { "content-type": "application/json" },
    });
  }

  const data = (await upstream.json()) as {
    choices?: Array<{
      message?: {
        audio?: { data?: string; format?: string };
        content?: string;
      };
    }>;
  };

  const audioData = data?.choices?.[0]?.message?.audio?.data;
  const audioFormat = data?.choices?.[0]?.message?.audio?.format || body.format || "mp3";

  if (!audioData) {
    return Response.json(
      {
        error: {
          type: "no_audio",
          message:
            "MiMo did not return audio data. The TTS model expects `modalities: ['audio']` and an `audio` config — check your model id.",
          raw: data,
        },
      },
      { status: 502 },
    );
  }

  const buf = Buffer.from(audioData, "base64");
  const mime = audioFormat === "wav" ? "audio/wav" : "audio/mpeg";

  return new Response(buf, {
    status: 200,
    headers: {
      "content-type": mime,
      "content-length": String(buf.length),
      "cache-control": "no-store",
    },
  });
}
