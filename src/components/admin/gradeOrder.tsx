import { gradeLabel, normalizeGrade } from "@/lib/gradePath";

type WithGrade = { id: string; grade?: number | null };

/** Capitolele în ordinea claselor; în interiorul unei clase, ordinea rămâne cea primită. */
export function sortByGrade<T extends WithGrade>(chapters: T[]): T[] {
  return [...chapters].sort((a, b) => normalizeGrade(a.grade) - normalizeGrade(b.grade));
}

/** Mutarea prin tragere are sens numai între capitole din aceeași clasă. */
export function sameGrade(a?: WithGrade, b?: WithGrade) {
  return !!a && !!b && normalizeGrade(a.grade) === normalizeGrade(b.grade);
}

/** Titlul clasei, afișat numai înaintea primului ei capitol dintr-o listă ordonată cu sortByGrade. */
export function GradeHeading({ chapters, index }: { chapters: WithGrade[]; index: number }) {
  const grade = normalizeGrade(chapters[index].grade);
  if (index > 0 && sameGrade(chapters[index - 1], chapters[index])) return null;
  const count = chapters.filter((c) => normalizeGrade(c.grade) === grade).length;
  return (
    <div className={`flex items-baseline gap-2 pl-7 ${index > 0 ? "pt-5" : "pt-1"}`}>
      <h2 className="text-base font-bold text-foreground">{gradeLabel(grade)}</h2>
      <span className="text-xs text-muted-foreground">{count === 1 ? "un capitol" : `${count} capitole`}</span>
    </div>
  );
}
