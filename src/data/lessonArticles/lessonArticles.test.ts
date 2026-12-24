import { existsSync, readFileSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { lessonArticles } from "./index";

describe("lesson articles", () => {
  it("has unique slugs within each chapter", () => {
    const keys = lessonArticles.map((a) => `${a.chapterSlug}/${a.slug}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("includes the digits article in the numeric processing chapter", () => {
    const a = lessonArticles.find((x) => x.chapterSlug === "prelucrari-numerice" && x.slug === "cifrele-unui-numar");
    expect(a?.sections.filter((s) => s.figure)).toHaveLength(2);
  });

  it("places the construction article directly after the digits article with both figures", () => {
    const i = lessonArticles.findIndex((a) => a.slug === "cifrele-unui-numar");
    expect(i).toBeGreaterThanOrEqual(0);
    const a = lessonArticles[i + 1];
    expect(a.slug).toBe("construirea-numerelor-adaugare-la-dreapta");
    expect(a.chapterSlug).toBe("prelucrari-numerice");
    expect(a.sections.filter((s) => s.figure)).toHaveLength(2);
  });

  it("places the divisors article directly after the left-insertion article with both figures", () => {
    const i = lessonArticles.findIndex((a) => a.slug === "adaugarea-cifrelor-la-stanga");
    expect(i).toBeGreaterThanOrEqual(0);
    const a = lessonArticles[i + 1];
    expect(a.slug).toBe("divizorii-unui-numar");
    expect(a.chapterSlug).toBe("prelucrari-numerice");
    expect(a.sections.filter((s) => s.figure)).toHaveLength(2);
  });

  it("places the search-and-filter article directly after the divisors article with both figures", () => {
    const i = lessonArticles.findIndex((a) => a.slug === "divizorii-unui-numar");
    expect(i).toBeGreaterThanOrEqual(0);
    const a = lessonArticles[i + 1];
    expect(a.slug).toBe("cautarea-si-filtrarea-cifrelor");
    expect(a.chapterSlug).toBe("prelucrari-numerice");
    expect(a.sections.filter((s) => s.figure)).toHaveLength(2);
  });

  it("places the prime factorisation article directly after the search-and-filter article with both figures", () => {
    const i = lessonArticles.findIndex((a) => a.slug === "cautarea-si-filtrarea-cifrelor");
    expect(i).toBeGreaterThanOrEqual(0);
    const a = lessonArticles[i + 1];
    expect(a.slug).toBe("descompunerea-in-factori-primi");
    expect(a.chapterSlug).toBe("prelucrari-numerice");
    expect(a.sections.filter((s) => s.figure)).toHaveLength(2);
  });

  it("places the gcd and number-base articles after prime factorisation with both figures", () => {
    const i = lessonArticles.findIndex((a) => a.slug === "descompunerea-in-factori-primi");
    expect(i).toBeGreaterThanOrEqual(0);
    const euclid = lessonArticles[i + 1];
    const bases = lessonArticles[i + 2];
    expect(euclid.slug).toBe("cmmdc-cmmmc-algoritmul-lui-euclid");
    expect(euclid.chapterSlug).toBe("prelucrari-numerice");
    expect(euclid.sections.filter((s) => s.figure)).toHaveLength(2);
    expect(bases.slug).toBe("baze-de-numeratie-conversii");
    expect(bases.chapterSlug).toBe("prelucrari-numerice");
    expect(bases.sections.filter((s) => s.figure)).toHaveLength(2);
  });

  it("lists the five subprogram articles in order, each with both figures", () => {
    const articles = lessonArticles.filter((a) => a.chapterSlug === "subprograme");
    expect(articles.map((a) => a.slug)).toEqual([
      "functii-def-apel-return",
      "functii-cu-parametri",
      "variabile-locale-si-globale",
      "module-si-functii-predefinite",
      "introducere-poo-clase-obiecte",
    ]);
    for (const a of articles) {
      expect(a.sections.filter((s) => s.figure)).toHaveLength(2);
      expect(a.related?.length).toBeGreaterThan(0);
    }
  });

  it("lists the list and sorting articles in teaching order, each with related links", () => {
    const slugs = (chapter: string) => lessonArticles.filter((a) => a.chapterSlug === chapter).map((a) => a.slug);
    expect(slugs("liste-organizare")).toEqual([
      "liste-creare-indici-slicing",
      "operatori-si-copierea-listelor",
      "citirea-si-parcurgerea-listelor",
      "metodele-listelor",
      "stiva-si-coada",
      "liste-de-frecvente",
    ]);
    expect(slugs("generare-sortare")).toEqual([
      "generarea-listelor",
      "sort-si-sorted",
      "sortarea-prin-selectia-minimului",
      "metoda-bulelor",
      "sortarea-cu-lista-de-frecvente",
      "eficienta-algoritmilor",
      "complexitatea-algoritmilor-notatia-o",
    ]);
    for (const a of lessonArticles.filter((x) => ["liste-organizare", "generare-sortare"].includes(x.chapterSlug)))
      expect(a.related?.length, a.slug).toBeGreaterThan(0);
  });

  it("marks only the intentionally wrong programs as wrong examples", () => {
    const flagged = lessonArticles.flatMap((a) => a.sections.filter((s) => s.warning).map((s) => `${a.slug} · ${s.title}`));
    expect(flagged).toEqual([
      "descompunerea-in-factori-primi · Greșeala de evitat: o singură împărțire la fiecare d",
      "functii-def-apel-return · Greșeala de evitat: apelul înaintea definiției",
      "functii-cu-parametri · Greșeala de evitat: număr greșit de parametri",
      "variabile-locale-si-globale · Greșeala de evitat: folosirea unei variabile locale în afara funcției",
      "variabile-locale-si-globale · Greșeala de evitat: UnboundLocalError",
      "fisiere-text-citire-si-scriere · Greșeala de evitat: write cu un număr",
      "citirea-numerelor-din-fisier · Greșeala de evitat: int pentru toată linia",
      "tratarea-exceptiilor-try-except · Greșeala de evitat: date folosite fără verificare",
      "tratarea-exceptiilor-try-except · Greșeala de evitat: except fără tip",
      "prelucrarea-datelor-din-fisiere · Greșeala de evitat: linia goală din fișier",
      "prelucrarea-datelor-din-fisiere · Greșeala de evitat: citire dintr-un fișier deschis cu w",
      "tkinter-fereastra-etichete-butoane · Greșeala de evitat: command cu paranteze",
      "tkinter-fereastra-etichete-butoane · Greșeala de evitat: pack scris la sfârșitul creării",
      "tkinter-entry-text-validare · Greșeala de evitat: citirea prea devreme",
      "tkinter-pack-grid-place · Greșeala de evitat: pack și grid în același container",
      "tkinter-canvas-desen · Greșeala de evitat: axa y ca la matematică",
      "liste-creare-indici-slicing · Greșeala de evitat: indice în afara listei",
      "operatori-si-copierea-listelor · Greșeala de evitat: copierea cu semnul egal",
      "citirea-si-parcurgerea-listelor · Greșeala de evitat: modificarea variabilei din for",
      "metodele-listelor · Greșeala de evitat: atribuirea rezultatului lui append",
      "metodele-listelor · Greșeala de evitat: ștergerea în timpul parcurgerii",
      "stiva-si-coada · Greșeala de evitat: extragerea din structura goală",
      "liste-de-frecvente · Greșeala de evitat: lista prea scurtă",
      "generarea-listelor · Greșeala de evitat: atribuirea pe o poziție inexistentă",
      "sort-si-sorted · Greșeala de evitat: L = L.sort()",
      "sort-si-sorted · Greșeala de evitat: valori care nu se pot compara",
      "sortarea-prin-selectia-minimului · Greșeala de evitat: compararea cu poziția",
      "metoda-bulelor · Greșeala de evitat: comparația depășește lista",
      "sortarea-cu-lista-de-frecvente · Greșeala de evitat: fiecare valoare o singură dată",
      "complexitatea-algoritmilor-notatia-o · Greșeala de evitat: lista copiată la fiecare pas",
      "cautarea-secventiala-si-binara · Greșeala de evitat: lista neordonată",
      "cautarea-secventiala-si-binara · Greșeala de evitat: porțiunea nu se micșorează",
      "cautarea-binara-aplicatii · Greșeala de evitat: amestecul celor două variante",
      "interclasarea-listelor-ordonate · Greșeala de evitat: elementele rămase",
      "interclasarea-listelor-ordonate · Greșeala de evitat: condiția cu or",
      "aplicatii-interclasare · Greșeala de evitat: listele cu valori repetate",
      "multimi-in-python · Greșeala de evitat: mulțimea vidă scrisă {}",
      "multimi-in-python · Greșeala de evitat: indicii",
      "metodele-multimilor · Greșeala de evitat: update cu un șir",
      "metodele-multimilor · Greșeala de evitat: ștergerea în timpul parcurgerii",
      "operatii-cu-multimi · Greșeala de evitat: operator cu o listă",
      "operatii-cu-multimi · Greșeala de evitat: A <= B nu compară mărimea",
      "multimi-aplicatii · Greșeala de evitat: mulțimea construită în buclă",
      "indici-si-slicing · Greșeala de evitat: indicele egal cu lungimea",
      "indici-si-slicing · Greșeala de evitat: modificarea unui caracter",
      "operatori-si-parcurgerea-sirurilor · Greșeala de evitat: șir + număr",
      "operatori-si-parcurgerea-sirurilor · Greșeala de evitat: numere comparate ca texte",
      "ord-chr-si-cifrul-lui-cezar · Greșeala de evitat: cifra și codul ei",
      "ord-chr-si-cifrul-lui-cezar · Greșeala de evitat: deplasarea fără rest",
      "metode-str-cautare-si-transformare · Greșeala de evitat: find folosit ca o condiție",
      "metode-str-cautare-si-transformare · Greșeala de evitat: rezultatul nesalvat",
      'split-join-strip · Greșeala de evitat: split(" ") în loc de split()',
      "split-join-strip · Greșeala de evitat: join cu numere",
      "split-join-strip · Greșeala de evitat: strip pentru extensii",
      "formatarea-sirurilor-f-strings · Greșeala de evitat: lipsa literei f",
      "validarea-datelor · Greșeala de evitat: conversia înaintea verificării",
      "criptarea-textelor · Greșeala de evitat: contorul care avansează la spații",
      "analiza-unui-text · Greșeala de evitat: punctuația ștearsă",
      "probleme-rezolvate-siruri · Greșeala de evitat: ultimul număr pierdut",
      "tupluri-in-python · Greșeala de evitat: tuplul cu un singur element",
      "tupluri-in-python · Greșeala de evitat: modificarea unui element",
      "dictionare-in-python · Greșeala de evitat: cheia care lipsește",
      "dictionare-in-python · Greșeala de evitat: ștergerea în timpul parcurgerii",
      "metodele-dictionarelor · Greșeala de evitat: fromkeys cu o listă",
      "frecvente-si-grupari · Greșeala de evitat: += pentru o cheie nouă",
      "frecvente-si-grupari · Greșeala de evitat: lista înlocuită la fiecare pas",
      "dictionare-aplicatii · Greșeala de evitat: apelul în locul funcției",
      "creare-si-parcurgere-matrice · Greșeala de evitat: [[0] * m] * n",
      "prelucrari-pe-linii-si-coloane · Greșeala de evitat: limitele inversate",
      "prelucrari-pe-linii-si-coloane · Greșeala de evitat: contorul inițializat o singură dată",
      "diagonale-si-zone-matrice-patratica · Greșeala de evitat: a[i][n - i]",
      "vecinii-unei-celule-in-matrice · Greșeala de evitat: indicele -1 nu dă eroare",
      "vecinii-unei-celule-in-matrice · Greșeala de evitat: actualizarea pe loc",
      "transformarea-matricelor · Greșeala de evitat: fiecare pereche schimbată de două ori",
      "transformarea-matricelor · Greșeala de evitat: ștergerea în timpul parcurgerii",
      "tablouri-bidimensionale-numpy · Greșeala de evitat: depășirea tipului",
      "tablouri-bidimensionale-numpy · Greșeala de evitat: secvența nu este o copie",
      "structuri-imbricate · Greșeala de evitat: modificarea unui caracter din listă",
      "structuri-imbricate · Greșeala de evitat: același dicționar adăugat de mai multe ori",
      "cum-functioneaza-recursivitatea · Greșeala de evitat: lipsa condiției de oprire",
      "cum-functioneaza-recursivitatea · Greșeala de evitat: cazul de bază ocolit",
      "cum-functioneaza-recursivitatea · Greșeala de evitat: rezultatul nereturnat",
      "stiva-de-apeluri · Greșeala de evitat: recursivitate prea adâncă",
      "recursivitate-prelucrari-numerice · Greșeala de evitat: același apel scris de două ori",
      "recursiv-sau-iterativ · Greșeala de evitat: lista ca valoare implicită",
      "probleme-rezolvate-recursivitate · Greșeala de evitat: lista comună tuturor ramurilor",
      "metoda-divide-et-impera · Greșeala de evitat: porțiuni care se suprapun",
      "sortarea-prin-interclasare · Greșeala de evitat: rezultatul ignorat",
      "sortarea-prin-interclasare · Greșeala de evitat: pivotul la capăt pentru liste ordonate",
      "cautarea-binara-recursiva · Greșeala de evitat: lipsa lui return",
      "cautarea-binara-recursiva · Greșeala de evitat: cazul care trece peste mijloc",
      "turnurile-din-hanoi · Greșeala de evitat: rolurile neschimbate",
      "metoda-greedy · Greșeala de evitat: același algoritm pentru orice monede",
      "selectarea-activitatilor · Greșeala de evitat: ora de început",
      "selectarea-activitatilor · Greșeala de evitat: durata cea mai mică",
      "problema-rucsacului-continua · Greșeala de evitat: criteriul câștigului total",
      "problema-rucsacului-continua · Greșeala de evitat: metoda pentru forma 0-1",
      "aplicatii-greedy · Greșeala de evitat: sortarea unei singure liste",
      "aplicatii-greedy · Greșeala de evitat: colorarea hărților",
      "complexitatea-algoritmilor · Greșeala de evitat: o parcurgere ascunsă în buclă",
      "sume-partiale-si-vectori-de-frecventa · Greșeala de evitat: indicii decalați",
      "o-singura-parcurgere · Greșeala de evitat: maximul inițializat cu 0",
      "o-singura-parcurgere · Greșeala de evitat: capătul stâng care se întoarce",
      "metoda-backtracking · Greșeala de evitat: lipsa revenirii",
      "metoda-backtracking · Greșeala de evitat: soluția salvată fără copie",
      "permutari-si-aranjamente · Greșeala de evitat: marcajul care nu este șters",
      "combinari-si-submultimi · Greșeala de evitat: reluarea de la 1",
      "combinari-si-submultimi · Greșeala de evitat: soluții repetate la valori egale",
      "generari-cu-restrictii · Greșeala de evitat: numai numărul total",
      "problema-reginelor · Greșeala de evitat: numai coloane distincte",
      "problema-reginelor · Greșeala de evitat: culoarea care nu este ștearsă",
      "backtracking-in-plan · Greșeala de evitat: celulele nemarcate",
      "backtracking-in-plan · Greșeala de evitat: marcajul care nu este șters",
      "grafuri-neorientate · Greșeala de evitat: numărăm un singur capăt",
      "grafuri-orientate · Greșeala de evitat: arcul citit în ambele sensuri",
      "reprezentarea-grafurilor · Greșeala de evitat: linii care sunt aceeași listă",
      "lanturi-cicluri-subgraf-graf-partial · Greșeala de evitat: dus-întors pe aceeași muchie",
      "tipuri-de-grafuri · Greșeala de evitat: numai numărul muchiilor",
      "parcurgerea-in-latime-bfs · Greșeala de evitat: marcarea la ieșirea din coadă",
      "parcurgerea-in-adancime-dfs · Greșeala de evitat: lipsa marcajului",
      "componente-conexe · Greșeala de evitat: marcaje șterse la fiecare pornire",
      "matricea-drumurilor-roy-warshall · Greșeala de evitat: k în bucla interioară",
      "algoritmul-lui-dijkstra · Greșeala de evitat: costuri negative",
      "algoritmul-roy-floyd · Greșeala de evitat: infinit prea mic",
      "ciclul-eulerian · Greșeala de evitat: nodul adăugat la intrare",
      "algoritmul-lui-prim · Greșeala de evitat: cea mai ieftină muchie rămasă",
      "algoritmul-lui-kruskal · Greșeala de evitat: schimbarea unei singure etichete",
      "arbori-cu-radacina · Greșeala de evitat: numai numărul muchiilor",
      "reprezentarea-arborilor · Greșeala de evitat: căutarea fiilor în vectorul de tați",
      "arbori-binari · Greșeala de evitat: cazul de bază la frunză",
      "parcurgerea-arborilor-binari · Greșeala de evitat: rădăcina în locul greșit",
      "arbori-binari-de-cautare · Greșeala de evitat: verificarea numai a fiilor",
      "heap-si-heapsort · Greșeala de evitat: coborârea spre fiul mai mare",
      "clase-obiecte-constructor · Greșeala de evitat: self uitat",
      "clase-obiecte-constructor · Greșeala de evitat: lista comună",
      "metode-speciale · Greșeala de evitat: print în __str__",
      "incapsulare-niveluri-de-acces · Problema accesului direct",
      "mostenirea · Greșeala de evitat: super uitat",
      "liste-simplu-inlantuite · Greșeala de evitat: pierderea restului listei",
      "liste-dublu-inlantuite-si-circulare · Greșeala de evitat: o singură legătură modificată",
      "aplicatie-biblioteca · Greșeala de evitat: starea schimbată înainte de verificare",
      "paradigme-de-programare · Greșeala de evitat: efectul ascuns",
      "ideea-programarii-dinamice · Greșeala de evitat: decizia Greedy",
      "probleme-pe-un-vector · Greșeala de evitat: poziții pare sau impare",
      "drumuri-in-matrice · Greșeala de evitat: prima linie completată cu 1",
      "cel-mai-lung-subsir-crescator · Greșeala de evitat: ultima valoare din L",
      "cel-mai-lung-subsir-comun · Greșeala de evitat: indici amestecați",
      "problema-rucsacului-0-1 · Greșeala de evitat: Greedy după raport",
    ]);
  });

  const related = lessonArticles.flatMap((a) =>
    (a.related ?? []).map((link) => ({ id: `${a.slug} → ${link.to}`, link })),
  );
  const sitemap = readFileSync(path.resolve(process.cwd(), "public/sitemap-pages.xml"), "utf-8");
  const sitemapUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

  it.each(related)("related link $id is internal and exists in the sitemap", ({ link }) => {
    expect(link.to.startsWith("/")).toBe(true);
    expect(link.to.startsWith("//")).toBe(false);
    expect(sitemapUrls).toContain(`https://pyroskill.info${link.to}`);
  });

  const figures = lessonArticles.flatMap((a) =>
    a.sections.filter((s) => s.figure).map((s) => ({ id: `${a.slug} · ${s.title}`, figure: s.figure! })),
  );

  it.each(figures)("figure of $id points to an existing image with alt and size", ({ figure }) => {
    expect(figure.src.startsWith("/images/")).toBe(true);
    expect(existsSync(path.resolve(process.cwd(), "public", figure.src.slice(1)))).toBe(true);
    expect(figure.alt.trim().length).toBeGreaterThan(0);
    expect(figure.width).toBeGreaterThan(0);
    expect(figure.height).toBeGreaterThan(0);
  });
});
