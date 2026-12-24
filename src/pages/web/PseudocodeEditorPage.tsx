import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import WebLayout from "@/components/web/WebLayout";
import { useSeoHead } from "@/hooks/useSeoHead";
import PseudocodeRunner from "@/components/web/PseudocodeRunner";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { editorExamples, editorFaq, editorMessages, editorSyntax } from "@/data/pseudocodeEditorGuide";

const Table = ({ head, rows }: { head: string[]; rows: string[][] }) => (
  <div className="mt-4 overflow-x-auto rounded-xl border border-border/60">
    <table className="w-full text-left text-sm">
      <thead className="bg-muted/40"><tr>{head.map((h) => <th key={h} scope="col" className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
      <tbody>
        {rows.map((r, k) => (
          <tr key={k} className="border-t border-border/60 align-top">
            {r.map((c, m) => <td key={m} className={`px-3 py-2 ${m === 0 ? "w-[44%] whitespace-pre-wrap font-mono text-primary sm:w-auto" : ""}`}>{c}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const PseudocodeEditorPage = () => {
  useSeoHead({ canonicalPath: "/pseudocod/editor", ogType: "website" });
  const [current, setCurrent] = useState(0);
  const example = editorExamples[current];

  return (
    <WebLayout>
      <Helmet>
        <title>Editor de pseudocod online — rulează algoritmi în browser | PyRo</title>
        <meta name="description" content="Interpretor de pseudocod în limba română: scrie și rulează algoritmi cu citeste, scrie, daca, cat timp, pentru și repeta. Exemple gata făcute și ghid de sintaxă." />
      </Helmet>
      <div className="mx-auto max-w-4xl px-4 py-12">
        <Link to="/pseudocod" className="text-sm text-muted-foreground hover:text-foreground">← Pseudocod</Link>
        <h1 className="mt-3 text-3xl font-bold">Editor de pseudocod</h1>
        <p className="mt-3 text-muted-foreground">
          Scrie un algoritm în pseudocod, adaugă datele de intrare și apasă „Rulează”. Totul se execută în browser, fără cont și fără instalare.
        </p>

        <h2 className="mt-8 text-lg font-semibold">Pornește de la un exemplu</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {editorExamples.map((e, k) => (
            <Button key={e.title} variant={k === current ? "default" : "outline"} aria-pressed={k === current} className="min-h-[44px]" onClick={() => setCurrent(k)}>
              {e.title}
            </Button>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{example.about}</p>
        <div className="mt-4">
          <PseudocodeRunner key={example.title} initialCode={example.code} initialInput={example.input} rows={18} />
        </div>
        <Button asChild variant="outline" className="mt-4 min-h-[48px] gap-2">
          <Link to="/pseudocod/simulator">Vrei să vezi fiecare pas? Simulator <ArrowRight className="h-4 w-4" /></Link>
        </Button>

        <section className="mt-12">
          <h2 className="text-xl font-semibold">Cum folosești editorul</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-6 leading-relaxed text-foreground/90">
            <li>Scrie câte o instrucțiune pe rând. Tasta Tab adaugă două spații, pentru alinierea blocurilor.</li>
            <li>Scrie datele de intrare în caseta din stânga jos, câte o valoare pe linie, în ordinea în care sunt citite.</li>
            <li>Apasă „Rulează”. Fiecare instrucțiune scrie începe un rând nou în caseta „Ieșire”.</li>
            <li>Schimbă datele și rulează din nou. Încearcă și cazurile limită: 0, 1, valori egale, numere mari.</li>
          </ol>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-semibold">Instrucțiunile recunoscute</h2>
          <p className="mt-3 leading-relaxed text-foreground/90">
            Poți scrie cu sau fără diacritice: dacă sau daca, cât timp sau cat timp. Atribuirea se scrie cu &lt;- sau cu ←.
          </p>
          <Table head={["Scriere", "Ce face"]} rows={editorSyntax.statements} />
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-semibold">Operatori și funcții</h2>
          <Table head={["Operator", "Semnificație", "Exemplu"]} rows={editorSyntax.operators} />
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-semibold">Scrierea cu bare, ca în manuale</h2>
          <p className="mt-3 leading-relaxed text-foreground/90">
            În manuale și în subiectele de examen, blocurile sunt marcate cu linii verticale. În editor poți pune bara | la începutul rândurilor din bloc și |[] în locul instrucțiunii de sfârșit.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-xl border border-border/60 bg-muted/40 p-4 font-mono text-sm leading-relaxed"><code>{editorSyntax.visual}</code></pre>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-semibold">Mesaje de eroare și soluții</h2>
          <Table head={["Mesaj", "Cauză probabilă", "Ce faci"]} rows={editorMessages} />
          <p className="mt-4 leading-relaxed text-foreground/90">
            Dacă nu apare nicio eroare, dar rezultatul este greșit, fă un tabel cu valorile variabilelor după fiecare instrucțiune și compară-l cu cel din simulator.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-semibold">Întrebări frecvente</h2>
          <div className="mt-3 space-y-4">
            {editorFaq.map((x) => (
              <div key={x.q}><h3 className="font-semibold">{x.q}</h3><p className="mt-1 leading-relaxed text-foreground/90">{x.a}</p></div>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-semibold">Continuă cu</h2>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li><Link to="/pseudocod/lectii/algoritmi-variabile-citire-scriere" className="text-primary underline underline-offset-4">Prima lecție de pseudocod</Link></li>
            <li><Link to="/pseudocod/probleme/structura-liniara" className="text-primary underline underline-offset-4">Probleme cu verificare automată</Link></li>
            <li><Link to="/invata/clasa-9" className="text-primary underline underline-offset-4">Aceiași algoritmi în Python</Link></li>
          </ul>
        </section>
      </div>
    </WebLayout>
  );
};

export default PseudocodeEditorPage;
