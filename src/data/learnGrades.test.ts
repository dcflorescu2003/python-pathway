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
});