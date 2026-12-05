import { useEffect } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import WebLayout from "@/components/web/WebLayout";
import { Button } from "@/components/ui/button";
import { useSeoHead } from "@/hooks/useSeoHead";
import PseudoProblemCard from "@/components/web/PseudoProblemCard";
import { pseudoChapters } from "@/data/pseudocodeProblems";
import { pseudoLessons } from "@/data/pseudocodeLessons";
import { getPseudoGroup, groupOfProblem, groupProblems, pseudoProblemGroups } from "@/data/pseudocodeProblemGroups";

const PseudocodeProblemPage = () => {
  const { slug } = useParams();
  const { hash } = useLocation();
  const g = getPseudoGroup(slug);
  const legacy = !g ? groupOfProblem(slug) : undefined;
  useSeoHead({ canonicalPath: g ? `/pseudocod/probleme/${g.slug}` : undefined, noindex: !g, ogType: "article" });

  const target = hash.slice(1);
  useEffect(() => {
    if (!target) return;
    const el = document.getElementById(target);
    el?.scrollIntoView();
  }, [target, g?.slug]);

  if (legacy) return <Navigate to={`/pseudocod/probleme/${legacy.slug}#${slug}`} replace />;

  if (!g) {
    return (
      <WebLayout>
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Pagină negăsită</h1>
          <Button asChild variant="outline" className="mt-6"><Link to="/pseudocod">Înapoi la pseudocod</Link></Button>
        </div>
      </WebLayout>
    );
  }

  const problems = groupProblems(g);
  const lesson = pseudoLessons.find((l) => l.slug === g.lessonSlug);
  const i = pseudoProblemGroups.indexOf(g);
  const prev = pseudoProblemGroups[i - 1];
  const next = pseudoProblemGroups[i + 1];

  return (
    <WebLayout>
      <Helmet>
        <title>{`${g.title} — rezolvate în pseudocod | PyRo`}</title>
        <meta name="description" content={g.description} />
      </Helmet>
      <article className="mx-auto max-w-3xl px-4 py-12">
        <Link to="/pseudocod" className="text-sm text-muted-foreground hover:text-foreground">← Pseudocod</Link>
        <div className="mt-4 text-xs font-mono uppercase tracking-wider text-primary">
          Capitolul {g.chapter} · {pseudoChapters[g.chapter].title} · {problems.length} probleme
        </div>
        <h1 className="mt-1 text-3xl font-bold leading-tight">{g.title}</h1>
        <div className="mt-5 space-y-3">
          {g.intro.map((p, k) => <p key={k} className="leading-relaxed text-foreground/90">{p}</p>)}
        </div>
        {lesson && (
          <Link to={`/pseudocod/lectii/${lesson.slug}`} className="mt-5 flex min-h-12 items-center gap-2 rounded-lg border border-primary/40 bg-muted/20 px-4 py-3 text-sm hover:border-primary">
            <BookOpen className="h-4 w-4 text-primary" /> Teoria: {lesson.title}
          </Link>
        )}
        <nav aria-label="Probleme" className="mt-6">
          <ol className="grid gap-1 text-sm sm:grid-cols-2">
            {problems.map((p, k) => (
              <li key={p.slug}><a href={`#${p.slug}`} className="text-muted-foreground hover:text-primary">{k + 1}. {p.title}</a></li>
            ))}
          </ol>
        </nav>
        <div className="mt-8 space-y-6">
          {problems.map((p, k) => <PseudoProblemCard key={p.slug} p={p} n={k + 1} defaultOpen={p.slug === target} />)}
        </div>
        <div className="mt-10 rounded-xl border border-border/60 bg-muted/20 p-5 text-sm">
          Vrei să scrii aceiași algoritmi în Python? Găsești teoria în{" "}
          <Link to="/invata" className="text-primary underline">lecțiile gratuite de Python</Link>.
        </div>
        <nav className="mt-10 flex flex-wrap justify-between gap-3">
          {prev ? (
            <Button asChild variant="outline" className="min-h-[48px] gap-2"><Link to={`/pseudocod/probleme/${prev.slug}`}><ArrowLeft className="h-4 w-4" /> {prev.title}</Link></Button>
          ) : <span />}
          {next && (
            <Button asChild className="min-h-[48px] gap-2"><Link to={`/pseudocod/probleme/${next.slug}`}>{next.title} <ArrowRight className="h-4 w-4" /></Link></Button>
          )}
        </nav>
      </article>
    </WebLayout>
  );
};

export default PseudocodeProblemPage;
