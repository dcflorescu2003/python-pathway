import type { SimArticle } from "./types";

// Fiecare grup de simulatoare are fișierul lui (recursion, graphs, backtracking, dp, greedy).
const modules = import.meta.glob<{ articles: Record<string, SimArticle> }>("./*.ts", { eager: true });

const all: Record<string, SimArticle> = {};
for (const [path, mod] of Object.entries(modules)) {
  if (path.endsWith("/index.ts") || path.endsWith("/types.ts")) continue;
  Object.assign(all, mod.articles ?? {});
}

export const getSimArticle = (key: string): SimArticle | undefined => all[key];
export type { SimArticle };
