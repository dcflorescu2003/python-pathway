import { useChapters, Chapter } from "@/hooks/useChapters";
import { useProblems, Problem, ProblemChapter } from "@/hooks/useProblems";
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
  return Math.min(maxLevel, Math.floor(xp / xpPerLevel) + 1);
}

export function getXPForNextLevel(xp: number, xpPerLevel: number = FALLBACK_XP_PER_LEVEL): number {
  return Math.ceil(xpPerLevel - (xp % xpPerLevel));
}

export function useXPThresholds(): XPThresholds {
  const { data: chapters } = useChapters();
  const { data: problemsData } = useProblems();

  return computeXPThresholds(chapters, problemsData?.problems, problemsData?.problemChapters);
}
