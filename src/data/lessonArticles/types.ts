// Articole aprofundate legate de un capitol din /invata (rută /invata/:capitol/:articol).
export interface LessonArticle {
  slug: string;
  chapterSlug: string;
  title: string;
  description: string;
  intro: string[];
  sections: {
    title: string;
    paragraphs: string[];
    figure?: { src: string; alt: string; caption?: string; width: number; height: number };
    /** Marchează exemplul din secțiune ca fiind intenționat greșit. */
    warning?: string;
    code?: string;
    output?: string;
  }[];
  pitfalls: string[];
  exercises: { q: string; a: string }[];
  faq: { q: string; a: string }[];
  related?: { to: string; label: string }[];
}
