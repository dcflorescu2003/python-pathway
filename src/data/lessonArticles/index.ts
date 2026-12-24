import type { LessonArticle } from "./types";
import grade9 from "./grade9.json";
import grade10 from "./grade10.json";
import grade11 from "./grade11.json";

export const lessonArticles = [...grade9, ...grade10, ...grade11] as LessonArticle[];
export const getLessonArticle = (chapterSlug?: string, slug?: string) =>
  lessonArticles.find((a) => a.chapterSlug === chapterSlug && a.slug === slug);
export const articlesForChapter = (chapterSlug: string) => lessonArticles.filter((a) => a.chapterSlug === chapterSlug);
export type { LessonArticle };
