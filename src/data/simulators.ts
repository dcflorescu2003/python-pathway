// Simulatoare interactive (laboratorul AlgoLab din public/algolab) pentru clasele X–XI.
import data from "./simulatorTheory";

export type SimGroup = "Grafuri" | "Backtracking" | "Programare dinamică" | "Greedy" | "Divide et Impera";

export interface Simulator {
  slug: string;
  key: string; // cheia din AlgoLab
  title: string;
  group: SimGroup;
  chapters: string[]; // slug-uri din learnChapters
  query: string; // parametrii pentru iframe
}

const G = (key: string, slug: string, title: string): Simulator => ({ slug, key, title, group: "Grafuri", chapters: ["grafuri"], query: `m=${encodeURIComponent(key)}` });
const X = (group: SimGroup, key: string, slug: string, title: string, chapters: string[]): Simulator => ({ slug, key, title, group, chapters, query: `g=${encodeURIComponent(group)}&t=${key}` });

const BT = ["backtracking-programare-dinamica"];
const DP = ["backtracking-programare-dinamica", "programare-dinamica-probleme-clasice"];
const GR = ["greedy-divide-et-impera"];

export const simulators: Simulator[] = [
  G("BFS", "bfs-parcurgere-in-latime", "BFS · Parcurgerea în lățime"),
  G("DFS", "dfs-parcurgere-in-adancime", "DFS · Parcurgerea în adâncime"),
  G("compare", "bfs-vs-dfs", "BFS vs. DFS"),
  G("Dijkstra", "dijkstra-drum-minim", "Algoritmul lui Dijkstra"),
  G("Kruskal", "kruskal-arbore-partial-minim", "Algoritmul lui Kruskal"),
  G("Prim", "prim-arbore-partial-minim", "Algoritmul lui Prim"),
  G("mst", "kruskal-vs-prim", "Kruskal vs. Prim"),
  X("Divide et Impera", "decount", "divide-numararea-elementelor-pare", "Divide et Impera · numărarea elementelor pare", GR),
  X("Divide et Impera", "demax", "divide-maximul-din-vector", "Divide et Impera · maximul din vector", GR),
  X("Divide et Impera", "merge", "merge-sort-interclasare", "Merge Sort · sortarea prin interclasare", [...GR, "recursivitate"]),
  X("Divide et Impera", "quick", "quick-sort", "Quick Sort · sortarea rapidă", GR),
  X("Backtracking", "perm", "backtracking-permutari", "Backtracking · permutări", BT),
  X("Backtracking", "arr", "backtracking-aranjamente", "Backtracking · aranjamente", BT),
  X("Backtracking", "comb", "backtracking-combinari", "Backtracking · combinări", BT),
  X("Backtracking", "sub", "backtracking-submultimi", "Backtracking · submulțimi", BT),
  X("Backtracking", "queen", "problema-celor-n-regine", "Problema celor N regine", BT),
  X("Backtracking", "maze", "backtracking-labirint", "Backtracking · labirint", BT),
  X("Programare dinamică", "stairs", "programare-dinamica-scari", "Programare dinamică · problema scărilor", [...BT, "recursivitate"]),
  X("Programare dinamică", "fib", "programare-dinamica-fibonacci", "Fibonacci cu programare dinamică", [...BT, "recursivitate"]),
  X("Programare dinamică", "nonadj", "suma-maxima-fara-vecini", "Suma maximă fără elemente vecine", DP),
  X("Programare dinamică", "coins", "numar-minim-de-monede", "Numărul minim de monede (DP)", DP),
  X("Programare dinamică", "paths", "drumuri-in-matrice", "Numărul de drumuri într-o matrice", ["programare-dinamica-probleme-clasice", "matrice"]),
  X("Programare dinamică", "maxpath", "suma-maxima-in-matrice", "Drumul de sumă maximă în matrice", ["programare-dinamica-probleme-clasice", "matrice"]),
  X("Programare dinamică", "lis", "subsir-crescator-maximal", "Cel mai lung subșir crescător", ["programare-dinamica-probleme-clasice"]),
  X("Programare dinamică", "knap", "problema-rucsacului-0-1", "Problema rucsacului 0/1", ["programare-dinamica-probleme-clasice"]),
  X("Greedy", "change", "greedy-rest-in-monede", "Greedy · restul în monede", GR),
  X("Greedy", "activities", "greedy-selectarea-activitatilor", "Greedy · selectarea activităților", GR),
  X("Greedy", "fraction", "rucsac-fractionar", "Greedy · rucsacul fracționar", GR),
  X("Greedy", "comparecoins", "greedy-vs-programare-dinamica", "Greedy vs. programare dinamică", [...GR, ...DP.slice(1)]),
];

const extraTheory: Record<string, string[]> = {
  decount: ["Numărăm elementele pare dintr-un vector împărțindu-l recursiv în două jumătăți.", "Dacă secvența are un singur element, răspunsul este 1 (par) sau 0. Altfel împărțim la mijloc, rezolvăm fiecare jumătate și adunăm rezultatele.", "Pentru 4 7 2 9: stânga (4 7) dă 1, dreapta (2 9) dă 1, total 2.", "Urmărește stiva de apeluri și arborele subproblemelor: fiecare nod primește rezultatul după ce copiii săi au terminat.", "O(n) timp, adâncime de recursivitate O(log n).", "Ce se schimbă dacă împărțim în trei părți în loc de două?"],
  demax: ["Determinăm maximul unui vector prin Divide et Impera.", "Cazul de bază: un singur element. Altfel calculăm maximul fiecărei jumătăți și îl păstrăm pe cel mai mare.", "Pentru 3 8 2 5: max(3,8)=8, max(2,5)=5, rezultat 8.", "Observă cum se combină rezultatele la urcarea în arbore.", "O(n) timp, O(log n) adâncime a stivei.", "Funcționează și cu valori negative? Verifică în simulator."],
  merge: ["Sortăm un vector împărțindu-l în jumătăți, sortându-le recursiv și interclasându-le.", "Interclasarea compară primele elemente rămase din cele două jumătăți sortate și îl copiază pe cel mai mic.", "7 2 5 1 → (2 7) și (1 5) → 1 2 5 7.", "Urmărește intervalul [l, r] curent și momentul interclasării.", "O(n log n) în orice caz, memorie suplimentară O(n). Sortare stabilă.", "Câte comparații face interclasarea a două secvențe de lungime 2?"],
  quick: ["Sortăm un vector alegând un pivot și separând elementele mai mici de cele mai mari.", "După partiționare pivotul ajunge pe poziția finală; aplicăm recursiv același procedeu pe cele două părți.", "4 1 6 3 2 5 cu pivotul 4: 1 3 2 | 4 | 6 5.", "Urmărește pivotul, indicii de partiționare și subintervalele rămase.", "O(n log n) în medie, O(n²) în cazul cel mai defavorabil.", "Ce se întâmplă pe un vector deja sortat?"],
};

const theory = data.theory as Record<string, string[]>;
const contexts = data.contexts as Record<string, string[]>;

export const getSimTheory = (key: string) => theory[key] ?? extraTheory[key];
export const getSimContext = (key: string) => contexts[key];
export const simulatorsForChapter = (chapterSlug: string) => simulators.filter((s) => s.chapters.includes(chapterSlug));
export const simGroups: SimGroup[] = ["Grafuri", "Backtracking", "Programare dinamică", "Greedy", "Divide et Impera"];
