import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, BookOpen, Code2, FlaskConical, ListChecks } from "lucide-react";
import WebLayout from "@/components/web/WebLayout";
import { Button } from "@/components/ui/button";
import { useSeoHead } from "@/hooks/useSeoHead";
import { learnGrades, sectionsForGrade, type LearningResource, type Grade } from "@/data/learnGrades";

const icons = { "Lecție": BookOpen, "Articol": Code2, "Probleme": ListChecks, "Simulator": FlaskConical };

const LearnGradePage = ({ grade }: { grade: Grade }) => {
  const current = learnGrades.find((g) => g.grade === grade) ?? learnGrades[0];
  const sections = sectionsForGrade(current.grade);
  useSeoHead({
    title: `${current.label} — Lecții, articole și simulatoare de informatică | PyRo`,
    description: current.description,
    canonicalPath: `/invata/clasa-${current.grade}`,
    ogType: "website",
  });
  return <WebLayout>
    <section className="border-b border-border">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <Button asChild variant="link" className="mb-4 min-h-12 px-0 text-muted-foreground"><Link to="/invata"><ArrowLeft className="mr-2 h-4 w-4" />Lecții gratuite</Link></Button>
        <h1 className="text-3xl font-bold sm:text-4xl">Informatică · <span className="whitespace-nowrap">{current.label}</span></h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">{current.description}</p>
        <nav aria-label="Clase" className="mt-6 flex flex-wrap gap-2">
          {learnGrades.map((g) => <Button asChild key={g.grade} variant={g.grade === current.grade ? "default" : "outline"} className="min-h-12"><Link to={`/invata/clasa-${g.grade}`} aria-current={g.grade === current.grade ? "page" : undefined}>{g.label}</Link></Button>)}
        </nav>
      </div>
    </section>
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 pb-24 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside>
        <nav aria-label="Cuprins" className="lg:sticky lg:top-24">
          <h2 className="mb-3 font-mono text-sm text-primary">CUPRINS</h2>
          <ol className="divide-y divide-border border-y border-border">
            {sections.map((s, i) => <li key={s.id}><Button asChild variant="ghost" className="h-auto min-h-12 w-full justify-start whitespace-normal py-3 text-left"><a href={`#${s.id}`}><span className="mr-2 shrink-0 font-mono text-muted-foreground">{i + 1}.</span>{s.title}</a></Button></li>)}
          </ol>
        </nav>
      </aside>
      <main className="min-w-0 space-y-12">
        {sections.map((s, i) => <section key={s.id} id={s.id} className="scroll-mt-24">
          <div className="mb-4 flex items-baseline gap-3"><span className="font-mono text-primary">{String(i + 1).padStart(2, "0")}</span><h2 className="text-xl font-semibold sm:text-2xl">{s.title}</h2></div>
          <ol className="divide-y divide-border border-y border-border">
            {s.resources.map((r: LearningResource) => {
              const Icon = icons[r.kind];
              return <li key={r.href}><Link to={r.href} className="group flex min-h-14 items-start gap-3 py-4 transition-colors hover:bg-muted/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
                <Icon aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-primary" />
                <div className="min-w-0 flex-1"><span className="text-xs font-mono text-muted-foreground">{r.kind}</span><h3 className="mt-1 break-words text-base font-medium group-hover:text-primary">{r.title}</h3>{r.description && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{r.description}</p>}</div>
                <ArrowUpRight aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" />
              </Link></li>;
            })}
          </ol>
        </section>)}
      </main>
    </div>
  </WebLayout>;
};
export default LearnGradePage;