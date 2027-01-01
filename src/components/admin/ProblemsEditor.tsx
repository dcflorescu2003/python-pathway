import { GradeHeading, sameGrade, sortByGrade } from "./gradeOrder";
import IconPicker from "./IconPicker";
import GradePicker from '@/components/onboarding/GradePicker';
import React, { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useProblems, Problem, ProblemChapter } from "@/hooks/useProblems";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronDown, ChevronRight, Edit2, Trash2, Plus, Save, X, GripVertical, Search } from "lucide-react";
import { matchesSearch } from "@/lib/searchUtils";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CompetencyTagger } from "./CompetencyTagger";
import RichTextEditor from "./RichTextEditor";
import CodeBlockEditor from "./CodeBlockEditor";
import ProblemsCsvImporter from "./ProblemsCsvImporter";
import { generateProblemId } from "./problemIds";

// --- Sortable wrappers ---
function SortableProblemChapter({ id, children }: { id: string; children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1, position: "relative" as const, zIndex: isDragging ? 50 : "auto" as any };
  return (
    <div ref={setNodeRef} style={style}>
      <div className="absolute left-0 top-0 bottom-0 flex items-center pl-1 cursor-grab active:cursor-grabbing z-10" {...attributes} {...listeners}>
        <GripVertical className="h-5 w-5 text-muted-foreground/50" />
      </div>
      <div className="pl-7">{children}</div>
    </div>
  );
}

function SortableProblem({ id, children }: { id: string; children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1, position: "relative" as const, zIndex: isDragging ? 50 : "auto" as any };
  return (
    <div ref={setNodeRef} style={style}>
      <div className="absolute left-0 top-0 bottom-0 flex items-center pl-1 cursor-grab active:cursor-grabbing z-10" {...attributes} {...listeners}>
        <GripVertical className="h-4 w-4 text-muted-foreground/50" />
      </div>
      <div className="pl-6">{children}</div>
    </div>
  );
}

const emptyProblem = (chapterId: string, existingIds: string[] = []): Problem => ({
  id: generateProblemId(chapterId, existingIds),
  title: "",
  description: "",
  difficulty: "ușor",
  xpReward: 10,
  testCases: [{ input: "", expectedOutput: "", hidden: false }],
  staticChecks: [],
  kind: "execute",
  hint: "",
  chapter: chapterId,
  solution: "",
  sortOrder: 0,
  isPremium: false,
});

