import { describe, expect, it } from "vitest";
import { computeXPThresholds, getLevelFromXP } from "./useXPThresholds";

const chapter = (id: string, grade: number, lessons: number) =>
  ({ id, grade, lessons: Array.from({ length: lessons }, (_, i) => ({ id: `${id}-${i}`, xpReward: 20 })) }) as any;
const problem = (chapterId: string, xpReward: number) => ({ chapter: chapterId, xpReward }) as any;

describe("scara nivelurilor", () => {
  const nine = [chapter("a", 9, 200)];
  const problems = [problem("pa", 4000)];
  const groups = [{ id: "pa", grade: 9 }, { id: "pb", grade: 10 }] as any;

  it("nu se schimbă când apar lecții și probleme la clasele mai mari", () => {
    const before = computeXPThresholds(nine, problems, groups);
    const after = computeXPThresholds([...nine, chapter("b", 10, 200)], [...problems, problem("pb", 9000)], groups);
    expect(after).toEqual(before);
    expect(getLevelFromXP(3000, after.xpPerLevel)).toBe(getLevelFromXP(3000, before.xpPerLevel));
  });

  it("duce la nivelul 25 cine termină clasa a IX-a", () => {
    const { totalMaxXP, xpPerLevel } = computeXPThresholds(nine, problems, groups);
    expect(getLevelFromXP(totalMaxXP + 1, xpPerLevel)).toBe(25);
  });
});
