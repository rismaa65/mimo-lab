/**
 * Capability catalog for the Xiaomi MiMo model family.
 *
 * Mirrors the public spec at https://platform.xiaomimimo.com/ and is kept
 * client-side so the UI can answer "does this model support vision?" or
 * "what's the context window?" without a network call.
 */

export type ModelInput = "text" | "image" | "audio";

export interface ModelSpec {
  id: string;
  name: string;
  shortName: string;
  inputs: ModelInput[];
  reasoning: boolean;
  contextWindow: number;
  maxOutputTokens: number;
  blurb: string;
  badge?: "fast" | "smart" | "vision" | "voice";
}

export const MODELS: ModelSpec[] = [
  {
    id: "mimo-v2-flash",
    name: "MiMo V2 Flash",
    shortName: "Flash",
    inputs: ["text"],
    reasoning: false,
    contextWindow: 262_144,
    maxOutputTokens: 8_192,
    blurb: "Fast general-purpose chat. Best for short Q&A, drafting, classification.",
    badge: "fast",
  },
  {
    id: "mimo-v2-pro",
    name: "MiMo V2 Pro",
    shortName: "Pro",
    inputs: ["text"],
    reasoning: true,
    contextWindow: 1_048_576,
    maxOutputTokens: 32_000,
    blurb: "1M-token context flagship reasoner. Long-doc analysis, deep coding, math.",
    badge: "smart",
  },
  {
    id: "mimo-v2-omni",
    name: "MiMo V2 Omni",
    shortName: "Omni",
    inputs: ["text", "image"],
    reasoning: true,
    contextWindow: 262_144,
    maxOutputTokens: 32_000,
    blurb: "Multimodal reasoner. Charts, screenshots, document images, diagrams.",
    badge: "vision",
  },
  {
    id: "mimo-v2.5-tts",
    name: "MiMo V2.5 TTS",
    shortName: "TTS",
    inputs: ["text"],
    reasoning: false,
    contextWindow: 4_096,
    maxOutputTokens: 0,
    blurb: "High-quality speech synthesis. 7 voices, controllable style.",
    badge: "voice",
  },
];

export const TTS_VOICES = [
  { id: "default_en", label: "Aria", gender: "neutral", lang: "English" },
  { id: "default_zh", label: "Lin", gender: "female", lang: "Mandarin" },
  { id: "calm_en", label: "River", gender: "neutral", lang: "English" },
  { id: "warm_en", label: "Sage", gender: "female", lang: "English" },
  { id: "bright_en", label: "Nova", gender: "female", lang: "English" },
  { id: "deep_en", label: "Atlas", gender: "male", lang: "English" },
  { id: "story_zh", label: "Yan", gender: "female", lang: "Mandarin" },
];

export function getModel(id: string): ModelSpec | undefined {
  return MODELS.find((m) => m.id === id);
}

export function modelsForCapability(cap: ModelInput): ModelSpec[] {
  return MODELS.filter((m) => m.inputs.includes(cap));
}

export function formatContext(tokens: number): string {
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`;
  if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(0)}K`;
  return `${tokens}`;
}
