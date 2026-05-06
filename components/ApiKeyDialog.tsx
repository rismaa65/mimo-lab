"use client";

import { useEffect, useState } from "react";
import { ExternalLink, KeyRound, X } from "lucide-react";
import { getApiKey, setApiKey, maskKey } from "@/lib/storage";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved?: (key: string) => void;
}

export function ApiKeyDialog({ open, onClose, onSaved }: Props) {
  const [value, setValue] = useState("");
  const [showRaw, setShowRaw] = useState(false);

  useEffect(() => {
    if (open) setValue(getApiKey());
  }, [open]);

  if (!open) return null;

  const save = () => {
    setApiKey(value.trim());
    onSaved?.(value.trim());
    onClose();
  };

  const clear = () => {
    setApiKey("");
    setValue("");
    onSaved?.("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-border bg-bg-card p-6 shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 text-fg">
              <KeyRound className="h-4 w-4 text-accent" />
              <h2 className="text-base font-semibold">Connect MiMo API</h2>
            </div>
            <p className="text-xs text-fg-muted mt-1">
              Your key is stored locally in this browser and forwarded as a
              request header. It never persists on our server.
            </p>
          </div>
          <button onClick={onClose} className="btn-icon" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        <label className="block text-xs font-medium text-fg-muted mb-1.5">
          API Key
        </label>
        <div className="relative">
          <input
            type={showRaw ? "text" : "password"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="sk-..."
            autoFocus
            className="input-base font-mono pr-16"
            onKeyDown={(e) => {
              if (e.key === "Enter") save();
            }}
          />
          <button
            type="button"
            onClick={() => setShowRaw((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-fg-muted hover:text-fg px-2 py-1"
          >
            {showRaw ? "Hide" : "Show"}
          </button>
        </div>

        <div className="text-[11px] text-fg-dim mt-2 leading-relaxed">
          Need a key? Get one for free on the{" "}
          <a
            href="https://platform.xiaomimimo.com/"
            target="_blank"
            rel="noreferrer"
            className="text-accent hover:underline inline-flex items-center gap-0.5"
          >
            MiMo console
            <ExternalLink className="h-3 w-3" />
          </a>
          . Or apply for the{" "}
          <a
            href="https://100t.xiaomimimo.com/"
            target="_blank"
            rel="noreferrer"
            className="text-accent hover:underline inline-flex items-center gap-0.5"
          >
            100T Token Plan
            <ExternalLink className="h-3 w-3" />
          </a>
          .
        </div>

        <div className="flex items-center justify-between gap-2 mt-5">
          <button
            type="button"
            onClick={clear}
            className="text-xs text-fg-muted hover:text-danger"
          >
            Clear stored key
          </button>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button onClick={save} className="btn-primary" disabled={!value.trim()}>
              Save key
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ApiKeyBadge({ onClick }: { onClick: () => void }) {
  const [key, setKey] = useState("");

  useEffect(() => {
    const sync = () => setKey(getApiKey());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const has = !!key;

  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
        has
          ? "border-success/30 bg-success/10 text-success hover:bg-success/15"
          : "border-accent/40 bg-accent/10 text-accent hover:bg-accent/20"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          has ? "bg-success" : "bg-accent animate-pulse-soft"
        }`}
      />
      {has ? maskKey(key) : "Connect API"}
    </button>
  );
}
