import { CATEGORIES } from "./categories";

export function buildMarkdown(productName: string, answers: Record<string, string>): string {
  const name = productName.trim() || "Sin nombre";
  const today = new Date().toISOString().slice(0, 10);
  const lines: string[] = [];

  lines.push(`# PRD — ${name}`, "", `_Generado con PRD Builder el ${today}._`, "");

  CATEGORIES.forEach((cat, ci) => {
    lines.push(`## ${ci + 1}. ${cat.title}`, "");
    cat.questions.forEach((q) => {
      const answer = (answers[q.id] || "").trim();
      lines.push(`**${q.text}**`, "", answer.length ? answer : "_(sin responder)_", "");
    });
  });

  lines.push(
    "## Open Questions",
    "",
    "_(borrador — revisar: preguntas sin resolver que surgieron durante el llenado de este PRD)_",
    ""
  );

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
