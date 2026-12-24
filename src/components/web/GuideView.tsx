import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";
import { Lightbulb } from "lucide-react";
import type { Guide } from "@/data/tutorials/types";
import { useSeoHead } from "@/hooks/useSeoHead";
import AuthorNote from "./AuthorNote";
import AppDownloadCTA from "./AppDownloadCTA";

const GuideView = ({ guide }: { guide: Guide }) => {
  const { hash } = useLocation();
  useSeoHead({
    canonicalPath: guide.path,
    ogTitle: guide.metaTitle,
    ogDescription: guide.description,
    ogType: "article",
    ogImage: "https://pyroskill.info/og-tutorial.jpg",
  });

  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash]);

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Helmet>
        <title>{guide.metaTitle}</title>
        <meta name="description" content={guide.description} />
      </Helmet>
      <p className="text-xs font-mono uppercase tracking-wider text-primary">Pentru {guide.audience.toLowerCase()}</p>
      <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">{guide.title}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{guide.description}</p>
      <AuthorNote crumbs={[{ name: "Acasă", path: "/" }, { name: guide.title, path: guide.path }]} headline={guide.title} description={guide.description} />
      <div className="mt-6 space-y-3">
        {guide.intro.map((p) => <p key={p} className="leading-relaxed text-foreground/90">{p}</p>)}
      </div>

      <nav aria-label="Cuprins" className="mt-8 rounded-xl border border-border/60 bg-muted/20 p-5">
        <h2 className="text-lg font-semibold">Cuprins</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-6">
          {guide.sections.map((s) => <li key={s.id}><a href={`#${s.id}`} className="inline-block py-1 text-primary underline underline-offset-4">{s.title}</a></li>)}
        </ol>
      </nav>

      {guide.sections.map((s, n) => (
        <section key={s.id} id={s.id} className="mt-12 scroll-mt-24">
          <h2 className="flex items-center gap-3 text-xl font-semibold">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-mono font-bold text-primary-foreground">{n + 1}</span>
            {s.title}
          </h2>
          {s.body.map((p) => <p key={p} className="mt-3 leading-relaxed text-foreground/90">{p}</p>)}
          {s.steps && <ol className="mt-4 list-decimal space-y-2 pl-6 leading-relaxed text-foreground/90">{s.steps.map((p) => <li key={p}>{p}</li>)}</ol>}
          {s.image && (
            <figure className="mt-5">
              <img src={s.image.src} alt={s.image.alt} loading="lazy" decoding="async" className="h-auto w-full rounded-xl border border-border/60" />
              <figcaption className="mt-2 text-center text-sm text-muted-foreground">{s.image.alt}</figcaption>
            </figure>
          )}
          {s.table && (
            <div className="mt-5 overflow-x-auto rounded-xl border border-border/60">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/40"><tr>{s.table.head.map((h, k) => <th key={k} scope="col" className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
                <tbody>
                  {s.table.rows.map((r, k) => (
                    <tr key={k} className="border-t border-border/60 align-top">{r.map((c, m) => <td key={m} className={`px-3 py-2 ${m === 0 ? "font-medium" : ""}`}>{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {s.after?.map((p) => <p key={p} className="mt-4 leading-relaxed text-foreground/90">{p}</p>)}
          {s.tip && (
            <div className="mt-5 flex gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
              <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <p className="leading-relaxed text-foreground/90">{s.tip}</p>
            </div>
          )}
        </section>
      ))}

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Întrebări frecvente</h2>
        <div className="mt-3 space-y-4">
          {guide.faq.map((x) => <div key={x.q}><h3 className="font-semibold">{x.q}</h3><p className="mt-1 leading-relaxed text-foreground/90">{x.a}</p></div>)}
        </div>
      </section>
      <section className="mt-12">
        <h2 className="text-xl font-semibold">Continuă cu</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6">
          {guide.links.map((l) => <li key={l.to}><Link to={l.to} className="text-primary underline underline-offset-4">{l.label}</Link></li>)}
        </ul>
      </section>
      <div className="mt-12 rounded-xl border border-border/60 bg-muted/20 p-6 text-center">
        <h2 className="text-lg font-semibold">Începe acum</h2>
        <p className="mt-2 text-sm text-muted-foreground">Instalează aplicația sau intră direct din browser.</p>
        <AppDownloadCTA className="mt-4 justify-center" />
      </div>
    </article>
  );
};

export default GuideView;
