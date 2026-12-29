import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, ArrowRight } from "lucide-react";
import WebLayout from "@/components/web/WebLayout";
import { Button } from "@/components/ui/button";
import { useSeoHead } from "@/hooks/useSeoHead";
import { simulators, getSimTheory, getSimContext } from "@/data/simulators";
import { learnChapters } from "@/data/learnChapters";
import { getSimArticle } from "@/data/simArticles";
import SimArticleView from "@/components/web/SimArticleView";
import SimExtraView from "@/components/web/SimExtraView";
import { simExtras } from "@/data/simExtras";

const LABELS = ["Ce rezolvă", "Cum funcționează", "Exemplu", "Ce urmărești în simulare", "Complexitate", "Încearcă singur"];

export default function SimulatorPage() {
  const { slug } = useParams();
  const sim = simulators.find((s) => s.slug === slug);
  useSeoHead({ canonicalPath: sim ? `/simulatoare/${sim.slug}` : undefined, noindex: !sim, ogType: "article" });

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [frameHeight, setFrameHeight] = useState(1200);

  // Înălțimea iframe-ului se ajustează la conținutul simulatorului, ca să nu
  // rămână spațiu mort sau bară de derulare în interiorul paginii.
  useEffect(() => {
    const frame = iframeRef.current;
    if (!frame) return;
    let observer: ResizeObserver | undefined;
    let timers: number[] = [];

    const measure = () => {
      const doc = frame.contentDocument;
      if (!doc?.body) return;
      const next = Math.max(doc.body.scrollHeight, doc.documentElement.scrollHeight);
      if (next > 40) setFrameHeight(next + 16);
    };

    const attach = () => {
      measure();
      const doc = frame.contentDocument;
      if (doc?.body && typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(measure);
        observer.observe(doc.body);
      }
      timers = [150, 500, 1500].map((delay) => window.setTimeout(measure, delay));
    };

    if (frame.contentDocument?.readyState === "complete") attach();
    else frame.addEventListener("load", attach);

    return () => {
      frame.removeEventListener("load", attach);
      observer?.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [sim?.slug]);

  if (!sim) {
    return (
      <WebLayout>
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Simulator negăsit</h1>
          <Button asChild variant="outline" className="mt-6"><Link to="/simulatoare">Toate simulatoarele</Link></Button>
        </div>
      </WebLayout>
    );
  }

  const theory = getSimTheory(sim.key) ?? [];
  const context = getSimContext(sim.key);
  const article = getSimArticle(sim.key);
  const extra = simExtras[sim.key];
  const siblings = simulators.filter((s) => s.group === sim.group);
  const i = siblings.indexOf(sim);
  const prev = siblings[i - 1];
  const next = siblings[i + 1];
  const chapters = learnChapters.filter((c) => sim.chapters.includes(c.slug));

  return (
    <WebLayout>
      <Helmet>
        <title>{`${sim.title} — simulator pas cu pas | PyRo`}</title>
        <meta name="description" content={`${theory[0] ?? sim.title} Simulator interactiv gratuit, cu explicații și cod Python.`} />
      </Helmet>
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-8">
        <Link to="/simulatoare" className="inline-flex min-h-12 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Toate simulatoarele
        </Link>
        <p className="font-mono text-xs uppercase tracking-wider text-primary">{sim.group} · Simulator</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{sim.title}</h1>
        {theory[0] && <p className="mt-3 max-w-3xl text-muted-foreground">{theory[0]}</p>}

        {sim.group === "Grafuri" && (
          <nav aria-label="Algoritmi pe grafuri" className="mt-6 flex flex-wrap gap-2">
            {siblings.map((s) => (
              <Button key={s.slug} asChild size="sm" variant={s.slug === sim.slug ? "default" : "outline"} className="min-h-12">
                <Link to={`/simulatoare/${s.slug}`}>{s.title.split(" · ")[0].replace("Algoritmul lui ", "")}</Link>
              </Button>
            ))}
            <p className="w-full text-xs text-muted-foreground">Graful pe care îl construiești se păstrează când treci de la un algoritm la altul.</p>
          </nav>
        )}

        <div className="mt-6 overflow-hidden rounded-xl border border-border/60">
          <iframe
            ref={iframeRef}
            key={sim.slug}
            title={`Simulator ${sim.title}`}
            src={`/algolab/index.html?${sim.query}`}
            style={{ height: frameHeight }}
            className="w-full bg-background"
            loading="lazy"
          />
        </div>

        <article className="mx-auto mt-10 max-w-3xl space-y-8">
          {context && (
            <section className="rounded-xl border border-primary/40 bg-muted/20 p-5">
              <h2 className="text-lg font-semibold">Aplicație practică: {context[0]}</h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground/90">{context[1]}</p>
            </section>
          )}
          {theory.slice(1).map((t, idx) => (
            <section key={idx}>
              <h2 className="text-xl font-semibold">{LABELS[idx + 1]}</h2>
              <p className="mt-2 leading-relaxed text-foreground/90">{t}</p>
            </section>
          ))}
          {extra && <SimExtraView e={extra} />}
          {article && <SimArticleView a={article} />}
          {chapters.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold">Lecția asociată</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {chapters.map((c) => (
                  <Button key={c.slug} asChild variant="outline" className="min-h-12"><Link to={`/invata/${c.slug}`}>{c.title}</Link></Button>
                ))}
              </div>
            </section>
          )}
        </article>

        <nav className="mx-auto mt-10 flex max-w-3xl flex-col gap-3 border-t sm:flex-row sm:items-center sm:justify-between border-border/60 pt-6">
          {prev ? <Button asChild variant="outline" size="sm" className="h-auto min-h-12 max-w-full gap-1 whitespace-normal py-2 text-left"><Link to={`/simulatoare/${prev.slug}`}><ArrowLeft className="h-4 w-4" />{prev.title}</Link></Button> : <span />}
          {next && <Button asChild variant="outline" size="sm" className="h-auto min-h-12 max-w-full gap-1 whitespace-normal py-2 text-left"><Link to={`/simulatoare/${next.slug}`}>{next.title}<ArrowRight className="h-4 w-4" /></Link></Button>}
        </nav>
      </main>
    </WebLayout>
  );
}
