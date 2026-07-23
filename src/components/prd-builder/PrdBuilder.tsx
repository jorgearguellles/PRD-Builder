"use client";

import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, TOTAL_QUESTIONS } from "./categories";
import { ActiveQuestion } from "./types";
import { buildMarkdown, downloadMarkdownFile } from "./markdown";
import { loadPersisted, clearPersisted, useDebouncedAutosave } from "./useAutosave";
import CategorySection from "./CategorySection";
import ChatPanel from "./ChatPanel";

export default function PrdBuilder() {
  const [productName, setProductName] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [openCategories, setOpenCategories] = useState<Set<number>>(new Set([0]));
  const [activeQuestion, setActiveQuestion] = useState<ActiveQuestion | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showSaved, setShowSaved] = useState(false);

  // Cargar progreso guardado al montar (solo en cliente)
  useEffect(() => {
    const persisted = loadPersisted();
    if (persisted) {
      setProductName(persisted.productName || "");
      setAnswers(persisted.answers || {});
    }
  }, []);

  const { flush } = useDebouncedAutosave({ productName, answers });

  const answeredCount = useMemo(
    () => Object.values(answers).filter((v) => v.trim().length > 0).length,
    [answers]
  );
  const pct = Math.round((answeredCount / TOTAL_QUESTIONS) * 100);
  const allAnswered = answeredCount === TOTAL_QUESTIONS;
  const canDownload = productName.trim().length > 0 && allAnswered;

  function flashToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 2400);
  }

  function flashSaved() {
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 1400);
  }

  function handleBlurQuestion() {
    flush();
    flashSaved();
  }

  function toggleCategory(index: number) {
    setOpenCategories((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  function resetForm() {
    setProductName("");
    setAnswers({});
    setOpenCategories(new Set([0]));
    clearPersisted();
  }

  function handleDownload() {
    if (!canDownload) return;
    const md = buildMarkdown(productName, answers);
    downloadMarkdownFile(md, "PRD.md");
    resetForm();
    flashToast("PRD.md descargado ✓ · formulario reiniciado");
  }

  function handleReset() {
    if (!confirm("¿Borrar todas las respuestas? Esta acción no se puede deshacer.")) return;
    resetForm();
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-border px-5 py-16 text-center">
        <span className="mb-4 inline-block rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold tracking-wide text-accent">
          PRD BUILDER
        </span>
        <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">Construye un PRD de clase mundial</h1>
        <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-6 text-left">
          <h2 className="mb-3 text-lg font-semibold text-accent">¿Qué es un PRD?</h2>
          <p className="mb-3 text-sm text-dim">
            El PRD (Product Requirements Document) es el documento que define qué vas a construir, para quién y por
            qué, antes de escribir una sola línea de código.
          </p>
          <p className="mb-3 text-sm text-dim">
            Es importante porque pone a todo el equipo (ahora también a los agentes de IA) de acuerdo sobre el mismo
            objetivo y evita construir cosas no planeadas.
          </p>
          <p className="mb-3 text-sm text-dim">
            A diferencia de un PRD tradicional, pensado para que un humano implemente el producto, uno para IA está
            pensado para que un agente pueda razonar, decidir y generar código consistente durante semanas.
          </p>
          <p className="my-4 border-l-2 border-accent pl-3.5 text-[15px] font-semibold">
            No es una especificación.
            <br />
            Es el contexto permanente del proyecto.
          </p>
          <p className="text-sm text-dim">
            El objetivo no es describir cada pantalla ni cada botón, sino darle al agente suficiente contexto para
            tomar decisiones correctas incluso cuando el usuario no está presente. La implementación, la arquitectura
            y la UI pueden evolucionar — el PRD debe ser estable en el tiempo.
          </p>
        </div>
      </header>

      <div className="sticky top-0 z-10 border-b border-border bg-bg/90 px-5 py-2.5 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
            <div
              className="h-full bg-gradient-to-r from-accentDark to-accent transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="whitespace-nowrap text-xs tabular-nums text-dim">
            {pct}% completado ({answeredCount}/{TOTAL_QUESTIONS})
          </span>
          <span className={`whitespace-nowrap text-xs text-accent transition-opacity ${showSaved ? "opacity-100" : "opacity-0"}`}>
            Guardado ✓
          </span>
        </div>
      </div>

      <main className="mx-auto max-w-3xl px-5 py-8 pb-36">
        <div className="mb-7 rounded-xl border border-border bg-card p-5">
          <label htmlFor="productName" className="mb-1.5 block text-xs text-dim">
            Nombre del producto
          </label>
          <input
            id="productName"
            type="text"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            onBlur={() => {
              flush();
              flashSaved();
            }}
            placeholder="ej. FocusList"
            autoComplete="off"
            className="w-full rounded-lg border border-border bg-[#0d0f12] px-3 py-2.5 text-[15px] focus:border-accent focus:outline-none"
          />
        </div>

        {CATEGORIES.map((cat, ci) => (
          <CategorySection
            key={cat.title}
            category={cat}
            categoryIndex={ci}
            answers={answers}
            isOpen={openCategories.has(ci)}
            onToggle={() => toggleCategory(ci)}
            onChange={(qid, value) => setAnswers((prev) => ({ ...prev, [qid]: value }))}
            onFocusQuestion={(catIndex, qIndex) => setActiveQuestion({ categoryIndex: catIndex, questionIndex: qIndex })}
            onBlurQuestion={handleBlurQuestion}
          />
        ))}
      </main>

      <div className="fixed bottom-0 left-0 right-0 z-30 flex justify-center gap-3 bg-gradient-to-t from-bg via-bg/95 to-transparent px-5 pb-4 pt-6">
        <button
          onClick={handleDownload}
          disabled={!canDownload}
          className="rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold text-[#04231a] transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Descargar PRD.md
        </button>
        <button
          onClick={handleReset}
          className="rounded-xl border border-border px-6 py-3.5 text-sm font-semibold text-danger transition-transform active:scale-95"
        >
          Reiniciar
        </button>
        <button
          onClick={() => setIsChatOpen(true)}
          className="rounded-xl border border-accent/40 bg-accent/10 px-6 py-3.5 text-sm font-semibold text-accent transition-transform active:scale-95"
        >
          Preguntar al coach
        </button>
      </div>

      <footer className="border-t border-border px-5 py-10 text-center text-xs text-dim">
        PRD Builder · genera un Markdown listo para GitHub / equipos de agentes de IA
      </footer>

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-[#04231a] shadow-xl">
          {toast}
        </div>
      )}

      <ChatPanel
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        activeQuestion={activeQuestion}
        answers={answers}
      />
    </div>
  );
}
