export const studyGrades = [9, 10, 11, 12] as const;
export type StudyGrade = typeof studyGrades[number];
export const learningTracks = [
  { id: 'clasa-9', grade: 9, label: 'Clasa a IX-a' },
  { id: 'clasa-10', grade: 10, label: 'Clasa a X-a' },
  { id: 'clasa-11', grade: 11, label: 'Clasa a XI-a' },
  { id: 'clasa-12', grade: 12, label: 'Clasa a XII-a' },
  { id: 'bac', grade: null, label: 'Pregătire Bac' },
  { id: 'admitere', grade: null, label: 'Pregătire Admitere' },
] as const;
export function normalizeGrade(grade?: number | null): StudyGrade {
  return studyGrades.includes(grade as StudyGrade) ? grade as StudyGrade : 9;
}
export function gradeLabel(grade: number) {
  return learningTracks.find(t => t.grade === grade)?.label ?? 'Clasa a IX-a';
}
export function isGradeLocked(grade: number, startGrade: number, isTeacher: boolean) {
  return !isTeacher && grade > startGrade;
}
export function isGradeOpen(grade: number, startGrade: number, isTeacher: boolean) {
  return isTeacher || grade === startGrade;
}
export function isGradeMinimized(grade: number, startGrade: number, isTeacher: boolean) {
  return !isTeacher && grade < startGrade;
}
export function chaptersForGrade<T extends { grade?: number }>(chapters: T[], grade: number): T[] {
  return chapters.filter(c => normalizeGrade(c.grade) === grade);
}
export function validGradePath(study: number, start: number) {
  return studyGrades.includes(study as StudyGrade) && studyGrades.includes(start as StudyGrade) && start <= study;
}
/** Cea mai apropiată clasă cu lecții publicate, cel mult cea studiată. */
export function defaultStartGrade(study: StudyGrade, available: number[]): StudyGrade {
  return [...studyGrades].reverse().find(g => g <= study && available.includes(g)) ?? 9;
}
export function chapterProgressLock<T extends { grade?: number; lessons: { id: string; title: string }[] }>(
  chapters: T[], chapter: T, completed: Record<string, { completed?: boolean }>, start: number, teacher: boolean,
  skipUnlocked?: Record<string, true>,
) {
  // Provocarea de skip trecută deschide și capitolul, nu numai lecțiile din el.
  if (skipUnlocked && chapter.lessons.some(l => skipUnlocked[l.id])) return null;
  if (teacher || normalizeGrade(chapter.grade) < start) return null;
  const group = chaptersForGrade(chapters, normalizeGrade(chapter.grade));
  const index = group.indexOf(chapter);
  if (index <= 0) return null;
  const previous = group[index - 1];
  const lessons = previous.lessons.filter(l => !l.title.startsWith('Practică:'));
  const done = lessons.filter(l => completed[l.id]?.completed).length;
  const required = Math.ceil(lessons.length * .5);
  return done < required ? { previous, done, required, total: lessons.length } : null;
}
