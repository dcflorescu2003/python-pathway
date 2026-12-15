import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useChapters } from "@/hooks/useChapters";
import { useProblems } from "@/hooks/useProblems";
import { useCreateChallenge, useSaveChallengeGroup } from "@/hooks/useTeacher";
import { isScheduled, isDueBeforePublish, formatPublishAt, toLocalPublishInput, type ChallengeGroup, type GroupableChallenge } from "@/lib/challengeGroups";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Code, Check, ChevronDown, ChevronRight, Eye } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Exercise } from "@/hooks/useChapters";
import type { Problem } from "@/hooks/useProblems";
import RichContent from "@/components/RichContent";
import { Switch } from "@/components/ui/switch";
import { useSubscription } from "@/hooks/useSubscription";
import { TANDEM_MODE_LABEL, TANDEM_ROTATION_OPTIONS, type TandemMode, type TandemRotation } from "@/lib/tandemTeams";

export const ProblemPreview = ({ problem, full = false }: { problem: Problem; full?: boolean }) => {
  const visibleTests = problem.testCases.filter((t) => !t.hidden);
  const hiddenCount = problem.testCases.length - visibleTests.length;
  const example = visibleTests[0];
  return (
    <div className="ml-6 px-3 py-2 bg-muted/50 rounded-md text-xs text-muted-foreground space-y-1.5">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-semibold uppercase">
          {problem.difficulty}
        </span>
        <span className="text-[10px]">{problem.xpReward} XP</span>
        <span className="text-[10px]">
          {problem.testCases.length} test{problem.testCases.length === 1 ? "" : "e"}
          {hiddenCount > 0 ? `, ${hiddenCount} ascuns${hiddenCount === 1 ? "" : "e"}` : ""}
        </span>
      </div>
      {problem.description && (
        <p className={`text-foreground/80 ${full ? "" : "line-clamp-3"} whitespace-pre-wrap`}>{problem.description}</p>
      )}
      {example && (
        <div className="font-mono text-[11px] bg-background/50 rounded p-1.5 space-y-0.5">
          <div><span className="text-muted-foreground">in:</span> {example.input || "(gol)"}</div>
          <div><span className="text-muted-foreground">out:</span> {example.expectedOutput}</div>
        </div>
      )}
      {problem.hint && (
        <p className="italic text-[11px]">💡 {problem.hint}</p>
      )}
    </div>
  );
};

interface ChallengeAssignerProps {
  classId: string;
  existingChallengeIds: string[];
  onClose: () => void;
  editingGroup?: ChallengeGroup<GroupableChallenge & { item_type: string; item_id: string; tandem_enabled?: boolean; tandem_mode?: string | null; tandem_rotation_minutes?: number | null }>;
}

const ExercisePreview = ({ exercise }: { exercise: Exercise }) => {
  const prompt = exercise.question || (exercise as any).statement;
  const code = exercise.codeTemplate;
  return (
    <div className="ml-6 px-3 py-2 bg-muted/50 rounded-md text-xs text-muted-foreground space-y-1">
      {prompt && <RichContent className="font-medium text-foreground text-xs">{prompt}</RichContent>}
      {code && (
        <pre className="bg-background/60 border border-border/50 rounded p-2 font-mono text-[11px] text-foreground whitespace-pre-wrap">
          {code}
        </pre>
      )}
      {exercise.type === "quiz" && exercise.options && (
        <div className="mt-1 space-y-0.5">
          {exercise.options.map((opt) => (
            <div key={opt.id} className="pl-2">
              <span className="font-semibold">{opt.id?.toUpperCase?.() || "•"})</span> {opt.text}
            </div>
          ))}
        </div>
      )}
      {exercise.type === "truefalse" && (
        <div className="mt-1">Tip: Adevărat / Fals</div>
      )}
      {exercise.type === "fill" && (
        <div className="mt-1">Tip: Completează spațiile</div>
      )}
      {exercise.type === "order" && exercise.lines && (
        <div className="mt-1">Tip: Ordonează ({exercise.lines.length} linii)</div>
      )}
      {exercise.type === "match" && exercise.pairs && (
        <div className="mt-1">Tip: Potrivire ({exercise.pairs.length} perechi)</div>
      )}
    </div>
  );
};

