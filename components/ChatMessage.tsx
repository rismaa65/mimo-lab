"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  Brain,
  AlertTriangle,
  User,
  Sparkles,
} from "lucide-react";
import { Markdown } from "./Markdown";
import type { UIMessage } from "@/lib/useChat";
import { cn } from "@/lib/cn";
import { getModel } from "@/lib/models";

interface Props {
  message: UIMessage;
}

export function ChatMessage({ message }: Props) {
  const [reasoningOpen, setReasoningOpen] = useState(true);
  const [copied, setCopied] = useState(false);

  const isUser = message.role === "user";
  const isAssistant = message.role === "assistant";

  const copy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div
      className={cn(
        "group flex gap-3 px-2 py-3 animate-fade-in",
        isUser ? "" : "rounded-lg",
      )}
    >
      <div
        className={cn(
          "h-7 w-7 shrink-0 grid place-items-center rounded-md text-[11px] font-semibold",
          isUser
            ? "bg-bg-card border border-border text-fg-muted"
            : "bg-gradient-to-br from-accent to-warn text-white",
        )}
      >
        {isUser ? <User className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-semibold text-fg">
            {isUser ? "You" : getModel(message.model || "")?.name || "MiMo"}
          </span>
          {isAssistant && message.ms ? (
            <span className="text-[10px] font-mono text-fg-dim">
              {(message.ms / 1000).toFixed(1)}s
              {message.completionTokens
                ? ` · ${message.completionTokens}t out`
                : ""}
            </span>
          ) : null}
          {message.pending ? (
            <span className="text-[10px] text-accent animate-pulse-soft font-mono">
              streaming…
            </span>
          ) : null}
        </div>

        {isAssistant && message.reasoning ? (
          <div className="mb-2 rounded-lg border border-border-soft bg-bg-soft/60 overflow-hidden">
            <button
              onClick={() => setReasoningOpen((v) => !v)}
              className="flex items-center gap-1.5 w-full px-3 py-2 text-[11px] font-medium text-fg-muted hover:bg-bg-hover transition-colors"
            >
              {reasoningOpen ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              <Brain className="h-3.5 w-3.5 text-accent" />
              <span>
                Reasoning{" "}
                <span className="text-fg-dim">
                  ({message.reasoning.length.toLocaleString()} chars)
                </span>
              </span>
            </button>
            {reasoningOpen ? (
              <div className="reasoning-block max-h-72 overflow-y-auto m-0 rounded-none border-l-0 border-t border-border-soft">
                {message.reasoning}
              </div>
            ) : null}
          </div>
        ) : null}

        {message.error ? (
          <div className="flex gap-2 items-start rounded-lg border border-danger/40 bg-danger/10 p-3 text-xs text-danger">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <div className="flex-1 break-words">{message.error}</div>
          </div>
        ) : message.content || message.pending ? (
          isUser ? (
            <div className="text-[14.5px] leading-relaxed text-fg whitespace-pre-wrap">
              {message.content}
            </div>
          ) : (
            <Markdown>
              {message.content || (message.reasoning ? "" : "…")}
            </Markdown>
          )
        ) : null}

        {isAssistant && !message.pending && message.content ? (
          <div className="mt-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={copy} className="btn-icon h-7 w-7" aria-label="Copy">
              {copied ? (
                <Check className="h-3.5 w-3.5 text-success" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
