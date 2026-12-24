import { Link, useParams, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { AlertTriangle, ArrowLeft, ArrowRight } from "lucide-react";
import WebLayout from "@/components/web/WebLayout";
import { Button } from "@/components/ui/button";
import { useSeoHead } from "@/hooks/useSeoHead";
import { learnChapters } from "@/data/learnChapters";
import { articlesForChapter, getLessonArticle } from "@/data/lessonArticles";

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="text-xl font-semibold">{children}</h2>;

const LessonArticlePage = () => {
  const { slug, article } = useParams();
  const chapter = learnChapters.find((c) => c.slug === slug);
  const a = getLessonArticle(slug, article);

  useSeoHead({
    canonicalPath: a ? `/invata/${a.chapterSlug}/${a.slug}` : undefined,
    noindex: !a,
    ogType: "article",
  });

  // Adresă veche: mulțimile au acum capitolul lor.
  if (slug === "tupluri-dictionare-multimi" && article === "multimi-in-python") {
    return <Navigate to="/invata/multimi/multimi-in-python" replace />;
  }

  if (!chapter || !a) {
    return (
      <WebLayout>
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Articol negăsit</h1>
          <Button asChild variant="outline" className="mt-6"><Link to="/invata">Înapoi la lecții</Link></Button>
        </div>
      </WebLayout>
    );
  }

  const gradeLabel = chapter.grade === 11 ? "a XI-a" : chapter.grade === 10 ? "a X-a" : "a IX-a";
  const list = articlesForChapter(chapter.slug);
  const i = list.indexOf(a);
  const prev = list[i - 1];
  const next = list[i + 1];

  return (
    <WebLayout>
      <Helmet>
        <title>{`${a.title} — Python clasa ${gradeLabel} | PyRo`}</title>
        <meta name="description" content={a.description} />
      </Helmet>
      <article className="mx-auto max-w-3xl px-4 py-12">
        <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1 text-muted-foreground">
          <Link to={`/invata/${chapter.slug}`}><ArrowLeft className="h-4 w-4" />{chapter.title}</Link>
        </Button>
        <header className="mt-4">
          <p className="text-xs font-mono uppercase tracking-wider text-primary">Clasa {gradeLabel} · Articol aprofundat</p>
          <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">{a.title}</h1>
          <p className="mt-3 text-muted-foreground">{a.description}</p>
        </header>
        <div className="mt-8 space-y-3">
          {a.intro.map((p, k) => <p key={k} className="leading-relaxed text-foreground/90">{p}</p>)}
        </div>
        <div className="mt-10 space-y-10">
          {a.sections.map((s, k) => (
            <section key={k}>
              <h2 className="flex items-center gap-3 text-xl font-semibold">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-mono font-bold text-primary-foreground">{k + 1}</span>
                {s.title}
              </h2>
              <div className="mt-3 space-y-3">
                {s.paragraphs.map((p, j) => <p key={j} className="whitespace-pre-line leading-relaxed text-foreground/90">{p}</p>)}
              </div>
              {s.figure && (
                <figure className="mt-5">
                  <img
                    src={s.figure.src}
                    alt={s.figure.alt}
                    width={s.figure.width}
                    height={s.figure.height}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full rounded-xl border border-border/60"
                  />
                  {s.figure.caption && (
                    <figcaption className="mt-2 text-center text-sm text-muted-foreground">{s.figure.caption}</figcaption>
                  )}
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
              {s.code && (
                <pre className={`mt-4 overflow-x-auto rounded-xl bg-muted/40 p-4 font-mono text-sm leading-relaxed ${s.warning ? "border-2 border-destructive" : "border border-border/60"}`}><code>{s.code}</code></pre>
              )}
              {s.output && (
                <div className={`mt-2 rounded-xl bg-muted/20 p-3 ${s.warning ? "border-2 border-destructive" : "border border-primary/30"}`}>
                  <p className={`text-xs font-mono uppercase ${s.warning ? "font-bold text-red-300" : "text-primary"}`}>{s.warning ? "Se afișează (rezultat greșit)" : "Se afișează"}</p>
                  <pre className="mt-1 overflow-x-auto font-mono text-sm"><code>{s.output}</code></pre>
                </div>
              )}
            </section>
          ))}
          <section>
            <H2>Greșeli frecvente</H2>
            <ul className="mt-3 list-disc space-y-2 pl-6 leading-relaxed text-foreground/90">{a.pitfalls.map((p, k) => <li key={k}>{p}</li>)}</ul>
          </section>
          <section>
            <H2>Exerciții propuse</H2>
            <div className="mt-3 space-y-3">
              {a.exercises.map((e, k) => (
                <details key={k} className="rounded-lg border border-border/60 p-4">
                  <summary className="cursor-pointer leading-relaxed">{k + 1}. {e.q}</summary>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{e.a}</p>
                </details>
              ))}
            </div>
          </section>
          <section>
            <H2>Întrebări frecvente</H2>
            <div className="mt-3 space-y-4">
              {a.faq.map((f, k) => (
                <div key={k}><h3 className="font-semibold">{f.q}</h3><p className="mt-1 leading-relaxed text-foreground/90">{f.a}</p></div>
              ))}
            </div>
          </section>
          {!!a.related?.length && (
            <section>
              <H2>Vezi și</H2>
              <ul className="mt-3 list-disc space-y-2 pl-6">
                {a.related.map((link) => (
                  <li key={link.to}><Link to={link.to} className="text-primary underline underline-offset-4">{link.label}</Link></li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <div className="mt-12 rounded-xl border border-border/60 bg-muted/20 p-6 text-center">
          <h2 className="text-lg font-semibold">Exersează ce ai învățat</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">În aplicația PyRo ai exerciții interactive și probleme cu corectare automată. Gratuit.</p>
          <Button asChild className="mt-4 gap-2"><Link to="/auth">Începe exercițiile gratuit<ArrowRight className="h-4 w-4" /></Link></Button>
        </div>
        <nav className="mt-10 flex flex-col items-center gap-4 border-t border-border/60 pt-6 sm:flex-row sm:justify-between">
          {prev ? <Button asChild variant="outline" size="sm" className="h-auto max-w-full gap-1 whitespace-normal py-2 text-left sm:max-w-[48%]"><Link to={`/invata/${chapter.slug}/${prev.slug}`}><ArrowLeft className="h-4 w-4 shrink-0" />{prev.title}</Link></Button> : <span />}
          {next && <Button asChild variant="outline" size="sm" className="h-auto max-w-full gap-1 whitespace-normal py-2 text-left sm:max-w-[48%]"><Link to={`/invata/${chapter.slug}/${next.slug}`}>{next.title}<ArrowRight className="h-4 w-4 shrink-0" /></Link></Button>}
        </nav>
      </article>
    </WebLayout>
  );
};

export default LessonArticlePage;
