import fs from "fs";
import path from "path";
import type { Plugin } from "vite";

/**
 * Writes one static HTML file per page in prerender/pages.json (captured from the
 * sitemap by scripts/prerender_snapshot.py), so crawlers get each page's own title,
 * description, canonical and full text before JavaScript runs. React replaces the
 * #root content on mount (createRoot, no hydration). A failing page only warns.
 */
export const SITE = "https://pyroskill.info";

export type PrerenderPage = { title: string; description: string; html: string };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function renderPrerenderedHtml(template: string, route: string, page: PrerenderPage): string {
  const url = `${SITE}${route === "/" ? "/" : route}`;
  const title = esc(page.title);
  const desc = esc(page.description);
  let out = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
  out = out.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${desc}" />`);
  const head = [
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${desc}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:type" content="website" />`,
  ].join("\n    ");
  out = out.replace("</head>", `    ${head}\n  </head>`);
  const body = `<main class="mx-auto max-w-3xl px-4 py-12">${page.html}</main>`;
  const rootRe = /<div id="root">([\s\S]*?)<\/div>\s*(?=<script|<\/body>)/;
  out = out.replace(rootRe, (_m, inner: string) =>
    // Fallback-ul <noscript> rămâne doar pe pagina principală.
    `<div id="root">${route === "/" ? inner : ""}${body}</div>\n    `,
  );
  return out;
}

export function renderNotFoundHtml(template: string): string {
  let out = template.replace(/<title>[\s\S]*?<\/title>/, "<title>Pagina nu există | PyRo</title>");
  out = out.replace("</head>", `    <meta name="robots" content="noindex" />\n  </head>`);
  return out.replace(/<div id="root">[\s\S]*?<\/div>\s*(?=<script|<\/body>)/, '<div id="root"></div>\n    ');
}

export function prerenderPlugin(): Plugin {
  let outDir = "dist";
  return {
    name: "pyro-prerender",
    apply: "build",
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir);
    },
    closeBundle() {
      try {
        const template = fs.readFileSync(path.join(outDir, "index.html"), "utf-8");
        fs.writeFileSync(path.join(outDir, "404.html"), renderNotFoundHtml(template));
        const src = path.resolve(__dirname, "../prerender/pages.json");
        if (!fs.existsSync(src)) return console.warn("[prerender] lipsește prerender/pages.json");
        const pages: Record<string, PrerenderPage> = JSON.parse(fs.readFileSync(src, "utf-8"));
        const sitemap = fs.readFileSync(path.resolve(__dirname, "../public/sitemap-pages.xml"), "utf-8");
        const routes = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replace(SITE, "") || "/");
        let ok = 0;
        for (const route of routes) {
          const page = pages[route];
          if (!page) { console.warn(`[prerender] AVERTISMENT: fără conținut pentru ${route}`); continue; }
          try {
            const file = route === "/" ? path.join(outDir, "index.html") : path.join(outDir, route, "index.html");
            fs.mkdirSync(path.dirname(file), { recursive: true });
            fs.writeFileSync(file, renderPrerenderedHtml(template, route, page));
            ok++;
          } catch (e) {
            console.warn(`[prerender] AVERTISMENT: ${route}: ${(e as Error).message}`);
          }
        }
        console.log(`[prerender] ${ok}/${routes.length} pagini generate`);
      } catch (e) {
        console.warn(`[prerender] AVERTISMENT: ${(e as Error).message}`);
      }
    },
  };
}
