import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Tells the client whether a server-side fallback API key is configured.
 * The actual key is never sent over the wire — we just signal "yes/no" so
 * the UI can hide the "Connect" button if the operator has pre-supplied one.
 */
export function GET(_req: NextRequest): Response {
  return Response.json({
    serverKey: Boolean(process.env.MIMO_API_KEY),
    baseUrl: process.env.MIMO_BASE_URL || "https://api.xiaomimimo.com/v1",
    version: "0.1.0",
  });
}
