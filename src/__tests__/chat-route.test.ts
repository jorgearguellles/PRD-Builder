import { describe, it, expect } from "vitest";
import { buildSystemPrompt } from "@/app/api/chat/route";

describe("buildSystemPrompt()", () => {
  it("returns English prompt when lang=en", () => {
    const prompt = buildSystemPrompt(undefined, "en");
    expect(prompt).toContain("You are a senior Product Manager");
    expect(prompt).toContain("Always respond in English");
  });

  it("returns Spanish prompt when lang=es", () => {
    const prompt = buildSystemPrompt(undefined, "es");
    expect(prompt).toContain("Eres un Product Manager senior");
    expect(prompt).toContain("Responde siempre en español");
  });

  it("defaults to Spanish for unknown lang", () => {
    const prompt = buildSystemPrompt(undefined, "fr");
    expect(prompt).toContain("Eres un Product Manager senior");
  });

  it("embeds context in EN prompt", () => {
    const ctx = { categoryTitle: "Problem", questionText: "What pain?", currentAnswer: "draft" };
    const prompt = buildSystemPrompt(ctx, "en");
    expect(prompt).toContain("Problem");
    expect(prompt).toContain("What pain?");
    expect(prompt).toContain("draft");
  });

  it("embeds context in ES prompt", () => {
    const ctx = { categoryTitle: "Problema", questionText: "¿Qué dolor?", currentAnswer: "borrador" };
    const prompt = buildSystemPrompt(ctx, "es");
    expect(prompt).toContain("Problema");
    expect(prompt).toContain("¿Qué dolor?");
    expect(prompt).toContain("borrador");
  });

  it("uses fallback label when context is undefined", () => {
    const enPrompt = buildSystemPrompt(undefined, "en");
    expect(enPrompt).toContain("unknown");

    const esPrompt = buildSystemPrompt(undefined, "es");
    expect(esPrompt).toContain("desconocida");
  });

  it("uses empty-answer placeholder when currentAnswer is absent", () => {
    const ctx = { categoryTitle: "X", questionText: "Y" };
    const enPrompt = buildSystemPrompt(ctx, "en");
    expect(enPrompt).toContain("(empty so far)");

    const esPrompt = buildSystemPrompt(ctx, "es");
    expect(esPrompt).toContain("(vacía todavía)");
  });
});
