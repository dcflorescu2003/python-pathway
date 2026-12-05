import { describe, it, expect } from "vitest";
import { chapterExercises, pseudoLessonExercises } from "./chapterExercises";
import { learnChapters } from "./learnChapters";
import { pseudoLessons } from "./pseudocodeLessons";

describe("exerciții propuse", () => {
  it("fiecare lecție gratuită are 5 exerciții", () => {
    for (const c of learnChapters) expect(chapterExercises[c.slug]?.length, c.slug).toBe(5);
  });
  it("fiecare lecție de pseudocod are 5 exerciții", () => {
    for (const l of pseudoLessons) expect(pseudoLessonExercises[l.slug]?.length, l.slug).toBe(5);
  });
});
