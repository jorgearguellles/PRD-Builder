import { describe, it, expect } from "vitest";
import { getCategories, TOTAL_QUESTIONS } from "@/components/prd-builder/categories";
import en from "../../messages/en.json";
import es from "../../messages/es.json";

// Minimal translation function backed by real message files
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

describe("TOTAL_QUESTIONS", () => {
  it("equals 30", () => {
    expect(TOTAL_QUESTIONS).toBe(30);
  });
});

describe("getCategories()", () => {
  it("returns 10 categories", () => {
    const cats = getCategories(makeT(en as Record<string, unknown>));
    expect(cats).toHaveLength(10);
  });

  it("assigns sequential string IDs per category", () => {
    const cats = getCategories(makeT(en as Record<string, unknown>));
    cats.forEach((cat, ci) => {
      cat.questions.forEach((q, qi) => {
        expect(q.id).toBe(`${ci}-${qi}`);
      });
    });
  });

  it("total question count matches TOTAL_QUESTIONS", () => {
    const cats = getCategories(makeT(en as Record<string, unknown>));
    const count = cats.reduce((acc, c) => acc + c.questions.length, 0);
    expect(count).toBe(TOTAL_QUESTIONS);
  });

  it("every question has non-empty text, help, and example in EN", () => {
    const cats = getCategories(makeT(en as Record<string, unknown>));
    cats.forEach((cat) => {
      cat.questions.forEach((q) => {
        expect(q.text.length).toBeGreaterThan(0);
        expect(q.help.length).toBeGreaterThan(0);
        expect(q.example.length).toBeGreaterThan(0);
      });
    });
  });

  it("every question has non-empty text, help, and example in ES", () => {
    const cats = getCategories(makeT(es as Record<string, unknown>));
    cats.forEach((cat) => {
      cat.questions.forEach((q) => {
        expect(q.text.length).toBeGreaterThan(0);
        expect(q.help.length).toBeGreaterThan(0);
        expect(q.example.length).toBeGreaterThan(0);
      });
    });
  });

  it("ES and EN produce different titles (actually translated)", () => {
    const enCats = getCategories(makeT(en as Record<string, unknown>));
    const esCats = getCategories(makeT(es as Record<string, unknown>));
    // At least the first category title must differ
    expect(enCats[0].title).not.toBe(esCats[0].title);
  });
});
