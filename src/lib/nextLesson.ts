import { chapterProgressLock, chaptersForGrade, normalizeGrade } from '@/lib/gradePath';

interface L { id: string; title: string; isOptional?: boolean }
interface C<T extends L> { id: string; grade?: number; lessons: T[] }
type Done = Record<string, { completed?: boolean } | undefined>;
type Flags = Record<string, true> | undefined;

/** Lecția e deschisă dacă toate cele obligatorii dinaintea ei sunt gata (sau e opțională / deblocată prin provocare). */
function isOpen<T extends L>(lessons: T[], index: number, completed: Done, skipUnlocked: Flags) {
  const lesson = lessons[index];
  return !!lesson.isOptional || !!skipUnlocked?.[lesson.id] ||
    lessons.slice(0, index).every(l => l.isOptional || !!completed[l.id]?.completed);
}

/** Lecția de pe cardul „Continuă”: din cel mai avansat capitol început, altfel prima disponibilă. */
export function lessonToContinue<T extends L, K extends C<T>>(
  chapters: K[], startGrade: number, completed: Done, started?: Flags, skipUnlocked?: Flags,
): { chapter: K; lesson: T; index: number } | null {
  let first: { chapter: K; lesson: T; index: number } | null = null;
  let advanced: typeof first = null;
  const done = completed as Record<string, { completed?: boolean }>;
  for (const chapter of chaptersForGrade(chapters, startGrade)) {
    const begun = chapter.lessons.some(l => completed[l.id]?.completed || started?.[l.id] || skipUnlocked?.[l.id]);
    if (!begun && chapterProgressLock(chapters, chapter, done, startGrade, false)) continue;
    const index = chapter.lessons.findIndex((l, i) =>
      !l.isOptional && !completed[l.id]?.completed && isOpen(chapter.lessons, i, completed, skipUnlocked));
    if (index < 0) continue;
    const found = { chapter, lesson: chapter.lessons[index], index };
    first ??= found;
    if (begun) advanced = found;
  }
  return advanced ?? first;
}

/** Lecția care urmează în același capitol, doar dacă elevul are voie să o deschidă. */
export function nextLessonInChapter<T extends L>(
  chapter: C<T>, lessonId: string, completed: Done, startGrade: number, teacher: boolean, skipUnlocked?: Flags,
): T | null {
  const index = chapter.lessons.findIndex(l => l.id === lessonId) + 1;
  if (index <= 0 || index >= chapter.lessons.length) return null;
  const free = teacher || normalizeGrade(chapter.grade) < startGrade;
  const now = { ...completed, [lessonId]: { completed: true } };
  return free || isOpen(chapter.lessons, index, now, skipUnlocked) ? chapter.lessons[index] : null;
}

/** „o lecție”, „3 lecții”, „20 de lecții”. */
export function lessonCount(n: number) {
  if (n === 1) return 'o lecție';
  const rest = n % 100;
  return `${n} ${n !== 0 && (rest === 0 || rest >= 20) ? 'de ' : ''}lecții`;
}
