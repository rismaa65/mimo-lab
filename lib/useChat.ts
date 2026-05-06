"use client";

import { useCallback, useRef, useState } from "react";
import { getApiKey } from "./storage";
import type { ChatMessage } from "./mimo";

export interface UIMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  reasoning?: string;
  model?: string;
  pending?: boolean;
  error?: string;
  ms?: number;
  promptTokens?: number;
  completionTokens?: number;
}

export interface SendOptions {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  reasoningEffort?: "low" | "medium" | "high";
  onDelta: (delta: { content?: string; reasoning?: string }) => void;
  onUsage?: (u: { prompt: number; completion: number }) => void;
  onError?: (err: string) => void;
  onDone?: () => void;
  signal?: AbortSignal;
}

interface SSEEvent {
  data: string;
}

function parseSSEChunk(buffer: string): { events: SSEEvent[]; remainder: string } {
  const events: SSEEvent[] = [];
  let idx: number;
  let cursor = 0;
  while ((idx = buffer.indexOf("\n\n", cursor)) !== -1) {
    const block = buffer.slice(cursor, idx);
    cursor = idx + 2;
    const lines = block.split("\n");
    let data = "";
    for (const ln of lines) {
      if (ln.startsWith("data:")) {
        data += ln.slice(5).trim();
      }
    }
    if (data) events.push({ data });
  }
  return { events, remainder: buffer.slice(cursor) };
}

interface DeltaPayload {
  choices?: Array<{
    delta?: {
      content?: string;
      reasoning_content?: string;
    };
    finish_reason?: string | null;
  }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number };
}

export async function streamChat(opts: SendOptions): Promise<void> {
  const start = performance.now();
  const apiKey = getApiKey();

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(apiKey ? { "x-mimo-key": apiKey } : {}),
      },
      body: JSON.stringify({
        model: opts.model,
        messages: opts.messages,
        temperature: opts.temperature ?? 0.7,
        max_tokens: opts.maxTokens ?? 2048,
        stream: true,
        ...(opts.reasoningEffort
          ? { reasoning_effort: opts.reasoningEffort }
          : {}),
      }),
      signal: opts.signal,
    });

    if (!res.ok || !res.body) {
      const text = await res.text().catch(() => "");
      let msg = `HTTP ${res.status}`;
      try {
        const j = JSON.parse(text);
        msg = j?.error?.message || msg;
      } catch {
        if (text) msg = text.slice(0, 240);
      }
      opts.onError?.(msg);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const { events, remainder } = parseSSEChunk(buffer);
      buffer = remainder;
      for (const ev of events) {
        if (ev.data === "[DONE]") {
          opts.onDone?.();
          return;
        }
        try {
          const json = JSON.parse(ev.data) as DeltaPayload;
          const delta = json.choices?.[0]?.delta;
          if (delta) {
            opts.onDelta({
              content: delta.content,
              reasoning: delta.reasoning_content,
            });
          }
          if (json.usage) {
            opts.onUsage?.({
              prompt: json.usage.prompt_tokens || 0,
              completion: json.usage.completion_tokens || 0,
            });
          }
        } catch {
          // tolerate keep-alives or non-JSON chunks
        }
      }
    }
    opts.onDone?.();
    void start;
  } catch (e) {
    if ((e as Error).name === "AbortError") return;
    opts.onError?.((e as Error).message || "Network error");
  }
}

export function useChat() {
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const send = useCallback(
    async (
      userText: string,
      sysPrompt: string,
      cfg: {
        model: string;
        temperature: number;
        maxTokens: number;
        reasoningEffort?: "low" | "medium" | "high";
      },
    ) => {
      if (!userText.trim() || streaming) return;

      const userMsg: UIMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: userText.trim(),
      };
      const asstMsg: UIMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "",
        reasoning: "",
        model: cfg.model,
        pending: true,
      };

      const next = [...messages, userMsg, asstMsg];
      setMessages(next);
      setStreaming(true);

      const wireMessages: ChatMessage[] = [
        ...(sysPrompt ? [{ role: "system" as const, content: sysPrompt }] : []),
        ...next
          .filter((m) => m.role !== "system" && !m.pending)
          .map((m) => ({ role: m.role, content: m.content })),
      ];

      const ctrl = new AbortController();
      abortRef.current = ctrl;
      const start = performance.now();

      await streamChat({
        model: cfg.model,
        messages: wireMessages,
        temperature: cfg.temperature,
        maxTokens: cfg.maxTokens,
        reasoningEffort: cfg.reasoningEffort,
        signal: ctrl.signal,
        onDelta: ({ content, reasoning }) => {
          setMessages((curr) =>
            curr.map((m) =>
              m.id === asstMsg.id
                ? {
                    ...m,
                    content: m.content + (content ?? ""),
                    reasoning: (m.reasoning ?? "") + (reasoning ?? ""),
                  }
                : m,
            ),
          );
        },
        onUsage: ({ prompt, completion }) => {
          setMessages((curr) =>
            curr.map((m) =>
              m.id === asstMsg.id
                ? { ...m, promptTokens: prompt, completionTokens: completion }
                : m,
            ),
          );
        },
        onError: (err) => {
          setMessages((curr) =>
            curr.map((m) =>
              m.id === asstMsg.id ? { ...m, error: err, pending: false } : m,
            ),
          );
        },
        onDone: () => {
          const ms = performance.now() - start;
          setMessages((curr) =>
            curr.map((m) =>
              m.id === asstMsg.id ? { ...m, pending: false, ms } : m,
            ),
          );
        },
      });

      setStreaming(false);
      abortRef.current = null;
    },
    [messages, streaming],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setStreaming(false);
    setMessages((curr) =>
      curr.map((m) => (m.pending ? { ...m, pending: false } : m)),
    );
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setStreaming(false);
  }, []);

  return { messages, send, stop, reset, streaming, setMessages };
}
