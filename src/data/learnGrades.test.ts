import { describe, expect, it } from "vitest";
import { sectionsForGrade } from "./learnGrades";
import { lessonArticles } from "./lessonArticles";
import { simulators } from "./simulators";
import { learnChapters } from "./learnChapters";

describe("grade learning catalogue", () => {
  it("starts grade IX with pseudocode before Python", () => {
    const sections = sectionsForGrade(9);
    expect(sections[0].id).toBe("pseudocod");
    expect(sections[0].resources.every((r) => r.href.startsWith("/pseudocod/"))).toBe(true);
    expect(sections.findIndex((s) => s.id === "python")).toBeGreaterThan(sections.findIndex((s) => s.id === "probleme-pseudocod"));
  });
  it("includes every existing article and simulator across the grade hubs", () => {
    const urls = [9, 10, 11].flatMap((g) => sectionsForGrade(g as 9 | 10 | 11).flatMap((s) => s.resources.map((r) => r.href)));
    for (const a of lessonArticles) expect(urls).toContain(`/invata/${a.chapterSlug}/${a.slug}`);
    for (const s of simulators) expect(urls).toContain(`/simulatoare/${s.slug}`);
    for (const c of learnChapters) expect(urls).toContain(`/invata/${c.slug}`);
  });
  it("numbers the public chapters by their position, from 1 to 21", () => {
    expect(learnChapters).toHaveLength(21);
    expect(learnChapters.map((c) => c.number)).toEqual(learnChapters.map((_, i) => i + 1));
    expect(learnChapters.map((c) => c.slug)).toEqual([
      "recapitulare-fundamente", "prelucrari-numerice", "subprograme", "fisiere-interfete", "liste-organizare", "generare-sortare",
      "liste-ordonate", "multimi", "siruri-de-caractere", "tupluri-dictionare-multimi", "matrice", "recursivitate", "divide-et-impera", "greedy-divide-et-impera", "eficienta-si-sume-partiale",
      "backtracking-programare-dinamica", "grafuri", "algoritmi-pe-grafuri", "arbori", "clase-si-obiecte", "programare-dinamica-probleme-clasice",
    ]);
  });
  it("keeps every chapter bound to its original theory id", () => {
    const ids = Object.fromEntries(learnChapters.map((c) => [c.slug, c.chapterId]));
    expect(ids).toMatchObject({ "liste-organizare": "ch3", "generare-sortare": "ch4", subprograme: "ch5", "fisiere-interfete": "ch6", matrice: "x2", "tupluri-dictionare-multimi": "x3", arbori: "xi4", "clase-si-obiecte": "xi5", "programare-dinamica-probleme-clasice": "xi6" });
  });
  it("lists the eight file and GUI articles at the end of grade IX, each with its figures", () => {
    const list = lessonArticles.filter((a) => a.chapterSlug === "fisiere-interfete");
    expect(list.map((a) => a.slug)).toEqual([
      "fisiere-text-citire-si-scriere", "citirea-numerelor-din-fisier", "tratarea-exceptiilor-try-except", "prelucrarea-datelor-din-fisiere",
      "tkinter-fereastra-etichete-butoane", "tkinter-entry-text-validare", "tkinter-pack-grid-place", "tkinter-canvas-desen",
    ]);
    expect(list.flatMap((a) => a.sections.filter((s) => s.figure))).toHaveLength(22);
  });
});
