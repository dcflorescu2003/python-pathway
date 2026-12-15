import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useClassMembers, useClassChallenges, useDeleteChallenge, useUpdateChallengeDueDate, useUpdateChallengeGroup, useDeleteChallengeGroup, useRemoveClassMember } from "@/hooks/useTeacher";
import { groupChallenges, isScheduled, formatPublishAt, type ChallengeGroup } from "@/lib/challengeGroups";
import { useChapters } from "@/hooks/useChapters";
import { useProblems } from "@/hooks/useProblems";
import { useSubscription } from "@/hooks/useSubscription";
import { supabase } from "@/integrations/supabase/client";
import ChallengeAssigner, { ProblemPreview } from "./ChallengeAssigner";
import ClassAnalytics from "./ClassAnalytics";
import TestResults from "./TestResults";
import StudentCompetencyView from "./StudentCompetencyView";
import StudentReport from "./StudentReport";
import CoTeachersSection from "./CoTeachersSection";
import TandemTeamsDialog from "@/components/tandem/TandemTeamsDialog";

import { ArrowLeft, Copy, Trash2, Target, BookOpen, Code, Zap, Flame, CheckCircle, XCircle, ChevronDown, ChevronRight, BarChart3, FileText, Clock, Users, Eye, UserMinus } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { sortByDisplayName } from "@/lib/sortStudents";
import { isChallengeExpired, formatDueDate, isCompletedLate } from "@/lib/challengeDeadline";

interface ClassDetailProps {
  classId: string;
  className: string;
  joinCode: string;
  onBack: () => void;
  isOwner?: boolean;
}

