import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Shuffle, Save, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useTandemOverview, useTandemTeacherActions } from "@/hooks/useTandem";
import { TANDEM_MODE_LABEL, splitIntoTeams, validateManualTeams, groupByTeamNumber } from "@/lib/tandemTeams";

const errMsg = (e: unknown) => (e as { message?: string })?.message || "A apărut o eroare.";

interface Props { challengeId: string | null; title: string; onClose: () => void }

/** Profesorul vede echipele, le reface aleator sau le formează manual și citește codul comun. */
const TandemTeamsDialog = ({ challengeId, title, onClose }: Props) => {
  const { data, isLoading, error } = useTandemOverview(challengeId);
  const { random, setTeams } = useTandemTeacherActions(challengeId ?? "");
  const [editing, setEditing] = useState(false);
  const [assign, setAssign] = useState<Record<string, number | null>>({});
  const [openCode, setOpenCode] = useState<string | null>(null);

  const nameOf = useMemo(() => new Map((data?.students ?? []).map((s) => [s.id, s.name])), [data]);
  const anySolved = !!data?.teams.some((t) => t.solved_at);

  useEffect(() => {
    if (!data) return;
    const a: Record<string, number | null> = {};
    data.students.forEach((s) => { a[s.id] = null; });
    data.teams.forEach((t, i) => t.members.forEach((m) => { a[m] = i + 1; }));
    setAssign(a);
  }, [data]);

  const teamCount = Math.max(1, Math.ceil((data?.students.length ?? 0) / 2));

  const saveManual = () => {
    const teams = groupByTeamNumber(assign);
    const err = validateManualTeams(teams, data?.students.map((s) => s.id) ?? []);
    if (err) { toast.error(err); return; }
    setTeams.mutate(teams, { onSuccess: () => { toast.success("Echipe salvate"); setEditing(false); }, onError: (e) => toast.error(errMsg(e)) });
  };

  const autofill = () => {
    const teams = splitIntoTeams((data?.students ?? []).map((s) => s.id));
    const a: Record<string, number | null> = {};
    (data?.students ?? []).forEach((s) => { a[s.id] = null; });
    teams.forEach((t, i) => t.forEach((id) => { a[id] = i + 1; }));
    setAssign(a);
  };

  return (
    <Dialog open={!!challengeId} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>🤝 Echipe · {title}</DialogTitle>
          <DialogDescription>{data ? TANDEM_MODE_LABEL[data.mode] : ""}</DialogDescription>
        </DialogHeader>
        {isLoading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
        {error && <p className="text-sm text-destructive">{errMsg(error)}</p>}
        {data && !editing && (
          <div className="space-y-3">
            {data.teams.length === 0 && <p className="text-sm text-muted-foreground">Nu există încă echipe.{data.mode === "random" ? " Se formează la prima deschidere după publicare, sau le poți forma acum." : ""}</p>}
            {data.teams.map((t, i) => (
              <div key={t.id} className="rounded-lg border border-border p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-muted-foreground">Echipa {i + 1}</span>
                  {t.solved_at && <span className="text-xs text-primary flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Rezolvată</span>}
                </div>
                <p className="text-sm text-foreground">{t.members.map((m) => nameOf.get(m) ?? "Elev").join(" · ")}</p>
                <Button variant="outline" size="sm" className="h-10" onClick={() => setOpenCode(openCode === t.id ? null : t.id)}>
                  {openCode === t.id ? "Ascunde codul" : "Vezi codul comun"}
                </Button>
                {openCode === t.id && (
                  <pre className="bg-muted/50 p-3 rounded-md font-mono text-xs whitespace-pre-wrap text-foreground max-h-64 overflow-auto">{t.code_text || "(încă nu au scris nimic)"}</pre>
                )}
              </div>
            ))}
            {(() => {
              const inTeam = new Set(data.teams.flatMap((t) => t.members));
              const free = data.students.filter((s) => !inTeam.has(s.id));
              return free.length > 0 ? <p className="text-xs text-muted-foreground">Fără echipă: {free.map((s) => s.name).join(", ")}</p> : null;
            })()}
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <Button variant="outline" className="h-12 flex-1 gap-2" disabled={anySolved || random.isPending}
                onClick={() => random.mutate(undefined, { onSuccess: () => toast.success("Echipe refăcute aleator"), onError: (e) => toast.error(errMsg(e)) })}>
                <Shuffle className="h-4 w-4" /> Distribuie aleator
              </Button>
              <Button className="h-12 flex-1" disabled={anySolved} onClick={() => setEditing(true)}>Formează manual</Button>
            </div>
            {anySolved && <p className="text-[11px] text-muted-foreground">O echipă a rezolvat deja problema, așa că echipele nu se mai pot schimba.</p>}
          </div>
        )}
        {data && editing && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Alege echipa pentru fiecare elev (minim 2 elevi pe echipă).</p>
            <Button variant="outline" size="sm" className="h-10 gap-1" onClick={autofill}><Shuffle className="h-4 w-4" /> Completează aleator</Button>
            <div className="space-y-1.5">
              {data.students.map((s) => (
                <div key={s.id} className="flex items-center gap-2">
                  <span className="flex-1 text-sm text-foreground truncate">{s.name}</span>
                  <select aria-label={`Echipa pentru ${s.name}`} value={assign[s.id] ?? ""}
                    onChange={(e) => setAssign((a) => ({ ...a, [s.id]: e.target.value ? Number(e.target.value) : null }))}
                    className="h-11 rounded-md border border-input bg-background px-2 text-sm text-foreground">
                    <option value="">Fără echipă</option>
                    {Array.from({ length: teamCount }, (_, i) => <option key={i} value={i + 1}>Echipa {i + 1}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="h-12 flex-1" onClick={() => setEditing(false)}>Renunță</Button>
              <Button className="h-12 flex-1 gap-2" disabled={setTeams.isPending} onClick={saveManual}><Save className="h-4 w-4" /> Salvează echipele</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default TandemTeamsDialog;
