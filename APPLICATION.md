# Xiaomi MiMo 100T Token Plan — Application Draft (mimo-lab)

> Reference draft for the form at https://100t.xiaomimimo.com/.
> Adapt copy / numbers as needed before submitting.
>
> This is the **second of two** companion projects. The first is
> [`mimo-sdk-py`](https://github.com/amilaa-0/mimo-sdk-py) (developer-facing
> Python SDK). This one — `mimo-lab` — is the user-facing browser
> playground that sits on top of the same MiMo API surface. They cover
> two complementary halves of the activation funnel.

---

## TL;DR (for the "项目描述 / project description" textbox)

**`mimo-lab`** — an open, BYOK browser playground for the Xiaomi MiMo
model family. Open the page, paste an API key, and within five seconds
you're streaming `mimo-v2-pro`, asking `mimo-v2-omni` about a screenshot,
or synthesizing voice with `mimo-v2.5-tts` — no install, no auth flow,
no scaffolding.

- **Stack:** Next.js 14 App Router, React 18, TypeScript, Tailwind CSS, Lucide icons.
- **Coverage:** chat + streaming, reasoning trace rendering, multimodal vision (drag-drop), TTS (7 voices, downloadable MP3), side-by-side model compare, curated prompt library.
- **Architecture:** stateless Next.js route handlers proxy SSE byte-for-byte to `api.xiaomimimo.com`. The user's API key lives in `localStorage` and is forwarded via an `x-mimo-key` header. Server-side: nothing logged, nothing persisted.
- **Deploy:** single-command deploy to any Next.js host (Vercel / Netlify / Fly). MIT-licensed.
- **Repo:** https://github.com/rismaa65/mimo-lab *(replace with your actual GitHub URL once you push)*

---

## Long form

### Problem

The MiMo console gives developers an API key, but the gap between "I have a key" and "I felt the model" is still measured in dozens of minutes — you either bootstrap an SDK, fight CORS in a Jupyter notebook, or live in Postman. There is no public, shareable URL where a curious person can land from a tweet and have an honest impression of `mimo-v2-pro` reasoning, `mimo-v2-omni` vision, and `mimo-v2.5-tts` voice **in the same tab, in under a minute**.

That gap matters more than usual for MiMo because the platform's most differentiated surface — TTS riding on `/chat/completions`, the `reasoning_content` field next to `content`, the 1M-token context — is exactly the surface that benefits most from being shown rather than described.

### Solution

A single-page Next.js app, deployed as a static URL, that wraps every public MiMo endpoint behind a small set of polished panels:

- **Chat panel.** Model picker (Flash / Pro), streaming with token-by-token UI, system-prompt + temperature + max-tokens settings, a `reasoning_content` accordion that surfaces Pro's reasoning trace alongside the final answer.
- **Vision panel.** Drag-and-drop image upload (data URL, no server storage), free-form question, `mimo-v2-omni` with `detail=high` for OCR-grade tasks.
- **Speech panel.** All seven MiMo voices in a card grid, free-form English style instruction ("Bright, friendly, conversational"), a generated MP3 in <2s with a one-click download.
- **Compare panel.** Run the same prompt against any two models in parallel; the UI shows wall-clock time, token counts, and renders both reasoning traces side-by-side.
- **Library panel.** Eight hand-tuned prompts (multi-step reasoning, async-debug, multilingual translation, worldbuilding) with the recommended model attached.
- **About panel.** Inline architecture diagram and explicit BYOK security guarantee, so the user understands exactly where their key goes.

### Why this matters for the MiMo ecosystem

- **First-impression engine.** Any future Xiaomi blog post, tweet, or
  conference demo can deep-link into the relevant panel
  (`/?panel=vision`, `/?panel=speech`) and visitors get a working tool,
  not a screenshot.
- **Vendor-neutral reference impl.** Every line of the SSE pass-through
  proxy, the TTS base64 decode pipeline, the `image_url` payload shape,
  the reasoning-trace renderer — it's all open source. Any third-party
  app integrating MiMo can copy patterns directly from this repo.
- **Low bus-factor.** The frontend has no DB, no auth backend, no state.
  Closing the tab clears the session. The maintenance surface is one
  Next.js app and three route handlers.
- **MIT-licensed and intended to live at a public URL.** Anyone — including Xiaomi — can fork, white-label, vendor, or adopt.

### What's already implemented (v0.1.0)

