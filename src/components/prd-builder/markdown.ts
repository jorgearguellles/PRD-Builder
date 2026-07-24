import { Category } from "./types";

interface MarkdownTranslations {
  untitled: string;
  generatedOn: (date: string) => string;
  unanswered: string;
  openQuestions: string;
  openQuestionsNote: string;
}

export function buildMarkdown(
  productName: string,
  answers: Record<string, string>,
  categories: Category[],
  tr: MarkdownTranslations
): string {
  const name = productName.trim() || tr.untitled;
  const today = new Date().toISOString().slice(0, 10);
  const lines: string[] = [];

  lines.push(`# PRD — ${name}`, "", `_${tr.generatedOn(today)}_`, "");

  categories.forEach((cat, ci) => {
    lines.push(`## ${ci + 1}. ${cat.title}`, "");
    cat.questions.forEach((q) => {
      const answer = (answers[q.id] || "").trim();
      lines.push(`**${q.text}**`, "", answer.length ? answer : tr.unanswered, "");
    });
  });

  lines.push(`## ${tr.openQuestions}`, "", tr.openQuestionsNote, "");

  return lines.join("\n");
}

export function downloadMarkdownFile(content: string, filename = "PRD.md") {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
