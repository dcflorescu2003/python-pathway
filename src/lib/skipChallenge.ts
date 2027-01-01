import { chaptersForGrade, normalizeGrade } from '@/lib/gradePath';

interface L { id: string; isOptional?: boolean }
interface C { id: string; grade?: number; number: number; lessons: L[] }

/**
 * Provocarea de skip se face numai în clasa lecției țintă: întrebările vin din lecțiile
 * dinaintea ei, iar la reușită se deblochează lecțiile neterminate până la ea inclusiv.
 * Capitolele se numerotează de la 1 la fiecare clasă, deci nu le putem amesteca după număr.
 */
export function skipChallengePath<K extends C>(
  chapters: K[], lessonId: string, completed: Record<string, { completed?: boolean } | undefined>,
): { target: K['lessons'][number]; chapterId: string; previous: K['lessons'][number][]; toUnlock: string[] } | null {
  const home = chapters.find(c => c.lessons.some(l => l.id === lessonId));
  if (!home) return null;
  const ordered = [...chaptersForGrade(chapters, normalizeGrade(home.grade))]
    .sort((a, b) => a.number - b.number).flatMap(c => c.lessons as K['lessons'][number][]);
  const index = ordered.findIndex(l => l.id === lessonId);
  return {
    target: ordered[index],
    chapterId: home.id,
    previous: ordered.slice(0, index).filter(l => !l.isOptional),
    toUnlock: ordered.slice(0, index + 1).filter(l => !l.isOptional && !completed[l.id]?.completed).map(l => l.id),
  };
}
