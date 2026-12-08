import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { renderPrerenderedHtml, renderNotFoundHtml, type PrerenderPage } from "../../scripts/prerender-plugin";

const root = path.resolve(__dirname, "../..");
const template = fs.readFileSync(path.join(root, "index.html"), "utf-8");
const pages: Record<string, PrerenderPage> = JSON.parse(fs.readFileSync(path.join(root, "prerender/pages.json"), "utf-8"));
const sitemap = fs.readFileSync(path.join(root, "public/sitemap-pages.xml"), "utf-8");

const routes = [
  "/invata/matrice/creare-si-parcurgere-matrice",
  "/pseudocod/lectii/numarul-de-cifre-si-suma-cifrelor",
  "/simulatoare/dijkstra-drum-minim",
];

const rootText = (html: string) => {
  const m = html.match(/<div id="root">([\s\S]*)<\/div>\s*<script/);
  return (m?.[1] ?? "").replace(/<[^>]+>/g, " ");
};

describe("pagini pre-generate", () => {
  it("fiecare adresă din sitemap are conținut capturat", () => {
    const locs = [...sitemap.matchAll(/<loc>https:\/\/pyroskill\.info(.*?)<\/loc>/g)].map((m) => m[1] || "/");
    expect(locs.filter((r) => !pages[r])).toEqual([]);
  });

  it("titluri diferite, canonical corect și peste 300 de cuvinte în #root", () => {
    const titles = new Set<string>();
    for (const r of routes) {
      const html = renderPrerenderedHtml(template, r, pages[r]);
      titles.add(html.match(/<title>(.*?)<\/title>/)![1]);
      expect(html).toContain(`<link rel="canonical" href="https://pyroskill.info${r}" />`);
      expect(html).toContain('id="pyro-adsense-bootstrap"');
      expect(rootText(html).split(/\s+/).filter(Boolean).length).toBeGreaterThan(300);
    }
    expect(titles.size).toBe(routes.length);
  });

  it("descrierile paginilor din sitemap sunt unice și nu sunt cea implicită", () => {
    const locs = [...sitemap.matchAll(/<loc>https:\/\/pyroskill\.info(.*?)<\/loc>/g)].map((m) => m[1] || "/");
    const descs = locs.map((r) => pages[r]?.description ?? "");
    expect(descs.filter((d) => !d || d.startsWith("Învață Python pas cu pas, exersând. Aplicație"))).toEqual([]);
    const dup = descs.filter((d, i) => descs.indexOf(d) !== i);
    expect(dup).toEqual([]);
    expect(pages["/"].description).not.toContain("Tablou de bord");
  });

  it("simulatorul de pseudocod are text de prezentare", () => {
    expect(rootText(renderPrerenderedHtml(template, "/pseudocod/simulator", pages["/pseudocod/simulator"])).split(/\s+/).filter(Boolean).length).toBeGreaterThan(250);
  });

  it("pagina 404 are noindex direct în HTML", () => {
    expect(renderNotFoundHtml(template)).toContain('<meta name="robots" content="noindex" />');
  });
});
