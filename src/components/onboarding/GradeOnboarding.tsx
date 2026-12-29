import { useState, useEffect } from 'react';
import { GraduationCap, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useStudentGrade } from '@/hooks/useStudentGrade';
import { useChapters } from '@/hooks/useChapters';
import { defaultStartGrade, gradeLabel, normalizeGrade, studyGrades } from '@/lib/gradePath';
import { toast } from 'sonner';

export function GradeSelection({ onComplete, compact = false }: { onComplete?: () => void; compact?: boolean }) {
  const settings = useStudentGrade();
  const { data: chapters } = useChapters();
  const available = (chapters ?? []).filter(c => c.lessons.length > 0).map(c => normalizeGrade(c.grade));
  const [study, setStudy] = useState(settings.studyGrade);
  const [start, setStart] = useState(settings.startGrade);
  const [step, setStep] = useState(compact ? 1 : 0);
  useEffect(() => {
    if (settings.data) {
      setStudy(settings.studyGrade);
      setStart(settings.startGrade);
    }
  }, [settings.data]);
  const submit = async () => {
    try {
      await settings.save.mutateAsync({ study, start });
      toast.success('Clasa și punctul de start au fost salvate.');
      onComplete?.();
    } catch { toast.error('Nu am putut salva alegerea. Încearcă din nou.'); }
  };
  return <section className="surface-3d w-full max-w-md rounded-2xl border border-border bg-card p-5 space-y-5">
    <GraduationCap className="h-10 w-10 text-primary" />
    <div><h2 className="text-xl font-bold">{compact ? 'Clasa și parcursul tău' : step === 0 ? 'În ce clasă ești?' : 'De unde vrei să începi?'}</h2>
      <p className="text-sm text-muted-foreground mt-2">Poți schimba alegerea oricând din Cont. Progresul tău se păstrează.</p></div>
    {(compact || step === 0) && <div className="space-y-2">
      <label id="study-grade-label" className="text-sm font-medium">Clasa studiată</label>
      <Select value={String(study)} onValueChange={v => { const g = Number(v) as typeof study; setStudy(g); setStart(defaultStartGrade(g, available)); }}>
        <SelectTrigger aria-labelledby="study-grade-label" className="min-h-14"><SelectValue /></SelectTrigger>
        <SelectContent>{studyGrades.map(g => <SelectItem key={g} value={String(g)}>{gradeLabel(g)}</SelectItem>)}</SelectContent>
      </Select></div>}
    {(compact || step === 1) && <div className="space-y-2">
      <label id="start-grade-label" className="text-sm font-medium">Începe de la</label>
      <Select value={String(start)} onValueChange={v => setStart(Number(v) as typeof start)}>
        <SelectTrigger aria-labelledby="start-grade-label" className="min-h-14"><SelectValue /></SelectTrigger>
        <SelectContent>{studyGrades.filter(g => g <= study).map(g => <SelectItem key={g} value={String(g)}>{gradeLabel(g)}</SelectItem>)}</SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">Clasele fără lecții interactive publicate vor apărea „În pregătire”. Poți începe de la a IX-a între timp.</p>
    </div>}
    {settings.isError && <p role="alert">Nu am putut încărca alegerea salvată.</p>}
    <div className="flex gap-2">
      {!compact && step === 1 && <Button variant="outline" className="min-h-14" onClick={() => setStep(0)}>Înapoi</Button>}
      <Button className="min-h-14 flex-1 gap-2" disabled={settings.isLoading || settings.isError || settings.save.isPending}
        onClick={() => !compact && step === 0 ? setStep(1) : submit()}>
        {settings.save.isPending ? 'Se salvează…' : !compact && step === 0 ? 'Continuă' : 'Salvează parcursul'}<ArrowRight className="h-4 w-4" />
      </Button>
    </div>
  </section>;
}
export default function GradeOnboarding() {
  return <div className="min-h-screen bg-background flex items-center justify-center px-4 pt-[max(2rem,var(--sat))] pb-32"><GradeSelection /></div>;
}
