import { describe, it, expect } from "vitest";
import { editorExamples, editorMessages, editorSyntax } from "./pseudocodeEditorGuide";
import { interpretPseudocode } from "@/lib/pseudocode/interpreter";
import { pseudoLessons } from "./pseudocodeLessons";

describe("ghidul editorului de pseudocod", () => {
  it.each(editorExamples.map((e) => [e.title, e] as const))("exemplul %s dă rezultatul scris", (_t, e) => {
    expect(interpretPseudocode(e.code, e.input)).toEqual({ output: e.output });
  });
  it("scrierea cu bare și vectorii funcționează", () => {
    expect(interpretPseudocode(editorSyntax.visual, "10")).toEqual({ output: "30" });
    expect(interpretPseudocode("citeste x\ni <- 2\nv[i] <- x\nv[1] <- 5\nscrie v[1] + v[i]", "4")).toEqual({ output: "9" });
    expect(interpretPseudocode("scrie rad(49), [7 / 2]", "")).toEqual({ output: "7 3" });
  });
  it("mesajele de eroare descrise sunt cele reale", () => {
    const errors = [
      interpretPseudocode("citeste a, b", "1").error,
      interpretPseudocode("i <- 1\ncat timp i > 0 executa\n  i <- i + 1\nsfarsit cat timp", "").error,
      interpretPseudocode("daca x > 1 atunci\n  scrie 1\nsfarsit daca", "").error,
    ];
    editorMessages.forEach(([m], k) => expect(errors[k]).toContain(m));
  });
  it("răspunsurile noi scrise ca algoritm rulează fără erori", () => {
    const inputs = "12\n18\n7\n5\n5\n-1\n0\n0";
    for (const l of pseudoLessons) for (const e of l.exercises) if (/^citeste/.test(e.a)) {
      const r = interpretPseudocode(e.a, inputs);
      expect(r.error, `${l.slug}: ${e.q}`).toBeUndefined();
      expect(r.output.trim(), `${l.slug}: ${e.q}`).not.toBe("");
    }
  });
});
