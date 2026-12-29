import { Link } from "react-router-dom";
import type { SimExtra } from "@/data/simExtras";

/** Figură, experimente pentru simulator, problemă rezolvată și lecții potrivite. */
export default function SimExtraView({ e }: { e: SimExtra }) {
  const { figure: f, problem: p } = e;
  return (
    <>
      <figure>
        <img src={f.src} alt={f.alt} width={f.width} height={f.height} loading="lazy" className="h-auto w-full rounded-xl border border-border/60" />
        <figcaption className="mt-2 text-center text-sm text-muted-foreground">{f.caption}</figcaption>
      </figure>
      <section>
        <h2 className="text-xl font-semibold">Trei experimente în simulator</h2>
        <p className="mt-2 leading-relaxed text-foreground/90">Încearcă să ghicești rezultatul înainte să pornești simularea.</p>
        <div className="mt-3 overflow-x-auto rounded-xl border border-border/60">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/30">
              <tr>{["Date", "Ce observi", "Rezultat"].map((h) => <th key={h} className="px-3 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {e.experiments.map((x) => (
                <tr key={x.input} className="border-t border-border/60 align-top">
                  <td className="px-3 py-3 font-mono">{x.input}</td>
                  <td className="px-3 py-3">{x.watch}</td>
                  <td className="px-3 py-3 font-mono text-primary">{x.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Problemă rezolvată: {p.title}</h2>
        <p className="mt-2 font-medium leading-relaxed">{p.statement}</p>
        {p.idea.map((t) => <p key={t} className="mt-3 leading-relaxed text-foreground/90">{t}</p>)}
        <pre className="mt-4 overflow-x-auto rounded-xl border border-border/60 bg-muted/20 p-4 font-mono text-sm leading-relaxed"><code>{p.code}</code></pre>
        <div className="mt-2 rounded-xl border border-primary/40 p-4">
          <p className="font-mono text-xs uppercase text-primary">Se afișează</p>
          <pre className="mt-1 overflow-x-auto font-mono text-sm leading-relaxed">{p.output}</pre>
        </div>
        <p className="mt-4 leading-relaxed text-foreground/90">
          Continuă cu:{" "}
          {e.links.map((l, i) => (
            <span key={l.to}>{i > 0 && ", "}<Link to={l.to} className="text-primary underline underline-offset-4">{l.label}</Link></span>
          ))}.
        </p>
      </section>
    </>
  );
}