| Area                                  | Status | File                                      |
| ------------------------------------- | ------ | ----------------------------------------- |
| Streaming chat (SSE pass-through)     | ✅     | `app/api/chat/route.ts`, `lib/useChat.ts` |
| `reasoning_content` rendering          | ✅     | `components/ChatMessage.tsx`              |
| Multimodal vision (data URL upload)   | ✅     | `components/panels/VisionPanel.tsx`       |
| TTS (base64 decode → MP3 stream)      | ✅     | `app/api/tts/route.ts`                    |
| Side-by-side compare (parallel SSE)   | ✅     | `components/panels/ComparePanel.tsx`      |
| 8-prompt curated library              | ✅     | `components/panels/LibraryPanel.tsx`      |
| BYOK + masked-key indicator           | ✅     | `components/ApiKeyDialog.tsx`, `lib/storage.ts` |
| Local model capability catalog        | ✅     | `lib/models.ts`                           |
| Production build (`next build`)       | ✅     | 150 kB First Load JS                      |
| TypeScript strict mode                | ✅     | `tsc --noEmit` clean                      |
| MIT license + README + APPLICATION.md | ✅     | Repo root                                 |

### Roadmap (intended uses for the granted credits)

The credits will fund development and validation work that **direct,
authenticated calls to the MiMo platform are required for**:

1. **Hosted public deploy** at a stable URL (e.g. `mimo-lab.dev`) with the operator's API key set server-side as a fallback, so first-time visitors don't need a key just to feel the model. Tokens fund the shared budget for these no-key sessions, capped per-IP.
2. **Showcase gallery.** A `/showcase` page rendering ~30 representative
   outputs across all four models — long-form essays from Pro, OCR'd
   diagrams from Omni, voice clips from TTS in all 7 voices, multilingual
   translations. Each output regenerates daily so the gallery stays
   fresh; that's the credits-hungry part.
3. **Streaming playground recordings.** A "share" button that snapshots a
   chat session (model + messages + reasoning + final answer) into a
   read-only public URL, replayable token-by-token. Generating those
   recordings burns tokens but creates a viral artifact for each user.
4. **Long-context demo.** A dedicated "drop a 200-page PDF" panel that
   exercises Pro's 1M context window for summarization with section-aware
   citations. Each demo is ~500K input tokens.
5. **Latency / quality benchmarking.** Periodic synthetic benchmarks
   against each model, published as a public dashboard so the community
   has a vendor-neutral source of truth on MiMo performance over time.

Each of these consumes meaningful tokens, especially the long-context
PDF demo and the daily showcase regeneration.

### Evidence / supporting materials

