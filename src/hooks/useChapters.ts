import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { chapters as localChapters } from "@/data/courses";
import { Capacitor } from "@capacitor/core";
import { useAuth } from "@/hooks/useAuth";
import { withCatalogCache } from "@/lib/catalogCache";

const EXERCISE_COLUMNS =
  "id, lesson_id, type, question, options, correct_option_id, code_template, blanks, lines, statement, is_true, explanation, pairs, xp";

export type ExerciseType = "quiz" | "fill" | "order" | "truefalse" | "match" | "card" | "problem";

export interface ExerciseOption {
  id: string;
  text: string;
}

export interface Exercise {
  id: string;
  type: ExerciseType;
  question: string;
  options?: ExerciseOption[];
  correctOptionId?: string;
  codeTemplate?: string;
  blanks?: { id: string; answer: string }[];
  lines?: { id: string; text: string; order: number; group?: number }[];
  statement?: string;
  isTrue?: boolean;
  explanation?: string;
  pairs?: { id: string; left: string; right: string }[];
  testCases?: { input: string; expectedOutput: string; hidden?: boolean }[];
  hint?: string;
  solution?: string;
  xp: number;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  exercises: Exercise[];
  xpReward: number;
  isPremium?: boolean;
  isOptional?: boolean;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  description: string;
  icon: string;
  color: string;
  lessons: Lesson[];
  grade?: number;
}

const SUPPORTED_EXERCISE_TYPES: ExerciseType[] = [
  "quiz",
  "fill",
  "order",
  "truefalse",
  "match",
  "card",
  "problem",
];

function getNativeFallbackChapters() {
  lastWasFallback = true;
  // Keep the native safety-net aligned with the cloud catalog. courses.ts still
  // generates legacy `...f` Fixare duplicates in memory, but those IDs are not
  // real lesson rows and cannot be persisted as progress.
  return localChapters.map((chapter) => ({
    ...chapter,
    grade: 9,
    lessons: chapter.lessons.filter((lesson) => !lesson.id.endsWith("f")),
  })) as Chapter[];
}


// Transform exercise from DB row to typed Exercise
function mapExercise(row: any): Exercise {
  const normalizedType = String(row.type ?? "")
    .trim()
    .toLowerCase();

  const type: ExerciseType = SUPPORTED_EXERCISE_TYPES.includes(normalizedType as ExerciseType)
    ? (normalizedType as ExerciseType)
    : "quiz";

  if (type !== normalizedType) {
    console.warn("Unsupported exercise type received from DB, falling back to quiz:", row.type, row.id);
  }

  return {
    id: row.id,
    type,
    question: row.question,
    options: row.options ?? undefined,
    correctOptionId: row.correct_option_id ?? undefined,
    codeTemplate: row.code_template ?? undefined,
    blanks: row.blanks ?? undefined,
    lines: row.lines ?? undefined,
    statement: row.statement ?? undefined,
    isTrue: row.is_true ?? undefined,
    explanation: row.explanation ?? undefined,
    pairs: row.pairs ?? undefined,
    xp: row.xp,
  };
}