const ChallengeAssigner = ({ classId, existingChallengeIds, onClose, editingGroup }: ChallengeAssignerProps) => {
  const { data: chapters = [] } = useChapters();
  const { data: problemsData } = useProblems();
  const problemChapters = problemsData?.problemChapters ?? [];
  const allProblems = problemsData?.problems ?? [];
  const createChallenge = useCreateChallenge();
  const saveGroup = useSaveChallengeGroup();
  const saving = createChallenge.isPending || saveGroup.isPending;
  const [dueDate, setDueDate] = useState<string>(editingGroup?.due_date ?? "");
  const [publishAtLocal, setPublishAtLocal] = useState<string>(toLocalPublishInput(editingGroup?.is_draft ? editingGroup.draft_publish_at : editingGroup?.publish_at));
  const [selected, setSelected] = useState<{ type: string; id: string }[]>(editingGroup?.items.map((item) => ({ type: item.item_type, id: item.item_id })) ?? []);
  const [expandedChapter, setExpandedChapter] = useState<string | null>(null);
  const [expandedLesson, setExpandedLesson] = useState<string | null>(null);
  const [previewLesson, setPreviewLesson] = useState<string | null>(null);
  const [previewProblem, setPreviewProblem] = useState<string | null>(null);
  const [expandedProblemChapter, setExpandedProblemChapter] = useState<string | null>(null);
  const [groupTitle, setGroupTitle] = useState(editingGroup?.items[0]?.group_title ?? "");
  const { isTeacherPremium } = useSubscription();
  const tandemItem = editingGroup?.items.find((item) => item.tandem_enabled);
  const [tandemOn, setTandemOn] = useState(!!tandemItem);
  const [tandemMode, setTandemMode] = useState<TandemMode>((tandemItem?.tandem_mode as TandemMode) ?? "student_choice");
  const [tandemRotation, setTandemRotation] = useState<TandemRotation>((tandemItem?.tandem_rotation_minutes as TandemRotation) ?? null);
  const hasProblemSelected = selected.some((s) => s.type === "problem");

  const toggle = (type: string, id: string) => {
    setSelected((prev) => {
      const exists = prev.find((s) => s.type === type && s.id === id);
      if (exists) return prev.filter((s) => !(s.type === type && s.id === id));
      return [...prev, { type, id }];
    });
  };

  const isSelected = (type: string, id: string) => selected.some((s) => s.type === type && s.id === id);
  const isExisting = (id: string) => existingChallengeIds.includes(id);

  const handleAssign = async (draft = false) => {
    if (selected.length === 0) return;
    const publishAt = publishAtLocal ? new Date(publishAtLocal).toISOString() : null;
    const scheduled = isScheduled(publishAt);
    if (!draft && isDueBeforePublish(dueDate, publishAt ?? new Date().toISOString())) {
      toast.error("Termenul limită nu poate fi înaintea datei de publicare.");
      return;
    }
    try {
      if (editingGroup) {
        await saveGroup.mutateAsync({
          _class_id: classId, _ids: editingGroup.items.map((item) => item.id),
          _items: selected.map((s) => ({ item_type: s.type, item_id: s.id })),
          _title: groupTitle.trim(), _due_date: dueDate || null, _publish_at: publishAt,
          _is_draft: draft, _tandem_enabled: tandemOn, _tandem_mode: tandemOn ? tandemMode : null,
          _rotation: tandemOn ? tandemRotation : null,
        });
      } else await createChallenge.mutateAsync(
        (() => {
          const group_id = crypto.randomUUID();
          const group_title = groupTitle.trim() || null;
          return selected.map((s, i) => ({ class_id: classId, item_type: s.type, item_id: s.id, sort_order: i, due_date: dueDate || null, group_id, group_title, is_draft: draft, draft_publish_at: draft ? publishAt : null, ...(publishAt ? { publish_at: publishAt } : {}), ...(tandemOn && isTeacherPremium && s.type === "problem" ? { tandem_enabled: true, tandem_mode: tandemMode, tandem_rotation_minutes: tandemRotation } : {}) }));
        })()
      );

      if (!draft && !scheduled && (!editingGroup || editingGroup.is_draft)) try {
        const { data: members } = await supabase
          .from("class_members")
          .select("student_id")
          .eq("class_id", classId);

        if (members && members.length > 0) {
          const studentIds = members.map((m) => m.student_id);

          const notifTitle = "📚 Provocare nouă!";
          const notifBody = `Ai primit ${selected.length} provocar${selected.length === 1 ? "e" : "i"} noi de la profesor!`;
          await supabase.from("notifications").insert(
            studentIds.map((sid) => ({ user_id: sid, title: notifTitle, body: notifBody, link: "/problems" }))
          );

          try {
            await supabase.functions.invoke("send-push", {
              body: { student_ids: studentIds, title: notifTitle, body: notifBody },
            });
          } catch (pushErr) {
            console.error("Push notification error:", pushErr);
          }
        }
      } catch (notifErr) {
        console.error("Notification error:", notifErr);
      }

      toast.success(draft ? "Draft salvat. Elevii nu îl văd." : editingGroup && !editingGroup.is_draft ? "Provocare actualizată!" : scheduled && publishAt ? `Provocare programată pentru ${formatPublishAt(publishAt)}` : `${selected.length} provocări atribuite!`);
      onClose();
    } catch (error) {
      toast.error((error as { message?: string }).message || "Eroare la salvarea provocării.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-foreground">{editingGroup ? "Editează provocarea" : "Atribuie provocări"}</h3>
        <span className="text-sm text-muted-foreground">{selected.length} selectate</span>
      </div>

      {editingGroup && <p className="text-xs text-muted-foreground">Progresul existent se păstrează. Itemii cu progres sau echipe tandem nu pot fi eliminați; modul tandem nu poate fi schimbat după formarea echipelor.</p>}

      <Tabs defaultValue="lessons">
        <TabsList className="w-full">
          <TabsTrigger value="lessons" className="flex-1 gap-1">
            <BookOpen className="h-3.5 w-3.5" /> Lecții
          </TabsTrigger>
          <TabsTrigger value="problems" className="flex-1 gap-1">
            <Code className="h-3.5 w-3.5" /> Probleme
          </TabsTrigger>
        </TabsList>

        <TabsContent value="lessons" className="max-h-80 overflow-y-auto space-y-1 mt-2">
          {chapters.map((ch) => {
            const isChExpanded = expandedChapter === ch.id;
            return (
              <div key={ch.id}>
                <button
                  onClick={() => setExpandedChapter(isChExpanded ? null : ch.id)}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-foreground hover:bg-secondary flex items-center gap-2"
                >
                  {isChExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                  {ch.icon} {ch.title}
                </button>
                {isChExpanded && (
                  <div className="ml-2 space-y-1 mt-1">
                    {ch.lessons.map((lesson) => {
                      const already = isExisting(lesson.id);
                      const sel = isSelected("lesson", lesson.id);
                      const isPreviewing = previewLesson === lesson.id;
                      return (
                        <div key={lesson.id}>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => !already && toggle("lesson", lesson.id)}
                              disabled={already}
                              className={`flex-1 text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between ${
                                already
                                  ? "opacity-40 cursor-not-allowed bg-muted"
                                  : sel
                                  ? "bg-primary/10 text-primary border border-primary/30"
                                  : "hover:bg-secondary"
                              }`}
                            >
                              <span>{lesson.title}</span>
                              {(sel || already) && <Check className="h-4 w-4" />}
                            </button>
                            <button
                              onClick={() => setPreviewLesson(isPreviewing ? null : lesson.id)}
                              className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-primary shrink-0"
                              title="Previzualizare"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          {isPreviewing && lesson.exercises.length > 0 && (
                            <div className="space-y-1 mt-1 mb-2">
                              {lesson.exercises.map((ex) => (
                                <ExercisePreview key={ex.id} exercise={ex} />
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </TabsContent>

        <TabsContent value="problems" className="max-h-80 overflow-y-auto space-y-1 mt-2">
          {problemChapters.map((ch) => {
            const isChExpanded = expandedProblemChapter === ch.id;
            const chapterProblems = allProblems.filter((p) => p.chapter === ch.id);
            return (
              <div key={ch.id}>
                <button
                  onClick={() => setExpandedProblemChapter(isChExpanded ? null : ch.id)}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-foreground hover:bg-secondary flex items-center gap-2"
                >
                  {isChExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                  {ch.icon} {ch.title}
                </button>
                {isChExpanded && (
                  <div className="ml-2 space-y-1 mt-1">
                    {chapterProblems.map((problem) => {
                      const already = isExisting(problem.id);
                      const sel = isSelected("problem", problem.id);
                      const isPreviewing = previewProblem === problem.id;
                      return (
                        <div key={problem.id}>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => !already && toggle("problem", problem.id)}
                              disabled={already}
                              className={`flex-1 text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between ${
                                already
                                  ? "opacity-40 cursor-not-allowed bg-muted"
                                  : sel
                                  ? "bg-primary/10 text-primary border border-primary/30"
                                  : "hover:bg-secondary"
                              }`}
                            >
                              <span>{problem.title}</span>
                              {(sel || already) && <Check className="h-4 w-4" />}
                            </button>
                            <button
                              onClick={() => setPreviewProblem(isPreviewing ? null : problem.id)}
                              className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-primary shrink-0"
                              title="Previzualizare"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          {isPreviewing && (
                            <div className="mt-1 mb-2">
                              <ProblemPreview problem={problem} full />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </TabsContent>
      </Tabs>

      <div className="flex flex-col gap-1">
        <label htmlFor="challenge-title" className="text-xs font-medium text-muted-foreground">Nume provocare (opțional)</label>
        <input id="challenge-title" value={groupTitle} onChange={(e) => setGroupTitle(e.target.value)} maxLength={80}
          placeholder="ex: Tema – Structuri repetitive"
          className="h-12 rounded-md border border-input bg-background px-3 text-sm text-foreground" />
      </div>

      {hasProblemSelected && (
        <div className="rounded-lg border border-border p-3 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="tandem-toggle" className="text-sm font-medium text-foreground">
              🤝 Rezolvare în tandem
              <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded-full bg-warning/15 text-warning font-semibold">Profesor AI</span>
            </label>
              <Switch id="tandem-toggle" checked={tandemOn} disabled={!isTeacherPremium} onCheckedChange={setTandemOn} />
          </div>
          <p className="text-[11px] text-muted-foreground">
            {isTeacherPremium
              ? "Elevii lucrează câte doi pe același cod, în timp real. Dacă testele trec, amândoi primesc XP. Se aplică doar problemelor selectate."
              : "Disponibil cu planul Profesor AI: elevii lucrează în perechi pe același cod, în timp real."}
          </p>
          {tandemOn && isTeacherPremium && (
            <div className="grid gap-1.5" role="radiogroup" aria-label="Cum se formează echipele">
              {(Object.keys(TANDEM_MODE_LABEL) as TandemMode[]).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={tandemMode === m} onClick={() => setTandemMode(m)}
                  className={`min-h-12 text-left px-3 rounded-md border text-sm ${tandemMode === m ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-secondary"}`}>
                  {TANDEM_MODE_LABEL[m]}
                </button>
              ))}
              {tandemMode === "manual" && <p className="text-[11px] text-muted-foreground">După atribuire, apasă „Echipe” pe cardul provocării ca să formezi perechile.</p>}
              {tandemMode === "random" && <p className="text-[11px] text-muted-foreground">Perechile se formează automat la publicare; număr impar → ultima echipă are 3 elevi.</p>}
              <p className="text-xs font-medium text-foreground pt-2">Cum scriu elevii</p>
              <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Cum scriu elevii">
                {TANDEM_ROTATION_OPTIONS.map((r) => (
                  <button key={String(r)} type="button" role="radio" aria-checked={tandemRotation === r} onClick={() => setTandemRotation(r)}
                    className={`min-h-12 px-2 rounded-md border text-sm ${tandemRotation === r ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-secondary"}`}>
                    {r === null ? "Simultan" : `Schimb la ${r} min`}
                  </button>
                ))}
              </div>
              {tandemRotation !== null && <p className="text-[11px] text-muted-foreground">Un elev scrie, celălalt urmărește și îl ghidează; rolurile se schimbă automat la fiecare {tandemRotation} minute.</p>}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="challenge-publish" className="text-xs font-medium text-muted-foreground">Data și ora publicării (gol = acum)</label>
        <input id="challenge-publish" type="datetime-local" value={publishAtLocal} onChange={(e) => setPublishAtLocal(e.target.value)}
          className="h-12 rounded-md border border-input bg-background px-3 text-sm text-foreground" />
        <p className="text-[11px] text-muted-foreground">Până atunci o vezi doar tu și co-profesorii clasei.</p>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="challenge-due" className="text-xs font-medium text-muted-foreground">Termen limită (opțional)</label>
        <input id="challenge-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
          className="h-12 rounded-md border border-input bg-background px-3 text-sm text-foreground" />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={onClose} disabled={saving} className="flex-1 min-h-12">
          Anulează
        </Button>
        {(!editingGroup || editingGroup.is_draft || isScheduled(editingGroup.publish_at)) && <Button variant="secondary" onClick={() => handleAssign(true)} disabled={selected.length === 0 || saving} className="flex-1 min-h-12">Salvează draft</Button>}
        <Button onClick={() => handleAssign(false)} disabled={selected.length === 0 || saving} className="flex-1 min-h-12">
          {saving ? "Se salvează..." : editingGroup && !editingGroup.is_draft ? "Salvează modificările" : publishAtLocal && isScheduled(new Date(publishAtLocal).toISOString()) ? "Programează" : "Publică"}
        </Button>
      </div>
    </div>
  );
};

export default ChallengeAssigner;
