import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { gradeLabel, studyGrades } from '@/lib/gradePath';
export default function GradePicker({ value, onChange }: { value: number; onChange: (grade: number) => void }) {
  return <Select value={String(value)} onValueChange={v => onChange(Number(v))}>
    <SelectTrigger aria-label="Clasa capitolului" className="min-h-12"><SelectValue /></SelectTrigger>
    <SelectContent>{studyGrades.map(g => <SelectItem key={g} value={String(g)}>{gradeLabel(g)}</SelectItem>)}</SelectContent>
  </Select>;
}
