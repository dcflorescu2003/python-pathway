import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import WebLayout from "@/components/web/WebLayout";
import { useSeoHead } from "@/hooks/useSeoHead";
import { simGroups, simulators, getSimTheory } from "@/data/simulators";

export default function SimulatorIndexPage() {
  useSeoHead({ canonicalPath: "/simulatoare", ogType: "website" });
  return (
    <WebLayout>
      <Helmet>
        <title>Simulatoare de algoritmi pas cu pas — clasele X–XI | PyRo</title>
        <meta name="description" content="Simulatoare interactive gratuite: BFS, DFS, Dijkstra, Kruskal, Prim, backtracking, programare dinamică, Greedy și Divide et Impera, cu cod Python." />
      </Helmet>
      <main className="mx-auto max-w-5xl px-4 pb-24 pt-10">
        <p className="font-mono text-xs uppercase tracking-wider text-primary">Laborator interactiv · clasele X–XI</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Simulatoare de algoritmi</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">Construiește date proprii, rulează algoritmul pas cu pas și urmărește cum se schimbă structurile de date. Fiecare simulator are mod Provocare, în care ghicești pasul următor.</p>
        {simGroups.map((g) => (
          <section key={g} className="mt-10">
            <h2 className="text-xl font-semibold">{g}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {simulators.filter((s) => s.group === g).map((s) => (
                <Link key={s.slug} to={`/simulatoare/${s.slug}`} className="min-h-12 rounded-xl border border-border/60 bg-muted/20 p-4 transition-colors hover:border-primary">
                  <span className="font-semibold">{s.title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{getSimTheory(s.key)?.[0]}</span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </main>
    </WebLayout>
  );
}
