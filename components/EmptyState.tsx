"use client";

import { type LucideIcon } from "lucide-react";

interface SuggestedPrompt {
  title: string;
  prompt: string;
}

interface Props {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  prompts?: SuggestedPrompt[];
  onPromptClick?: (prompt: string) => void;
}

export function EmptyState({ icon: Icon, title, subtitle, prompts, onPromptClick }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center animate-fade-in">
      <div className="h-12 w-12 grid place-items-center rounded-2xl bg-gradient-to-br from-accent/30 to-accent/5 border border-accent/20 mb-4">
        <Icon className="h-5 w-5 text-accent" />
      </div>
      <h3 className="text-base font-semibold text-fg mb-1">{title}</h3>
      <p className="text-sm text-fg-muted max-w-md">{subtitle}</p>

      {prompts && prompts.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-2xl">
          {prompts.map((p, i) => (
            <button
              key={i}
              onClick={() => onPromptClick?.(p.prompt)}
              className="text-left rounded-lg border border-border bg-bg-card hover:bg-bg-hover hover:border-accent/30 transition-colors p-3"
            >
              <div className="text-[11px] uppercase tracking-wider text-fg-dim mb-1">
                {p.title}
              </div>
              <div className="text-xs text-fg-muted line-clamp-2">{p.prompt}</div>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
