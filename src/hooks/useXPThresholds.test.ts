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
    expect(after.xpPerLevel).toBe(before.xpPerLevel);
    expect(getLevelFromXP(3000, after.xpPerLevel)).toBe(getLevelFromXP(3000, before.xpPerLevel));
  });

  it("duce la nivelul 25 cine termină clasa a IX-a", () => {
    const { totalMaxXP, xpPerLevel } = computeXPThresholds(nine, problems, groups);
    expect(getLevelFromXP(totalMaxXP + 1, xpPerLevel)).toBe(25);
  });

  it("deschide nivelurile 26–50 numai după ce apar lecții la clasa a X-a", () => {
    const { xpPerLevel, maxLevel } = computeXPThresholds(nine, problems, groups);
    expect(maxLevel).toBe(25);
    expect(computeXPThresholds([...nine, chapter("b", 10, 0)], problems, groups).maxLevel).toBe(25);
    const ten = computeXPThresholds([...nine, chapter("b", 10, 1)], problems, groups).maxLevel;
    expect(ten).toBe(50);
    for (let xp = 0; xp < 30000; xp += 97) {
      expect(getLevelFromXP(xp, xpPerLevel, ten)).toBeGreaterThanOrEqual(getLevelFromXP(xp, xpPerLevel, maxLevel));
    }
  });
});
