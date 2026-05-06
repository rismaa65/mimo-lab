"use client";

import { useState } from "react";
import { Settings2, ChevronDown, Brain } from "lucide-react";
import { cn } from "@/lib/cn";

interface Props {
  systemPrompt: string;
  setSystemPrompt: (v: string) => void;
  temperature: number;
  setTemperature: (v: number) => void;
  maxTokens: number;
  setMaxTokens: (v: number) => void;
  reasoningEffort?: "low" | "medium" | "high";
  setReasoningEffort?: (v: "low" | "medium" | "high") => void;
  showReasoningEffort?: boolean;
}

export function SettingsBar({
  systemPrompt,
  setSystemPrompt,
  temperature,
  setTemperature,
  maxTokens,
  setMaxTokens,
  reasoningEffort,
  setReasoningEffort,
  showReasoningEffort,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-border bg-bg-card overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-bg-hover transition-colors"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-fg-muted">
          <Settings2 className="h-3.5 w-3.5" />
          Settings
          <span className="text-fg-dim font-mono">
            · temp {temperature.toFixed(1)} · max {maxTokens}
            {showReasoningEffort && reasoningEffort
              ? ` · reasoning ${reasoningEffort}`
              : ""}
          </span>
        </div>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-fg-muted transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <div className="border-t border-border-soft p-4 space-y-4 animate-fade-in">
          <div>
            <label className="block text-[11px] font-medium text-fg-muted mb-1.5">
              System prompt
            </label>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={3}
              className="input-base font-mono text-xs resize-y"
              placeholder="You are a helpful assistant..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-fg-muted mb-1.5">
                Temperature{" "}
                <span className="text-fg-dim font-mono ml-1">
                  {temperature.toFixed(2)}
                </span>
              </label>
              <input
                type="range"
                min={0}
                max={2}
                step={0.05}
                value={temperature}
                onChange={(e) => setTemperature(Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-fg-muted mb-1.5">
                Max tokens{" "}
                <span className="text-fg-dim font-mono ml-1">{maxTokens}</span>
              </label>
              <input
                type="range"
                min={128}
                max={32000}
                step={128}
                value={maxTokens}
                onChange={(e) => setMaxTokens(Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>
          </div>

          {showReasoningEffort && setReasoningEffort ? (
            <div>
              <label className="block text-[11px] font-medium text-fg-muted mb-1.5">
                <Brain className="h-3 w-3 inline mr-1 text-accent" />
                Reasoning effort
              </label>
              <div className="inline-flex rounded-lg border border-border bg-bg-soft p-0.5">
                {(["low", "medium", "high"] as const).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setReasoningEffort(opt)}
                    className={cn(
                      "px-3 py-1 text-[11px] font-medium rounded-md transition-colors",
                      reasoningEffort === opt
                        ? "bg-bg-card text-fg shadow-sm"
                        : "text-fg-muted hover:text-fg",
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-fg-dim mt-1.5">
                Higher = longer reasoning trace, better answers, more tokens. Pro only.
              </p>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
