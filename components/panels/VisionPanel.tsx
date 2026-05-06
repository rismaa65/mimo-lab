"use client";

import { useCallback, useRef, useState } from "react";
import { Eye, Upload, X, AlertTriangle, ImageIcon } from "lucide-react";
import { Markdown } from "../Markdown";
import { Composer } from "../Composer";
import { EmptyState } from "../EmptyState";
import { getApiKey } from "@/lib/storage";

const SUGGESTIONS = [
  { title: "OCR", prompt: "Transcribe every word in this image, preserving line breaks." },
  { title: "Chart read", prompt: "What pattern is this chart showing? Estimate key levels." },
  { title: "Diagram", prompt: "Explain this diagram step by step. What's it for?" },
  { title: "UI critique", prompt: "Critique this UI design. What works, what doesn't?" },
];

export function VisionPanel() {
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [reasoning, setReasoning] = useState("");
  const [error, setError] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please drop an image file.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Image is over 8MB — try a smaller one.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageDataUrl(reader.result as string);
      setImageName(file.name);
      setError("");
    };
    reader.readAsDataURL(file);
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const submit = async () => {
    if (!question.trim() || !imageDataUrl || streaming) return;
    setAnswer("");
    setReasoning("");
    setError("");
    setElapsed(null);
    setStreaming(true);

    const apiKey = getApiKey();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const start = performance.now();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(apiKey ? { "x-mimo-key": apiKey } : {}),
        },
        body: JSON.stringify({
          model: "mimo-v2-omni",
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: question },
                { type: "image_url", image_url: { url: imageDataUrl, detail: "high" } },
              ],
            },
          ],
          stream: true,
          temperature: 0.4,
          max_tokens: 4096,
        }),
        signal: ctrl.signal,
      });

      if (!res.ok || !res.body) {
        const text = await res.text().catch(() => "");
        let msg = `HTTP ${res.status}`;
        try {
          msg = JSON.parse(text)?.error?.message || msg;
        } catch {
          if (text) msg = text.slice(0, 240);
        }
        setError(msg);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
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
              if (delta?.content) setAnswer((a) => a + delta.content);
              if (delta?.reasoning_content)
                setReasoning((r) => r + delta.reasoning_content);
            } catch {
              // skip
            }
          }
        }
      }
      setElapsed(performance.now() - start);
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setError((e as Error).message || "Network error");
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  };

  const stop = () => {
    abortRef.current?.abort();
    setStreaming(false);
  };

  const clear = () => {
    setImageDataUrl(null);
    setImageName("");
    setAnswer("");
    setReasoning("");
    setError("");
    setElapsed(null);
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full p-4 sm:p-6 gap-4">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 grid place-items-center rounded-lg bg-blue-500/10 border border-blue-500/20">
          <Eye className="h-4 w-4 text-blue-400" />
        </div>
        <div>
          <h2 className="text-sm font-semibold">Vision · MiMo V2 Omni</h2>
          <p className="text-xs text-fg-muted">
            Multimodal reasoning over images. 262K context, supports detail=high for OCR.
          </p>
        </div>
      </div>

      {!imageDataUrl ? (
        <div
          onDrop={onDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileRef.current?.click()}
          className="rounded-2xl border-2 border-dashed border-border bg-bg-card hover:border-accent/50 hover:bg-bg-hover transition-colors p-12 cursor-pointer text-center"
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
          <div className="h-12 w-12 mx-auto grid place-items-center rounded-2xl bg-gradient-to-br from-blue-500/30 to-blue-500/5 border border-blue-500/20 mb-3">
            <Upload className="h-5 w-5 text-blue-400" />
          </div>
          <h3 className="text-sm font-semibold mb-1">Drop an image or click to upload</h3>
          <p className="text-xs text-fg-muted">PNG, JPG, WebP · up to 8MB</p>
        </div>
      ) : (
        <div className="relative rounded-2xl border border-border bg-bg-card overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageDataUrl} alt={imageName} className="w-full max-h-[420px] object-contain bg-black/40" />
          <div className="absolute top-2 right-2 flex items-center gap-1">
            <span className="badge bg-black/70 backdrop-blur">
              <ImageIcon className="h-3 w-3" />
              {imageName}
            </span>
            <button onClick={clear} className="btn-icon h-7 w-7 bg-black/70 backdrop-blur" aria-label="Remove">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <Composer
        value={question}
        onChange={setQuestion}
        onSubmit={submit}
        onStop={stop}
        streaming={streaming}
        placeholder={imageDataUrl ? "Ask anything about this image…" : "Upload an image first"}
        disabled={!imageDataUrl}
      />

      {error ? (
        <div className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/10 p-3 text-xs text-danger">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <div className="flex-1 break-words">{error}</div>
        </div>
      ) : null}

      {reasoning ? (
        <details className="rounded-xl border border-border-soft bg-bg-soft/50">
          <summary className="cursor-pointer px-4 py-2 text-xs font-medium text-fg-muted hover:bg-bg-hover transition-colors">
            Reasoning trace ({reasoning.length.toLocaleString()} chars)
          </summary>
          <div className="reasoning-block max-h-64 overflow-y-auto m-0 rounded-none border-l-0 border-t border-border-soft">
            {reasoning}
          </div>
        </details>
      ) : null}

      {answer ? (
        <div className="rounded-xl border border-border bg-bg-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-fg">MiMo V2 Omni</span>
            {elapsed ? (
              <span className="text-[10px] font-mono text-fg-dim">
                {(elapsed / 1000).toFixed(1)}s
              </span>
            ) : null}
          </div>
          <Markdown>{answer}</Markdown>
        </div>
      ) : null}

      {!imageDataUrl && !answer && !error ? (
        <EmptyState
          icon={Eye}
          title="Vision Q&A"
          subtitle="Drop an image, ask a question. Omni handles OCR, charts, screenshots, hand-drawn diagrams, and more."
          prompts={SUGGESTIONS}
          onPromptClick={(p) => setQuestion(p)}
        />
      ) : null}
    </div>
  );
}
