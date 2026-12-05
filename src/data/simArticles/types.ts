// Articol educațional extins afișat sub fiecare simulator (/simulatoare/:slug).
export interface SimArticle {
  /** 2–3 paragrafe introductive: ce problemă rezolvă, de ce contează, unde apare (bac, olimpiadă, viața reală). */
  intro: string[];
  /** Ideea algoritmului explicată pe pași numerotați. */
  steps: string[];
  /** Exemplu rezolvat complet, pas cu pas, pe date concrete. */
  example: { input: string; trace: string[]; result: string };
  /** Implementare Python completă, comentată în română. */
  python: string;
  /** Implementare C++ echivalentă. */
  cpp: string;
  /** Explicația complexității (timp + memorie), cu justificare. */
  complexity: string[];
  /** Greșeli frecvente ale elevilor. */
  pitfalls: string[];
  /** Variante / probleme înrudite. */
  variations: string[];
  /** Exerciții propuse cu răspuns. */
  exercises: { q: string; a: string }[];
  /** Întrebări frecvente. */
  faq: { q: string; a: string }[];
}
