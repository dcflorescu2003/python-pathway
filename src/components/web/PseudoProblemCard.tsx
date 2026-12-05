import { useState } from "react";
import { Lightbulb, Eye, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import PseudocodeRunner from "@/components/web/PseudocodeRunner";
import type { PseudoProblem } from "@/data/pseudocodeProblems";
import { interpretPseudocode } from "@/lib/pseudocode/interpreter";

export default function PseudoProblemCard({ p, n, defaultOpen }: { p: PseudoProblem; n: number; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const exampleInput = p.tests[0];
  const exampleOutput = interpretPseudocode(p.solution, exampleInput).output;

  return (
    <section id={p.slug} className="scroll-mt-24 rounded-xl border border-border/60 bg-card">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xl font-semibold"><span className="mr-2 font-mono text-primary">{n}.</span>{p.title}</h2>
          <span className="shrink-0 rounded-md border border-border/60 px-2 py-0.5 text-xs font-mono text-muted-foreground">{p.difficulty}</span>
        </div>
        <p className="mt-3 leading-relaxed">{p.statement}</p>
        <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <div><h3 className="font-semibold">Date de intrare</h3><p className="text-muted-foreground">{p.inputFormat}</p></div>
          <div><h3 className="font-semibold">Date de ieșire</h3><p className="text-muted-foreground">{p.outputFormat}</p></div>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
            <div className="text-xs font-mono uppercase text-muted-foreground">Exemplu intrare</div>
            <pre className="mt-1 font-mono text-sm">{exampleInput}</pre>
          </div>
          <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
            <div className="text-xs font-mono uppercase text-muted-foreground">Exemplu ieșire</div>
            <pre className="mt-1 font-mono text-sm text-primary">{exampleOutput}</pre>
          </div>
        </div>
        <h3 className="mt-5 font-semibold">Explicație</h3>
        {p.explanation.map((e, k) => <p key={k} className="mt-2 leading-relaxed text-foreground/90">{e}</p>)}
        <Button variant={open ? "secondary" : "default"} className="mt-4 min-h-[48px] gap-2" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} /> {open ? "Închide editorul" : "Rezolvă în editor"}
        </Button>
      </div>
      {open && (
        <div className="space-y-4 border-t border-border/60 p-5">
          <PseudocodeRunner initialCode={p.starter ?? "// Scrie algoritmul tău aici\n"} initialInput={exampleInput} check={{ solution: p.solution, tests: p.tests }} />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="min-h-[48px] gap-2" onClick={() => setShowHint((v) => !v)}>
              <Lightbulb className="h-4 w-4" /> {showHint ? "Ascunde indiciul" : "Arată un indiciu"}
            </Button>
            <Button variant="outline" className="min-h-[48px] gap-2" onClick={() => setShowSolution((v) => !v)}>
              <Eye className="h-4 w-4" /> {showSolution ? "Ascunde rezolvarea" : "Vezi rezolvarea"}
            </Button>
          </div>
          {showHint && <p className="rounded-lg border border-border/60 bg-muted/20 p-4">{p.hint}</p>}
          {showSolution && <pre className="overflow-x-auto rounded-lg border border-border/60 bg-muted/20 p-4 font-mono text-sm text-primary">{p.solution}</pre>}
        </div>
      )}
    </section>
  );
}
