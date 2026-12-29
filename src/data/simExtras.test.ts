import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { simExtras } from "./simExtras";
import { simulators } from "./simulators";
import { getSimArticle } from "./simArticles";

const sitemap = readFileSync("public/sitemap-pages.xml", "utf8");

describe("conținutul simulatoarelor", () => {
  it.each(Object.entries(simExtras))("%s are figură, legături valide și simulator", (key, e) => {
    expect(simulators.some((s) => s.key === key)).toBe(true);
    expect(existsSync(`public${e.figure.src}`)).toBe(true);
    expect(e.experiments).toHaveLength(3);
    expect(e.problem.output.length).toBeGreaterThan(0);
    for (const l of e.links) expect(sitemap).toContain(`https://pyroskill.info${l.to}</loc>`);
  });
  it("introducerile și pașii nu se repetă între simulatoare", () => {
    const seen = new Map<string, string>();
    for (const s of simulators) {
      const a = getSimArticle(s.key);
      if (!a) continue;
      for (const t of [...a.intro, ...a.steps].flatMap((p) => p.split(/(?<=[.?!])\s+/))) {
        if (t.split(" ").length < 7) continue;
        expect(seen.get(t) ?? s.key, t).toBe(s.key);
        seen.set(t, s.key);
      }
    }
  });
});
