"use client";

import { useEffect, useRef } from "react";
import { Send, Square, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/cn";

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onStop?: () => void;
  streaming: boolean;
  placeholder?: string;
  disabled?: boolean;
  onAttach?: () => void;
  attachLabel?: string;
}

export function Composer({
  value,
  onChange,
  onSubmit,
  onStop,
  streaming,
  placeholder = "Ask MiMo…",
  disabled,
  onAttach,
  attachLabel,
}: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 240)}px`;
  }, [value]);

  return (
    <div className="rounded-xl border border-border bg-bg-card focus-within:border-accent/60 transition-colors">
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (!disabled && !streaming) onSubmit();
          }
        }}
        rows={1}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full resize-none bg-transparent px-4 pt-3 pb-1 text-[14.5px] text-fg placeholder:text-fg-dim focus:outline-none"
      />

      <div className="flex items-center justify-between px-3 py-2">
        <div className="flex items-center gap-1">
          {onAttach ? (
            <button
              onClick={onAttach}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] text-fg-muted hover:bg-bg-hover hover:text-fg transition-colors"
              type="button"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              {attachLabel || "Attach"}
            </button>
          ) : null}
          <span className="text-[10px] font-mono text-fg-dim ml-1">
            Enter ↵ to send · Shift+Enter for newline
          </span>
        </div>

        {streaming && onStop ? (
          <button
            onClick={onStop}
            className="inline-flex items-center gap-1.5 rounded-md border border-danger/40 bg-danger/10 px-2.5 py-1 text-[11px] font-medium text-danger hover:bg-danger/20 transition-colors"
          >
            <Square className="h-3 w-3 fill-danger" />
            Stop
          </button>
        ) : (
          <button
            onClick={onSubmit}
            disabled={disabled || !value.trim()}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              !disabled && value.trim()
                ? "bg-accent text-white hover:bg-accent-hover"
                : "bg-bg-hover text-fg-dim cursor-not-allowed",
            )}
          >
            <Send className="h-3 w-3" />
            Send
          </button>
        )}
      </div>
    </div>
  );
}
