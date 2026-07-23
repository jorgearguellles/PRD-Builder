"use client";

import { useRef, useState, useEffect } from "react";
import { ActiveQuestion } from "./types";
import { CATEGORIES } from "./categories";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  activeQuestion: ActiveQuestion | null;
  answers: Record<string, string>;
}

export default function ChatPanel({ isOpen, onClose, activeQuestion, answers }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hola, soy tu coach de PRDs. Haz foco en cualquier pregunta del formulario y pregúntame lo que necesites — te doy contexto sobre esa pregunta específica.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const activeCategory = activeQuestion ? CATEGORIES[activeQuestion.categoryIndex] : null;
  const activeQ = activeCategory ? activeCategory.questions[activeQuestion!.questionIndex] : null;

  async function sendMessage() {
    const text = input.trim();
    if (!text || isLoading) return;

    setError(null);
    const nextMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
          context: {
            categoryTitle: activeCategory?.title,
            questionText: activeQ?.text,
            currentAnswer: activeQ ? answers[activeQ.id] : undefined,
          },
        }),
      });

      if (!res.ok || !res.body) {
        const errText = await res.text();
        throw new Error(errText || `Error HTTP ${res.status}`);
      }

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "assistant",
            content: updated[updated.length - 1].content + chunk,
          };
          return updated;
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido consultando al agente.");
    } finally {
      setIsLoading(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-40 flex w-full max-w-sm flex-col border-l border-border bg-card shadow-2xl">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <p className="text-sm font-semibold">Coach de PRD</p>
          {activeQ ? (
            <p className="max-w-[260px] truncate text-xs text-dim" title={activeQ.text}>
              {activeCategory?.title} · {activeQ.text}
            </p>
          ) : (
            <p className="text-xs text-dim">Haz foco en una pregunta para dar contexto</p>
          )}
        </div>
        <button onClick={onClose} className="text-dim hover:text-white" aria-label="Cerrar chat">
          ✕
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[90%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${
              m.role === "user" ? "ml-auto bg-accent text-[#04231a]" : "bg-[#0d0f12] text-white"
            }`}
          >
            {m.content || (isLoading && i === messages.length - 1 ? "…" : "")}
          </div>
        ))}
        {error && (
          <div className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger">
            {error}
          </div>
        )}
      </div>

      <div className="border-t border-border p-3">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Pregúntale al coach…"
            className="min-h-[44px] flex-1 resize-none rounded-lg border border-border bg-[#0d0f12] px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
          <button
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            className="rounded-lg bg-accent px-4 text-sm font-semibold text-[#04231a] disabled:opacity-40"
          >
            {isLoading ? "…" : "Enviar"}
          </button>
        </div>
      </div>
    </div>
  );
}
