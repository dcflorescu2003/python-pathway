import type { ReactNode } from 'react';
import { learningTracks, isGradeLocked } from '@/lib/gradePath';
import { useOpenGrade } from '@/hooks/useOpenGrade';
import { useStudentGrade } from '@/hooks/useStudentGrade';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

export default function GradeSections({ availableGrades, children }: {
  availableGrades: number[]; children: (grade: number) => ReactNode;
}) {
  const settings = useStudentGrade();
  const openGrade = useOpenGrade(availableGrades);
  const tracks = [...learningTracks].sort((a, b) => {
    if (settings.isTeacher) return 0;
    return Number(b.grade === settings.startGrade) - Number(a.grade === settings.startGrade);
  });
  return <div className="space-y-4">
    <div className="rounded-xl border border-border bg-card/50 px-4 py-2 flex items-center justify-between gap-3">
      <div><p className="font-bold">{settings.isTeacher ? 'Toate clasele · Profesor' : learningTracks.find(t => t.grade === settings.studyGrade)?.label}</p>
        <p className="text-sm text-muted-foreground">{settings.isTeacher ? 'Consultă lecțiile din fiecare clasă.' : `Începi de la ${learningTracks.find(t => t.grade === settings.startGrade)?.label.replace('Clasa', 'clasa')}`}</p></div>
      {!settings.isTeacher && <Link className="min-h-12 inline-flex items-center text-primary text-sm font-medium" to="/auth?tab=profile">Schimbă</Link>}
    </div>
    {tracks.map(track => {
      const available = track.grade !== null && availableGrades.includes(track.grade);
      const locked = track.grade !== null && isGradeLocked(track.grade, settings.startGrade, settings.isTeacher);
      if (!available || locked) return <section key={track.id} className="rounded-xl border border-border bg-card/50 p-4">
        <h2 className="font-bold">{track.label}</h2><p className="text-sm text-muted-foreground mt-1">{!available ? 'În pregătire' : 'Alege această clasă din Cont pentru a începe.'}</p>
      </section>;
      return <details key={`${track.id}-${openGrade}`} name="clase" open={track.grade === openGrade} className="group/grade rounded-2xl border border-border bg-card/30">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between p-4 font-bold [&::-webkit-details-marker]:hidden">{track.label}{track.grade! < settings.startGrade && !settings.isTeacher ? ' · Recapitulează' : ''}<ChevronDown className="h-5 w-5 text-muted-foreground transition-transform group-open/grade:rotate-180" /></summary>
        <div className="p-3 pt-0 space-y-3">{children(track.grade!)}</div>
      </details>;
    })}
  </div>;
}
