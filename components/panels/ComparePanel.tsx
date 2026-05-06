"use client";

import { useRef, useState } from "react";
import { GitCompareArrows, Play, Square, AlertTriangle } from "lucide-react";
import { ModelPicker } from "../ModelPicker";
import { Markdown } from "../Markdown";
import { getApiKey } from "@/lib/storage";

interface RunResult {
  text: string;
  reasoning: string;
  ms: number;
  tokens: number;
  error?: string;
  done: boolean;
}

const initial: RunResult = { text: "", reasoning: "", ms: 0, tokens: 0, done: false };

export function ComparePanel() {
  const [prompt, setPrompt] = useState(
    "Explain quantum tunneling to a curious 12-year-old. Use one analogy and one short example.",
  );
  const [systemPrompt, setSystemPrompt] = useState(
    "You are a thoughtful tutor. Be clear, concrete, and concise.",
  );
  const [modelA, setModelA] = useState("mimo-v2-flash");
  const [modelB, setModelB] = useState("mimo-v2-pro");
  const [a, setA] = useState<RunResult>(initial);
  const [b, setB] = useState<RunResult>(initial);
  const [running, setRunning] = useState(false);
  const ctrlRef = useRef<AbortController | null>(null);

  const runOne = async (
    model: string,
    set: (fn: (r: RunResult) => RunResult) => void,
    signal: AbortSignal,
  ) => {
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
          model,
          messages: [
            ...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []),
            { role: "user", content: prompt },
          ],
          stream: true,
          temperature: 0.7,
          max_tokens: 2048,
        }),
        signal,
      });

      if (!res.ok || !res.body) {
        const text = await res.text().catch(() => "");
        let msg = `HTTP ${res.status}`;
        try {
          msg = JSON.parse(text)?.error?.message || msg;
        } catch {
          if (text) msg = text.slice(0, 240);
        }
        set((r) => ({ ...r, error: msg, done: true }));
        return;
      }

      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buffer = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += dec.decode(value, { stream: true });
        const blocks = buffer.split("\n\n");
        buffer = blocks.pop() ?? "";
        for (const block of blocks) {
          for (const line of block.split("\n")) {
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (data === "[DONE]") continue;
            try {
              const json = JSON.parse(data);
              const delta = json.choices?.[0]?.delta;
              if (delta?.content) {
                set((r) => ({
                  ...r,
                  text: r.text + delta.content,
                  ms: performance.now() - start,
                }));
              }
              if (delta?.reasoning_content) {
                set((r) => ({
                  ...r,
                  reasoning: r.reasoning + delta.reasoning_content,
                }));
              }
              if (json.usage?.completion_tokens) {
                set((r) => ({ ...r, tokens: json.usage.completion_tokens }));
              }
            } catch {
              /* */
            }
          }
        }
      }
      set((r) => ({ ...r, done: true, ms: performance.now() - start }));
    } catch (e) {
      if ((e as Error).name === "AbortError") {
        set((r) => ({ ...r, done: true }));
        return;
      }
      set((r) => ({ ...r, error: (e as Error).message, done: true }));
    }
  };

  const run = async () => {
    if (!prompt.trim() || running) return;
    setA(initial);
    setB(initial);
    setRunning(true);
    const ctrl = new AbortController();
    ctrlRef.current = ctrl;
    await Promise.all([
      runOne(modelA, setA, ctrl.signal),
      runOne(modelB, setB, ctrl.signal),
    ]);
    setRunning(false);
    ctrlRef.current = null;
  };

  const stop = () => {
    ctrlRef.current?.abort();
    setRunning(false);
  };

  return (
    <div className="flex flex-col h-full max-w-6xl mx-auto w-full p-4 sm:p-6 gap-4">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 grid place-items-center rounded-lg bg-violet-500/10 border border-violet-500/20">
          <GitCompareArrows className="h-4 w-4 text-violet-400" />
        </div>
        <div>
          <h2 className="text-sm font-semibold">Compare</h2>
          <p className="text-xs text-fg-muted">
            Run the same prompt against two MiMo models in parallel. Compare quality, speed, and reasoning.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-bg-card p-4 space-y-3">
        <div>
          <label className="block text-[11px] font-medium text-fg-muted mb-1.5">
            System prompt
          </label>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={2}
            className="input-base font-mono text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-fg-muted mb-1.5">
            User prompt
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            className="input-base"
          />
        </div>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <ModelPicker value={modelA} onChange={setModelA} filter="text" />
            <span className="text-fg-dim text-xs">vs</span>
            <ModelPicker value={modelB} onChange={setModelB} filter="text" />
          </div>
          {running ? (
            <button onClick={stop} className="btn-ghost text-danger border-danger/40">
              <Square className="h-3.5 w-3.5" />
              Stop both
            </button>
          ) : (
            <button onClick={run} className="btn-primary" disabled={!prompt.trim()}>
              <Play className="h-3.5 w-3.5" />
              Run comparison
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ResultCard label="A" model={modelA} result={a} />
        <ResultCard label="B" model={modelB} result={b} />
      </div>
    </div>
  );
}

function ResultCard({
  label,
  model,
  result,
}: {
  label: string;
  model: string;
  result: RunResult;
}) {
  return (
    <div className="rounded-xl border border-border bg-bg-card p-4 flex flex-col min-h-[300px]">
      <div className="flex items-center justify-between mb-3 pb-3 border-b border-border-soft">
        <div className="flex items-center gap-2">
          <span className="badge-accent">{label}</span>
          <span className="text-xs font-semibold text-fg">{model}</span>
        </div>
        <div className="text-[10px] font-mono text-fg-dim">
          {result.ms ? `${(result.ms / 1000).toFixed(1)}s` : "—"}
          {result.tokens ? ` · ${result.tokens}t` : ""}
          {!result.done && result.text ? " · streaming" : ""}
        </div>
      </div>

      {result.error ? (
        <div className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/10 p-3 text-xs text-danger">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <div className="flex-1 break-words">{result.error}</div>
        </div>
      ) : result.text || result.reasoning ? (
        <div className="flex-1 overflow-y-auto space-y-2">
          {result.reasoning ? (
            <details>
              <summary className="text-[11px] cursor-pointer text-fg-muted hover:text-fg">
                reasoning ({result.reasoning.length.toLocaleString()} chars)
              </summary>
              <div className="reasoning-block max-h-40 overflow-y-auto mt-1.5">
                {result.reasoning}
              </div>
            </details>
          ) : null}
          {result.text ? <Markdown>{result.text}</Markdown> : null}
        </div>
      ) : (
        <div className="flex-1 grid place-items-center text-fg-dim text-xs">
          waiting for prompt…
        </div>
      )}
    </div>
  );
}
