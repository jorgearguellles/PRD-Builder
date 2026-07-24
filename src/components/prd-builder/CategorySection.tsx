"use client";

import { Category } from "./types";

interface Props {
  category: Category;
  categoryIndex: number;
  answers: Record<string, string>;
  isOpen: boolean;
  onToggle: () => void;
  onChange: (questionId: string, value: string) => void;
  onFocusQuestion: (categoryIndex: number, questionIndex: number) => void;
  onBlurQuestion: () => void;
  examplePrefix: string;
  answerPlaceholder: string;
  helpAriaLabel: string;
}

export default function CategorySection({
  category,
  categoryIndex,
  answers,
  isOpen,
  onToggle,
  onChange,
  onFocusQuestion,
  onBlurQuestion,
  examplePrefix,
  answerPlaceholder,
  helpAriaLabel,
}: Props) {
  const answeredCount = category.questions.filter((q) => (answers[q.id] || "").trim().length > 0).length;
  const isComplete = answeredCount === category.questions.length;

  return (
    <section className="mb-5 overflow-hidden rounded-xl border border-border bg-card">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-5 py-4 text-left"
      >
        <span
          className={`flex h-7 w-7 flex-none items-center justify-center rounded-full text-sm font-bold transition-colors ${
            isComplete ? "bg-accent text-[#04231a]" : "bg-border text-dim"
          }`}
        >
          {categoryIndex + 1}
        </span>
        <span className="flex-1">
          <span className="block text-base font-semibold">{category.title}</span>
          <span className="block text-xs font-normal text-dim">{category.sub}</span>
        </span>
        <span
          className={`flex-none rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
            isComplete ? "bg-accent text-[#04231a]" : "bg-border text-dim"
          }`}
        >
          {answeredCount}/{category.questions.length}
        </span>
        <span className={`flex-none text-dim transition-transform ${isOpen ? "rotate-180" : ""}`}>▾</span>
      </button>

      {isOpen && (
        <div className="space-y-5 px-5 pb-5">
          {category.questions.map((q, qi) => (
            <div key={q.id}>
              <div className="group relative mb-1.5 inline-flex items-start gap-1.5">
                <label htmlFor={q.id} className="cursor-default text-sm font-medium">
                  {q.text}
                </label>
                <span
                  tabIndex={0}
                  role="button"
                  aria-label={helpAriaLabel}
                  className="mt-0.5 flex h-4 w-4 flex-none cursor-help items-center justify-center rounded-full bg-border text-[11px] font-bold text-dim hover:bg-accent hover:text-[#04231a] focus:bg-accent focus:text-[#04231a] focus:outline-none"
                >
                  ?
                </span>
                <div className="pointer-events-none absolute left-0 top-full z-20 mt-2 w-[min(320px,80vw)] -translate-y-1 rounded-lg border border-accentDark bg-[#1c2128] p-3 text-[12.5px] leading-relaxed opacity-0 shadow-xl transition-all group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
                  {q.help}
                  <span className="mt-2 block italic text-accent">{examplePrefix} {q.example}</span>
                </div>
              </div>
              <textarea
                id={q.id}
                value={answers[q.id] || ""}
                placeholder={answerPlaceholder}
                onChange={(e) => onChange(q.id, e.target.value)}
                onFocus={() => onFocusQuestion(categoryIndex, qi)}
                onBlur={onBlurQuestion}
                className="min-h-[70px] w-full resize-y rounded-lg border border-border bg-[#0d0f12] px-3 py-2.5 text-sm focus:border-accent focus:outline-none"
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
