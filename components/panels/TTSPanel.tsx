"use client";

import { useRef, useState } from "react";
import { Mic, Play, Pause, Download, AlertTriangle, Loader2 } from "lucide-react";
import { TTS_VOICES } from "@/lib/models";
import { getApiKey } from "@/lib/storage";
import { cn } from "@/lib/cn";

const SAMPLES = [
  "Hello world! Welcome to the MiMo Lab — an open playground for Xiaomi's text-to-speech model.",
  "你好，我是 MiMo。今天我能为你做什么？",
  "The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs.",
  "Ladies and gentlemen, please fasten your seatbelts. We are now beginning our descent.",
];

export function TTSPanel() {
  const [text, setText] = useState(SAMPLES[0]);
  const [voice, setVoice] = useState(TTS_VOICES[0].id);
  const [style, setStyle] = useState("Bright, friendly, conversational");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const synthesize = async () => {
    if (!text.trim() || loading) return;
    setError("");
    setAudioUrl(null);
    setElapsed(null);
    setLoading(true);
    const start = performance.now();
    const apiKey = getApiKey();

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(apiKey ? { "x-mimo-key": apiKey } : {}),
        },
        body: JSON.stringify({
          text,
          voice,
          style: style.trim() || undefined,
          format: "mp3",
        }),
      });

      if (!res.ok) {
        let msg = `HTTP ${res.status}`;
        try {
          const j = await res.json();
          msg = j?.error?.message || msg;
        } catch {
          /* */
        }
        setError(msg);
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      setElapsed(performance.now() - start);
    } catch (e) {
      setError((e as Error).message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
    } else {
      void audioRef.current.play();
    }
  };

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto w-full p-4 sm:p-6 gap-4">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 grid place-items-center rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <Mic className="h-4 w-4 text-emerald-400" />
        </div>
        <div>
          <h2 className="text-sm font-semibold">Speech · MiMo V2.5 TTS</h2>
          <p className="text-xs text-fg-muted">
            7 voices, controllable style. Generates MP3 from text in seconds.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-bg-card p-4">
        <label className="block text-[11px] font-medium text-fg-muted mb-1.5">
          Text to synthesize
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          className="input-base resize-y"
          placeholder="Type something to speak…"
        />
        <div className="flex items-center justify-between mt-2">
          <span className="text-[10px] font-mono text-fg-dim">
            {text.length.toLocaleString()} chars
          </span>
          <div className="flex items-center gap-1 flex-wrap">
            {SAMPLES.map((s, i) => (
              <button
                key={i}
                onClick={() => setText(s)}
                className="text-[10px] px-2 py-0.5 rounded text-fg-muted hover:text-fg hover:bg-bg-hover"
              >
                Sample {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-bg-card p-4">
          <label className="block text-[11px] font-medium text-fg-muted mb-2">
            Voice
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {TTS_VOICES.map((v) => (
              <button
                key={v.id}
                onClick={() => setVoice(v.id)}
                className={cn(
                  "text-left rounded-md border px-2.5 py-1.5 transition-colors",
                  voice === v.id
                    ? "border-emerald-500/50 bg-emerald-500/10 text-fg"
                    : "border-border bg-bg-soft text-fg-muted hover:bg-bg-hover hover:text-fg",
                )}
              >
                <div className="text-xs font-medium">{v.label}</div>
                <div className="text-[10px] text-fg-dim font-mono">
                  {v.lang} · {v.gender}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-bg-card p-4 flex flex-col">
          <label className="block text-[11px] font-medium text-fg-muted mb-1.5">
            Style instruction
          </label>
          <textarea
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            rows={3}
            className="input-base resize-y flex-1 text-xs"
            placeholder="e.g. Calm, slow narration. Or: Excited and energetic."
          />
          <p className="text-[10px] text-fg-dim mt-1.5">
            Plain English style hint. Affects prosody, pacing, emotional tone.
          </p>
        </div>
      </div>

      <button
        onClick={synthesize}
        disabled={loading || !text.trim()}
        className="btn-primary w-full sm:w-auto sm:self-start"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Mic className="h-4 w-4" />
        )}
        {loading ? "Synthesizing…" : "Generate speech"}
      </button>

      {error ? (
        <div className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/10 p-3 text-xs text-danger">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <div className="flex-1 break-words">{error}</div>
        </div>
      ) : null}

      {audioUrl ? (
        <div className="rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-transparent p-4 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-xs font-semibold text-fg">
                {TTS_VOICES.find((v) => v.id === voice)?.label}
              </div>
              {elapsed ? (
                <div className="text-[10px] font-mono text-fg-dim">
                  generated in {(elapsed / 1000).toFixed(1)}s
                </div>
              ) : null}
            </div>
            <a
              href={audioUrl}
              download={`mimo-tts-${voice}-${Date.now()}.mp3`}
              className="btn-ghost text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Download MP3
            </a>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="h-10 w-10 grid place-items-center rounded-full bg-emerald-500 text-white hover:bg-emerald-600 transition-colors shadow-lg"
            >
              {playing ? (
                <Pause className="h-4 w-4 fill-white" />
              ) : (
                <Play className="h-4 w-4 fill-white ml-0.5" />
              )}
            </button>
            <audio
              ref={audioRef}
              src={audioUrl}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
              controls
              className="flex-1 h-10"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
