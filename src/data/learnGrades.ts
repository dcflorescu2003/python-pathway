import { learnChapters } from "./learnChapters";
import { articlesForChapter as articlesOf } from "./lessonArticles";
import { pseudoLessons } from "./pseudocodeLessons";
import { pseudoProblemGroups } from "./pseudocodeProblemGroups";
import { simulators, type SimGroup } from "./simulators";

export type Grade = 9 | 10 | 11;
export const learnGrades: { grade: Grade; label: string; description: string }[] = [
  { grade: 9, label: "Clasa a IX-a", description: "De la algoritmi și pseudocod la Python: operatori, decizii, bucle, funcții, fișiere și liste." },
  { grade: 10, label: "Clasa a X-a", description: "Liste ordonate, mulțimi, șiruri de caractere, dicționare, matrice, recursivitate, Divide et Impera și Greedy." },
  { grade: 11, label: "Clasa a XI-a", description: "Backtracking, grafuri și algoritmi pe grafuri, arbori, clase și obiecte, programare dinamică." },
];

export interface LearningResource {
  title: string;
  href: string;
  kind: "Lecție" | "Articol" | "Probleme" | "Simulator";
  description?: string;
}
export interface LearningSection { id: string; title: string; resources: LearningResource[] }

const chapters = (...slugs: string[]): LearningResource[] => slugs.flatMap((slug) => {
  const chapter = learnChapters.find((c) => c.slug === slug);
  return chapter ? [{ title: chapter.title, href: `/invata/${slug}`, kind: "Lecție" as const, description: chapter.description }] : [];
});
const simulationResources = (group: SimGroup): LearningResource[] => simulators.filter((s) => s.group === group).map((s) => ({
  title: s.title, href: `/simulatoare/${s.slug}`, kind: "Simulator", description: "Articol, exemple rezolvate și simulare interactivă.",
}));

const articleResources = (chapterSlug: string): LearningResource[] => articlesOf(chapterSlug).map((a) => ({
  title: a.title, href: `/invata/${a.chapterSlug}/${a.slug}`, kind: "Articol", description: a.description,
}));

export function sectionsForGrade(grade: Grade): LearningSection[] {
  if (grade === 9) return [
    { id: "pseudocod", title: "Algoritmi și pseudocod", resources: [
      ...pseudoLessons.map((l): LearningResource => ({ title: l.title, href: `/pseudocod/lectii/${l.slug}`, kind: "Lecție", description: l.description })),
      { title: "Simulator de pseudocod", href: "/pseudocod/simulator", kind: "Simulator", description: "Execuție pas cu pas și evoluția variabilelor." },
    ] },
    { id: "probleme-pseudocod", title: "Probleme de pseudocod, pe teme", resources: pseudoProblemGroups.map((g) => ({ title: g.title, href: `/pseudocod/probleme/${g.slug}`, kind: "Probleme", description: g.description })) },
    { id: "python", title: "Python: fundamente și structuri de control", resources: [
      ...chapters("recapitulare-fundamente"),
      ...articlesOf("recapitulare-fundamente").map((a): LearningResource => ({ title: a.title, href: `/invata/${a.chapterSlug}/${a.slug}`, kind: "Articol", description: a.description })),
    ] },
    { id: "aplicatii-python", title: "Prelucrări de date și aplicații în Python", resources: learnChapters.filter((c) => c.grade === 9 && c.slug !== "recapitulare-fundamente").flatMap((c) => [
      ...chapters(c.slug),
      ...articlesOf(c.slug).map((a): LearningResource => ({ title: a.title, href: `/invata/${a.chapterSlug}/${a.slug}`, kind: "Articol", description: a.description })),
    ]) },
  ];
  // Ordinea capitolelor din manualul de clasa a X-a.
  if (grade === 10) return [
    { id: "liste-ordonate", title: "Liste ordonate", resources: [...chapters("liste-ordonate"), ...articleResources("liste-ordonate")] },
    { id: "multimi", title: "Mulțimi", resources: [...chapters("multimi"), ...articleResources("multimi")] },
    { id: "siruri", title: "Șiruri de caractere", resources: [...chapters("siruri-de-caractere"), ...articleResources("siruri-de-caractere")] },
    { id: "dictionare", title: "Tupluri și dicționare", resources: [...chapters("tupluri-dictionare-multimi"), ...articleResources("tupluri-dictionare-multimi")] },
    { id: "matrice", title: "Matrice și structuri imbricate", resources: [...chapters("matrice"), ...articleResources("matrice")] },
    { id: "recursivitate", title: "Recursivitate", resources: [...chapters("recursivitate"), ...articleResources("recursivitate"), ...simulationResources("Recursivitate")] },
    { id: "divide", title: "Divide et Impera", resources: [...chapters("divide-et-impera"), ...articleResources("divide-et-impera"), ...simulationResources("Divide et Impera")] },
    { id: "greedy", title: "Metoda Greedy", resources: [...chapters("greedy-divide-et-impera"), ...articleResources("greedy-divide-et-impera"), ...simulationResources("Greedy")] },
    { id: "eficienta", title: "Eficiența algoritmilor și sume parțiale", resources: [...chapters("eficienta-si-sume-partiale"), ...articleResources("eficienta-si-sume-partiale")] },
  ];
  return [
    { id: "backtracking", title: "Metoda Backtracking", resources: [...chapters("backtracking-programare-dinamica"), ...articleResources("backtracking-programare-dinamica"), ...simulationResources("Backtracking")] },
    { id: "grafuri", title: "Grafuri", resources: [...chapters("grafuri"), ...articleResources("grafuri")] },
    { id: "algoritmi-grafuri", title: "Algoritmi pe grafuri", resources: [...chapters("algoritmi-pe-grafuri"), ...articleResources("algoritmi-pe-grafuri"), ...simulationResources("Grafuri")] },
    { id: "arbori", title: "Arbori", resources: [...chapters("arbori"), ...articleResources("arbori")] },
    { id: "obiecte", title: "Clase și obiecte", resources: [...chapters("clase-si-obiecte"), ...articleResources("clase-si-obiecte")] },
    { id: "dinamica", title: "Programare dinamică", resources: [...chapters("programare-dinamica-probleme-clasice"), ...articleResources("programare-dinamica-probleme-clasice"), ...simulationResources("Programare dinamică")] },
  ];
}
