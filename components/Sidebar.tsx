"use client";

import { Brain, Eye, Mic, MessageSquare, BookOpen, GitCompareArrows } from "lucide-react";
import { cn } from "@/lib/cn";

export type PanelId = "chat" | "vision" | "speech" | "compare" | "library" | "about";

interface NavItem {
  id: PanelId;
  label: string;
  blurb: string;
  icon: typeof MessageSquare;
}

const ITEMS: NavItem[] = [
  { id: "chat", label: "Chat", blurb: "Flash · Pro · streaming", icon: MessageSquare },
  { id: "vision", label: "Vision", blurb: "Omni · image Q&A", icon: Eye },
  { id: "speech", label: "Speech", blurb: "TTS · 7 voices", icon: Mic },
  { id: "compare", label: "Compare", blurb: "Side-by-side", icon: GitCompareArrows },
  { id: "library", label: "Library", blurb: "Curated prompts", icon: BookOpen },
  { id: "about", label: "About", blurb: "Why this exists", icon: Brain },
];

interface Props {
  active: PanelId;
  onChange: (id: PanelId) => void;
}

export function Sidebar({ active, onChange }: Props) {
  return (
    <nav className="flex flex-col gap-1 p-3 sm:w-56 sm:border-r sm:border-border-soft sm:bg-bg-soft/40 sm:min-h-[calc(100vh-3.5rem)]">
      <div className="hidden sm:block px-2 pt-1 pb-2">
        <span className="text-[10px] uppercase tracking-widest text-fg-dim font-medium">
          Workspace
        </span>
      </div>
      <div className="flex sm:flex-col gap-1 overflow-x-auto sm:overflow-visible">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors text-left whitespace-nowrap shrink-0",
                isActive
                  ? "bg-bg-card text-fg shadow-sm"
                  : "text-fg-muted hover:bg-bg-hover hover:text-fg",
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  isActive ? "text-accent" : "text-fg-dim group-hover:text-fg-muted",
                )}
              />
              <div className="flex flex-col min-w-0">
                <span className="font-medium leading-tight">{item.label}</span>
                <span className="hidden sm:inline text-[11px] text-fg-dim leading-tight">
                  {item.blurb}
                </span>
              </div>
            </button>
          );
        })}
      </div>
      <div className="mt-auto hidden sm:block px-3 pt-4">
        <div className="rounded-lg border border-accent/20 bg-accent/5 p-3 text-[11px] leading-relaxed text-fg-muted">
          <span className="font-semibold text-accent">Tip.</span> Your API
          key never leaves the browser. Server-side, requests are forwarded
          straight to MiMo with the key from your{" "}
          <code className="text-fg">x-mimo-key</code> header.
        </div>
      </div>
    </nav>
  );
}
