// Lecțiile de pseudocod (/pseudocod/lectii/:slug). Conținutul este în JSON;
// testele rulează fiecare exemplu prin interpretor și compară cu `output`.
import data from "./pseudocodeLessons.json";

export interface PseudoLessonSection {
  title: string;
  paragraphs: string[];
  figure?: { src: string; alt: string; caption?: string; width: number; height: number };
  /** Tabel de urmărire sau de comparație. */
  table?: { head: string[]; rows: string[][] };
  /** Marchează exemplul ca fiind intenționat greșit. */
  warning?: string;
  code?: string;
  input?: string;
  output?: string;
  /** Același algoritm în Python. */
  python?: string;
}

export interface PseudoLesson {
  slug: string;
  number: number;
  title: string;
  description: string;
  intro: string[];
  sections: PseudoLessonSection[];
  pitfalls: string[];
  /** Exerciții suplimentare, afișate după cele din pseudoLessonExercises. */
  exercises: { q: string; a: string }[];
  faq: { q: string; a: string }[];
  related: { to: string; label: string }[];
}

export const pseudoLessons: PseudoLesson[] = data;

export const getPseudoLesson = (slug?: string) => pseudoLessons.find((l) => l.slug === slug);
