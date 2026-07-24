import { describe, it, expect } from "vitest";
import en from "../../messages/en.json";
import es from "../../messages/es.json";

function collectLeafKeys(obj: unknown, prefix = ""): string[] {
  if (typeof obj !== "object" || obj === null) return [prefix];
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) =>
    collectLeafKeys(v, prefix ? `${prefix}.${k}` : k)
  );
}

describe("messages parity (EN vs ES)", () => {
  const enKeys = new Set(collectLeafKeys(en));
  const esKeys = new Set(collectLeafKeys(es));

  it("EN has no missing keys relative to ES", () => {
    const missing = [...esKeys].filter((k) => !enKeys.has(k));
    expect(missing, `Missing in EN: ${missing.join(", ")}`).toHaveLength(0);
  });

  it("ES has no missing keys relative to EN", () => {
    const missing = [...enKeys].filter((k) => !esKeys.has(k));
    expect(missing, `Missing in ES: ${missing.join(", ")}`).toHaveLength(0);
  });

  it("both files have same total number of keys", () => {
    expect(enKeys.size).toBe(esKeys.size);
  });

  it("no key resolves to empty string in EN", () => {
    const empty = [...enKeys].filter((k) => {
      const parts = k.split(".");
      let node: unknown = en;
      for (const p of parts) node = (node as Record<string, unknown>)[p];
      return node === "";
    });
    expect(empty, `Empty strings in EN: ${empty.join(", ")}`).toHaveLength(0);
  });

  it("no key resolves to empty string in ES", () => {
    const empty = [...esKeys].filter((k) => {
      const parts = k.split(".");
      let node: unknown = es;
      for (const p of parts) node = (node as Record<string, unknown>)[p];
      return node === "";
    });
    expect(empty, `Empty strings in ES: ${empty.join(", ")}`).toHaveLength(0);
  });
});
