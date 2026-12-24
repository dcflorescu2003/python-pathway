import AuthorNote from "@/components/web/AuthorNote";
import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { AlertTriangle, ArrowLeft, ArrowRight } from "lucide-react";
import WebLayout from "@/components/web/WebLayout";
import { Button } from "@/components/ui/button";
import { useSeoHead } from "@/hooks/useSeoHead";
import PseudocodeExample from "@/components/web/PseudocodeExample";
import { pseudoLessons, getPseudoLesson } from "@/data/pseudocodeLessons";
import { pseudoLessonExercises } from "@/data/chapterExercises";
import { ProposedExercises, PracticeCta } from "@/components/web/ProposedExercises";

const PseudocodeLessonPage = () => {
  const { slug } = useParams();
  const lesson = getPseudoLesson(slug);
  useSeoHead({ canonicalPath: lesson ? `/pseudocod/lectii/${lesson.slug}` : undefined, noindex: !lesson, ogType: "article" });

  if (!lesson) {
    return (
      <WebLayout>
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Lecție negăsită</h1>
          <Button asChild variant="outline" className="mt-6"><Link to="/pseudocod">Înapoi la pseudocod</Link></Button>
        </div>
      </WebLayout>
    );
  }
  const i = pseudoLessons.indexOf(lesson);
  const prev = pseudoLessons[i - 1];
  const next = pseudoLessons[i + 1];

  return (
    <WebLayout>
      <Helmet>
        <title>{`${lesson.title} — Lecția ${lesson.number} de pseudocod | PyRo`}</title>
        <meta name="description" content={lesson.description} />
      </Helmet>
      <article className="mx-auto max-w-3xl px-4 py-12">
        <Link to="/pseudocod" className="text-sm text-muted-foreground hover:text-foreground">← Pseudocod</Link>
        <div className="mt-4 text-xs font-mono uppercase tracking-wider text-primary">Lecția {lesson.number}</div>
        <h1 className="mt-1 text-3xl font-bold">{lesson.title}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{lesson.description}</p>
        <AuthorNote crumbs={[{ name: "Acasă", path: "/" }, { name: "Pseudocod", path: "/pseudocod" }, { name: lesson.title, path: `/pseudocod/lectii/${lesson.slug}` }]} headline={lesson.title} description={lesson.description} />

        <div className="mt-8 space-y-3">
          {lesson.intro.map((p, k) => <p key={k} className="leading-relaxed text-foreground/90">{p}</p>)}
        </div>

        {lesson.sections.map((s, n) => (
          <section key={s.title} className="mt-10">
            <h2 className="flex items-center gap-3 text-xl font-semibold">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-mono font-bold text-primary-foreground">{n + 1}</span>
              {s.title}
            </h2>
            {s.paragraphs.map((p, k) => (
              <p key={k} className="mt-3 leading-relaxed text-foreground/90">{p}</p>
            ))}
            {s.figure && (
              <figure className="mt-5">
                <img src={s.figure.src} alt={s.figure.alt} width={s.figure.width} height={s.figure.height} loading="lazy" decoding="async" className="h-auto w-full rounded-xl border border-border/60" />
                {s.figure.caption && <figcaption className="mt-2 text-center text-sm text-muted-foreground">{s.figure.caption}</figcaption>}
              </figure>
            )}
            {s.warning && (
              <div role="note" className="mt-5 flex items-start gap-3 rounded-xl border-2 border-destructive bg-destructive/15 p-4">
                <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-destructive" aria-hidden="true" />
                <div>
                  <p className="font-mono text-sm tracking-wider text-red-300"><strong className="font-extrabold">EXEMPLU GREȘIT</strong></p>
                  <p className="mt-1 leading-relaxed text-foreground">{s.warning}</p>
                </div>
              </div>
            )}
            {s.code && <PseudocodeExample code={s.code} input={s.input} output={s.output} wrong={!!s.warning} />}
            {s.table && (
              <div className="mt-4 overflow-x-auto rounded-xl border border-border/60">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted/40">
                    <tr>{s.table.head.map((h, k) => <th key={k} scope="col" className="px-3 py-2 font-mono font-semibold">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {s.table.rows.map((row, k) => (
                      <tr key={k} className="border-t border-border/60">{row.map((c, m) => <td key={m} className="px-3 py-2 font-mono">{c}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {s.python && (
              <div className="mt-4">
                <p className="text-xs font-mono uppercase text-primary">Același algoritm în Python</p>
                <pre className="mt-1 overflow-x-auto rounded-xl border border-border/60 bg-muted/20 p-4 font-mono text-sm leading-relaxed"><code>{s.python}</code></pre>
              </div>
            )}
          </section>
        ))}

        <section className="mt-12">
          <h2 className="text-xl font-semibold">Greșeli frecvente</h2>
          <ul className="mt-3 list-disc space-y-2 pl-6 leading-relaxed text-foreground/90">{lesson.pitfalls.map((p, k) => <li key={k}>{p}</li>)}</ul>
        </section>
        <ProposedExercises items={[...(pseudoLessonExercises[lesson.slug] ?? []), ...lesson.exercises]} />
        <section className="mt-12">
          <h2 className="text-xl font-semibold">Întrebări frecvente</h2>
          <div className="mt-3 space-y-4">
            {lesson.faq.map((x, k) => (
              <div key={k}><h3 className="font-semibold">{x.q}</h3><p className="mt-1 leading-relaxed text-foreground/90">{x.a}</p></div>
            ))}
          </div>
        </section>
        <section className="mt-12">
          <h2 className="text-xl font-semibold">Vezi și</h2>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            {lesson.related.map((x) => (
              <li key={x.to}><Link to={x.to} className="text-primary underline underline-offset-4">{x.label}</Link></li>
            ))}
          </ul>
        </section>
        <PracticeCta />

        <nav className="mt-12 flex flex-wrap justify-between gap-3">
          {prev ? (
            <Button asChild variant="outline" className="min-h-[48px] gap-2">
              <Link to={`/pseudocod/lectii/${prev.slug}`}><ArrowLeft className="h-4 w-4" /> {prev.title}</Link>
            </Button>
          ) : <span />}
          {next ? (
            <Button asChild className="min-h-[48px] gap-2">
              <Link to={`/pseudocod/lectii/${next.slug}`}>{next.title} <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          ) : (
            <Button asChild className="min-h-[48px] gap-2">
              <Link to="/pseudocod">Rezolvă probleme <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          )}
        </nav>
      </article>
    </WebLayout>
  );
};

export default PseudocodeLessonPage;
