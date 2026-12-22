import { existsSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { lessonArticles } from "./index";

describe("lesson articles", () => {
  it("has unique slugs within each chapter", () => {
    const keys = lessonArticles.map((a) => `${a.chapterSlug}/${a.slug}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("includes the digits article in the numeric processing chapter", () => {
    const a = lessonArticles.find((x) => x.chapterSlug === "prelucrari-numerice" && x.slug === "cifrele-unui-numar");
    expect(a?.sections.filter((s) => s.figure)).toHaveLength(2);
  });

  const figures = lessonArticles.flatMap((a) =>
    a.sections.filter((s) => s.figure).map((s) => ({ id: `${a.slug} · ${s.title}`, figure: s.figure! })),
  );

  it.each(figures)("figure of $id points to an existing image with alt and size", ({ figure }) => {
    expect(figure.src.startsWith("/images/")).toBe(true);
    expect(existsSync(path.resolve(process.cwd(), "public", figure.src.slice(1)))).toBe(true);
    expect(figure.alt.trim().length).toBeGreaterThan(0);
    expect(figure.width).toBeGreaterThan(0);
    expect(figure.height).toBeGreaterThan(0);
  });
});
