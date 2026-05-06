"use client";

import { useState } from "react";
import {
  BookOpen,
  Code,
  Brain,
  Languages,
  FileText,
  GraduationCap,
  Sparkles,
  Copy,
  Check,
} from "lucide-react";
import { cn } from "@/lib/cn";

interface PromptCard {
  id: string;
  title: string;
  category: "Reasoning" | "Coding" | "Writing" | "Translation" | "Analysis" | "Creative";
  icon: typeof Brain;
  prompt: string;
  model: string;
  tags: string[];
}

const PROMPTS: PromptCard[] = [
  {
    id: "reasoning-1",
    title: "Multi-step word problem",
    category: "Reasoning",
    icon: Brain,
    prompt:
      "A bakery sells loaves at $4.50 and croissants at $2.20. On a Tuesday they sold 3× as many croissants as loaves. The total revenue was $387.10. Sales tax of 7.5% was added on top of that. How many of each did they sell, and what was the pre-tax revenue? Show every step.",
    model: "mimo-v2-pro",
    tags: ["arithmetic", "step-by-step"],
  },
  {
    id: "coding-1",
    title: "Production-grade SSE parser",
    category: "Coding",
    icon: Code,
    prompt:
      "Write a TypeScript function `parseSSE(stream: ReadableStream)` that yields parsed events from a Server-Sent Events stream. Handle: multi-line `data:` blocks, retry hints, comments (`:`), event types, and incomplete chunks across reads. Include a small test case.",
    model: "mimo-v2-pro",
    tags: ["typescript", "streams"],
  },
  {
    id: "coding-2",
    title: "Bug hunt in async code",
    category: "Coding",
    icon: Code,
    prompt:
      "Here's a Python script that reads a queue of URLs and downloads them concurrently with `asyncio.gather`. It works for small queues but hangs on >10k items. Find the bug and propose a robust fix.\n\n```python\nasync def run(urls):\n    tasks = [asyncio.create_task(fetch(u)) for u in urls]\n    return await asyncio.gather(*tasks)\n```",
    model: "mimo-v2-pro",
    tags: ["python", "async", "debug"],
  },
  {
    id: "writing-1",
    title: "Cold-email rewrite",
    category: "Writing",
    icon: FileText,
    prompt:
      "Rewrite this cold email so it's confident, concrete, and skimmable. Keep it under 90 words.\n\n'Hi, I hope this finds you well! I am a developer interested in your platform and was wondering if you might have time to chat about possibly working together someday on potentially an integration. Looking forward to hearing back!'",
    model: "mimo-v2-flash",
    tags: ["editing", "concise"],
  },
  {
    id: "writing-2",
    title: "Long-form: technical README",
    category: "Writing",
    icon: FileText,
    prompt:
      "Draft a developer-facing README for an open-source CLI tool called `pulse` that monitors HTTP endpoints with smart back-off and Slack alerts. Include: hero blurb, install, 60-second quickstart, two example configs, comparison vs `uptime-kuma`, and contribution notes.",
    model: "mimo-v2-pro",
    tags: ["docs", "long-form"],
  },
  {
    id: "translate-1",
    title: "Indonesian → Mandarin (idiomatic)",
    category: "Translation",
    icon: Languages,
    prompt:
      "Translate this Indonesian paragraph to natural, idiomatic Mandarin (avoid word-for-word). Then back-translate to English so I can sanity check.\n\n'Saya percaya AI yang baik bukan yang paling pintar, tapi yang paling jujur tentang batas pengetahuannya.'",
    model: "mimo-v2-flash",
    tags: ["bilingual", "id-zh"],
  },
  {
    id: "analysis-1",
    title: "Long-doc summarization",
    category: "Analysis",
    icon: GraduationCap,
    prompt:
      "I'll paste a 30-page meeting transcript. Produce: (1) a 7-bullet executive summary, (2) decisions made (with timestamps if available), (3) open questions, (4) any internal contradictions you noticed. Use concise prose, no fluff.\n\n[paste transcript here]",
    model: "mimo-v2-pro",
    tags: ["summary", "long-context"],
  },
  {
    id: "creative-1",
    title: "Worldbuilding sandbox",
    category: "Creative",
    icon: Sparkles,
    prompt:
      "Invent a near-future Jakarta where the kampung culture has fused with autonomous-vehicle delivery networks. Give me: 4 distinct neighborhoods, their dominant subculture, one piece of slang each, and a single conflict that runs across all four.",
    model: "mimo-v2-pro",
    tags: ["worldbuilding"],
  },
];

const CATEGORIES: PromptCard["category"][] = [
  "Reasoning",
  "Coding",
  "Writing",
  "Translation",
  "Analysis",
  "Creative",
];

export function LibraryPanel({ onUse }: { onUse?: (prompt: string) => void }) {
  const [filter, setFilter] = useState<PromptCard["category"] | "all">("all");
  const [copied, setCopied] = useState<string | null>(null);

  const filtered = filter === "all" ? PROMPTS : PROMPTS.filter((p) => p.category === filter);

  const copy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 1200);
  };

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto w-full p-4 sm:p-6 gap-4">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 grid place-items-center rounded-lg bg-amber-500/10 border border-amber-500/20">
          <BookOpen className="h-4 w-4 text-amber-400" />
        </div>
        <div>
          <h2 className="text-sm font-semibold">Prompt Library</h2>
          <p className="text-xs text-fg-muted">
            Curated prompts that showcase each model&apos;s strengths. Click a card to copy or send to chat.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 flex-wrap">
        <FilterPill active={filter === "all"} onClick={() => setFilter("all")}>
          All
        </FilterPill>
        {CATEGORIES.map((c) => (
          <FilterPill key={c} active={filter === c} onClick={() => setFilter(c)}>
            {c}
          </FilterPill>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.id}
              className="rounded-xl border border-border bg-bg-card hover:border-accent/30 transition-all p-4 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="h-7 w-7 shrink-0 grid place-items-center rounded-md bg-bg-soft border border-border-soft">
                    <Icon className="h-3.5 w-3.5 text-fg-muted" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-semibold text-fg truncate">{p.title}</span>
                    <span className="text-[10px] text-fg-dim font-mono">{p.category}</span>
                  </div>
                </div>
                <span className="badge text-[10px]">{p.model.replace("mimo-v2-", "")}</span>
              </div>
              <p className="text-xs text-fg-muted line-clamp-3 flex-1">{p.prompt}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 flex-wrap">
                  {p.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[10px] text-fg-dim font-mono px-1.5 py-0.5 rounded bg-bg-soft"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => copy(p.id, p.prompt)}
                    className="btn-icon h-7 w-7"
                    aria-label="Copy"
                  >
                    {copied === p.id ? (
                      <Check className="h-3.5 w-3.5 text-success" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                  {onUse ? (
                    <button
                      onClick={() => onUse(p.prompt)}
                      className="text-[11px] font-medium text-accent hover:text-accent-hover px-2 py-1"
                    >
                      Use →
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-3 py-1 text-xs font-medium rounded-full transition-colors",
        active
          ? "bg-accent text-white"
          : "bg-bg-soft border border-border text-fg-muted hover:text-fg hover:bg-bg-hover",
      )}
    >
      {children}
    </button>
  );
}