const ClassDetail = ({ classId, className: clsName, joinCode, onBack, isOwner = true }: ClassDetailProps) => {
  const { data: members = [] } = useClassMembers(classId);
  const { data: challenges = [] } = useClassChallenges(classId);
  const deleteChallenge = useDeleteChallenge();
  const updateDueDate = useUpdateChallengeDueDate();
  const updateGroup = useUpdateChallengeGroup();
  const deleteGroup = useDeleteChallengeGroup();
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const { data: chapters = [] } = useChapters();
  const { data: problemsData } = useProblems();
  const { isTeacherPremium } = useSubscription();
  const allProblems = problemsData?.problems ?? [];
  const [showAssigner, setShowAssigner] = useState(false);
  const [editingGroupKey, setEditingGroupKey] = useState<string | null>(null);
  const [expandedChallenge, setExpandedChallenge] = useState<string | null>(null);
  const [tandemDialog, setTandemDialog] = useState<{ id: string; title: string } | null>(null);
  const [viewingResultsTestId, setViewingResultsTestId] = useState<string | null>(null);
  const [viewingResultsTitle, setViewingResultsTitle] = useState<string>("");
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);
  const [reportStudentId, setReportStudentId] = useState<string | null>(null);
  const [removingMember, setRemovingMember] = useState<{ studentId: string; name: string } | null>(null);
  const removeMember = useRemoveClassMember();

  const handleRemoveMember = async () => {
    if (!removingMember) return;
    try {
      await removeMember.mutateAsync({ classId, studentId: removingMember.studentId });
      toast.success(`${removingMember.name} a fost eliminat din clasă.`);
      if (expandedStudentId === removingMember.studentId) setExpandedStudentId(null);
    } catch {
      toast.error("Nu am putut elimina elevul din clasă.");
    } finally {
      setRemovingMember(null);
    }
  };

  const [studentsOpen, setStudentsOpen] = useState(false);
  const [testsOpen, setTestsOpen] = useState(false);
  const [challengesOpen, setChallengesOpen] = useState(false);

  // Fetch test assignments for this class
  const { data: testAssignments = [] } = useQuery({
    queryKey: ["class-test-assignments", classId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("test_assignments")
        .select("*, tests(id, title, time_limit_minutes, created_at)")
        .eq("class_id", classId)
        .order("assigned_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch completed_lessons for all students in the class
  const studentIds = useMemo(() => members.map((m) => m.student_id), [members]);
  const sortedMembers = useMemo(() => sortByDisplayName(members), [members]);
  const challengeKeys = useMemo(
    () => Array.from(new Set(challenges.map((c) => (c.item_type === "problem" ? `problem-${c.item_id}` : c.item_id)))).sort(),
    [challenges]
  );
  const { data: allCompletedLessons = [] } = useQuery({
    queryKey: ["class-completed-lessons", classId, studentIds, challengeKeys],
    queryFn: async () => {
      if (studentIds.length === 0 || challengeKeys.length === 0) return [];
      // Only fetch rows for this class's challenges, paginated past the 1000-row API cap.
      const rows: any[] = [];
      const PAGE = 1000;
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await supabase
          .from("completed_lessons")
          .select("user_id, lesson_id, score, solution_revealed_at, completed_at")
          .in("user_id", studentIds)
          .in("lesson_id", challengeKeys)
          .order("id")
          .range(from, from + PAGE - 1);
        if (error) throw error;
        rows.push(...(data || []));
        if (!data || data.length < PAGE) break;
      }
      return rows;
    },
    enabled: studentIds.length > 0 && challengeKeys.length > 0,
  });

  const copyCode = () => {
    navigator.clipboard.writeText(joinCode);
    toast.success("Cod copiat!");
  };

  const getItemName = (type: string, itemId: string): string => {
    if (type === "lesson") {
      for (const ch of chapters) {
        const lesson = ch.lessons.find((l) => l.id === itemId);
        if (lesson) return lesson.title;
      }
    } else {
      const problem = allProblems.find((p) => p.id === itemId);
      if (problem) return problem.title;
    }
    return itemId;
  };

  const handleDueDateChange = async (id: string, value: string) => {
    try {
      await updateDueDate.mutateAsync({ id, due_date: value || null });
      toast.success(value ? "Termen actualizat" : "Termen eliminat");
    } catch {
      toast.error("Nu am putut actualiza termenul");
    }
  };

  const challengeGroups = groupChallenges(challenges as any[]) as ChallengeGroup<(typeof challenges)[number]>[];
  const draftChallenges = challengeGroups.filter((g) => g.is_draft);
  const activeChallenges = challengeGroups.filter((g) => !g.is_draft && !isChallengeExpired(g.due_date));
  const expiredChallenges = challengeGroups.filter((g) => !g.is_draft && isChallengeExpired(g.due_date));
  const editingGroup = challengeGroups.find((g) => g.key === editingGroupKey);

  const handleDeleteChallenge = async (id: string) => {
    try {
      await deleteChallenge.mutateAsync(id);
      toast.success("Provocare eliminată.");
    } catch {
      toast.error("Eroare.");
    }
  };

  const completionMap = useMemo(() => {
    const map: Record<string, Record<string, { score: number; solutionRevealedAt: string | null; completedAt: string | null }>> = {};
    for (const cl of allCompletedLessons) {
      if (!map[cl.lesson_id]) map[cl.lesson_id] = {};
      map[cl.lesson_id][cl.user_id] = {
        score: cl.score,
        solutionRevealedAt: (cl as any).solution_revealed_at ?? null,
        completedAt: (cl as any).completed_at ?? null,
      };
    }
    return map;
  }, [allCompletedLessons]);

  const getChallengeProgressKey = (itemType: string, itemId: string) =>
    itemType === "problem" ? `problem-${itemId}` : itemId;

  const getDisplayPercent = (_itemType: string, _itemId: string, rawScore: number): number => {
    return Math.min(100, Math.max(0, rawScore));
  };

  const getStudentStatus = (itemType: string, itemId: string, studentId: string) => {
    const key = getChallengeProgressKey(itemType, itemId);
    return completionMap[key]?.[studentId] || null;
  };

  // If viewing a student's full report, render it full-screen
  if (reportStudentId) {
    const member = members.find((m) => m.student_id === reportStudentId);
    return (
      <StudentReport
        classId={classId}
        className={clsName}
        profile={member?.profile ?? { user_id: reportStudentId }}
        onBack={() => setReportStudentId(null)}
      />
    );
  }

  // If viewing test results, render TestResults full-screen
  if (viewingResultsTestId) {
    return (
      <TestResults
        testId={viewingResultsTestId}
        testTitle={viewingResultsTitle}
        onBack={() => { setViewingResultsTestId(null); setViewingResultsTitle(""); }}
        initialClassId={classId}
      />
    );
  }


  const renderChallengeCard = (ch: (typeof challenges)[number]) => {
                    const isExpanded = expandedChallenge === ch.id;
                    const completedCount = sortedMembers.filter(
                      (m) => getStudentStatus(ch.item_type, ch.item_id, m.student_id) !== null
                    ).length;
                    const revealedCount = sortedMembers.filter(
                      (m) => !!getStudentStatus(ch.item_type, ch.item_id, m.student_id)?.solutionRevealedAt
                    ).length;
                    const lateCount = sortedMembers.filter((m) =>
                      isCompletedLate(ch.due_date, getStudentStatus(ch.item_type, ch.item_id, m.student_id)?.completedAt)
                    ).length;

                    return (
                      <Card key={ch.id}>
                        <CardContent className="p-0">
                          <button
                            onClick={() => setExpandedChallenge(isExpanded ? null : ch.id)}
                            className="w-full px-3 pt-3 pb-2 flex items-center justify-between gap-2 text-left"
                          >
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              {ch.item_type === "lesson" ? (
                                <BookOpen className="h-4 w-4 text-primary shrink-0" />
                              ) : (
                                <Code className="h-4 w-4 text-accent-foreground shrink-0" />
                              )}
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-foreground truncate">
                                  {getItemName(ch.item_type, ch.item_id)}
                                </p>
                                <p className="text-[10px] text-muted-foreground">
                                  {new Date(ch.created_at).toLocaleDateString("ro-RO")} · {completedCount}/{members.length} completat
                                  {revealedCount > 0 && ` · ${revealedCount} cu rezolvarea văzută`}
                                  {lateCount > 0 && ` · ${lateCount} după termen`}
                                  {ch.due_date && ` · Termen: ${formatDueDate(ch.due_date)}`}
                                </p>
                              </div>
                            </div>
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                            )}
                          </button>
                          <div className="flex flex-wrap items-center gap-2 px-3 pb-3">
                            <input
                              type="date"
                              aria-label="Termen limită"
                              title="Modifică termenul"
                              value={ch.due_date ?? ""}
                              onChange={(e) => handleDueDateChange(ch.id, e.target.value)}
                              className="h-10 min-w-[140px] rounded-md border border-input bg-background px-2 text-xs text-foreground"
                            />
                            {ch.tandem_enabled && (
                              <button type="button" onClick={() => setTandemDialog({ id: ch.id, title: getItemName(ch.item_type, ch.item_id) })}
                                className="h-10 rounded-md border border-accent/40 px-3 text-xs font-semibold text-accent">
                                🤝 Echipe
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label="Șterge"
                              onClick={() => handleDeleteChallenge(ch.id)}
                              className="ml-auto flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          {isExpanded && ch.item_type === "problem" && (() => {
                            const prob = allProblems.find((p) => p.id === ch.item_id);
                            return prob ? (
                              <details className="border-t border-border px-3 py-2">
                                <summary className="cursor-pointer text-xs font-medium text-primary flex items-center gap-1">
                                  <Eye className="h-3.5 w-3.5" /> Vezi cerința
                                </summary>
                                <div className="mt-2 -ml-6"><ProblemPreview problem={prob} full /></div>
                              </details>
                            ) : null;
                          })()}
                          {isExpanded && members.length > 0 && (
                            <div className="border-t border-border px-3 pb-3 pt-2 space-y-1.5">
                              {sortedMembers.map((m) => {
                                const status = getStudentStatus(ch.item_type, ch.item_id, m.student_id);
                                const completed = status !== null;
                                const displayScore = completed ? getDisplayPercent(ch.item_type, ch.item_id, status.score) : 0;
                                const hasMistakes = completed && displayScore < 100;
                                 const mistakePoints = completed ? Math.max(0, 100 - displayScore) : 0;
                                 const revealedAt = status?.solutionRevealedAt ?? null;
                                 const late = completed && isCompletedLate(ch.due_date, status.completedAt);

                                return (
                                  <div
                                    key={m.id}
                                    className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm ${
                                      late
                                        ? "bg-secondary border border-border"
                                        : completed
                                        ? hasMistakes
                                          ? "bg-warning/10"
                                          : "bg-primary/5"
                                        : "bg-muted/50"
                                    }`}
                                  >
                                    <div className="flex items-center gap-2">
                                      {late ? (
                                        <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                      ) : completed ? (
                                        hasMistakes ? (
                                          <XCircle className="h-3.5 w-3.5 text-warning shrink-0" />
                                        ) : (
                                          <CheckCircle className="h-3.5 w-3.5 text-primary shrink-0" />
                                        )
                                      ) : (
                                        <div className="h-3.5 w-3.5 rounded-full border-2 border-muted-foreground/30 shrink-0" />
                                      )}
                                      <span className="text-foreground text-xs font-medium">
                                        {m.profile?.display_name || "Elev"}
                                      </span>
                                      {late && (
                                        <span
                                          className="flex items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                                          title={`Finalizat pe ${new Date(status!.completedAt!).toLocaleDateString("ro-RO")}`}
                                        >
                                          <Clock className="h-3 w-3" /> După termen
                                        </span>
                                      )}
                                      {revealedAt && (
                                        <span
                                          className="flex items-center gap-1 rounded-full bg-accent/15 px-1.5 py-0.5 text-[10px] font-medium text-accent-foreground"
                                          title={`Elevul a deschis rezolvarea pe ${new Date(revealedAt).toLocaleDateString("ro-RO")}`}
                                        >
                                          <Eye className="h-3 w-3" /> A văzut rezolvarea
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-xs">
                                      {completed && ch.item_type === "problem" ? (
                                        <span className="text-primary font-medium">Rezolvată</span>
                                      ) : completed ? (
                                        <span
                                          className={hasMistakes ? "text-warning font-medium" : "text-primary font-medium"}
                                          title="Cel mai bun scor obținut de elev la această provocare"
                                        >
                                          Best: {displayScore}% {hasMistakes && `· ${mistakePoints} pct. pierdute`}
                                        </span>
                                      ) : (
                                        <span className="text-muted-foreground">Necompletat</span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  };

  const renderGroupCard = (g: ChallengeGroup<(typeof challenges)[number]>) => {
    const open = expandedGroup === g.key;
    const ids = g.items.map((i) => i.id);
    const doneAll = sortedMembers.filter((m) =>
      g.items.every((ch) => getStudentStatus(ch.item_type, ch.item_id, m.student_id) !== null)
    ).length;
    return (
      <Card key={g.key} className="border-primary/30">
        <CardContent className="p-0">
          <button onClick={() => setExpandedGroup(open ? null : g.key)} className="w-full px-3 pt-3 pb-2 flex items-center justify-between text-left gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Target className="h-4 w-4 text-primary shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{g.title}</p>
                <p className="text-[10px] text-muted-foreground">
                  {g.items.length} {g.items.length === 1 ? "item" : "itemi"} · {doneAll}/{members.length} elevi au terminat tot
                  {g.due_date && ` · Termen: ${formatDueDate(g.due_date)}`}
                </p>
                {g.is_draft && <p className="text-xs font-semibold text-muted-foreground">Draft · vizibil doar profesorilor clasei</p>}
                {!g.is_draft && isScheduled(g.publish_at) && g.publish_at && (
                  <p className="text-[10px] font-semibold text-amber-400">Programată · se publică pe {formatPublishAt(g.publish_at)}</p>
                )}
              </div>
            </div>
            {open ? <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
          </button>
          <div className="flex flex-wrap items-center gap-2 px-3 pb-3">
              <Button variant="outline" size="sm" className="min-h-12" onClick={() => { setEditingGroupKey(g.key); setShowAssigner(true); }}>Editează</Button>
              {g.is_draft && <Button size="sm" className="min-h-12" onClick={() => { setEditingGroupKey(g.key); setShowAssigner(true); }}>Publică draftul</Button>}
              {isScheduled(g.publish_at) && (
                <button type="button" title="Publică acum" aria-label="Publică acum"
                  onClick={async () => {
                    try { await updateGroup.mutateAsync({ ids, patch: { publish_at: new Date().toISOString() } }); toast.success("Provocare publicată"); }
                    catch { toast.error("Nu am putut publica provocarea"); }
                  }}
                  className="h-10 rounded-md border border-primary/40 px-3 text-xs font-semibold text-primary">Publică acum</button>
              )}
              <input type="date" aria-label="Termen limită provocare" title="Modifică termenul pentru toată provocarea"
                value={g.due_date ?? ""}
                onChange={async (e) => {
                  try { await updateGroup.mutateAsync({ ids, patch: { due_date: e.target.value || null } }); toast.success("Termen actualizat"); }
                  catch { toast.error("Nu am putut actualiza termenul"); }
                }}
                className="h-10 min-w-[140px] rounded-md border border-input bg-background px-2 text-xs text-foreground" />
              <button type="button" aria-label="Șterge provocarea"
                onClick={async () => {
                  if (!confirm(`Ștergi provocarea „${g.title}” (${g.items.length} itemi)?`)) return;
                  try { await deleteGroup.mutateAsync(ids); toast.success("Provocare eliminată."); } catch { toast.error("Eroare."); }
                }}
                className="ml-auto flex h-10 w-10 items-center justify-center rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </button>
          </div>
          {open && <div className="border-t border-border p-2 space-y-2">{g.items.map(renderChallengeCard)}</div>}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="active:scale-90 transition-transform">
          <ArrowLeft className="h-5 w-5 text-foreground" />
        </button>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-foreground">
            {clsName}
            {!isOwner && <span className="ml-2 align-middle text-[10px] font-medium rounded-full bg-accent/15 px-2 py-0.5 text-accent-foreground">Co-profesor</span>}
          </h2>
          <button onClick={copyCode} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary">
            <Copy className="h-3 w-3" /> Cod: {joinCode}
          </button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="w-full">
          <TabsTrigger value="overview" className="flex-1">Clasă</TabsTrigger>
          {isTeacherPremium && (
            <TabsTrigger value="analytics" className="flex-1 gap-1">
              <BarChart3 className="h-3.5 w-3.5" /> Statistici
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-3">
          <CoTeachersSection classId={classId} isOwner={isOwner} onLeft={onBack} />
          {/* Elevi collapsible */}
          <Collapsible open={studentsOpen} onOpenChange={setStudentsOpen}>
            <CollapsibleTrigger className="w-full flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
              <span className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" /> Elevi ({members.length})
              </span>
              {studentsOpen ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-2">
              {members.length === 0 ? (
                <p className="text-sm text-muted-foreground px-1">Niciun elev înscris încă.</p>
              ) : (
                <div className="space-y-2">
                  {sortedMembers.map((m) => {
                    const isOpen = expandedStudentId === m.student_id;
                    return (
                      <Card key={m.id}>
                        <button
                          type="button"
                          onClick={() => setExpandedStudentId(isOpen ? null : m.student_id)}
                          className="w-full p-3 flex items-center justify-between text-left"
                        >
                          <span className="text-sm font-medium text-foreground">
                            {m.profile?.display_name || "Elev"}
                          </span>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Zap className="h-3 w-3 text-xp" /> {m.profile?.xp ?? 0}
                            </span>
                            <span className="flex items-center gap-1">
                              <Flame className="h-3 w-3 text-warning" /> {m.profile?.streak ?? 0}
                            </span>
                            {isOwner && (
                              <button
                                type="button"
                                aria-label={`Elimină ${m.profile?.display_name || "elevul"} din clasă`}
                                title="Elimină din clasă"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setRemovingMember({
                                    studentId: m.student_id,
                                    name: m.profile?.display_name || "Elevul",
                                  });
                                }}
                                className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                              >
                                <UserMinus className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {isOpen ? (
                              <ChevronDown className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5" />
                            )}
                          </div>
                        </button>
                        {isOpen && (
                          <div className="px-3 pb-3 space-y-2">
                            <StudentCompetencyView
                              studentId={m.student_id}
                              studentName={m.profile?.display_name || undefined}
                            />
                            <Button
                              size="sm"
                              variant="outline"
                              className="w-full gap-1 text-xs"
                              onClick={() => setReportStudentId(m.student_id)}
                            >
                              <BarChart3 className="h-3.5 w-3.5" /> Fișa completă a elevului
                            </Button>
                          </div>
                        )}

                      </Card>
                    );
                  })}
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>

          {/* Teste collapsible */}
          <Collapsible open={testsOpen} onOpenChange={setTestsOpen}>
            <CollapsibleTrigger className="w-full flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
              <span className="text-sm font-semibold text-foreground flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" /> Teste ({testAssignments.length})
              </span>
              {testsOpen ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-2">
              {testAssignments.length === 0 ? (
                <p className="text-sm text-muted-foreground px-1">Niciun test distribuit.</p>
              ) : (
                <div className="space-y-2">
                  {testAssignments.map((a: any) => (
                    <Card key={a.id}>
                      <CardContent className="p-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <FileText className="h-4 w-4 text-primary shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {a.tests?.title || "Test"}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {new Date(a.assigned_at).toLocaleDateString("ro-RO")}
                              {a.tests?.time_limit_minutes && (
                                <span className="inline-flex items-center gap-0.5 ml-1.5">
                                  <Clock className="h-2.5 w-2.5" /> {a.tests.time_limit_minutes}min
                                </span>
                              )}
                              {!a.is_active && " · Inactiv"}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-xs shrink-0"
                          onClick={() => {
                            setViewingResultsTestId(a.test_id);
                            setViewingResultsTitle(a.tests?.title || "Test");
                          }}
                        >
                          Rezultate
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>

          {/* Provocări collapsible */}
          <Collapsible open={challengesOpen} onOpenChange={setChallengesOpen}>
            <CollapsibleTrigger className="w-full flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
              <span className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" /> Provocări ({challenges.length})
              </span>
              {challengesOpen ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-2">
              <div className="flex justify-end mb-2">
                <Button size="sm" variant="outline" onClick={() => { setEditingGroupKey(null); setShowAssigner(true); }} className="gap-1">
                  <Target className="h-3.5 w-3.5" /> Atribuie
                </Button>
              </div>

              {showAssigner && (
                <Card className="mb-3">
                  <CardContent className="p-4">
                    <ChallengeAssigner
                      key={editingGroupKey ?? "new"}
                      classId={classId}
                      existingChallengeIds={challenges.filter((c) => !editingGroup?.items.some((item) => item.id === c.id)).map((c) => c.item_id)}
                      editingGroup={editingGroup}
                      onClose={() => { setShowAssigner(false); setEditingGroupKey(null); }}
                    />
                  </CardContent>
                </Card>
              )}

              {challenges.length === 0 ? (
                <p className="text-sm text-muted-foreground px-1">Nicio provocare atribuită.</p>
              ) : (
                <div className="space-y-2">
                  {draftChallenges.length > 0 && <h3 className="text-sm font-semibold">Drafturi ({draftChallenges.length})</h3>}
                  {draftChallenges.map(renderGroupCard)}
                  {activeChallenges.map(renderGroupCard)}
                  {activeChallenges.length === 0 && <p className="text-sm text-muted-foreground px-1">Nicio provocare activă.</p>}
                  {expiredChallenges.length > 0 && (
                    <Collapsible open={historyOpen} onOpenChange={setHistoryOpen}>
                      <CollapsibleTrigger className="w-full flex items-center justify-between p-3 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted transition-colors">
                        <span className="flex items-center gap-2"><Clock className="h-4 w-4" /> Istoric provocări ({expiredChallenges.length})</span>
                        {historyOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </CollapsibleTrigger>
                      <CollapsibleContent className="pt-2 space-y-2">
                        {expiredChallenges.map(renderGroupCard)}
                      </CollapsibleContent>
                    </Collapsible>
                  )}
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>
        </TabsContent>

        {isTeacherPremium && (
          <TabsContent value="analytics" className="mt-4">
            <ClassAnalytics classId={classId} className={clsName} />
          </TabsContent>
        )}
      </Tabs>

      <AlertDialog open={!!removingMember} onOpenChange={(open) => { if (!open) setRemovingMember(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Elimini elevul din clasă?</AlertDialogTitle>
            <AlertDialogDescription>
              {removingMember?.name} va fi eliminat din clasa „{clsName}”. Progresul lui în aplicație rămâne salvat, dar nu va mai vedea provocările și testele acestei clase. Poate reveni oricând cu codul de acces al clasei.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Anulează</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveMember}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Elimină din clasă
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <TandemTeamsDialog challengeId={tandemDialog?.id ?? null} title={tandemDialog?.title ?? ""} onClose={() => setTandemDialog(null)} />
    </div>
  );
};

export default ClassDetail;
