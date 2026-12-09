import { describe, expect, it } from "vitest";
import { ExegesisResponse, SermonResponse, StudyResponse, ThemesResponse } from "../../shared/contracts";
import { toOutputSchema } from "./claude";

const BANNED = ["$schema", "minLength", "maxLength", "minimum", "maximum", "pattern", "format", "maxItems", "default"];

function walk(node: unknown, fn: (n: Record<string, unknown>) => void) {
  if (Array.isArray(node)) return node.forEach((n) => walk(n, fn));
  if (node && typeof node === "object") {
    fn(node as Record<string, unknown>);
    Object.values(node).forEach((v) => walk(v, fn));
  }
}

describe("toOutputSchema", () => {
  for (const [name, schema] of Object.entries({ ThemesResponse, ExegesisResponse, SermonResponse, StudyResponse })) {
    it(`${name}: todo objeto tem additionalProperties false e required completo`, () => {
      const js = toOutputSchema(schema);
      let objects = 0;
      walk(js, (n) => {
        for (const k of BANNED) expect(n).not.toHaveProperty(k);
        if (n.type === "object" && n.properties) {
          objects++;
          expect(n.additionalProperties).toBe(false);
          expect([...(n.required as string[])].sort()).toEqual(Object.keys(n.properties as object).sort());
        }
      });
      expect(objects).toBeGreaterThan(0);
    });
  }
});
