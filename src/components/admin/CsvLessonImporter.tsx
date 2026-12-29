import { useState, useRef, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Upload, FileText, AlertCircle, Check, Download, BookOpen, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { parseLessonCSV, exerciseToDbRow, getLessonTemplateCSV, getContentLessonTemplateCSV, downloadCSV, splitCompetencyCodes, CONTENT_TYPES, EVAL_TYPES, type ParsedExercise, type ParsedLessonMeta } from "./csvParser";
import { parseBankFile } from "./bankCsvFile";
import { questionLooksLikeItNeedsCode } from "./codeTemplateRepair";
import { lessonCount } from "@/lib/nextLesson";
import MicrocompetenciesReference from "./MicrocompetenciesReference";

interface CsvLessonImporterProps {
  /** "content" for lessons+exercises tables, "eval" for eval_lessons+eval_exercises */
  mode: "content" | "eval";
  chapterId: string;
  existingLessonCount: number;
  onSuccess: () => void;
}

const typeLabels: Record<string, string> = {
  quiz: "Quiz", fill: "Completare", order: "Ordonare", truefalse: "A/F",
  card: "Cartonaș", open_answer: "Răspuns deschis", problem: "Problemă",
};

export default function CsvLessonImporter({ mode, chapterId, existingLessonCount, onSuccess }: CsvLessonImporterProps) {
  const [open, setOpen] = useState(false);
  const [refOpen, setRefOpen] = useState(false);
  const [meta, setMeta] = useState<{ title: string; description?: string; xp_reward?: number } | null>(null);
  const [parsed, setParsed] = useState<ParsedExercise[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [importing, setImporting] = useState(false);
  const [batch, setBatch] = useState<({ name: string } & ReturnType<typeof parseLessonCSV>)[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  // Banca primește și fișiere fără [META]: numai exerciții sau numai probleme.
  const parseFile = mode === "eval" ? parseBankFile : (_name: string, text: string) => parseLessonCSV(text);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length > 1) {
      // Mai multe lecții odată, în ordinea numelor de fișiere.
      files.sort((a, b) => a.name.localeCompare(b.name, "ro", { numeric: true }));
      Promise.all(files.map(async (f) => ({ name: f.name, ...parseFile(f.name, await f.text()) }))).then((list) => {
        setMeta(null); setParsed([]); setErrors([]);
        setBatch(list);
      });
      return;
    }
    setBatch([]);
    const file = files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const result = parseFile(file.name, text);
      setMeta(result.meta);
      setParsed(result.exercises);
      setErrors(result.errors);
    };
    reader.readAsText(file);
  };

  const allowedTypes = mode === "content" ? CONTENT_TYPES : EVAL_TYPES;
  // Memoize derived arrays from `parsed` so downstream useMemo/useEffect dependencies are stable.
  // Without memoization, .filter() returns a new array reference on every render and triggers
  // an infinite render loop in the microcompetency-fetch effect below.
  const validExercises = useMemo(() => parsed.filter(ex => !ex.error), [parsed]);
  const importableExercises = useMemo(
    () => validExercises.filter(ex => allowedTypes.includes(ex.type)),
    [validExercises, allowedTypes],
  );
  const skippedExercises = useMemo(
    () => validExercises.filter(ex => !allowedTypes.includes(ex.type)),
    [validExercises, allowedTypes],
  );
  const totalCompetencyTags = importableExercises.reduce((acc, ex) => acc + (ex.competencies?.length || 0), 0);
  const missingCodeWarnings = useMemo(
    () => importableExercises.filter(ex =>
      (ex.type === "quiz" || ex.type === "truefalse") &&
      !ex.code_template && questionLooksLikeItNeedsCode(ex.question)
    ),
    [importableExercises],
  );

  // Aggregate competency codes for preview
  const competencyAggregate = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ex of importableExercises) {
      for (const c of ex.competencies || []) {
        const key = c.toUpperCase();
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [importableExercises]);

  // Stable key derived from codes — avoids depending on the array reference itself.
  const competencyKey = useMemo(
    () => competencyAggregate.map(([c]) => c).join(","),
    [competencyAggregate],
  );

  // Fetch microcompetency titles for preview tooltips & "unknown" marking
  const [microInfo, setMicroInfo] = useState<Map<string, { title: string; id: string }>>(new Map());
  useEffect(() => {
    const codes = competencyKey ? competencyKey.split(",") : [];
    if (codes.length === 0) { setMicroInfo(new Map()); return; }
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("microcompetencies")
        .select("id, code, title")
        .in("code", codes);
      if (cancelled) return;
      const m = new Map<string, { title: string; id: string }>();
      (data || []).forEach((r: any) => m.set(r.code.toUpperCase(), { title: r.title, id: r.id }));
      setMicroInfo(m);
    })();
    return () => { cancelled = true; };
  }, [competencyKey]);

  const unknownCodesPreview = competencyAggregate.filter(([c]) => !microInfo.has(c)).map(([c]) => c);

  const batchReady = batch.length > 0 && batch.every((b) => b.meta && b.errors.length === 0 && b.exercises.every((ex) => allowedTypes.includes(ex.type)));

  const handleImport = async () => {
    if (!meta || importableExercises.length === 0) return;
    setImporting(true);
    try {
      await importLesson(meta, importableExercises, existingLessonCount);
      closeDialog();
    } catch (err: any) {
      toast.error(err.message || "Eroare la import");
    } finally {
      setImporting(false);
    }
  };

  const handleImportBatch = async () => {
    if (!batchReady) return;
    setImporting(true);
    let done = 0;
    try {
      for (const b of batch) {
        await importLesson(b.meta!, b.exercises, existingLessonCount + done);
        done++;
      }
      closeDialog();
    } catch (err: any) {
      // Lecțiile deja create rămân; păstrăm în listă numai ce nu s-a importat.
      setBatch(batch.slice(done));
      if (done > 0) onSuccess();
      toast.error(`S-au importat ${done} din ${batch.length} lecții. ${err.message || "Eroare la import"}`);
    } finally {
      setImporting(false);
    }
  };

  const closeDialog = () => {
    setOpen(false);
    setMeta(null);
    setParsed([]);
    setErrors([]);
    setBatch([]);
    onSuccess();
  };

  const importLesson = async (meta: ParsedLessonMeta, importableExercises: ParsedExercise[], sortOrder: number) => {
      const lessonId = mode === "eval"
        ? `eval-l-${Date.now()}-${sortOrder}`
        : `${chapterId}-l${Date.now()}-${sortOrder}`;

      // Create lesson
      if (mode === "eval") {
        const { error } = await supabase.from("eval_lessons").insert({
          id: lessonId, chapter_id: chapterId, title: meta.title, sort_order: sortOrder,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.from("lessons").insert({
          id: lessonId, chapter_id: chapterId, title: meta.title,
          description: meta.description || "", xp_reward: meta.xp_reward || 20,
          sort_order: sortOrder,
        });
        if (error) throw error;
      }

      // Build exercise rows + capture id ↔ competency codes
      const table = mode === "eval" ? "eval_exercises" : "exercises";
      const prefix = mode === "eval" ? "eval-" : `${lessonId}-`;
      const rows = importableExercises.map((ex, i) => {
        const dbRow = exerciseToDbRow(ex, lessonId, i, prefix, i);
        return { dbRow, competencies: splitCompetencyCodes(ex.competencies) };
      });

      const cleaned = rows.map(({ dbRow }) => {
        if (mode === "content") {
          const { solution, test_cases, ...rest } = dbRow;
          return { ...rest, pairs: null };
        }
        // eval_exercises nu are coloana xp
        const { xp, ...rest } = dbRow;
        return rest;
      });

      let insertedCount = cleaned.length;
      if (cleaned.length > 0) {
        const { data: insertedRows, error } = await supabase.from(table).insert(cleaned as any).select("id");
        if (error) {
          // Nu lăsăm în urmă lecția goală creată mai sus.
          await supabase.from(mode === "eval" ? "eval_lessons" : "lessons").delete().eq("id", lessonId);
          throw error;
        }
        insertedCount = insertedRows?.length ?? cleaned.length;
      }

      // ===== Map competency codes → microcompetency UUIDs and insert item_competencies =====
      let mappingsCreated = 0;
      const unknownCodes = new Set<string>();
      const allCodes = Array.from(new Set(rows.flatMap(r => r.competencies)));

      if (allCodes.length > 0) {
        const { data: micros, error: microErr } = await supabase
          .from("microcompetencies")
          .select("id, code")
          .in("code", allCodes);

        if (microErr) {
          toast.warning("Lecția a fost creată, dar nu am putut căuta competențele: " + microErr.message);
        } else {
          const codeToId = new Map((micros || []).map(m => [m.code.toUpperCase(), m.id]));
          for (const c of allCodes) {
            if (!codeToId.has(c.toUpperCase())) unknownCodes.add(c);
          }

          const mappingRows: { item_type: string; item_id: string; microcompetency_id: string; weight: number }[] = [];
          for (const { dbRow, competencies } of rows) {
            for (const code of competencies) {
              const microId = codeToId.get(code.toUpperCase());
              if (microId) {
                mappingRows.push({
                  item_type: mode === "eval" ? "eval_exercise" : "exercise",
                  item_id: dbRow.id,
                  microcompetency_id: microId,
                  weight: 1.0,
                });
              }
            }
          }

          if (mappingRows.length > 0) {
            const { error: mapErr } = await supabase.from("item_competencies").insert(mappingRows);
            if (mapErr) {
              toast.warning("Exercițiile au fost create, dar maparea competențelor a eșuat: " + mapErr.message);
            } else {
              mappingsCreated = mappingRows.length;
            }
          }
        }
      }

      const distinctCodes = new Set(rows.flatMap(r => r.competencies.map(c => c.toUpperCase())));
      const knownDistinct = distinctCodes.size - unknownCodes.size;
      let successMsg = `Lecție "${meta.title}" creată cu ${insertedCount} exerciții`;
      if (insertedCount !== importableExercises.length) {
        successMsg += ` (din ${importableExercises.length} preview — ${importableExercises.length - insertedCount} respinse)`;
      }
      if (mappingsCreated > 0) {
        successMsg += ` și ${mappingsCreated} mapări către ${knownDistinct} microcompetențe`;
      }
      if (unknownCodes.size > 0) {
        successMsg += ` (${unknownCodes.size} coduri ignorate)`;
      }
      toast.success(successMsg + "!");

      if (unknownCodes.size > 0) {
        toast.warning(`Coduri necunoscute (ignorate): ${Array.from(unknownCodes).join(", ")}`);
      }
  };

  return (
    <>
      <Button variant="ghost" size="sm" className="text-xs h-7 px-2" onClick={() => setOpen(true)}>
        <Upload className="h-3 w-3 mr-1" />Import lecție CSV
      </Button>

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setMeta(null); setParsed([]); setErrors([]); setBatch([]); } }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Import lecție din CSV</DialogTitle>
            <DialogDescription>
              Fișierul trebuie să conțină secțiunile <code className="text-primary">[META]</code> și <code className="text-primary">[EXERCISES]</code>.
              Poți include și competențele direct în CSV.
            </DialogDescription>
          </DialogHeader>

          <input ref={fileRef} type="file" multiple accept=".csv,.txt" onChange={handleFile} className="hidden" />
          <Button variant="outline" onClick={() => fileRef.current?.click()} className="w-full">
            <FileText className="h-4 w-4 mr-2" />Alege unul sau mai multe fișiere CSV
          </Button>

          {batch.length > 0 && (
            <div className="space-y-3">
              <ul className="max-h-60 space-y-1 overflow-y-auto">
                {batch.map((b) => (
                  <li key={b.name} className="rounded border border-border bg-secondary/20 p-2 text-xs">
                    <span className="font-medium text-foreground">{b.meta?.title ?? b.name}</span>{" "}
                    <span className="text-muted-foreground">· {b.exercises.length} exerciții</span>
                    {b.errors.map((err, i) => <p key={i} className="text-destructive">⚠ {err}</p>)}
                    {b.exercises.some((ex) => !allowedTypes.includes(ex.type)) && <p className="text-destructive">⚠ Conține tipuri de exerciții nepermise aici.</p>}
                  </li>
                ))}
              </ul>
              <Button onClick={handleImportBatch} disabled={importing || !batchReady} className="w-full">
                {importing ? "Se importă..." : `Creează ${lessonCount(batch.length)}`}
              </Button>
            </div>
          )}

          {meta && (
            <div className="rounded border border-border bg-secondary/20 p-3 space-y-1">
              <p className="text-sm font-medium text-foreground">📚 {meta.title}</p>
              {meta.description && <p className="text-xs text-muted-foreground">{meta.description}</p>}
              {meta.xp_reward && <p className="text-xs text-muted-foreground">{meta.xp_reward} XP</p>}
            </div>
          )}

          {parsed.length > 0 && (
            <div className="space-y-3">
              <div className="text-sm text-foreground font-medium">
                {importableExercises.length} exerciții importabile / {parsed.length} total
                {totalCompetencyTags > 0 && (
                  <span className="ml-2 text-primary">• {totalCompetencyTags} mapări de competențe</span>
                )}
              </div>

              {skippedExercises.length > 0 && (
                <div className="text-xs text-amber-400 bg-amber-400/10 border border-amber-400/30 rounded p-2">
                  ⚠ {skippedExercises.length} exerciții excluse (tipuri nepermise: {skippedExercises.map(e => typeLabels[e.type] || e.type).join(", ")})
                </div>
              )}

              {missingCodeWarnings.length > 0 && (
                <div className="text-xs text-amber-500 bg-amber-500/10 border border-amber-500/40 rounded p-2 space-y-1">
                  <p className="font-semibold">⚠ {missingCodeWarnings.length} exerciții par să aibă cod lipsă</p>
                  <p className="text-amber-500/80">Întrebări scurte tip „Ce se afișează?" fără <code>code_template</code> populat. Verifică CSV-ul — probabil ai uitat coloana <code>code_template</code>:</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {missingCodeWarnings.slice(0, 5).map((e, i) => (
                      <li key={i} className="truncate">{e.question}</li>
                    ))}
                    {missingCodeWarnings.length > 5 && <li>… +{missingCodeWarnings.length - 5}</li>}
                  </ul>
                </div>
              )}

              {competencyAggregate.length > 0 && (
                <div className="rounded border border-primary/20 bg-primary/5 p-2.5 space-y-1.5">
                  <p className="text-[11px] font-medium text-foreground flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-primary" />
                    Competențe detectate în această lecție
                    <span className="text-muted-foreground font-normal">
                      ({competencyAggregate.length} unice
                      {unknownCodesPreview.length > 0 && `, ${unknownCodesPreview.length} necunoscute`})
                    </span>
                  </p>
                  <TooltipProvider delayDuration={150}>
                    <div className="flex flex-wrap gap-1">
                      {competencyAggregate.map(([code, count]) => {
                        const info = microInfo.get(code);
                        const known = !!info;
                        return (
                          <Tooltip key={code}>
                            <TooltipTrigger asChild>
                              <span
                                className={`font-mono text-[10px] px-1.5 py-0.5 rounded border cursor-help ${
                                  known
                                    ? "bg-primary/10 border-primary/30 text-primary"
                                    : "bg-destructive/10 border-destructive/40 text-destructive"
                                }`}
                              >
                                {code} <span className="opacity-60">×{count}</span>
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="max-w-xs">
                              {known
                                ? <span className="text-xs">{info.title}</span>
                                : <span className="text-xs text-destructive">Cod necunoscut — va fi ignorat la import</span>}
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  </TooltipProvider>
                </div>
              )}

              <div className="space-y-1 max-h-48 overflow-y-auto">
                {parsed.map((ex, i) => (
                  <div key={i} className={`flex items-center gap-2 text-xs p-2 rounded border ${ex.error ? "border-destructive/50 bg-destructive/5" : "border-border bg-secondary/20"}`}>
                    <span className="font-mono text-muted-foreground w-5">#{i + 1}</span>
                    {ex.error ? (
                      <>
                        <AlertCircle className="h-3 w-3 text-destructive shrink-0" />
                        <span className="text-destructive">{ex.error}</span>
                      </>
                    ) : (
                      <>
                        <Check className="h-3 w-3 text-primary shrink-0" />
                        <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary font-medium shrink-0">{typeLabels[ex.type] || ex.type}</span>
                        <span className="truncate text-foreground flex-1">{ex.question}</span>
                        {ex.competencies && ex.competencies.length > 0 && (
                          <TooltipProvider delayDuration={150}>
                            <div className="flex gap-0.5 shrink-0">
                              {ex.competencies.map((c) => {
                                const code = c.toUpperCase();
                                const info = microInfo.get(code);
                                const known = !!info;
                                return (
                                  <Tooltip key={code}>
                                    <TooltipTrigger asChild>
                                      <span
                                        className={`font-mono text-[10px] px-1 rounded border cursor-help ${
                                          known
                                            ? "text-primary/80 bg-primary/5 border-primary/20"
                                            : "text-destructive bg-destructive/10 border-destructive/30"
                                        }`}
                                      >
                                        {code}
                                      </span>
                                    </TooltipTrigger>
                                    <TooltipContent side="top" className="max-w-xs">
                                      {known
                                        ? <span className="text-xs">{info.title}</span>
                                        : <span className="text-xs text-destructive">Cod necunoscut — va fi ignorat</span>}
                                    </TooltipContent>
                                  </Tooltip>
                                );
                              })}
                            </div>
                          </TooltipProvider>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>

              {errors.length > 0 && (
                <div className="text-xs text-destructive space-y-0.5">
                  {errors.map((e, i) => <p key={i}>⚠ {e}</p>)}
                </div>
              )}

              <Button onClick={handleImport} disabled={importing || !meta || importableExercises.length === 0} className="w-full">
                {importing ? "Se importă..." : `Creează lecția cu ${importableExercises.length} exerciții`}
              </Button>
            </div>
          )}

          <div className="text-xs text-muted-foreground space-y-2 border-t border-border pt-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-medium text-foreground">Format CSV</p>
              <div className="flex gap-1">
                <Button variant="link" size="sm" className="text-[10px] h-auto p-0" onClick={() => setRefOpen(true)}>
                  <BookOpen className="h-3 w-3 mr-1" />Vezi microcompetențele
                </Button>
                <Button variant="link" size="sm" className="text-[10px] h-auto p-0" onClick={() => downloadCSV(mode === "content" ? getContentLessonTemplateCSV() : getLessonTemplateCSV(), `template-lectie-${mode === "content" ? "continut" : "evaluare"}.csv`)}>
                  <Download className="h-3 w-3 mr-1" />Descarcă exemplu complet
                </Button>
              </div>
            </div>

            <ul className="list-disc pl-4 space-y-1 text-[11px]">
              <li><code className="text-primary">[META]</code>: <code>title</code>, <code>description</code>, <code>xp_reward</code></li>
              <li><code className="text-primary">[EXERCISES]</code>: tipuri permise — quiz, truefalse, fill, order, card{mode === "eval" ? ", open_answer, problem" : ""}</li>
              <li>
                <strong className="text-foreground">Coloana <code className="text-primary">competencies</code></strong> (opțională): coduri de microcompetențe separate prin <code className="text-primary">;</code>
                <br />
                <span className="ml-0">Exemplu: <code className="text-primary">M61;M21;M29</code></span>
              </li>
              <li>Codurile necunoscute sunt ignorate cu avertisment — restul importului continuă.</li>
              <li className="text-amber-400/80">Dacă un câmp conține virgulă, încadrează-l cu ghilimele: <code>"text cu, virgulă"</code></li>
            </ul>

            <div className="bg-secondary/30 border border-border rounded p-2 mt-2">
              <p className="text-[10px] font-medium text-foreground mb-1">Exemplu rând cu competențe:</p>
              <pre className="text-[10px] font-mono text-muted-foreground whitespace-pre-wrap break-all leading-tight">
quiz,"Ce este o listă?",a,b,c,d,b,"explicație",,,,,,,,,M61;M21
              </pre>
              <p className="text-[10px] text-muted-foreground mt-1">
                Ultima coloană = două competențe (M61 și M21) cu pondere egală.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <MicrocompetenciesReference open={refOpen} onOpenChange={setRefOpen} />
    </>
  );
}
