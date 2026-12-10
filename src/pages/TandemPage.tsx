import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Play, CheckCircle2, XCircle, Users, UserPlus, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import RichContent from "@/components/RichContent";
import LoadingScreen from "@/components/states/LoadingScreen";
import TandemCodeEditor from "@/components/tandem/TandemCodeEditor";
import { useProblems } from "@/hooks/useProblems";
import { usePyodide, isTimeoutError, SKIPPED_AFTER_TIMEOUT_MESSAGE, type TestResult } from "@/hooks/usePyodide";
import { useProgress } from "@/hooks/useProgress";
import { useTandemState, useTandemInvite, useTandemRespond } from "@/hooks/useTandem";
import { rotationTurn } from "@/lib/tandemTeams";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const errMsg = (e: unknown) => (e as { message?: string })?.message || "A apărut o eroare.";

const TandemPage = () => {
  const { challengeId } = useParams();
  const navigate = useNavigate();
  const { data: state, isLoading, error, refetch } = useTandemState(challengeId);
  const { data: problemsData, isLoading: problemsLoading } = useProblems();
  const { loading: pyLoading, running, runCode } = usePyodide();
  const { progress, completeLesson, recordActivity } = useProgress();
  const invite = useTandemInvite(challengeId ?? "");
  const respond = useTandemRespond(challengeId ?? "");
  const [code, setCode] = useState("");
  const [peers, setPeers] = useState<string[]>([]);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const sendSolved = useRef<() => void>(() => {});
  const awardedRef = useRef(false);
  const [clientNow, setClientNow] = useState(() => Date.now());
  const rotation = state?.rotation_minutes ?? null;
  useEffect(() => {
    if (!rotation) return;
    const t = setInterval(() => setClientNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [rotation]);
  // Diferența dintre ceasul serverului și al dispozitivului, ca rândul să fie același pe ambele telefoane.
  const offset = useMemo(() => (state?.server_now ? new Date(state.server_now).getTime() - Date.now() : 0), [state?.server_now]);

  const problem = problemsData?.problems.find((p) => p.id === state?.problem_id);
  const itemKey = problem ? `problem-${problem.id}` : "";
  const alreadyDone = !!(itemKey && progress.completedLessons[itemKey]?.completed);

  const award = useCallback(() => {
    if (!problem || awardedRef.current || alreadyDone) return;
    awardedRef.current = true;
    recordActivity();
    completeLesson(itemKey, problem.xpReward, 100);
    toast.success(`Echipa voastră a rezolvat problema! +${problem.xpReward} XP 🎉`);
  }, [problem, alreadyDone, recordActivity, completeLesson, itemKey]);

  // Partenerul a rezolvat cât timp eram plecat
  useEffect(() => {
    if (state?.team?.solved_at && problem) award();
  }, [state?.team?.solved_at, problem, award]);

  if (isLoading || problemsLoading) return <LoadingScreen />;
  if (error || !state) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-muted-foreground">{errMsg(error) || "Provocarea nu este disponibilă."}</p>
        <Button variant="outline" onClick={() => navigate(-1)}>Înapoi</Button>
      </div>
    );
  }

  const team = state.team;
  const meIndex = team ? Math.max(0, team.members.findIndex((m) => m.id === state.me)) : 0;
  const myName = team?.members.find((m) => m.id === state.me)?.name ?? "Eu";
  const partners = team?.members.filter((m) => m.id !== state.me) ?? [];
  const turn = rotation && team?.created_at && !team.solved_at
    ? rotationTurn(new Date(team.created_at).getTime(), clientNow + offset, rotation, team.members.length) : null;
  const driver = turn ? team!.members[turn.driverIndex] : null;
  const iAmDriver = !turn || driver?.id === state.me;
  const clock = turn ? `${Math.floor(turn.remainingMs / 60000)}:${String(Math.floor((turn.remainingMs % 60000) / 1000)).padStart(2, "0")}` : "";

  const handleRun = async () => {
    if (!problem || !team) return;
    if (!code.trim()) { toast.error("Scrieți cod înainte de a verifica!"); return; }
    const res = await runCode(code, problem.testCases);
    setResults(res);
    const passed = res.filter((r) => r.passed).length;
    if (passed === res.length && res.length > 0) {
      await supabase.rpc("tandem_mark_solved", { _team_id: team.id });
      sendSolved.current();
      if (alreadyDone) toast.success("Toate testele au trecut! ✅");
      else award();
    } else {
      toast.error(`${passed}/${res.length} teste trecute`);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-[calc(var(--sab)+16px)]">
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border pt-[var(--sat)]">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => navigate(-1)} className="active:scale-90 transition-transform" aria-label="Înapoi">
            <ArrowLeft className="h-6 w-6 text-foreground" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold text-foreground truncate">{problem?.title ?? "Provocare"}</h1>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-[10px] border-accent/40 text-accent gap-1"><Users className="h-3 w-3" /> În tandem</Badge>
              {problem && <span className="text-xs text-muted-foreground">{problem.xpReward} XP fiecare</span>}
              {(alreadyDone || team?.solved_at) && <span className="text-xs text-primary">✓ Rezolvată</span>}
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4 max-w-3xl mx-auto">
        {problem && (
          <Card className="border-border"><CardContent className="p-4 text-sm text-foreground"><RichContent>{problem.description}</RichContent></CardContent></Card>
        )}

        {!team && state.mode === "student_choice" && (
          <div className="space-y-4">
            {(state.incoming?.length ?? 0) > 0 && (
              <Card className="border-primary/40 bg-primary/5">
                <CardContent className="p-4 space-y-3">
                  <h2 className="font-semibold text-foreground">Invitații primite</h2>
                  {state.incoming!.map((inv) => (
                    <div key={inv.id} className="flex items-center gap-2">
                      <span className="flex-1 text-sm text-foreground">{inv.name}</span>
                      <Button size="sm" className="h-11 gap-1" disabled={respond.isPending}
                        onClick={() => respond.mutate({ inviteId: inv.id, accept: true }, { onError: (e) => toast.error(errMsg(e)) })}>
                        <Check className="h-4 w-4" /> Acceptă
                      </Button>
                      <Button size="sm" variant="outline" className="h-11" aria-label="Refuză" disabled={respond.isPending}
                        onClick={() => respond.mutate({ inviteId: inv.id, accept: false })}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
            <Card className="border-border">
              <CardContent className="p-4 space-y-3">
                <h2 className="font-semibold text-foreground">Alege partener</h2>
                <p className="text-xs text-muted-foreground">Trimite o invitație unui coleg. Când acceptă, veți scrie același cod.</p>
                {(state.available?.length ?? 0) === 0 && <p className="text-sm text-muted-foreground">Toți colegii au deja echipă. Roagă profesorul să te adauge într-o echipă.</p>}
                {state.available?.map((s) => {
                  const sent = state.outgoing?.includes(s.id);
                  return (
                    <div key={s.id} className="flex items-center gap-2">
                      <span className="flex-1 text-sm text-foreground">{s.name}</span>
                      <Button size="sm" variant={sent ? "outline" : "default"} className="h-11 gap-1" disabled={sent || invite.isPending}
                        onClick={() => invite.mutate(s.id, { onSuccess: () => toast.success("Invitație trimisă"), onError: (e) => toast.error(errMsg(e)) })}>
                        <UserPlus className="h-4 w-4" /> {sent ? "Trimisă" : "Invită"}
                      </Button>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        )}

        {!team && state.mode !== "student_choice" && (
          <Card className="border-border"><CardContent className="p-4 text-sm text-muted-foreground">
            Profesorul nu te-a pus încă într-o echipă. Revino puțin mai târziu.
            <Button variant="outline" className="mt-3 w-full h-12" onClick={() => refetch()}>Verifică din nou</Button>
          </CardContent></Card>
        )}

        {team && (
          <>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Echipa ta:</span>
              {partners.map((p) => (
                <Badge key={p.id} variant="outline" className="gap-1">
                  <span className={`h-2 w-2 rounded-full ${peers.includes(p.name) ? "bg-primary" : "bg-muted-foreground/40"}`} />
                  {p.name} {peers.includes(p.name) ? "· online" : "· offline"}
                </Badge>
              ))}
            </div>
            {turn && (
              <div role="status" className={`rounded-lg border p-3 text-sm ${iAmDriver ? "border-primary/40 bg-primary/10 text-primary" : "border-accent/40 bg-accent/10 text-accent"}`}>
                {iAmDriver
                  ? <>⌨️ <b>Ești la tastatură.</b> Rândul trece la partener în <span className="font-mono">{clock}</span>.</>
                  : <>👀 <b>Scrie {driver?.name}.</b> Urmărește și ghidează-l; rândul tău vine în <span className="font-mono">{clock}</span>.</>}
              </div>
            )}
            <TandemCodeEditor
              readOnly={!iAmDriver}
              teamId={team.id}
              initialState={team.ydoc_state}
              userName={myName}
              userIndex={meIndex}
              onCodeChange={setCode}
              onPeersChange={setPeers}
              onSolvedBroadcast={award}
              registerSolvedSender={(fn) => { sendSolved.current = fn; }}
            />
            <p className="text-[11px] text-muted-foreground">Sfat: împărțiți munca – de exemplu, unul scrie o funcție, celălalt pe următoarea. Codul se salvează automat.</p>
            <Button onClick={handleRun} disabled={running || pyLoading || !problem} className="w-full gap-2" size="lg">
              {pyLoading ? (<><Loader2 className="h-4 w-4 animate-spin" /> Se încarcă Python...</>) :
                running ? (<><Loader2 className="h-4 w-4 animate-spin" /> Se rulează...</>) :
                (<><Play className="h-4 w-4" /> Rulează teste</>)}
            </Button>
            {results && (
              <div className="space-y-2">
                {results.map((r, i) => (
                  <Card key={i} className={`border ${r.passed ? "border-primary/30 bg-primary/5" : "border-destructive/30 bg-destructive/5"}`}>
                    <CardContent className="p-3 space-y-1">
                      <div className="flex items-center gap-2">
                        {r.passed ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <XCircle className="h-4 w-4 text-destructive" />}
                        <span className="text-sm font-medium text-foreground">Test {i + 1} {r.hidden ? "(ascuns)" : ""}</span>
                      </div>
                      {r.hidden && !r.passed && r.error && (
                        <p className="pl-6 text-xs font-mono text-destructive">
                          {isTimeoutError(r.error) || r.error === SKIPPED_AFTER_TIMEOUT_MESSAGE ? r.error : "Eroare la rulare"}
                        </p>
                      )}
                      {!r.hidden && (
                        <div className="pl-6 space-y-1 text-xs font-mono">
                          {r.input && <p className="text-muted-foreground">Intrare: {r.input.replace(/\n/g, " ↵ ")}</p>}
                          {r.expectedOutput && <p className="text-muted-foreground">Așteptat: {r.expectedOutput}</p>}
                          {!r.passed && r.error && <p className="text-destructive">Eroare: {r.error}</p>}
                          {!r.passed && !r.error && <p className="text-destructive">Primit: {r.actualOutput || "(gol)"}</p>}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TandemPage;
