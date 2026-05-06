"use client";

import { useState } from "react";
import { ChevronDown, Zap, Brain, Eye, Mic, Check } from "lucide-react";
import { MODELS, type ModelInput, type ModelSpec, formatContext } from "@/lib/models";
import { cn } from "@/lib/cn";

const ICON_MAP: Record<string, typeof Zap> = {
  fast: Zap,
  smart: Brain,
  vision: Eye,
  voice: Mic,
};

interface Props {
  value: string;
  onChange: (id: string) => void;
  filter?: ModelInput;
}

export function ModelPicker({ value, onChange, filter }: Props) {
  const [open, setOpen] = useState(false);
  const items = filter
    ? MODELS.filter((m) => m.inputs.includes(filter))
    : MODELS;
  const current = MODELS.find((m) => m.id === value) || items[0];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-lg border border-border bg-bg-card px-3 py-1.5 text-xs font-medium text-fg hover:bg-bg-hover transition-colors"
      >
        <Badge spec={current} />
        <span>{current.name}</span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-fg-muted transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute z-50 left-0 mt-1 w-[320px] rounded-xl border border-border bg-bg-card shadow-xl overflow-hidden animate-fade-in">
            {items.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  onChange(m.id);
                  setOpen(false);
                }}
                className={cn(
                  "w-full text-left px-3 py-2.5 hover:bg-bg-hover transition-colors flex items-start gap-3",
                  m.id === value && "bg-bg-hover",
                )}
              >
                <Badge spec={m} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-fg">{m.name}</span>
                    {m.reasoning ? (
                      <span className="badge text-[10px]">reasoning</span>
                    ) : null}
                  </div>
                  <div className="text-[11px] text-fg-muted mt-0.5">
                    {m.blurb}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[10px] font-mono text-fg-dim">
                    <span>ctx {formatContext(m.contextWindow)}</span>
                    {m.maxOutputTokens > 0 ? (
                      <>
                        <span>·</span>
                        <span>out {formatContext(m.maxOutputTokens)}</span>
                      </>
                    ) : null}
                  </div>
                </div>
                {m.id === value ? (
                  <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                ) : null}
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

function Badge({ spec }: { spec: ModelSpec }) {
  const Icon = (spec.badge && ICON_MAP[spec.badge]) || Zap;
  const tint =
    spec.badge === "smart"
      ? "from-violet-500/30 to-violet-500/10 text-violet-300"
      : spec.badge === "vision"
        ? "from-blue-500/30 to-blue-500/10 text-blue-300"
        : spec.badge === "voice"
          ? "from-emerald-500/30 to-emerald-500/10 text-emerald-300"
          : "from-accent/30 to-accent/10 text-accent";
  return (
    <div
      className={cn(
        "h-7 w-7 shrink-0 grid place-items-center rounded-md bg-gradient-to-br",
        tint,
      )}
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={2.4} />
    </div>
  );
}
