# MiMo Lab

> An open, BYOK browser playground for the [Xiaomi MiMo](https://mimo.xiaomi.com/) model family. Chat with Flash & Pro, ask Omni about images, synthesize speech with TTS — no install, no scaffolding, no auth flow.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Next.js 14](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org/)
[![Tailwind 3](https://img.shields.io/badge/Tailwind-3-38B2AC.svg)](https://tailwindcss.com/)

MiMo Lab is the **front-end half of an open MiMo ecosystem** — a single-page Next.js app that lets anyone (designers, students, writers, devs in a hurry) try every model in the MiMo family in their browser, with their own API key, in five seconds.

Its sibling project, [`mimo-sdk-py`](https://github.com/amilaa-0/mimo-sdk-py), is the **back-end half** — a typed Python SDK targeting the same API. Together they cover the full spectrum: SDK for production integration, Lab for "what does this model actually feel like?".

---

## What's in the box

| Panel       | Model used        | Highlight                                                                |
| ----------- | ----------------- | ------------------------------------------------------------------------ |
| **Chat**    | Flash · Pro       | Streaming, system prompt, temperature/max-tokens, reasoning trace toggle |
| **Vision**  | Omni              | Drag-and-drop image, ask any question, OCR-grade detail                  |
| **Speech**  | TTS               | 7 voices, free-form style instruction, downloadable MP3                  |
| **Compare** | any 2             | Run the same prompt against two models in parallel — speed + quality A/B |
| **Library** | curated           | 8 hand-tuned prompts that show off each model's strengths                |
| **About**   | —                 | Architecture, BYOK flow, model catalog                                   |

## BYOK in one paragraph

Open the app, click **Connect API**, paste your key from
[platform.xiaomimimo.com](https://platform.xiaomimimo.com/). The key is held
in `localStorage` and forwarded to a Next.js route handler via an
`x-mimo-key` header on every request. The route is stateless — it pipes
straight to `api.xiaomimimo.com`. **Nothing is logged, nothing is
persisted server-side, closing the tab clears the session.** An operator
can optionally set `MIMO_API_KEY` on the server for shared deploys.

## Architecture

```
┌───────────────────┐    POST /api/chat            ┌──────────────────────┐
│  Next.js client   │  ──── x-mimo-key: sk-... ──> │  Next.js route       │
│  (BYOK in         │                              │  (stateless proxy)   │
│   localStorage)   │                              │                      │
│                   │  <───── SSE pass-through ─── │  Authorization: Bearer
│  ChatPanel        │                              │           ↓         │
│  VisionPanel      │                              │  api.xiaomimimo.com │
│  TTSPanel         │                              │  /v1/chat/completions│
│  ComparePanel     │                              │                      │
└───────────────────┘                              └──────────────────────┘
```

- **Chat / Vision / Compare** → `/api/chat` proxies the upstream SSE response byte-for-byte. Both `content` and `reasoning_content` deltas are surfaced to the UI; the reasoning trace renders in a collapsible accordion alongside the answer.
- **TTS** → `/api/tts` posts to `/v1/chat/completions` with `modalities: ["audio"]` + an `audio.voice` config, base64-decodes the response, and streams MP3 bytes back with `Content-Type: audio/mpeg`.
- **Vision** → image is read client-side as a `data:` URL and embedded in an `image_url` content part; no upload step.

## Quickstart

```bash
git clone https://github.com/rismaa65/mimo-lab
cd mimo-lab
npm install
npm run dev          # http://localhost:3000
```

Then click **Connect API** in the top-right, paste your MiMo key, and you're in.

### Optional: server-side key

```bash
cp .env.example .env.local
# edit .env.local:
#   MIMO_API_KEY=sk-...
#   MIMO_BASE_URL=https://api.xiaomimimo.com/v1   (or a regional pop)
```

When `MIMO_API_KEY` is set, the **Connect API** button still works but visitors don't need to provide a key — perfect for internal demos.

## Deploy

The app builds to a standard Next.js output and runs on any Node host.

```bash
npm run build
npm start
```

For Vercel / Netlify / Fly: just point them at the repo. The only env vars are the optional `MIMO_API_KEY` and `MIMO_BASE_URL`.

## Project layout

```
mimo-lab/
├── app/
│   ├── layout.tsx              # Root layout, dark theme, fonts
│   ├── page.tsx                # Single-page shell, panel router
│   ├── globals.css             # Tailwind + design tokens + prose styles
│   └── api/
│       ├── chat/route.ts       # SSE pass-through proxy
│       ├── tts/route.ts        # Audio decode + MP3 streaming
│       └── health/route.ts     # Tells the client if a server-key is present
├── components/
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   ├── ApiKeyDialog.tsx        # BYOK modal + status badge
│   ├── ModelPicker.tsx
│   ├── Composer.tsx
│   ├── ChatMessage.tsx         # Markdown + reasoning accordion + copy
│   ├── SettingsBar.tsx         # System prompt, temp, max tokens, reasoning effort
│   ├── EmptyState.tsx
│   ├── Markdown.tsx
│   └── panels/
│       ├── ChatPanel.tsx
│       ├── VisionPanel.tsx
│       ├── TTSPanel.tsx
│       ├── ComparePanel.tsx
│       ├── LibraryPanel.tsx
│       └── AboutPanel.tsx
└── lib/
    ├── mimo.ts                 # Server-side helpers: callMimo, resolveAuth
    ├── models.ts               # Capability catalog (mirrors mimo.xiaomi.com)
    ├── storage.ts              # localStorage wrapper for the BYOK key
    ├── useChat.ts              # SSE-aware streaming hook
    └── cn.ts                   # clsx wrapper
```

## Models supported

| Model              | Inputs       | Reasoning | Context | Max output | Use case                  |
| ------------------ | ------------ | --------- | ------- | ---------- | ------------------------- |
| `mimo-v2-flash`    | text         | no        | 262K    | 8 192      | Fast general-purpose chat |
| `mimo-v2-pro`      | text         | **yes**   | **1M**  | 32 000     | Long-document reasoning   |
| `mimo-v2-omni`     | text + image | yes       | 262K    | 32 000     | Multimodal reasoning      |
| `mimo-v2.5-tts`    | text → audio | n/a       | n/a     | n/a        | Speech synthesis          |

The catalog is in `lib/models.ts` — drop a new spec there to surface a future model in the UI.

## Why this exists

Xiaomi's MiMo platform exposes some genuinely novel surface area: a 1M-token reasoning model, a multimodal omni, and a TTS model that lives inside the chat-completions endpoint. But the activation energy to *try* any of that today is non-trivial — you either bootstrap an SDK or live in Postman.

MiMo Lab compresses that to one click. It's a working showcase of every API capability the platform offers, deployed as a single web page, with no auth backend of its own. The intent is twofold:

1. **Give Xiaomi a flagship browser entry point.** Anyone curious about MiMo can land on the Lab from a tweet, paste a key, and have an honest impression of the platform within 30 seconds — without writing any code.
2. **Give the open-source community a vendor-neutral reference impl.** Every line of the proxy, the SSE parser, the TTS decode pipeline, the multimodal payload shape — it's all in this repo, MIT-licensed, easy to fork into any other Next.js app.

## License

MIT — see [LICENSE](LICENSE).

## Disclaimer

This is an unofficial, community-built playground and is not affiliated with or endorsed by Xiaomi. "Xiaomi", "MiMo", and related marks are the property of their respective owners.

Built as part of the [`mimo-sdk-py`](https://github.com/amilaa-0/mimo-sdk-py) ecosystem effort by [@amilaa-0](https://github.com/amilaa-0).
