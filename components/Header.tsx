"use client";

import { Github, Sparkles } from "lucide-react";
import { ApiKeyBadge } from "./ApiKeyDialog";

interface Props {
  onConnectClick: () => void;
}

export function Header({ onConnectClick }: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-border-soft glass">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="relative h-7 w-7 grid place-items-center rounded-lg bg-gradient-to-br from-accent to-warn text-white shadow-lg shadow-accent/20">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} />
          </div>
          <div className="flex items-baseline gap-2">
            <h1 className="text-sm font-semibold tracking-tight">MiMo Lab</h1>
            <span className="text-[10px] text-fg-dim font-mono uppercase tracking-widest">
              v0.1
            </span>
          </div>
          <span className="hidden sm:inline-block ml-3 text-xs text-fg-muted border-l border-border pl-3">
            an open playground for{" "}
            <a
              href="https://mimo.xiaomi.com/"
              target="_blank"
              rel="noreferrer"
              className="text-fg hover:text-accent transition-colors"
            >
              Xiaomi MiMo
            </a>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <ApiKeyBadge onClick={onConnectClick} />
          <a
            href="https://github.com/amilaa-0/mimo-lab"
            target="_blank"
            rel="noreferrer"
            className="btn-icon"
            aria-label="GitHub"
          >
            <Github className="h-4 w-4" />
          </a>
        </div>
      </div>
    </header>
  );
}
