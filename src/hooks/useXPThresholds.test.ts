import { describe, expect, it } from "vitest";
import { computeUpperGradeXP, computeXPThresholds, getLevelFromXP, getLevelPoints } from "./useXPThresholds";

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

  it("câștigă nivelurile clasei a X-a numai din lecțiile și problemele ei", () => {
    const { xpPerLevel } = computeXPThresholds(nine, problems, groups);
    const level = (xp: number, upper = {}) => getLevelFromXP(getLevelPoints(xp, upper, xpPerLevel), xpPerLevel, 50);
    expect(level(1_000_000)).toBe(25);
    expect(level(1_000_000, { 10: 1 })).toBe(26);
    expect(level(20, { 10: 20 })).toBe(26);
    expect(level(1_000_000, { 10: 3 * xpPerLevel })).toBe(29);
    expect(level(1_000_000, { 10: 1_000_000 })).toBe(50);
  });

  it("numără XP-ul pe clasă, iar soluția văzută valorează 1", () => {
    const ten = chapter("b", 10, 3);
    const done = { "a-0": { score: 100, completed: true }, "b-0": { score: 80, completed: true }, "b-1": { score: 0, completed: true }, "problem-q": { score: 100, completed: true } };
    expect(computeUpperGradeXP(done, [...nine, ten], [{ id: "q", chapter: "pb", xpReward: 35 }] as any, groups)).toEqual({ 10: 56 });
    expect(computeUpperGradeXP({}, [...nine, ten], [], groups)).toEqual({});
  });
});
