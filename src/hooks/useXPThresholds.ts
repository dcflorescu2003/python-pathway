import { useChapters, Chapter } from "@/hooks/useChapters";
import { useProblems, Problem, ProblemChapter } from "@/hooks/useProblems";
import { useMemo } from "react";
import { useProgress } from "@/hooks/useProgress";
import { LAST_TIER_GRADE, LEVELS_PER_GRADE } from "@/data/levels";

const PROBLEM_WEIGHT = 0.3;
const FALLBACK_XP_PER_LEVEL = 100;
/**
 * Scara nivelurilor se calculează numai din conținutul clasei a IX-a.
 * Altfel, orice capitol nou de la clasele mai mari ar mări XP-ul necesar pe nivel
 * și ar coborî nivelul elevilor existenți.
 */
const LEVEL_SCALE_GRADE = 9;

export interface XPThresholds {
  totalMaxXP: number;
  xpPerLevel: number;
  /** Ultimul nivel care se poate atinge: crește când apar lecții pentru o clasă nouă. */
  maxLevel: number;
}

export function computeXPThresholds(
  chapters: Chapter[] | undefined,
  problems: Problem[] | undefined,
  problemChapters?: ProblemChapter[]
): XPThresholds {
  const scaleChapters = (chapters ?? []).filter((c) => (c.grade ?? LEVEL_SCALE_GRADE) === LEVEL_SCALE_GRADE);
  const lastGrade = Math.max(
    LEVEL_SCALE_GRADE,
    ...(chapters ?? []).filter((c) => c.lessons.length > 0).map((c) => c.grade ?? LEVEL_SCALE_GRADE)
  );
  const maxLevel = LEVELS_PER_GRADE * (Math.min(lastGrade, LAST_TIER_GRADE) - LEVEL_SCALE_GRADE + 1);
  if (!scaleChapters.length) {
    return { totalMaxXP: LEVELS_PER_GRADE * FALLBACK_XP_PER_LEVEL, xpPerLevel: FALLBACK_XP_PER_LEVEL, maxLevel };
  }

  const lessonsXP = scaleChapters.reduce(
    (sum, ch) => sum + ch.lessons.reduce((s, l) => s + l.xpReward, 0),
    0
  );

  const otherGrades = new Set(
    (problemChapters ?? []).filter((c) => (c.grade ?? LEVEL_SCALE_GRADE) !== LEVEL_SCALE_GRADE).map((c) => c.id)
  );
  const problemsXP = (problems ?? []).filter((p) => !otherGrades.has(p.chapter)).reduce((sum, p) => sum + p.xpReward, 0);

  const totalMaxXP = lessonsXP + PROBLEM_WEIGHT * problemsXP;
  const xpPerLevel = Math.max(FALLBACK_XP_PER_LEVEL, totalMaxXP / (LEVELS_PER_GRADE - 1));

  return { totalMaxXP, xpPerLevel, maxLevel };
}

export function getLevelFromXP(xp: number, xpPerLevel: number = FALLBACK_XP_PER_LEVEL, maxLevel: number = LEVELS_PER_GRADE): number {
  return Math.min(maxLevel, Math.floor(xp / xpPerLevel + 1e-9) + 1);
}

export function getXPForNextLevel(xp: number, xpPerLevel: number = FALLBACK_XP_PER_LEVEL): number {
  return Math.ceil(xpPerLevel - (xp % xpPerLevel));
}

/** XP câștigat pe clasă, numai pentru clasele de după a IX-a: { 10: 120 }. */
export type UpperGradeXP = Record<number, number>;

/**
 * XP-ul din lecțiile și problemele claselor mai mari. Aceeași regulă ca în funcția
 * get_upper_grade_xp din baza de date: soluția văzută (scor 0) valorează 1 XP.
 */
export function computeUpperGradeXP(
  completed: Record<string, { score: number; completed: boolean }>,
  chapters: Chapter[] | undefined,
  problems: Problem[] | undefined,
  problemChapters: ProblemChapter[] | undefined
): UpperGradeXP {
  const result: UpperGradeXP = {};
  const add = (grade: number, id: string, xpReward: number) => {
    const entry = completed[id];
    if (grade <= LEVEL_SCALE_GRADE || !entry?.completed) return;
    result[grade] = (result[grade] ?? 0) + (entry.score > 0 ? xpReward : 1);
  };
  for (const ch of chapters ?? []) {
    for (const l of ch.lessons) add(ch.grade ?? LEVEL_SCALE_GRADE, l.id, l.xpReward);
  }
  const gradeOf = new Map((problemChapters ?? []).map((c) => [c.id, c.grade ?? LEVEL_SCALE_GRADE]));
  for (const p of problems ?? []) add(gradeOf.get(p.chapter) ?? LEVEL_SCALE_GRADE, `problem-${p.id}`, p.xpReward);
  return result;
}

/**
 * Punctele de nivel. Nivelurile 1–25 vin din XP-ul total, iar cele ale fiecărei clase
 * următoare numai din XP-ul câștigat la clasa respectivă. Cine lucrează la a X-a pornește de la 26.
 */
export function getLevelPoints(totalXp: number, upper: UpperGradeXP | undefined, xpPerLevel: number): number {
  const top = (LEVELS_PER_GRADE - 1) * xpPerLevel;
  const grade = Math.min(LAST_TIER_GRADE, Math.max(0, ...Object.keys(upper ?? {}).map(Number).filter((g) => (upper?.[g] ?? 0) > 0)));
  if (grade <= LEVEL_SCALE_GRADE) return Math.min(totalXp, top);
  return (grade - LEVEL_SCALE_GRADE) * LEVELS_PER_GRADE * xpPerLevel + Math.min(upper?.[grade] ?? 0, top);
}

export function useXPThresholds(): XPThresholds {
  const { data: chapters } = useChapters();
  const { data: problemsData } = useProblems();

  return computeXPThresholds(chapters, problemsData?.problems, problemsData?.problemChapters);
}

/** Nivelul utilizatorului conectat. */
export function useMyLevel() {
  const { data: chapters } = useChapters();
  const { data: problemsData } = useProblems();
  const { progress } = useProgress();
  const { xpPerLevel, maxLevel } = computeXPThresholds(chapters, problemsData?.problems, problemsData?.problemChapters);
  const upper = useMemo(
    () => computeUpperGradeXP(progress.completedLessons, chapters, problemsData?.problems, problemsData?.problemChapters),
    [progress.completedLessons, chapters, problemsData]
  );
  const points = getLevelPoints(progress.xp, upper, xpPerLevel);
  return { level: getLevelFromXP(points, xpPerLevel, maxLevel), points, xpPerLevel, maxLevel };
}