const ProblemsEditor = () => {
  const queryClient = useQueryClient();
  const { data, isLoading } = useProblems();
  const [expandedChapter, setExpandedChapter] = useState<string | null>(null);
  const [editingProblem, setEditingProblem] = useState<string | null>(null);
  const [creatingFor, setCreatingFor] = useState<string | null>(null);
  const [form, setForm] = useState<Problem>(emptyProblem(""));
  const [searchQuery, setSearchQuery] = useState("");

  // Chapter CRUD state
  const [editingChapter, setEditingChapter] = useState<string | null>(null);
  const [creatingChapter, setCreatingChapter] = useState(false);
  const [chapterForm, setChapterForm] = useState({ title: "", icon: "📘", grade: 9 });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["problems"] });

  // Chapter CRUD
  const startEditChapter = (ch: ProblemChapter) => {
    setEditingChapter(ch.id);
    setCreatingChapter(false);
    setChapterForm({ title: ch.title, icon: ch.icon, grade: ch.grade ?? 9 });
  };

  const saveChapter = async () => {
    if (!chapterForm.title.trim()) { toast.error("Titlul e obligatoriu"); return; }
    if (editingChapter) {
      const { error } = await supabase.from("problem_chapters").update({ title: chapterForm.title, icon: chapterForm.icon, grade: chapterForm.grade }).eq("id", editingChapter);
      if (error) { toast.error(error.message); return; }
      toast.success("Capitol salvat!");
    } else {
      const newId = `pc-${Date.now()}`;
      const sortOrder = data?.problemChapters.length || 0;
      const { error } = await supabase.from("problem_chapters").insert({ id: newId, title: chapterForm.title, icon: chapterForm.icon, grade: chapterForm.grade, sort_order: sortOrder });
      if (error) { toast.error(error.message); return; }
      toast.success("Capitol creat!");
    }
    setEditingChapter(null);
    setCreatingChapter(false);
    invalidate();
  };

  const deleteChapter = async (chapterId: string) => {
    // Delete problems first, then chapter
    const { error: pErr } = await supabase.from("problems").delete().eq("chapter_id", chapterId);
    if (pErr) { toast.error(pErr.message); return; }
    const { error } = await supabase.from("problem_chapters").delete().eq("id", chapterId);
    if (error) { toast.error(error.message); return; }
    toast.success("Capitol șters!");
    if (expandedChapter === chapterId) setExpandedChapter(null);
    invalidate();
  };

  const startEdit = async (p: Problem) => {
    setEditingProblem(p.id);
    setCreatingFor(null);
    setForm({ ...p });
    // Fetch the full solution via SECURITY DEFINER RPC (same one used in ProblemSolvePage)
    const { data: solData, error: solErr } = await supabase.rpc("get_problem_solution", { p_id: p.id });
    if (solErr) {
      console.error("[ProblemsEditor] Failed to load solution", solErr);
      toast.error("Nu am putut încărca rezolvarea existentă");
      return;
    }
    setForm((f) => (f.id === p.id ? { ...f, solution: (solData as string) || "" } : f));
  };

  const startCreate = (chapterId: string) => {
    setCreatingFor(chapterId);
    setEditingProblem(null);
    setForm(emptyProblem(chapterId, (data?.problems || []).map((p) => p.id)));
  };

  const saveProblem = async () => {
    if (!form.title.trim()) { toast.error("Titlul e obligatoriu"); return; }

    // Wrap test_cases JSONB with kind + staticChecks so the runtime can branch.
    const testCasesPayload = {
      kind: form.kind,
      testCases: JSON.parse(JSON.stringify(form.testCases || [])),
      staticChecks: JSON.parse(JSON.stringify(form.staticChecks || [])),
    };

    const row: any = {
      title: form.title,
      description: form.description,
      difficulty: form.difficulty,
      xp_reward: form.xpReward,
      test_cases: testCasesPayload,
      hint: form.hint || null,
      chapter_id: form.chapter,
      solution: form.solution,
      is_premium: form.isPremium,
    };

    // Safety: never overwrite an existing solution with an empty string
    if (editingProblem && !form.solution?.trim()) {
      delete row.solution;
    }

    if (editingProblem) {
      const { error } = await supabase.from("problems").update(row).eq("id", editingProblem);
      if (error) { toast.error(error.message); return; }
      toast.success("Problemă salvată!");
    } else {
      const chapterProblems = data?.problems.filter(p => p.chapter === form.chapter) || [];
      const sortOrder = chapterProblems.length;
      const { error } = await supabase.from("problems").insert({ ...row, id: form.id, sort_order: sortOrder } as any);
      if (error) { toast.error(error.message); return; }
      toast.success("Problemă creată!");
    }
    setEditingProblem(null);
    setCreatingFor(null);
    invalidate();
  };

  const deleteProblem = async (id: string) => {
    const { error } = await supabase.from("problems").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Problemă ștearsă!");
    invalidate();
  };

  const updateTestCase = (index: number, field: "input" | "expectedOutput" | "hidden", value: string | boolean) => {
    const newCases = [...form.testCases];
    newCases[index] = { ...newCases[index], [field]: value };
    setForm(f => ({ ...f, testCases: newCases }));
  };

  const addTestCase = () => setForm(f => ({ ...f, testCases: [...f.testCases, { input: "", expectedOutput: "", hidden: false }] }));
  const removeTestCase = (i: number) => setForm(f => ({ ...f, testCases: f.testCases.filter((_, j) => j !== i) }));

  // --- File I/O helpers (per test case) ---
  const updateTestFiles = (index: number, bucket: "inputFiles" | "expectedFiles", files: Record<string, string>) => {
    const newCases = [...form.testCases];
    newCases[index] = { ...newCases[index], [bucket]: files };
    setForm(f => ({ ...f, testCases: newCases }));
  };

  // --- Static checks helpers ---
  const updateStaticCheck = (index: number, patch: Partial<NonNullable<Problem["staticChecks"]>[number]>) => {
    const list = [...(form.staticChecks || [])];
    list[index] = { ...list[index], ...patch };
    setForm(f => ({ ...f, staticChecks: list }));
  };
  const addStaticCheck = () => setForm(f => ({ ...f, staticChecks: [...(f.staticChecks || []), { description: "", type: "import", pattern: "", hidden: false }] }));
  const removeStaticCheck = (i: number) => setForm(f => ({ ...f, staticChecks: (f.staticChecks || []).filter((_, j) => j !== i) }));

  // --- Reorder handlers ---
  const handleChapterReorder = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !data) return;
    const problemChapters = sortByGrade(data.problemChapters);
    const oldIndex = problemChapters.findIndex(c => c.id === active.id);
    const newIndex = problemChapters.findIndex(c => c.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    if (!sameGrade(problemChapters[oldIndex], problemChapters[newIndex])) { toast.info("Capitolele se mută numai în interiorul clasei. Pentru altă clasă, editează capitolul."); return; }
    const reordered = arrayMove(problemChapters, oldIndex, newIndex);
    const updates = reordered.map((ch, i) => supabase.from("problem_chapters").update({ sort_order: i } as any).eq("id", ch.id));
    await Promise.all(updates);
    toast.success("Ordine capitole actualizată!");
    invalidate();
  };

  const handleProblemReorder = async (chapterId: string, event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !data) return;
    const chapterProblems = data.problems.filter(p => p.chapter === chapterId);
    const oldIndex = chapterProblems.findIndex(p => p.id === active.id);
    const newIndex = chapterProblems.findIndex(p => p.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(chapterProblems, oldIndex, newIndex);
    const updates = reordered.map((p, i) => supabase.from("problems").update({ sort_order: i } as any).eq("id", p.id));
    await Promise.all(updates);
    toast.success("Ordine probleme actualizată!");
    invalidate();
  };

  if (isLoading) return <p className="text-sm text-muted-foreground p-4">Se încarcă...</p>;
  if (!data) return <p className="text-sm text-destructive p-4">Eroare la încărcare.</p>;

  const { problems } = data;
  const problemChapters = sortByGrade(data.problemChapters);

  const renderForm = () => (
    <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3">
      <h3 className="font-bold text-foreground">{editingProblem ? "Editează problemă" : "Problemă nouă"}</h3>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-foreground text-xs">Titlu</Label>
          <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
        </div>
        <div>
          <Label className="text-foreground text-xs">Dificultate</Label>
          <Select value={form.difficulty} onValueChange={v => setForm(f => ({ ...f, difficulty: v as any }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ușor">Ușor</SelectItem>
              <SelectItem value="mediu">Mediu</SelectItem>
              <SelectItem value="greu">Greu</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label className="text-foreground text-xs">Descriere (Markdown)</Label>
        <RichTextEditor
          value={form.description}
          onChange={(v) => setForm(f => ({ ...f, description: v }))}
          placeholder="Descrierea problemei..."
          rows={4}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-foreground text-xs">XP Reward</Label>
          <Input type="number" value={form.xpReward} onChange={e => setForm(f => ({ ...f, xpReward: parseInt(e.target.value) || 0 }))} />
        </div>
        <div className="flex items-center gap-2 pt-6">
          <input type="checkbox" id="problem-premium" checked={form.isPremium} onChange={e => setForm(f => ({ ...f, isPremium: e.target.checked }))} />
          <Label htmlFor="problem-premium" className="text-foreground text-xs cursor-pointer">Premium (doar conturi premium)</Label>
        </div>
      </div>

      <div>
        <Label className="text-foreground text-xs">Hint</Label>
        <RichTextEditor
          value={form.hint || ""}
          onChange={(v) => setForm(f => ({ ...f, hint: v }))}
          placeholder="Indiciu pentru elev..."
          rows={2}
        />
      </div>

      <div>
        <Label className="text-foreground text-xs">Soluție (cod Python)</Label>
        <CodeBlockEditor
          value={form.solution}
          onChange={(v) => setForm(f => ({ ...f, solution: v }))}
          placeholder="# soluția în Python"
          rows={4}
        />
      </div>

      <div className="rounded-md border border-border bg-muted/20 p-3">
        <Label className="text-foreground text-xs">Tip problemă</Label>
        <Select value={form.kind} onValueChange={(v) => setForm(f => ({ ...f, kind: v as "execute" | "static" }))}>
          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="execute">Execuție (rulează codul cu teste)</SelectItem>
            <SelectItem value="static">Verificare statică (Tkinter, fără execuție)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {form.kind === "execute" && (
        <div>
          <Label className="text-foreground text-xs">Cazuri de test</Label>
          <p className="text-[10px] text-muted-foreground mt-1">
            Stdin: o valoare pe linie. Fișiere intrare se scriu în MEMFS înainte de rulare. Fișiere ieșire se citesc după rulare și se compară exact.
          </p>
          {form.testCases.map((tc, i) => {
            const inputFiles = tc.inputFiles || {};
            const expectedFiles = tc.expectedFiles || {};
            const inputFileEntries = Object.entries(inputFiles);
            const expectedFileEntries = Object.entries(expectedFiles);
            return (
              <div key={i} className="flex items-start gap-2 mt-2 p-2 rounded border border-border bg-card">
                <span className="text-[10px] text-muted-foreground mt-2">#{i + 1}</span>
                <div className="flex-1 space-y-2">
                  <Textarea value={tc.input || ""} onChange={e => updateTestCase(i, "input", e.target.value)} placeholder={"Stdin (opțional)"} rows={2} className="text-xs font-mono min-h-0" />
                  <Textarea value={tc.expectedOutput || ""} onChange={e => updateTestCase(i, "expectedOutput", e.target.value)} placeholder={"Stdout așteptat (opțional)"} rows={2} className="text-xs font-mono min-h-0" />

                  <details className="rounded border border-border/50 bg-muted/20 p-2">
                    <summary className="text-[10px] font-semibold text-muted-foreground cursor-pointer">📥 Fișiere intrare ({inputFileEntries.length})</summary>
                    <div className="mt-2 space-y-1">
                      {inputFileEntries.map(([name, content], fi) => (
                        <div key={fi} className="flex items-start gap-1">
                          <Input value={name} onChange={e => {
                            const copy = { ...inputFiles };
                            delete copy[name];
                            copy[e.target.value] = content;
                            updateTestFiles(i, "inputFiles", copy);
                          }} placeholder="date.in" className="text-xs font-mono h-7 w-32" />
                          <Textarea value={content} onChange={e => updateTestFiles(i, "inputFiles", { ...inputFiles, [name]: e.target.value })} rows={2} placeholder="conținut" className="text-xs font-mono min-h-0 flex-1" />
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { const copy = { ...inputFiles }; delete copy[name]; updateTestFiles(i, "inputFiles", copy); }}><Trash2 className="h-3 w-3" /></Button>
                        </div>
                      ))}
                      <Button variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => updateTestFiles(i, "inputFiles", { ...inputFiles, [`file${inputFileEntries.length + 1}.in`]: "" })}>
                        <Plus className="h-3 w-3 mr-1" /> Adaugă fișier intrare
                      </Button>
                    </div>
                  </details>

                  <details className="rounded border border-border/50 bg-muted/20 p-2">
                    <summary className="text-[10px] font-semibold text-muted-foreground cursor-pointer">📤 Fișiere ieșire așteptate ({expectedFileEntries.length})</summary>
                    <div className="mt-2 space-y-1">
                      {expectedFileEntries.map(([name, content], fi) => (
                        <div key={fi} className="flex items-start gap-1">
                          <Input value={name} onChange={e => {
                            const copy = { ...expectedFiles };
                            delete copy[name];
                            copy[e.target.value] = content;
                            updateTestFiles(i, "expectedFiles", copy);
                          }} placeholder="date.out" className="text-xs font-mono h-7 w-32" />
                          <Textarea value={content} onChange={e => updateTestFiles(i, "expectedFiles", { ...expectedFiles, [name]: e.target.value })} rows={2} placeholder="conținut așteptat" className="text-xs font-mono min-h-0 flex-1" />
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { const copy = { ...expectedFiles }; delete copy[name]; updateTestFiles(i, "expectedFiles", copy); }}><Trash2 className="h-3 w-3" /></Button>
                        </div>
                      ))}
                      <Button variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => updateTestFiles(i, "expectedFiles", { ...expectedFiles, [`file${expectedFileEntries.length + 1}.out`]: "" })}>
                        <Plus className="h-3 w-3 mr-1" /> Adaugă fișier ieșire
                      </Button>
                    </div>
                  </details>

                  <label className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <input type="checkbox" checked={tc.hidden || false} onChange={e => updateTestCase(i, "hidden", e.target.checked)} />
                    Ascuns
                  </label>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeTestCase(i)}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            );
          })}
          <Button variant="outline" size="sm" className="mt-2" onClick={addTestCase}>
            <Plus className="h-4 w-4 mr-1" /> Adaugă caz de test
          </Button>
        </div>
      )}

      {form.kind === "static" && (
        <div>
          <Label className="text-foreground text-xs">Cerințe de verificare statică</Label>
          <p className="text-[10px] text-muted-foreground mt-1">
            Codul elevului NU se rulează (folosit pentru Tkinter). Verificăm că folosește anumite construcții prin import / call / regex.
          </p>
          {(form.staticChecks || []).map((sc, i) => (
            <div key={i} className="flex items-start gap-2 mt-2 p-2 rounded border border-border bg-card">
              <span className="text-[10px] text-muted-foreground mt-2">#{i + 1}</span>
              <div className="flex-1 space-y-1">
                <Input value={sc.description} onChange={e => updateStaticCheck(i, { description: e.target.value })} placeholder="Descriere cerință (ex: Importă tkinter)" className="text-xs" />
                <div className="flex gap-1">
                  <Select value={sc.type} onValueChange={(v) => updateStaticCheck(i, { type: v as "import" | "call" | "regex" })}>
                    <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="import">import</SelectItem>
                      <SelectItem value="call">call</SelectItem>
                      <SelectItem value="regex">regex</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input value={sc.pattern} onChange={e => updateStaticCheck(i, { pattern: e.target.value })} placeholder={sc.type === "regex" ? "regex pattern" : sc.type === "import" ? "tkinter" : "Button"} className="text-xs font-mono flex-1" />
                </div>
                <label className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <input type="checkbox" checked={sc.hidden || false} onChange={e => updateStaticCheck(i, { hidden: e.target.checked })} />
                  Ascunsă
                </label>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeStaticCheck(i)}><Trash2 className="h-3.5 w-3.5" /></Button>
            </div>
          ))}
          <Button variant="outline" size="sm" className="mt-2" onClick={addStaticCheck}>
            <Plus className="h-4 w-4 mr-1" /> Adaugă cerință
          </Button>
        </div>
      )}

      <div className="rounded-md border border-border bg-muted/30 p-3">
        <CompetencyTagger
          itemType="problem"
          itemId={form.id}
        />
      </div>

      <div className="flex gap-2 pt-2">
        <Button size="sm" onClick={saveProblem} className="flex-1"><Save className="h-4 w-4 mr-1" />Salvează</Button>
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            // Cleanup mapări orfane dacă userul anulează o problemă nouă
            if (creatingFor && !editingProblem) {
              try {
                await supabase
                  .from("item_competencies")
                  .delete()
                  .eq("item_type", "problem")
                  .eq("item_id", form.id);
              } catch {
                // best-effort
              }
            }
            setEditingProblem(null);
            setCreatingFor(null);
          }}
          className="flex-1"
        >
          Anulează
        </Button>
      </div>
    </div>
  );

  const isSearching = searchQuery.trim().length > 0;
  const problemMatches = (p: Problem) => matchesSearch(p.title, searchQuery) || matchesSearch(p.id, searchQuery);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Caută după ID sau titlu..."
          className="pl-9"
        />
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={isSearching ? () => {} : handleChapterReorder}>
        <SortableContext items={problemChapters.map(c => c.id)} strategy={verticalListSortingStrategy} disabled={isSearching}>
          {problemChapters.map((ch, chapterIndex) => {
            const allChapterProblems = problems.filter(p => p.chapter === ch.id);
            const chapterProblems = isSearching ? allChapterProblems.filter(problemMatches) : allChapterProblems;
            if (isSearching && chapterProblems.length === 0) return null;
            const isExpanded = isSearching ? true : expandedChapter === ch.id;

            return (
              <React.Fragment key={ch.id}>
              {!isSearching && <GradeHeading chapters={problemChapters} index={chapterIndex} />}
              <SortableProblemChapter id={ch.id}>
                <div className="rounded-xl border border-border bg-card overflow-hidden">
                  {editingChapter === ch.id ? (
                    <div className="p-4 space-y-3">
                      <h3 className="font-bold text-foreground text-sm">Editează capitol</h3>
                      <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3">
                        <div><Label htmlFor="problem-chapter-icon" className="text-foreground text-xs">Icon</Label><IconPicker id="problem-chapter-icon" value={chapterForm.icon} onChange={icon => setChapterForm(f => ({ ...f, icon }))} /></div>
                        <div><Label htmlFor="problem-chapter-title" className="text-foreground text-xs">Titlu</Label><Input id="problem-chapter-title" value={chapterForm.title} onChange={e => setChapterForm(f => ({ ...f, title: e.target.value }))} placeholder="Ex: Liste ordonate" /></div>
                      </div>
                      <GradePicker value={chapterForm.grade} onChange={grade => setChapterForm(f => ({ ...f, grade }))} />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={saveChapter} className="flex-1"><Save className="h-4 w-4 mr-1" />Salvează</Button>
                        <Button size="sm" variant="outline" onClick={() => setEditingChapter(null)} className="flex-1">Anulează</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full flex items-center gap-3 p-4">
                      <button
                        onClick={() => setExpandedChapter(isExpanded ? null : ch.id)}
                        className="flex items-center gap-3 flex-1 min-w-0 text-left"
                      >
                        <span className="text-xl">{ch.icon}</span>
                        <div className="flex-1 min-w-0">
                          <h2 className="font-bold text-foreground text-sm truncate">{ch.title}</h2>
                          <p className="text-xs text-muted-foreground">{chapterProblems.length} probleme</p>
                        </div>
                      </button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => { e.stopPropagation(); startEditChapter(ch); }}>
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Șterge capitolul</AlertDialogTitle>
                            <AlertDialogDescription>Sigur vrei să ștergi "{ch.title}" și toate problemele din el?</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Anulează</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteChapter(ch.id)}>Șterge</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                      {isExpanded ? <ChevronDown className="h-5 w-5 text-muted-foreground" /> : <ChevronRight className="h-5 w-5 text-muted-foreground" />}
                    </div>
                  )}

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-border">
                        <div className="p-3 space-y-2">
                          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={isSearching ? () => {} : (e) => handleProblemReorder(ch.id, e)}>
                            <SortableContext items={chapterProblems.map(p => p.id)} strategy={verticalListSortingStrategy} disabled={isSearching}>
                              {chapterProblems.map(p => (
                                <SortableProblem key={p.id} id={p.id}>
                                  <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 p-3">
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                      p.difficulty === "ușor" ? "bg-green-500/10 text-green-500" :
                                      p.difficulty === "mediu" ? "bg-yellow-500/10 text-yellow-500" :
                                      "bg-red-500/10 text-red-500"
                                    }`}>{p.difficulty}</span>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm text-foreground truncate">{p.title}</p>
                                      <p className="text-[10px] font-mono text-muted-foreground truncate">{p.id}</p>
                                    </div>
                                    {p.isPremium && <span className="text-[10px] font-bold text-warning bg-warning/10 px-1.5 py-0.5 rounded">Premium</span>}
                                    <span className="text-[10px] text-muted-foreground">{p.xpReward}XP · {p.testCases.length} teste</span>
                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => startEdit(p)}>
                                      <Edit2 className="h-3.5 w-3.5" />
                                    </Button>
                                    <AlertDialog>
                                      <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                                      </AlertDialogTrigger>
                                      <AlertDialogContent>
                                        <AlertDialogHeader>
                                          <AlertDialogTitle>Șterge problema</AlertDialogTitle>
                                          <AlertDialogDescription>Sigur vrei să ștergi "{p.title}"?</AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                          <AlertDialogCancel>Anulează</AlertDialogCancel>
                                          <AlertDialogAction onClick={() => deleteProblem(p.id)}>Șterge</AlertDialogAction>
                                        </AlertDialogFooter>
                                      </AlertDialogContent>
                                    </AlertDialog>
                                  </div>
                                </SortableProblem>
                              ))}
                            </SortableContext>
                          </DndContext>

                          {(editingProblem && problems.find(p => p.id === editingProblem)?.chapter === ch.id) || creatingFor === ch.id
                            ? renderForm()
                            : (
                              <div className="flex items-center gap-2">
                                <Button variant="outline" size="sm" className="flex-1" onClick={() => startCreate(ch.id)}>
                                  <Plus className="h-4 w-4 mr-1" /> Adaugă problemă
                                </Button>
                                <ProblemsCsvImporter
                                  chapterId={ch.id}
                                  existingProblems={allChapterProblems}
                                  allExistingIds={problems.map(p => p.id)}
                                  onSuccess={invalidate}
                                />
                              </div>
                            )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </SortableProblemChapter>
              </React.Fragment>
            );
          })}
        </SortableContext>
      </DndContext>

      {creatingChapter ? (
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 space-y-3">
          <h3 className="font-bold text-foreground text-sm">Capitol nou</h3>
          <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3">
            <div><Label htmlFor="problem-chapter-icon" className="text-foreground text-xs">Icon</Label><IconPicker id="problem-chapter-icon" value={chapterForm.icon} onChange={icon => setChapterForm(f => ({ ...f, icon }))} /></div>
            <div><Label htmlFor="problem-chapter-title" className="text-foreground text-xs">Titlu</Label><Input id="problem-chapter-title" value={chapterForm.title} onChange={e => setChapterForm(f => ({ ...f, title: e.target.value }))} placeholder="Ex: Liste ordonate" /></div>
          </div>
          <GradePicker value={chapterForm.grade} onChange={grade => setChapterForm(f => ({ ...f, grade }))} />
          <div className="flex gap-2">
            <Button size="sm" onClick={saveChapter} className="flex-1"><Save className="h-4 w-4 mr-1" />Salvează</Button>
            <Button size="sm" variant="outline" onClick={() => setCreatingChapter(false)} className="flex-1">Anulează</Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" className="w-full" onClick={() => { setCreatingChapter(true); setEditingChapter(null); setChapterForm({ title: "", icon: "📘", grade: 9 }); }}>
          <Plus className="h-4 w-4 mr-1" /> Adaugă capitol
        </Button>
      )}
    </div>
  );
};

export default ProblemsEditor;
