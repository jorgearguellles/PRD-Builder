"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { getCategories, TOTAL_QUESTIONS } from "./categories";
import { ActiveQuestion } from "./types";
import { buildMarkdown, downloadMarkdownFile } from "./markdown";
import { loadPersisted, clearPersisted, useDebouncedAutosave } from "./useAutosave";
import CategorySection from "./CategorySection";
import ChatPanel from "./ChatPanel";

export default function PrdBuilder() {
  const t = useTranslations();
  const locale = useLocale();
  const categories = useMemo(() => getCategories((key) => t(key)), [t]);

  const [productName, setProductName] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [openCategories, setOpenCategories] = useState<Set<number>>(new Set([0]));
  const [activeQuestion, setActiveQuestion] = useState<ActiveQuestion | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showSaved, setShowSaved] = useState(false);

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
    const md = buildMarkdown(productName, answers, categories, {
      untitled: t("markdown.untitled"),
      generatedOn: (date) => t("markdown.generatedOn", { date }),
      unanswered: t("markdown.unanswered"),
      openQuestions: t("markdown.openQuestions"),
      openQuestionsNote: t("markdown.openQuestionsNote"),
    });
    downloadMarkdownFile(md, "PRD.md");
    resetForm();
    flashToast(t("ui.toastDownloaded"));
  }

  function handleReset() {
    if (!confirm(t("ui.confirmReset"))) return;
    resetForm();
  }

  const otherLocale = locale === "es" ? "en" : "es";
  const otherLabel = locale === "es" ? "EN" : "ES";

  return (
    <div className="min-h-screen">
      <header className="border-b border-border px-5 py-16 text-center">
        <span className="mb-4 inline-block rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold tracking-wide text-accent">
          {t("ui.badge")}
        </span>
        <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">{t("ui.h1")}</h1>
        <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-6 text-left">
          <h2 className="mb-3 text-lg font-semibold text-accent">{t("ui.whatTitle")}</h2>
          <p className="mb-3 text-sm text-dim">{t("ui.p1")}</p>
          <p className="mb-3 text-sm text-dim">{t("ui.p2")}</p>
          <p className="mb-3 text-sm text-dim">{t("ui.p3")}</p>
          <p className="my-4 border-l-2 border-accent pl-3.5 text-[15px] font-semibold">
            {t("ui.highlightLine1")}
            <br />
            {t("ui.highlightLine2")}
          </p>
          <p className="text-sm text-dim">{t("ui.p4")}</p>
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
            {t("ui.pctCompleted", { pct, answered: answeredCount, total: TOTAL_QUESTIONS })}
          </span>
          <span className={`whitespace-nowrap text-xs text-accent transition-opacity ${showSaved ? "opacity-100" : "opacity-0"}`}>
            {t("ui.saved")}
          </span>
          <Link
            href="/"
            locale={otherLocale}
            className="whitespace-nowrap rounded-md border border-border px-2 py-0.5 text-xs text-dim transition-colors hover:border-accent hover:text-accent"
          >
            {otherLabel}
          </Link>
        </div>
      </div>

      <main className="mx-auto max-w-3xl px-5 py-8 pb-36">
        <div className="mb-7 rounded-xl border border-border bg-card p-5">
          <label htmlFor="productName" className="mb-1.5 block text-xs text-dim">
            {t("ui.productNameLabel")}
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
            placeholder={t("ui.productNamePlaceholder")}
            autoComplete="off"
            className="w-full rounded-lg border border-border bg-[#0d0f12] px-3 py-2.5 text-[15px] focus:border-accent focus:outline-none"
          />
        </div>

        {categories.map((cat, ci) => (
          <CategorySection
            key={ci}
            category={cat}
            categoryIndex={ci}
            answers={answers}
            isOpen={openCategories.has(ci)}
            onToggle={() => toggleCategory(ci)}
            onChange={(qid, value) => setAnswers((prev) => ({ ...prev, [qid]: value }))}
            onFocusQuestion={(catIndex, qIndex) => setActiveQuestion({ categoryIndex: catIndex, questionIndex: qIndex })}
            onBlurQuestion={handleBlurQuestion}
            examplePrefix={t("ui.examplePrefix")}
            answerPlaceholder={t("ui.answerPlaceholder")}
            helpAriaLabel={t("ui.helpAriaLabel")}
          />
        ))}
      </main>

      <div className="fixed bottom-0 left-0 right-0 z-30 flex justify-center gap-3 bg-gradient-to-t from-bg via-bg/95 to-transparent px-5 pb-4 pt-6">
        <button
          onClick={handleDownload}
          disabled={!canDownload}
          className="rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold text-[#04231a] transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {t("ui.download")}
        </button>
        <button
          onClick={handleReset}
          className="rounded-xl border border-border px-6 py-3.5 text-sm font-semibold text-danger transition-transform active:scale-95"
        >
          {t("ui.reset")}
        </button>
        <button
          onClick={() => setIsChatOpen(true)}
          className="rounded-xl border border-accent/40 bg-accent/10 px-6 py-3.5 text-sm font-semibold text-accent transition-transform active:scale-95"
        >
          {t("ui.askCoach")}
        </button>
      </div>

      <footer className="border-t border-border px-5 py-10 text-center text-xs text-dim">
        {t("ui.footer")}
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
        categories={categories}
        locale={locale}
      />
    </div>
  );
}
