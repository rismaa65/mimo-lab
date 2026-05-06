/**
 * Tiny localStorage wrapper for the BYOK API key + user preferences.
 *
 * The key is held in localStorage *only* — it's forwarded to our API
 * routes via a request header (`x-mimo-key`) and never persisted server
 * side. Treat localStorage with normal browser-level trust.
 */

const KEY = "mimo-lab.apiKey";
const PREFS = "mimo-lab.prefs";

export interface UserPrefs {
  defaultModel: string;
  systemPrompt: string;
  temperature: number;
  showReasoning: boolean;
}

const DEFAULTS: UserPrefs = {
  defaultModel: "mimo-v2-flash",
  systemPrompt: "You are MiMo, a helpful and concise assistant.",
  temperature: 0.7,
  showReasoning: true,
};

export function getApiKey(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(KEY) ?? "";
}

export function setApiKey(key: string): void {
  if (typeof window === "undefined") return;
  if (key) {
    window.localStorage.setItem(KEY, key);
  } else {
    window.localStorage.removeItem(KEY);
  }
}

export function getPrefs(): UserPrefs {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = window.localStorage.getItem(PREFS);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return DEFAULTS;
  }
}

export function setPrefs(p: Partial<UserPrefs>): void {
  if (typeof window === "undefined") return;
  const next = { ...getPrefs(), ...p };
  window.localStorage.setItem(PREFS, JSON.stringify(next));
}

export function maskKey(key: string): string {
  if (!key) return "";
  if (key.length <= 8) return "•".repeat(key.length);
  return `${key.slice(0, 4)}…${key.slice(-4)}`;
}
