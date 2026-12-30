import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useChapters } from '@/hooks/useChapters';
import { useProblems } from '@/hooks/useProblems';
import { useProgress } from '@/hooks/useProgress';
import { useStudentGrade } from '@/hooks/useStudentGrade';
import { normalizeGrade } from '@/lib/gradePath';
import { gradeToOpen } from '@/lib/openGrade';

const cacheKey = (userId: string) => `pyro-recent-items:${userId}`;

const readCache = (userId: string): string[] | undefined => {
  try {
    const value = JSON.parse(localStorage.getItem(cacheKey(userId)) ?? 'null');
    return Array.isArray(value) ? value : undefined;
  } catch { return undefined; }
};

/** Clasa care se deschide la intrare, după ultima lecție sau problemă rezolvată. */
export function useOpenGrade(available: number[]): number | null {
  const { user } = useAuth();
  const { data: chapters } = useChapters();
  const { data: problemsData } = useProblems();
  const { progress } = useProgress();
  const { startGrade, isTeacher } = useStudentGrade();
  const userId = user?.id;
  const doneCount = Object.keys(progress.completedLessons).length;

  const { data: recent } = useQuery({
    queryKey: ['recent-items', userId, doneCount],
    enabled: !!userId,
    staleTime: 60_000,
    // Ce știm de data trecută se vede imediat, fără ca secțiunile să sară la încărcare.
    placeholderData: (previous: string[] | undefined) => previous ?? (userId ? readCache(userId) : undefined),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('completed_lessons')
        .select('lesson_id')
        .eq('user_id', userId!)
        .order('completed_at', { ascending: false, nullsFirst: false })
        .limit(20);
      if (error) throw error;
      const ids = (data ?? []).map(row => row.lesson_id);
      try { localStorage.setItem(cacheKey(userId!), JSON.stringify(ids)); } catch { /* fără spațiu: se recitește data viitoare */ }
      return ids;
    },
  });

  const gradeOf = useMemo(() => {
    const map = new Map<string, number>();
    for (const chapter of chapters ?? []) {
      for (const lesson of chapter.lessons) map.set(lesson.id, normalizeGrade(chapter.grade));
    }
    const problemGrade = new Map((problemsData?.problemChapters ?? []).map(c => [c.id, normalizeGrade(c.grade)]));
    for (const problem of problemsData?.problems ?? []) {
      const grade = problemGrade.get(problem.chapter);
      if (grade !== undefined) map.set(`problem-${problem.id}`, grade);
    }
    return map;
  }, [chapters, problemsData]);

  return gradeToOpen({
    available,
    recentGrades: (recent ?? []).map(id => gradeOf.get(id)),
    doneGrades: new Set(Object.entries(progress.completedLessons)
      .filter(([, entry]) => entry.completed)
      .map(([id]) => gradeOf.get(id))
      .filter((g): g is number => g !== undefined)),
    startGrade,
    isTeacher,
  });
}