- **Repo:** *(your GitHub URL)*
- **Live deploy:** *(URL after `deploy_web_app`)*
- **Build artifact:** `next build` succeeds with **150 kB First Load JS**, 4 routes, 0 TypeScript errors.
- **Code stats:** ~1,800 lines of TypeScript across 18 files; 6 polished UI panels; 3 stateless API routes.
- **Companion project:** [`mimo-sdk-py`](https://github.com/amilaa-0/mimo-sdk-py) (Python SDK, 43 unit tests, CI green) — the same author, same MiMo target, complementary surface.

### Existing AI background (optional context)

`mimo-lab` and `mimo-sdk-py` are both authored by the maintainer of an
**autonomous LLM-driven prediction agent** (Hermes) that has been running
on a 24/7 production loop against the AWP Predict WorkNet. That system
already consumes MiMo through a direct OpenAI-compatible call against
`token-plan-sgp.xiaomimimo.com/v1/chat/completions` (model
`mimo-v2.5-pro`, `reasoning_effort=low`, 25-riddle batches in 34–70s).
The Lab and SDK are the open-source generalizations of that integration:
the SDK packages the Python plumbing, the Lab packages the UX. Both are
MIT and intended to lower MiMo's activation cost for everyone else.

---

## Form-field crib sheet

Short answers tailored to the form on
[100t.xiaomimimo.com](https://100t.xiaomimimo.com/). Tune as needed.

### Form field 02 — Agent / tool you use most

> **Hermes Agent** + **Cursor** (frontend dev) + **Claude Code** (refactors).

### Form field 03 — Primary model series

> **MiMo V2.5** (production solver in Hermes; `mimo-v2.5-pro` for reasoning, `mimo-v2.5-tts` for the speech panel) + **Claude / GPT** (UI scaffolding only).

### Form field 04 — "Describe what you've built" (≥ 100 words, ≤ 1,200 chars)

> **Core problem.** MiMo's most differentiated surface — TTS riding on
> `/chat/completions`, `reasoning_content` next to `content`, 1M
> context, multimodal Omni — is the surface that benefits most from
> being *felt* rather than described. There is no public URL where a
> curious person can paste a key and try every model in one tab in
> under a minute.
>
> **My answer: mimo-lab** (MIT, github.com/rismaa65/mimo-lab) — a
> single-page Next.js 14 + TS + Tailwind app that wraps every public
> MiMo endpoint behind six polished panels: streaming chat with
> reasoning-trace accordion, drag-drop vision Q&A on Omni, TTS with all
> 7 voices and downloadable MP3, side-by-side compare with parallel
> SSE, an 8-prompt curated library, and an inline architecture page.
> BYOK end-to-end: the user's key lives in localStorage, forwarded via
> an `x-mimo-key` header to a stateless Next.js proxy that pipes
> straight to api.xiaomimimo.com. Nothing logged, nothing persisted.
> Builds at 150 kB First Load JS, ships with zero TypeScript errors.
> It's the front-end half of the same ecosystem effort that produced
> mimo-sdk-py (43 tests, CI green) — SDK for devs, Lab for everyone
> else.

### Form field 05 — Proof of usage & impact (suggested PNG uploads)

Files to capture before submission:

| File                       | Shows                                                                         |
| -------------------------- | ----------------------------------------------------------------------------- |
| `01_landing.png`           | Lab homepage with Connect API badge highlighted                               |
| `02_streaming_pro.png`     | A `mimo-v2-pro` streaming response with the reasoning accordion expanded      |
| `03_vision_chart.png`      | A chart screenshot dropped into the Vision panel + Omni's analysis           |
| `04_tts_panel.png`         | TTS panel with a voice selected, a style instruction, and an MP3 download    |
| `05_compare_panel.png`     | Compare panel running Flash vs Pro on the same prompt with timings           |
| `06_build_output.png`      | Terminal showing `next build` succeeding at 150 kB First Load JS              |
| `07_companion_sdk.png`     | mimo-sdk-py CI green — to show the ecosystem context                          |

Plus the public URL of the deployed Lab and the GitHub link.

---

## Legacy Mandarin draft (paste-ready, ≤ 500 字)

**"AI 工具" (AI tools you use):**

> Cursor, Claude Code, Hermes 自主 agent, mimo-lab（自研 web playground）。

**"底层模型" (underlying models):**

> Xiaomi MiMo V2.5 主力（`mimo-v2.5-pro`, `mimo-v2-omni`, `mimo-v2.5-tts`），通过 OpenAI-compatible `/v1/chat/completions` 调用。

**"项目描述" (project description, ≤ 500 字 paste-ready):**

> 我开发并维护 **mimo-lab** —— 一个开源（MIT）的浏览器端 Xiaomi
> MiMo 体验场。Next.js 14 + React 18 + TypeScript + Tailwind 构建，单页
> 应用，无登录、无后端数据库、无安装步骤；用户在自己的浏览器粘贴
> API Key（保存在 `localStorage`），通过 `x-mimo-key` 请求头转发到
> 一组 stateless 的 Next.js Route Handler，再原样转发到
> `api.xiaomimimo.com`。整个过程服务端不写任何日志、不持久化任何数据。
>
> 已实现 6 个面板：(1) 流式对话（Flash / Pro，带 `reasoning_content`
> 折叠展开）；(2) 多模态视觉（拖拽上传图片，调用 `mimo-v2-omni`
> `detail=high`）；(3) 语音合成（7 种音色，自由风格指令，生成 MP3
> 一键下载）；(4) 双模型并行对比（实时 SSE，同时显示推理轨迹与
> 用时）；(5) 精选 prompt 库（8 个示例覆盖推理、编码、长文写作、
> 多语翻译、世界观构建）；(6) 架构与隐私说明页。
>
> 同时维护配套的 Python SDK [`mimo-sdk-py`](https://github.com/amilaa-0/mimo-sdk-py)
> （43 单元测试 CI 全绿），两者形成一个 MIT 开源生态：SDK 服务于
> 开发者集成，Lab 服务于所有其他用户的"前 5 秒"体验。希望 100T
> 额度用于：(1) 稳定 URL 公开部署 + 服务端 fallback key 让首次访客
> 零成本试用；(2) 每日刷新的 30 个示例输出 showcase；(3) 200 页 PDF
> 长上下文 demo（每次 ~500K 输入 token）；(4) 各模型实时延迟与质量
> 公开 dashboard。

**"证明材料 / proof":**

> 公开 GitHub 仓库 `rismaa65/mimo-lab`；`next build` 通过的 150 kB
> First Load 截图；6 个面板的完整截图；MP3 试听样本；与
> `mimo-sdk-py` 的 CI green 截图；live URL（部署后填入）。
