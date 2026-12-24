// Maparea capitolelor de teorie pe slug-uri publice pentru secțiunea „Învață Python".
// Conținutul propriu-zis vine din chapterTheory.ts (scris de noi, original).

export interface LearnChapter {
  slug: string;
  chapterId: string;
  number: number;
  title: string;
  description: string;
  grade: 9 | 10 | 11;
}

export const learnChapters: LearnChapter[] = [
  {
    slug: "recapitulare-fundamente",
    chapterId: "ch1",
    number: 1,
    grade: 9,
    title: "Recapitulare și fundamente",
    description:
      "Variabile și tipuri de date în Python, decizii cu if/elif/else, bucle for și while, gândire computațională și primii pași în algoritmi.",
  },
  {
    slug: "prelucrari-numerice",
    chapterId: "ch2",
    number: 2,
    grade: 9,
    title: "Prelucrări numerice",
    description:
      "Operații cu cifrele unui număr, palindroame și numere Armstrong, divizori, numere prime, CMMDC și CMMMC, descompunere în factori primi și conversii între baze de numerație.",
  },
  {
    slug: "subprograme",
    chapterId: "ch5",
    number: 3,
    grade: 9,
    title: "Subprograme și funcții",
    description:
      "Funcții în Python, variabile locale și globale, parametri și returnare, funcții predefinite, proiectare modulară și introducere în clase și obiecte.",
  },
  {
    slug: "fisiere-interfete",
    chapterId: "ch6",
    number: 4,
    grade: 9,
    title: "Fișiere și interfețe grafice",
    description:
      "Lucrul cu fișiere text în Python și primele aplicații cu interfață grafică în Tkinter: ferestre, etichete, butoane, câmpuri de text și desen pe canvas.",
  },
  {
    slug: "liste-organizare",
    chapterId: "ch3",
    number: 5,
    grade: 9,
    title: "Liste și organizarea datelor",
    description:
      "Modelul conceptual de listă în Python, stiva și coada, liste de frecvență, parcurgeri liniare și metodele clasei list.",
  },
  {
    slug: "generare-sortare",
    chapterId: "ch4",
    number: 6,
    grade: 9,
    title: "Generare și sortare",
    description:
      "Generarea sistematică a secvențelor (Fibonacci, factorial), sortare prin selecție, metoda bulelor, sortarea cu liste de frecvență și compararea metodelor.",
  },
  {
    slug: "liste-ordonate",
    chapterId: "x0",
    number: 7,
    grade: 10,
    title: "Liste ordonate: căutare și interclasare",
    description:
      "Căutarea secvențială și căutarea binară în Python, prima apariție și numărarea valorilor, interclasarea a două liste ordonate și tehnica celor doi indici.",
  },
  {
    slug: "multimi",
    chapterId: "x6",
    number: 8,
    grade: 10,
    title: "Mulțimi",
    description:
      "Clasa set în Python: creare, apartenență, metode de adăugare și ștergere, reuniune, intersecție, diferență, incluziune și alegerea între mulțimi și liste.",
  },
  {
    slug: "siruri-de-caractere",
    chapterId: "x1",
    number: 9,
    grade: 10,
    title: "Șiruri de caractere",
    description:
      "Lucrul cu text în Python: indici pozitivi și negativi, slicing, metode str (split, join, strip, find, replace), ord și chr, f-strings, validarea datelor, criptare și analiza unui text.",
  },
  {
    slug: "tupluri-dictionare-multimi",
    chapterId: "x3",
    number: 10,
    grade: 10,
    title: "Tupluri și dicționare",
    description:
      "Structuri de date Python: tupluri și despachetare, dicționare cheie-valoare, frecvențe și grupări, metodele clasei dict, combinarea dicționarelor și alegerea structurii potrivite.",
  },
  {
    slug: "matrice",
    chapterId: "x2",
    number: 11,
    grade: 10,
    title: "Matrice și structuri imbricate",
    description:
      "Matrice ca listă de liste în Python: creare, parcurgeri, diagonale, vecini și bordare, transpunere și rotire, tablouri NumPy, liste de dicționare și dicționare imbricate.",
  },
  {
    slug: "recursivitate",
    chapterId: "x4",
    number: 12,
    grade: 10,
    title: "Recursivitate",
    description:
      "Funcții recursive în Python: cazul de bază, stiva de apeluri, recursivitate indirectă, prelucrări numerice, liste și șiruri, memoizare, generări și umplerea unei zone.",
  },
  {
    slug: "divide-et-impera",
    chapterId: "x7",
    number: 13,
    grade: 10,
    title: "Divide et Impera",
    description:
      "Metoda Divide et Impera în Python: etape, sumă și maxim, Merge Sort și Quick Sort, căutarea binară recursivă, turnurile din Hanoi și covorul lui Sierpinski.",
  },
  {
    slug: "greedy-divide-et-impera",
    chapterId: "xi1",
    number: 14,
    grade: 10,
    title: "Metoda Greedy",
    description:
      "Metoda Greedy în Python: optim local, contraexemple, selectarea activităților, problema rucsacului în forma continuă, cuie, plute și suma maximă de produse.",
  },
  {
    slug: "eficienta-si-sume-partiale",
    chapterId: "x5",
    number: 15,
    grade: 10,
    title: "Eficiența algoritmilor și sume parțiale",
    description:
      "Costul operațiilor pe structuri de date, complexitatea funcțiilor recursive, sume parțiale, vectori de frecvență, algoritmul lui Kadane, fereastra glisantă și puterea rapidă.",
  },
  {
    slug: "backtracking-programare-dinamica",
    chapterId: "xi2",
    number: 16,
    grade: 11,
    title: "Metoda Backtracking",
    description:
      "Metoda Backtracking în Python: schema generală, permutări, aranjamente, combinări, submulțimi, generări cu restricții, problema celor N regine și labirinturi.",
  },
  {
    slug: "grafuri",
    chapterId: "xi3",
    number: 17,
    grade: 11,
    title: "Grafuri: reprezentare și proprietăți",
    description:
      "Grafuri neorientate și orientate în Python: grade, matrice și liste de adiacență, lanțuri, cicluri, subgraf, graf parțial, tipuri de grafuri.",
  },
  {
    slug: "algoritmi-pe-grafuri",
    chapterId: "xi3b",
    number: 18,
    grade: 11,
    title: "Algoritmi pe grafuri",
    description:
      "Algoritmi pe grafuri în Python: BFS, DFS, componente conexe, Roy-Warshall, Dijkstra, Roy-Floyd, ciclul eulerian, Prim și Kruskal, explicate pas cu pas.",
  },
  {
    slug: "arbori",
    chapterId: "xi4",
    number: 19,
    grade: 11,
    title: "Arbori cu rădăcină și arbori binari",
    description:
      "Arbori în Python: rădăcină, vector de tați, liste de fii, arbori binari, parcurgeri în preordine, inordine și postordine, arbori de căutare, heap și heapsort.",
  },
  {
    slug: "clase-si-obiecte",
    chapterId: "xi5",
    number: 20,
    grade: 11,
    title: "Clase și obiecte (POO)",
    description:
      "Programare orientată pe obiecte în Python: clase, __init__ și self, __str__, atribute de instanță și de clasă, încapsulare, moștenire și clasa Fractie.",
  },
  {
    slug: "programare-dinamica-probleme-clasice",
    chapterId: "xi6",
    number: 21,
    grade: 11,
    title: "Programare dinamică",
    description:
      "Programare dinamică în Python: stări și recurențe, problema scărilor, numărul minim de monede, drumuri în matrice, cel mai lung subșir crescător și problema rucsacului 0-1.",
  },
];
