import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ProposedExercise } from "@/data/chapterExercises";

export const ProposedExercises = ({ items }: { items?: ProposedExercise[] }) => {
  if (!items?.length) return null;
  return (
    <section className="mt-12">
      <h2 className="text-xl font-semibold">Exerciții propuse</h2>
      <div className="mt-3 space-y-3">
        {items.map((e, k) => (
          <details key={k} className="rounded-lg border border-border/60 p-4">
            <summary className="cursor-pointer whitespace-pre-wrap break-words leading-relaxed">{k + 1}. {e.q}</summary>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">{e.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
};

export const PracticeCta = () => (
  <div className="mt-12 rounded-xl border border-border/60 bg-muted/20 p-6 text-center">
    <h2 className="text-lg font-semibold">Exersează ce ai învățat</h2>
    <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">În aplicația PyRo ai exerciții interactive și probleme cu corectare automată. Gratuit.</p>
    <Button asChild className="mt-4 gap-2"><Link to="/auth">Începe exercițiile gratuit<ArrowRight className="h-4 w-4" /></Link></Button>
  </div>
);
