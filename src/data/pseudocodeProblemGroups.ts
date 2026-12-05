// Problemele scurte de pseudocod sunt grupate pe teme: o pagină publică per temă
// (/pseudocod/probleme/:grup). Vechile URL-uri per problemă redirecționează la #slug.
import { pseudoProblems, type PseudoProblem } from "./pseudocodeProblems";

export interface PseudoProblemGroup {
  slug: string;
  chapter: 1 | 2;
  title: string;
  description: string;
  intro: string[];
  /** Lecția de pseudocod care explică teoria temei. */
  lessonSlug?: string;
  problems: string[];
}

export const pseudoProblemGroups: PseudoProblemGroup[] = [
  {
    slug: "structura-liniara",
    chapter: 1,
    title: "Probleme cu structura liniară",
    description: "Patru probleme rezolvate în pseudocod cu citire, atribuire și afișare: sumă, perimetru și arie, interschimbare, medie aritmetică.",
    lessonSlug: "algoritmi-variabile-citire-scriere",
    intro: [
      "Un algoritm liniar execută instrucțiunile una după alta, fiecare exact o dată: citim datele, calculăm rezultatul prin atribuiri și îl afișăm. Nu există decizii și nici repetări, așa că ordinea instrucțiunilor este singurul lucru care contează.",
      "Problemele de mai jos exersează trei idei care apar în aproape orice subiect: atribuirea (variabila din stânga primește valoarea expresiei din dreapta), folosirea unei variabile auxiliare și diferența dintre împărțirea exactă și cea întreagă. Interschimbarea a două variabile este un exemplu clasic în care ordinea greșită a atribuirilor pierde o valoare.",
      "Pentru fiecare problemă poți scrie algoritmul direct în editor, îl rulezi pe exemplu și apoi pe testele ascunse. Dacă te blochezi, deschide indiciul înainte de rezolvare.",
    ],
    problems: ["suma-a-doua-numere", "perimetrul-si-aria-dreptunghiului", "interschimbarea-a-doua-variabile", "media-aritmetica-a-doua-numere"],
  },
  {
    slug: "operatii-cu-div-si-mod",
    chapter: 1,
    title: "Probleme cu div și mod",
    description: "Ultima cifră, suma și inversul cifrelor unui număr de trei cifre, transformarea secundelor în ore — probleme rezolvate cu div și mod.",
    lessonSlug: "operatori-si-expresii",
    intro: [
      "Operatorii div (câtul împărțirii întregi) și mod (restul) sunt instrumentele de bază pentru lucrul cu cifre și cu unități de măsură. Pentru un număr natural n, n mod 10 este ultima cifră, iar n div 10 este numărul fără ultima cifră.",
      "Când numărul are un număr fix de cifre, de exemplu trei, le putem extrage direct: sutele sunt n div 100, zecile (n div 10) mod 10, unitățile n mod 10. Aceeași idee se aplică la timp: din totalul de secunde, div 3600 dă orele, iar restul se împarte mai departe în minute și secunde.",
      "Aceste probleme pregătesc algoritmii cu structuri repetitive, unde cifrele se extrag pe rând, oricâte ar fi.",
    ],
    problems: ["ultima-cifra-a-unui-numar", "suma-cifrelor-unui-numar-de-trei-cifre", "inversul-unui-numar-de-trei-cifre", "transformarea-secundelor-in-ore-minute-secunde"],
  },
  {
    slug: "structura-alternativa",
    chapter: 1,
    title: "Probleme cu structura alternativă (dacă…atunci…altfel)",
    description: "Șapte probleme de decizie în pseudocod: par sau impar, maximul a două și trei numere, an bisect, divizibilitate, ordonare, triunghi valid.",
    lessonSlug: "structura-alternativa-daca",
    intro: [
      "Structura alternativă alege între două ramuri în funcție de o condiție: dacă condiția este adevărată se execută ramura „atunci”, altfel ramura „altfel”. Condițiile se construiesc cu operatori relaționali (=, ≠, <, ≤, >, ≥) și se combină cu și, sau, nu.",
      "Problemele sunt ordonate de la decizii simple (paritate, maximul a două numere) la condiții compuse: anul bisect cere o combinație de divizibilități, iar verificarea unui triunghi cere ca toate cele trei inegalități să fie adevărate simultan. La maximul a trei numere și la ordonare vei vedea diferența dintre decizii imbricate și o variabilă care reține maximul curent.",
      "Testează fiecare rezolvare și pe cazurile la limită: numere egale, valori negative, ani precum 1900 sau 2000.",
    ],
    problems: ["numar-par-sau-impar", "maximul-a-doua-numere", "maximul-a-trei-numere", "an-bisect", "divizibilitate", "ordonarea-crescatoare-a-trei-numere", "triunghi-valid"],
  },
  {
    slug: "cifrele-unui-numar",
    chapter: 2,
    title: "Probleme cu cifrele unui număr",
    description: "Suma cifrelor, numărul de cifre, oglinditul și verificarea palindromului — algoritmi repetitivi pe cifrele unui număr, rezolvați în pseudocod.",
    lessonSlug: "numarul-de-cifre-si-suma-cifrelor",
    intro: [
      "Când nu știm câte cifre are un număr, le prelucrăm într-o structură repetitivă: cât timp n ≠ 0, luăm ultima cifră cu n mod 10, o folosim, apoi o eliminăm cu n ← n div 10. Bucla se oprește când numărul a rămas fără cifre.",
      "Toate cele patru probleme folosesc același schelet și diferă doar prin ce facem cu cifra: o adunăm (suma cifrelor), o numărăm (numărul de cifre) sau o lipim la un număr nou (oglinditul, ogl ← ogl·10 + c). Palindromul compară oglinditul cu o copie a numărului inițial, deoarece n se distruge în buclă.",
      "Atenție la cazul n = 0: are o cifră, dar bucla „cât timp n ≠ 0” nu se execută niciodată.",
    ],
    problems: ["suma-cifrelor-unui-numar", "numarul-de-cifre", "oglinditul-unui-numar", "numar-palindrom"],
  },
  {
    slug: "divizori-si-numere-prime",
    chapter: 2,
    title: "Probleme cu divizori și numere prime",
    description: "Divizorii unui număr, număr prim, număr perfect și CMMDC prin algoritmul lui Euclid — probleme rezolvate în pseudocod.",
    lessonSlug: "divizorii-si-multiplii-unui-numar",
    intro: [
      "Un număr d este divizor al lui n dacă n mod d = 0. Cea mai simplă metodă parcurge toate valorile d de la 1 la n; o metodă mai eficientă observă că divizorii vin în perechi (d, n div d), deci ajunge să mergem până la √n.",
      "Un număr este prim dacă are exact doi divizori: 1 și el însuși. Un număr este perfect dacă suma divizorilor săi, fără el însuși, este egală cu numărul (6 = 1 + 2 + 3). Ambele probleme se sprijină pe parcurgerea divizorilor.",
      "CMMDC-ul se calculează cel mai rapid cu algoritmul lui Euclid prin împărțiri repetate: cât timp b ≠ 0, perechea (a, b) devine (b, a mod b). Detaliile sunt în lecțiile despre numere prime și CMMDC.",
    ],
    problems: ["divizorii-unui-numar", "numar-prim", "numar-perfect", "cmmdc-algoritmul-lui-euclid"],
  },
  {
    slug: "sume-produse-si-siruri-recurente",
    chapter: 2,
    title: "Probleme cu sume, produse și șirul lui Fibonacci",
    description: "Suma primelor n numere, factorialul, ridicarea la putere și șirul lui Fibonacci — acumulatori în structura pentru, rezolvați în pseudocod.",
    lessonSlug: "structura-repetitiva-pentru",
    intro: [
      "Un acumulator este o variabilă care strânge un rezultat pe parcursul unei bucle. Pentru sume pornește de la 0, pentru produse de la 1 — valoarea neutră a operației. Structura pentru este potrivită aici, deoarece știm dinainte de câte ori se repetă calculul.",
      "Suma primelor n numere și factorialul sunt aceeași schemă cu altă operație. Ridicarea la putere înmulțește de n ori aceeași bază. Șirul lui Fibonacci adaugă o idee nouă: fiecare termen depinde de cei doi anteriori, așa că păstrăm două variabile și le „glisăm” la fiecare pas.",
      "Verifică mereu ce se întâmplă pentru n = 0 sau n = 1: acolo apar cele mai multe greșeli de inițializare.",
    ],
    problems: ["suma-primelor-n-numere", "factorialul-unui-numar", "ridicarea-la-putere", "sirul-lui-fibonacci"],
  },
  {
    slug: "siruri-de-valori-citite",
    chapter: 2,
    title: "Probleme cu șiruri de valori citite",
    description: "Suma a n numere citite, maximul dintr-un șir și numărarea valorilor pare — prelucrarea valorilor pe măsură ce sunt citite, în pseudocod.",
    lessonSlug: "structura-repetitiva-cat-timp",
    intro: [
      "Multe probleme citesc un număr n și apoi n valori. Nu este nevoie să le păstrăm pe toate: fiecare valoare se citește în buclă, se prelucrează imediat și se trece la următoarea. Astfel algoritmul folosește doar câteva variabile, oricât de lung ar fi șirul.",
      "Suma folosește un acumulator, numărarea un contor care crește doar când condiția este îndeplinită, iar maximul o variabilă inițializată cu prima valoare citită — nu cu 0, deoarece toate valorile pot fi negative.",
      "Aceste trei tipare (sumă, contor, maxim) apar în aproape fiecare subiect de bacalaureat la pseudocod.",
    ],
    problems: ["suma-a-n-numere-citite", "maximul-dintr-un-sir-de-numere", "cate-numere-pare"],
  },
];

export const getPseudoGroup = (slug?: string) => pseudoProblemGroups.find((g) => g.slug === slug);
export const groupOfProblem = (problemSlug?: string) => pseudoProblemGroups.find((g) => g.problems.includes(problemSlug ?? ""));
export const groupProblems = (g: PseudoProblemGroup): PseudoProblem[] =>
  g.problems.map((s) => pseudoProblems.find((p) => p.slug === s)).filter((p): p is PseudoProblem => !!p);
