"use client";

import { useEffect, useRef, useState } from "react";
import { MessageSquare, RotateCcw } from "lucide-react";
import { ModelPicker } from "../ModelPicker";
import { Composer } from "../Composer";
import { ChatMessage } from "../ChatMessage";
import { SettingsBar } from "../SettingsBar";
import { EmptyState } from "../EmptyState";
import { useChat } from "@/lib/useChat";
import { getModel } from "@/lib/models";
import { getPrefs, setPrefs } from "@/lib/storage";

const SUGGESTIONS = [
  {
    title: "Long context",
    prompt:
      "Summarize this document in 5 bullets, then list any inconsistencies you noticed.",
  },
  {
    title: "Reasoning",
    prompt:
      "If a train leaves Beijing at 9:00 AM going 120 km/h and another leaves Shanghai at 9:30 AM going 150 km/h on a 1318 km track, when and where do they meet?",
  },
  {
    title: "Coding",
    prompt:
      "Write a Python function that takes a stream of timestamps and emits the current 5-minute candle (open/high/low/close/volume).",
  },
  {
    title: "Multilingual",
    prompt:
      "Translate this Indonesian paragraph to natural Mandarin, then back-translate to English so I can sanity check: 'Saya sedang membangun sebuah playground untuk MiMo agar bisa dicoba di browser.'",
  },
];

export function ChatPanel() {
  const { messages, send, stop, reset, streaming } = useChat();
  const [input, setInput] = useState("");
  const [model, setModel] = useState("mimo-v2-flash");
  const [systemPrompt, setSystemPrompt] = useState(
    "You are MiMo, a helpful and concise assistant.",
  );
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [reasoningEffort, setReasoningEffort] = useState<"low" | "medium" | "high">("low");

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const p = getPrefs();
    setModel(p.defaultModel);
    setSystemPrompt(p.systemPrompt);
    setTemperature(p.temperature);
  }, []);

  useEffect(() => {
    setPrefs({
      defaultModel: model,
      systemPrompt,
      temperature,
    });
  }, [model, systemPrompt, temperature]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const spec = getModel(model);
  const isReasoner = spec?.reasoning === true;

  const submit = () => {
    if (!input.trim()) return;
    send(input, systemPrompt, {
      model,
      temperature,
      maxTokens,
      ...(isReasoner ? { reasoningEffort } : {}),
    });
    setInput("");
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full">
      {/* Top toolbar */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border-soft">
        <div className="flex items-center gap-2 min-w-0">
          <ModelPicker value={model} onChange={setModel} filter="text" />
          {messages.length > 0 ? (
            <span className="text-[10px] font-mono text-fg-dim truncate">
              {messages.length / 2 | 0} turn{(messages.length / 2 | 0) === 1 ? "" : "s"}
            </span>
          ) : null}
        </div>
        {messages.length > 0 ? (
          <button onClick={reset} className="btn-ghost text-xs px-2 py-1.5">
            <RotateCcw className="h-3 w-3" />
            New chat
          </button>
        ) : null}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="Chat with MiMo"
            subtitle="Pick a model above and start a conversation. Pro and Omni stream their reasoning trace alongside the answer."
            prompts={SUGGESTIONS}
            onPromptClick={(p) => setInput(p)}
          />
        ) : (
          <div className="flex flex-col gap-1">
            {messages.map((m) => (
              <ChatMessage key={m.id} message={m} />
            ))}
          </div>
        )}
      </div>

      {/* Composer + settings */}
      <div className="border-t border-border-soft p-4 space-y-3">
        <SettingsBar
          systemPrompt={systemPrompt}
          setSystemPrompt={setSystemPrompt}
          temperature={temperature}
          setTemperature={setTemperature}
          maxTokens={maxTokens}
          setMaxTokens={setMaxTokens}
          reasoningEffort={reasoningEffort}
          setReasoningEffort={setReasoningEffort}
          showReasoningEffort={isReasoner}
        />
        <Composer
          value={input}
          onChange={setInput}
          onSubmit={submit}
          onStop={stop}
          streaming={streaming}
          placeholder={`Message ${spec?.name || "MiMo"}…`}
        />
      </div>
    </div>
  );
}