async function fetchChapters(): Promise<Chapter[]> {
  const isNativePlatform = Capacitor.isNativePlatform();
  const { data: chaptersData, error: chaptersError } = await supabase
    .from("chapters")
    .select("*")
    .order("number");

  if (chaptersError) {
    if (isNativePlatform) {
      console.error("Failed to load chapters from Supabase, using local fallback:", chaptersError);
      return getNativeFallbackChapters();
    }
    throw chaptersError;
  }

  const { data: lessonsData, error: lessonsError } = await supabase
    .from("lessons")
    .select("*")
    .order("sort_order");

  if (lessonsError) {
    if (isNativePlatform) {
      console.error("Failed to load lessons from Supabase, using local fallback:", lessonsError);
      return getNativeFallbackChapters();
    }
    throw lessonsError;
  }

  // Paginated fetch — Supabase caps single requests at 1000 rows by default,
  // so admin lessons with high sort_order would silently lose exercises.
  const exercisesData: any[] = [];
  const PAGE_SIZE = 1000;
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data: page, error: exercisesError } = await supabase
      .from("exercises")
      .select(EXERCISE_COLUMNS)
      .order("sort_order")
      .order("id")
      .range(from, from + PAGE_SIZE - 1);

    if (exercisesError) {
      if (isNativePlatform) {
        console.error("Failed to load exercises from Supabase, using local fallback:", exercisesError);
        return getNativeFallbackChapters();
      }
      throw exercisesError;
    }
    if (!page || page.length === 0) break;
    exercisesData.push(...page);
    if (page.length < PAGE_SIZE) break;
  }

  if (!chaptersData?.length || !lessonsData?.length) {
    if (isNativePlatform) {
      console.warn("Supabase returned empty chapter data, using local fallback.");
      return getNativeFallbackChapters();
    }
    // On web, return empty array — triggers empty state instead of stale local data
    return [];
  }

  // Group exercises by lesson — pages already arrive ordered by (sort_order, id),
  // so push order is the final per-lesson order.
  const exercisesByLesson: Record<string, Exercise[]> = {};
  for (const ex of exercisesData) {
    if (!exercisesByLesson[ex.lesson_id]) exercisesByLesson[ex.lesson_id] = [];
    exercisesByLesson[ex.lesson_id].push(mapExercise(ex));
  }

  // Group lessons by chapter
  const lessonsByChapter: Record<string, Lesson[]> = {};
  for (const l of lessonsData) {
    if (!lessonsByChapter[l.chapter_id]) lessonsByChapter[l.chapter_id] = [];
    lessonsByChapter[l.chapter_id].push({
      id: l.id,
      title: l.title,
      description: l.description,
      xpReward: l.xp_reward,
      isPremium: l.is_premium,
      isOptional: (l as any).is_optional ?? false,
      exercises: exercisesByLesson[l.id] || [],
    });
  }

  // Numerotarea reîncepe la fiecare clasă, chiar dacă în baza de date au rămas goluri
  // (de exemplu după mutarea unui capitol la altă clasă). chaptersData vine ordonat după număr.
  const numberInGrade: Record<number, number> = {};
  const result = chaptersData.map(ch => ({
    id: ch.id,
    grade: ch.grade ?? 9,
    number: (numberInGrade[ch.grade ?? 9] = (numberInGrade[ch.grade ?? 9] ?? 0) + 1),
    title: ch.title,
    description: ch.description,
    icon: ch.icon,
    color: ch.color,
    lessons: lessonsByChapter[ch.id] || [],
  }));

  // DB is the single source of truth — no auto-generated "Fixare" duplicates here.
  // The native fallback applies the same rule to avoid unsynchronizable IDs.
  return result as Chapter[];
}

let lastWasFallback = false;

async function fetchChaptersWithRetry(): Promise<Chapter[]> {
  // On iOS the stored session can attach a moment after auth reports ready;
  // read-access to chapters/lessons needs a session, so an early request returns
  // empty rows and we'd fall back to the outdated bundled catalog. Retry first.
  const delays = [0, 800, 2000];
  let result: Chapter[] = [];
  for (const delay of delays) {
    if (delay) await new Promise((r) => setTimeout(r, delay));
    lastWasFallback = false;
    result = await fetchChapters();
    if (!lastWasFallback) return result;
    await supabase.auth.getSession().catch(() => null);
  }
  return result;
}

async function fetchChaptersCached(): Promise<Chapter[]> {
  return withCatalogCache(
    "chapters",
    fetchChaptersWithRetry,
    (data) => !lastWasFallback && data.length > 0,
  );
}

export function useChapters() {
  const { loading, user } = useAuth();
  return useQuery({
    // Catalogul e același pentru toți; cheia include contul ca să reîncărcăm
    // imediat după ce sesiunea devine disponibilă (altfel rămânea catalogul local).
    queryKey: ["chapters", user?.id ?? "anon"],
    queryFn: fetchChaptersCached,
    enabled: !loading,
    // Dacă am căzut pe catalogul local, reîncercăm des până vin datele din cloud.
    staleTime: () => (lastWasFallback ? 0 : 30 * 60 * 1000),
    refetchInterval: () => (lastWasFallback ? 15_000 : false),
    gcTime: 60 * 60 * 1000,
    refetchOnWindowFocus: true,
  });
}

// XP functions moved to src/hooks/useXPThresholds.ts — import from there directly
