import { describe, it, expect } from "vitest";
import { interpretPseudocode } from "./interpreter";
import { checkAgainstSolution } from "./check";
import { pseudoProblems } from "@/data/pseudocodeProblems";
import { pseudoLessons } from "@/data/pseudocodeLessons";

describe("probleme publice de pseudocod", () => {
  it("are exact 30 de probleme cu slug unic", () => {
    expect(pseudoProblems).toHaveLength(30);
    expect(new Set(pseudoProblems.map((p) => p.slug)).size).toBe(30);
  });

  it.each(pseudoProblems.map((p) => [p.slug, p] as const))("soluția pentru %s rulează fără erori", (_s, p) => {
    for (const input of p.tests) {
      const r = interpretPseudocode(p.solution, input);
      expect(r.error).toBeUndefined();
      expect(r.output.trim().length).toBeGreaterThan(0);
    }
  });

  it("valorile cunoscute sunt corecte", () => {
    const run = (slug: string, input: string) =>
      interpretPseudocode(pseudoProblems.find((p) => p.slug === slug)!.solution, input).output.trim();
    expect(run("suma-a-doua-numere", "3\n5")).toBe("8");
    expect(run("an-bisect", "1900")).toBe("NU");
    expect(run("numarul-de-cifre", "0")).toBe("1");
    expect(run("cmmdc-algoritmul-lui-euclid", "48\n18")).toBe("6");
    expect(run("numar-prim", "97")).toBe("DA");
    expect(run("sirul-lui-fibonacci", "7")).toBe("13");
    expect(run("ordonarea-crescatoare-a-trei-numere", "9\n2\n5")).toBe("2 5 9");
  });

  it("un program greșit nu trece verificarea", () => {
    const p = pseudoProblems.find((x) => x.slug === "suma-a-doua-numere")!;
    expect(checkAgainstSolution("citeste a, b\nscrie a - b", p.solution, p.tests).passed).toBeLessThan(p.tests.length);
    expect(checkAgainstSolution(p.solution, p.solution, p.tests).passed).toBe(p.tests.length);
  });

  it.each(pseudoLessons.flatMap((l) => l.sections.filter((s) => s.code).map((s) => [`${l.slug} · ${s.title}`, s] as const)))(
    "exemplul %s afișează rezultatul scris în lecție",
    (_name, s) => {
      const r = interpretPseudocode(s.code!, s.input ?? "");
      if (r.error) expect(s.warning, r.error).toBeTruthy();
      expect(r.error ? `${r.output ? r.output + "\n" : ""}Eroare: ${r.error}` : r.output).toBe(s.output);
    },
  );

  it("fiecare lecție are figură, tabel, exemplu greșit marcat, greșeli, exerciții și întrebări", () => {
    for (const l of pseudoLessons) {
      expect(l.sections.length, l.slug).toBeGreaterThanOrEqual(8);
      expect(l.sections.some((s) => s.figure), l.slug).toBe(true);
      expect(l.sections.some((s) => s.table), l.slug).toBe(true);
      expect(l.sections.filter((s) => s.warning), l.slug).toHaveLength(1);
      expect([l.pitfalls.length, l.exercises.length, l.faq.length, l.related.length], l.slug).toEqual([6, 3, 4, 3]);
    }
  });
});

describe("operatori logici și bucla pentru", () => {
  const perfect = (op: string) =>
    `citeste n\ns <- 0\npentru d <- 1, n div 2 executa\n  daca n mod d = 0 atunci\n    s <- s + d\n  sfarsit daca\nsfarsit pentru\ndaca s = n ${op} n > 1 atunci\n  scrie "DA"\naltfel\n  scrie "NU"\nsfarsit daca`;
  it("număr perfect cu si / și", () => {
    for (const op of ["si", "și", "ŞI"]) {
      expect(interpretPseudocode(perfect(op), "6").output.trim()).toBe("DA");
      expect(interpretPseudocode(perfect(op), "28").output.trim()).toBe("DA");
      expect(interpretPseudocode(perfect(op), "8").output.trim()).toBe("NU");
    }
  });
  it("nu neagă toată comparația", () => {
    const c = `a <- 3\ndaca nu a = 4 si a > 1 atunci\n  scrie "DA"\naltfel\n  scrie "NU"\nsfarsit daca`;
    expect(interpretPseudocode(c, "").output.trim()).toBe("DA");
  });
});
