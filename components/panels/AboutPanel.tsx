"use client";

import { Brain, ExternalLink, Github, Heart, KeyRound, ShieldCheck, Sparkles } from "lucide-react";
import { MODELS, formatContext } from "@/lib/models";

export function AboutPanel() {
  return (
    <div className="max-w-3xl mx-auto w-full p-4 sm:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 grid place-items-center rounded-lg bg-accent/10 border border-accent/20">
          <Brain className="h-4 w-4 text-accent" />
        </div>
        <div>
          <h2 className="text-sm font-semibold">About MiMo Lab</h2>
          <p className="text-xs text-fg-muted">
            Why this exists, how it works, who built it.
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-border bg-bg-card p-5 space-y-3">
        <h3 className="text-base font-semibold flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-accent" />
          The 5-second on-ramp for Xiaomi MiMo
        </h3>
        <p className="text-sm text-fg-muted leading-relaxed">
          Xiaomi&apos;s MiMo model family ships some genuinely novel surface area —
          a 1M-token reasoning model, a multimodal omni model, and a TTS model
          riding on the chat-completions endpoint. But trying any of that today
          requires either a full SDK install or a Postman session.
        </p>
        <p className="text-sm text-fg-muted leading-relaxed">
          MiMo Lab fixes that. Open the page, paste your API key, and within
          seconds you&apos;re streaming tokens from <code className="text-fg">mimo-v2-pro</code>,
          asking <code className="text-fg">mimo-v2-omni</code> about a screenshot, or
          synthesizing a voice clip — no install, no scaffolding, no auth flow.
        </p>
      </section>

      <section className="rounded-xl border border-border bg-bg-card p-5 space-y-3">
        <h3 className="text-base font-semibold flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-success" />
          BYOK — your key never leaves your browser
        </h3>
        <ul className="text-sm text-fg-muted leading-relaxed space-y-2 list-disc pl-5">
          <li>
            Paste your MiMo API key via the <strong className="text-fg">Connect API</strong>{" "}
            button. It&apos;s stored in <code className="text-fg">localStorage</code>,
            scoped to your browser.
          </li>
          <li>
            On each request, the key is forwarded as an{" "}
            <code className="text-fg">x-mimo-key</code> header to a Next.js
            route handler that just passes it straight to{" "}
            <code className="text-fg">api.xiaomimimo.com</code>.
          </li>
          <li>
            <strong className="text-fg">Nothing is logged or persisted server-side.</strong>{" "}
            The route is stateless; closing the tab clears the session.
          </li>
          <li>
            Optional: an operator can set <code className="text-fg">MIMO_API_KEY</code> on
            the server as a fallback, but the default deploy is BYOK-only.
          </li>
        </ul>
      </section>

      <section className="rounded-xl border border-border bg-bg-card p-5 space-y-3">
        <h3 className="text-base font-semibold flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-warn" />
          Model catalog
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {MODELS.map((m) => (
            <div key={m.id} className="rounded-lg border border-border-soft bg-bg-soft/50 p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-fg">{m.name}</span>
                {m.reasoning ? <span className="badge-accent text-[10px]">reasoning</span> : null}
              </div>
              <p className="text-[11px] text-fg-muted leading-relaxed">{m.blurb}</p>
              <div className="text-[10px] font-mono text-fg-dim mt-1.5">
                ctx {formatContext(m.contextWindow)}
                {m.maxOutputTokens > 0 ? ` · out ${formatContext(m.maxOutputTokens)}` : ""}
                {" · "}
                {m.inputs.join(" + ")}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-accent/30 bg-accent/5 p-5 space-y-3">
        <h3 className="text-base font-semibold flex items-center gap-2">
          <Heart className="h-4 w-4 text-accent fill-accent" />
          Built as part of the MiMo ecosystem
        </h3>
        <p className="text-sm text-fg-muted leading-relaxed">
          MiMo Lab is the front-end half of an open MiMo ecosystem effort.
          Its sibling is{" "}
          <a
            href="https://github.com/amilaa-0/mimo-sdk-py"
            target="_blank"
            rel="noreferrer"
            className="text-accent hover:underline inline-flex items-center gap-0.5"
          >
            mimo-sdk-py
            <ExternalLink className="h-3 w-3" />
          </a>
          {" "}— a typed Python SDK for the same API. The two are designed to
          complement each other: the SDK is the &quot;first 5 minutes for
          developers&quot;, the Lab is the &quot;first 5 seconds for everyone
          else&quot;.
        </p>
        <p className="text-sm text-fg-muted leading-relaxed">
          Both are MIT licensed and intended to lower the activation energy
          for trying MiMo, regardless of which platform you live on.
        </p>
      </section>

      <section className="rounded-xl border border-border bg-bg-card p-5 space-y-3">
        <h3 className="text-base font-semibold">Stack</h3>
        <ul className="text-sm text-fg-muted leading-relaxed space-y-1 list-disc pl-5">
          <li><strong className="text-fg">Frontend:</strong> Next.js 14 App Router, React 18, TypeScript, Tailwind CSS.</li>
          <li><strong className="text-fg">Streaming:</strong> SSE pass-through proxy via a Node route handler — preserves token-by-token delivery and the <code className="text-fg">reasoning_content</code> field MiMo emits alongside <code className="text-fg">content</code>.</li>
          <li><strong className="text-fg">Multimodal:</strong> drag-and-drop image upload encoded as a data URL, sent as an <code className="text-fg">image_url</code> content part to <code className="text-fg">mimo-v2-omni</code>.</li>
          <li><strong className="text-fg">TTS:</strong> calls <code className="text-fg">/v1/chat/completions</code> with <code className="text-fg">modalities: [&quot;audio&quot;]</code> + an <code className="text-fg">audio.voice</code> config; the route base64-decodes the response and streams MP3 bytes back.</li>
          <li><strong className="text-fg">Deploy:</strong> single-command deploy to any Next.js host (Vercel, Netlify, Fly).</li>
        </ul>
        <div className="pt-2 border-t border-border-soft flex items-center gap-3">
          <a
            href="https://github.com/amilaa-0/mimo-lab"
            target="_blank"
            rel="noreferrer"
            className="btn-ghost text-xs"
          >
            <Github className="h-3.5 w-3.5" />
            Source
          </a>
          <a
            href="https://platform.xiaomimimo.com/"
            target="_blank"
            rel="noreferrer"
            className="btn-ghost text-xs"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            MiMo console
          </a>
          <a
            href="https://100t.xiaomimimo.com/"
            target="_blank"
            rel="noreferrer"
            className="btn-ghost text-xs"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            100T Token Plan
          </a>
        </div>
      </section>
    </div>
  );
}
