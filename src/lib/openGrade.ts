import { isGradeLocked } from '@/lib/gradePath';

interface Options {
  /** Clasele care au conținut. */
  available: number[];
  /** Elementele rezolvate, de la cel mai recent; cele necunoscute au clasa undefined. */
  recentGrades: (number | undefined)[];
  /** Clasele la care există cel puțin un element rezolvat. */
  doneGrades: Set<number>;
  startGrade: number;
  isTeacher: boolean;
}

/** Singura clasă deschisă la intrare: cea a ultimei lecții sau probleme rezolvate. */
export function gradeToOpen({ available, recentGrades, doneGrades, startGrade, isTeacher }: Options): number | null {
  const usable = available.filter(g => !isGradeLocked(g, startGrade, isTeacher)).sort((a, b) => a - b);
  if (!usable.length) return null;
  const start = usable.includes(startGrade) ? startGrade : null;
  const recent = recentGrades.find((g): g is number => g !== undefined && usable.includes(g));
  const last = recent ?? [...usable].reverse().find(g => doneGrades.has(g));
  // Elevul tocmai a trecut la o clasă mai mare și nu a lucrat încă acolo: alegerea lui e mai nouă.
  if (!isTeacher && start !== null && (last === undefined || last < start) && !doneGrades.has(start)) return start;
  return last ?? start ?? usable[0];
}
