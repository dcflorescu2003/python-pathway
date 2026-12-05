import { useState } from "react";
import type { SimArticle } from "@/data/simArticles";

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="text-xl font-semibold">{children}</h2>;

function CodeTabs({ python, cpp }: { python: string; cpp: string }) {
  const [lang, setLang] = useState<"python" | "cpp">("python");
  const code = lang === "python" ? python : cpp;
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-border/60">
      <div className="flex border-b border-border/60 bg-muted/30" role="tablist">
        {(["python", "cpp"] as const).map((l) => (
          <button
            key={l}
            role="tab"
            aria-selected={lang === l}
            onClick={() => setLang(l)}
            className={`min-h-12 px-4 font-mono text-sm ${lang === l ? "border-b-2 border-primary text-primary" : "text-muted-foreground"}`}
          >
            {l === "python" ? "Python" : "C++"}
          </button>
        ))}
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed"><code>{code}</code></pre>
    </div>
  );
}

export default function SimArticleView({ a }: { a: SimArticle }) {
  return (
    <>
      <section className="space-y-3">
        <H2>Despre algoritm</H2>
        {a.intro.map((p, i) => <p key={i} className="leading-relaxed text-foreground/90">{p}</p>)}
      </section>
      <section>
        <H2>Cum funcționează, pas cu pas</H2>
        <ol className="mt-3 list-decimal space-y-2 pl-6 leading-relaxed text-foreground/90">
          {a.steps.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
      </section>
      <section>
        <H2>Exemplu rezolvat</H2>
        <p className="mt-2 text-sm text-muted-foreground">Date de intrare: <span className="font-mono text-primary">{a.example.input}</span></p>
        <ol className="mt-3 space-y-2 border-l-2 border-primary/40 pl-4 text-sm leading-relaxed text-foreground/90">
          {a.example.trace.map((t, i) => <li key={i}><span className="font-mono text-muted-foreground">{i + 1}.</span> {t}</li>)}
        </ol>
        <p className="mt-3 rounded-lg bg-muted/30 p-3 text-sm"><strong>Rezultat:</strong> {a.example.result}</p>
      </section>
      <section>
        <H2>Implementare</H2>
        <CodeTabs python={a.python} cpp={a.cpp} />
      </section>
      <section className="space-y-3">
        <H2>Complexitate</H2>
        {a.complexity.map((p, i) => <p key={i} className="leading-relaxed text-foreground/90">{p}</p>)}
      </section>
      <section>
        <H2>Greșeli frecvente</H2>
        <ul className="mt-3 list-disc space-y-2 pl-6 leading-relaxed text-foreground/90">{a.pitfalls.map((p, i) => <li key={i}>{p}</li>)}</ul>
      </section>
      <section>
        <H2>Variante și probleme înrudite</H2>
        <ul className="mt-3 list-disc space-y-2 pl-6 leading-relaxed text-foreground/90">{a.variations.map((p, i) => <li key={i}>{p}</li>)}</ul>
      </section>
      <section>
        <H2>Exerciții propuse</H2>
        <div className="mt-3 space-y-3">
          {a.exercises.map((e, i) => (
            <details key={i} className="rounded-lg border border-border/60 p-4">
              <summary className="min-h-12 cursor-pointer leading-relaxed">{i + 1}. {e.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-foreground/90">{e.a}</p>
            </details>
          ))}
        </div>
      </section>
      <section>
        <H2>Întrebări frecvente</H2>
        <div className="mt-3 space-y-4">
          {a.faq.map((f, i) => (
            <div key={i}>
              <h3 className="font-semibold">{f.q}</h3>
              <p className="mt-1 leading-relaxed text-foreground/90">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
