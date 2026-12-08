import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import WebLayout from "@/components/web/WebLayout";
import { useSeoHead } from "@/hooks/useSeoHead";
import PseudocodeSimulator from "@/components/web/PseudocodeSimulator";

export default function PseudocodeSimulatorPage() {
  useSeoHead({ canonicalPath: "/pseudocod/simulator", ogType: "website" });
  return <WebLayout>
    <Helmet>
      <title>Simulator de pseudocod pas cu pas | PyRo</title>
      <meta name="description" content="Simulator de pseudocod în limba română: urmărește execuția algoritmilor pas cu pas, valorile variabilelor și rezultatele afișate." />
      <meta property="og:title" content="Simulator de pseudocod pas cu pas | PyRo" />
      <meta property="og:description" content="Urmărește execuția algoritmilor, valorile variabilelor și rezultatele afișate, pas cu pas." />
      <meta name="twitter:card" content="summary" />
    </Helmet>
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-6">
      <Link to="/pseudocod" className="inline-flex min-h-12 items-center text-sm text-muted-foreground hover:text-foreground">← Pseudocod</Link>
      <h1 className="mb-6 mt-2 text-2xl font-semibold sm:text-3xl">Simulator de pseudocod</h1>
      <p className="mb-6 max-w-3xl text-muted-foreground">Scrie un algoritm în pseudocod și rulează-l instrucțiune cu instrucțiune: vezi linia care se execută, valoarea fiecărei variabile după fiecare pas și ce se afișează pe ecran.</p>
      <PseudocodeSimulator />
      <section className="mx-auto mt-12 max-w-3xl space-y-4 leading-relaxed text-foreground/90">
        <h2 className="text-2xl font-semibold">Ce face simulatorul</h2>
        <p>Simulatorul de pseudocod execută algoritmii scriși în limbajul folosit la informatică în liceu (citește, scrie, dacă…atunci…altfel, cât timp…execută, pentru…execută, repetă…până când) și păstrează o „fotografie” a memoriei după fiecare instrucțiune. Astfel poți urmări exact cum se schimbă variabilele, de ce o buclă se oprește sau unde apare o greșeală de logică. Este echivalentul tabelului de urmărire pe care îl completezi pe hârtie la clasă, dar generat automat.</p>
        <h2 className="text-2xl font-semibold">Cum se folosește</h2>
        <ol className="list-decimal space-y-2 pl-6">
          <li>Alege un exemplu din listă sau scrie propriul algoritm în editor.</li>
          <li>Introdu datele de intrare, câte o valoare pe rând, în câmpul pentru date citite.</li>
          <li>Apasă butonul „Pas înainte” (săgeata spre dreapta) ca să execuți o singură instrucțiune; linia activă este evidențiată în editor.</li>
          <li>Folosește „Pas înapoi” ca să revii, sau „Rulează automat” pentru execuție automată, cu viteza aleasă din cursor.</li>
          <li>Urmărește tabelul variabilelor: valorile modificate la pasul curent sunt marcate, iar ieșirea apare dedesubt.</li>
        </ol>
        <h2 className="text-2xl font-semibold">Exemplu: suma cifrelor unui număr</h2>
        <pre className="overflow-x-auto rounded-lg border border-border bg-muted/30 p-4 font-mono text-sm">{`citește n
s ← 0
cât timp n ≠ 0 execută
    s ← s + n % 10
    n ← [n / 10]
scrie s`}</pre>
        <p>Pentru n = 352, simulatorul arată pașii următori: s pornește de la 0; la prima trecere prin buclă s devine 2 și n devine 35; la a doua, s devine 7 și n devine 3; la a treia, s devine 10 și n devine 0. Condiția n ≠ 0 nu mai este adevărată, bucla se oprește și se afișează 10.</p>
        <h2 className="text-2xl font-semibold">De ce ajută</h2>
        <p>Mulți elevi greșesc la itemii de tip „ce se afișează” pentru că sar peste un pas sau confundă ordinea atribuirilor. Rulând algoritmul pas cu pas, verifici singur tabelul de urmărire, înțelegi operatorii % și [ ] și observi imediat buclele care nu se termină. Simulatorul limitează numărul de pași, așa că un algoritm cu buclă infinită este oprit cu un mesaj clar.</p>
        <p>Continuă cu <Link to="/pseudocod" className="text-primary underline">lecțiile de pseudocod</Link> sau încearcă <Link to="/pseudocod/probleme/cifrele-unui-numar" className="text-primary underline">problemele rezolvate cu cifrele unui număr</Link>.</p>
      </section>
    </main>
  </WebLayout>;
}