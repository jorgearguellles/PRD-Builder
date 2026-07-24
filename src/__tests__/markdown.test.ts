import { describe, it, expect } from "vitest";
import { buildMarkdown } from "@/components/prd-builder/markdown";
import { getCategories } from "@/components/prd-builder/categories";
import en from "../../messages/en.json";
import es from "../../messages/es.json";
import type { Category } from "@/components/prd-builder/types";

function makeT(messages: Record<string, unknown>) {
  return (key: string): string => {
    const parts = key.split(".");
    let node: unknown = messages;
    for (const p of parts) {
      if (node == null || typeof node !== "object") return key;
      node = (node as Record<string, unknown>)[p];
    }
    return typeof node === "string" ? node : key;
  };
}

const enCategories: Category[] = getCategories(makeT(en as Record<string, unknown>));
const esCategories: Category[] = getCategories(makeT(es as Record<string, unknown>));

const enTr = {
  untitled: en.markdown.untitled,
  generatedOn: (date: string) => en.markdown.generatedOn.replace("{date}", date),
  unanswered: en.markdown.unanswered,
  openQuestions: en.markdown.openQuestions,
  openQuestionsNote: en.markdown.openQuestionsNote,
};

const esTr = {
  untitled: es.markdown.untitled,
  generatedOn: (date: string) => es.markdown.generatedOn.replace("{date}", date),
  unanswered: es.markdown.unanswered,
  openQuestions: es.markdown.openQuestions,
  openQuestionsNote: es.markdown.openQuestionsNote,
};

describe("buildMarkdown()", () => {
  it("starts with # PRD — <product name>", () => {
    const md = buildMarkdown("MyApp", {}, enCategories, enTr);
    expect(md).toMatch(/^# PRD — MyApp/);
  });

  it("uses untitled string when product name is empty", () => {
    const md = buildMarkdown("", {}, enCategories, enTr);
    expect(md).toContain(`# PRD — ${en.markdown.untitled}`);
  });

  it("includes today's date in ISO format", () => {
    const today = new Date().toISOString().slice(0, 10);
    const md = buildMarkdown("X", {}, enCategories, enTr);
    expect(md).toContain(today);
  });

  it("includes all 10 category headings", () => {
    const md = buildMarkdown("X", {}, enCategories, enTr);
    enCategories.forEach((cat, i) => {
      expect(md).toContain(`## ${i + 1}. ${cat.title}`);
    });
  });

  it("uses unanswered placeholder for empty answers", () => {
    const md = buildMarkdown("X", {}, enCategories, enTr);
    expect(md).toContain(en.markdown.unanswered);
  });

  it("writes answer when provided and leaves other questions unanswered", () => {
    const answers = { "0-0": "Users lose time searching" };
    const md = buildMarkdown("X", answers, enCategories, enTr);
    expect(md).toContain("Users lose time searching");
    // Other 29 questions remain unanswered
    expect(md).toContain(en.markdown.unanswered);
  });

  it("includes Open Questions section", () => {
    const md = buildMarkdown("X", {}, enCategories, enTr);
    expect(md).toContain(`## ${en.markdown.openQuestions}`);
    expect(md).toContain(en.markdown.openQuestionsNote);
  });

  it("ES output uses Spanish category titles", () => {
    const md = buildMarkdown("X", {}, esCategories, esTr);
    expect(md).toContain(esCategories[0].title);
    expect(md).not.toContain(enCategories[0].title);
  });

  it("trims whitespace from product name", () => {
    const md = buildMarkdown("  Trimmed  ", {}, enCategories, enTr);
    expect(md).toContain("# PRD — Trimmed");
  });
});
