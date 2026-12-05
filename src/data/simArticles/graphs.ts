import type { SimArticle } from "./types";

export const articles: Record<string, SimArticle> = {
  "BFS": {
    intro: [
  "Parcurgerea în lățime, numită BFS, pornește dintr-un nod sursă și descoperă toate nodurile accesibile în ordinea numărului minim de muchii necesare pentru a ajunge la ele. Într-un graf neponderat, distanța nu înseamnă lungime geometrică, ci număr de legături traversate. Această interpretare apare în probleme despre prietenii, deplasări pe tablă, transformări ale unui cuvânt sau transmiterea unui mesaj între calculatoare. Prima întrebare trebuie să fie întotdeauna ce reprezintă un nod și ce reprezintă o muchie.",
  "Mecanismul central este coada FIFO: primul nod introdus este primul prelucrat. Înainte de a prelucra nodurile aflate la distanța doi, algoritmul le prelucrează pe toate cele aflate la distanța unu. Din acest motiv, prima descoperire a unui nod fixează deja distanța sa optimă. Marcarea se face chiar la introducerea în coadă, nu atunci când nodul este extras. Distincția este esențială când mai multe noduri au un vecin comun.",
  "În simulator, vecinii sunt examinați crescător, astfel încât traseul execuției poate fi reprodus exact pe hârtie. Această ordine determină ce părinte este ales atunci când există mai multe drumuri minime, însă nu schimbă distanțele. Vectorul tata descrie un arbore al drumurilor minime în componenta sursei. La bacalaureat trebuie separate trei rezultate: ordinea parcurgerii, vectorul distanțelor și drumul efectiv reconstruit prin părinți."
],
    steps: [
  "Citim n, m și sursa s, apoi cele m perechi de extremități. Pentru graful neorientat introducem fiecare muchie în ambele liste de adiacență. Sortăm listele numai pentru a respecta ordinea simulatorului, nu pentru corectitudinea distanțelor.",
  "Inițializăm toate distanțele cu −1, semn convențional pentru inaccesibil. Punem d[s]=0, tata[s]=0 și introducem sursa în coadă. În implementare, condiția d[v]≠−1 ține locul unui vector viz separat.",
  "Extragem primul nod u și examinăm succesiv vecinii săi. Pentru fiecare vecin v încă nedescoperit stabilim d[v]=d[u]+1 și tata[v]=u, apoi îl introducem imediat în coadă.",
  "Nu modificăm un nod deja descoperit, chiar dacă îl întâlnim prin altă muchie. Nivelurile deja formate garantează că noul drum nu poate avea mai puține muchii decât primul drum găsit.",
  "Continuăm până când coada devine vidă. Pentru un drum către o destinație accesibilă urmărim părinții până la sursă și inversăm secvența; pentru distanța −1 declarăm explicit că nu există drum."
],
    example: {
  "input": "6 5 1\n1 2\n1 3\n2 4\n3 4\n4 5",
  "trace": [
    "Inițial: q=[1], d=[0,−1,−1,−1,−1,−1], tata[1]=0.",
    "Extragem u=1: q=[]; descoperim 2, d[2]=1, tata[2]=1, q=[2].",
    "Tot u=1: descoperim 3, d[3]=1, tata[3]=1, q=[2,3].",
    "Extragem u=2: descoperim 4, d[4]=2, tata[4]=2, q=[3,4].",
    "Extragem u=3: d[4]=2 deja stabilit; q=[4], tata[4] rămâne 2.",
    "Extragem u=4: descoperim 5, d[5]=3, tata[5]=4, q=[5].",
    "Extragem u=5: niciun vecin nou; q=[], algoritmul se încheie.",
    "Reconstruim pentru t=5: 5,4,2,1; inversăm și obținem 1,2,4,5."
  ],
  "result": "Ordinea este 1,2,3,4,5; distanțele sunt 0,1,1,2,3,−1. Nodul 6 este izolat, iar drumul minim ales către 5 are trei muchii."
},
    complexity: [
  "Cu liste de adiacență deja construite, parcurgerea costă O(n+m) în cazul cel mai defavorabil. Fiecare nod intră în coadă cel mult o dată, iar fiecare muchie neorientată este examinată de două ori, câte o dată din fiecare extremitate. Inițializarea vectorilor cere O(n), inclusiv când sursa aparține unei componente mici. Pentru o matrice de adiacență, inspectarea tuturor vecinilor presupune scanarea unor linii întregi, deci limita devine O(n²).",
  "Memoria auxiliară este O(n), pentru coadă, distanțe, părinți și ordine; reprezentarea grafului ocupă separat O(n+m). Programele sortează vecinii pentru rezultate deterministe, adăugând O(Σ deg(u) log(max(2,deg(u)))) timp de pregătire. Această sortare nu trebuie confundată cu parcurgerea propriu-zisă. Dacă memorăm toate stările pentru animație, istoricul poate ocupa mult mai mult decât structurile algoritmului."
],
    pitfalls: [
  "Marcarea la extragere permite introduceri repetate ale aceluiași nod. Marchează la descoperire, chiar înainte de inserarea în coadă, pentru a păstra argumentul liniar de complexitate.",
  "Distanța zero nu trebuie folosită simultan pentru sursă și pentru nodurile inaccesibile. Valoarea −1 separă clar cele două situații și simplifică verificările.",
  "Un vector de părinți nu enumeră toate drumurile minime. El reține un singur martor pentru fiecare nod, dependent de ordinea vecinilor și de sursă.",
  "Eliminarea primului element dintr-o listă Python prin pop(0) deplasează elementele rămase. Folosește deque și popleft pentru operații eficiente de coadă.",
  "BFS obișnuit ignoră costurile muchiilor. Un drum cu două muchii scumpe poate costa mai mult decât unul cu trei muchii ieftine, deși BFS îl preferă."
],
    variations: [
  "Pentru toate componentele unui graf neorientat, pornim o nouă parcurgere din fiecare nod încă nevizitat și atribuim un identificator comun nodurilor descoperite împreună.",
  "BFS cu surse multiple introduce inițial toate sursele, fiecare cu distanța zero. Rezultatul indică distanța până la cea mai apropiată sursă.",
  "Într-un labirint, celulele libere devin noduri, iar deplasările permise devin muchii. Nu este necesar să construim explicit toate listele de adiacență.",
  "Pentru costuri numai zero și unu există 0–1 BFS, care folosește un deque și relaxări; nu este aceeași regulă de marcare ca la BFS simplu."
],
    exercises: [
  {
    "q": "Ce se schimbă dacă adăugăm muchia 1–5 în exemplu?",
    "a": "Distanța lui 5 devine 1. Nodul 4 rămâne la distanța 2, iar nodul 6 rămâne inaccesibil; noul drum minim spre 5 este chiar muchia adăugată."
  },
  {
    "q": "Câte muchii are arborele BFS dacă sunt accesibile exact k noduri?",
    "a": "Are k−1 muchii, deoarece fiecare nod accesibil diferit de sursă primește exact un părinte. Pentru k=1 nu există muchii în arbore."
  },
  {
    "q": "Într-un triunghi 1–2–3–1, cu sursa 1, care sunt părinții?",
    "a": "Cu vecini crescători, tata[2]=1 și tata[3]=1. Muchia 2–3 este examinată, dar nu aparține arborelui BFS deoarece ambele extremități sunt deja descoperite."
  }
],
    faq: [
  {
    "q": "Putem opri căutarea când descoperim destinația?",
    "a": "Da, dacă dorim numai distanța sau un drum minim către acea destinație. Pentru toate distanțele continuăm parcurgerea, iar pentru numărarea drumurilor minime trebuie prelucrate contribuțiile relevante."
  },
  {
    "q": "Funcționează și pe grafuri orientate?",
    "a": "Da. Introducem doar arcul din u spre v, nu și inversul. Rezultatul privește accesibilitatea în sensul arcelor, iar inaccesibilitatea nu înseamnă neapărat absența unui drum în sens opus."
  },
  {
    "q": "De ce este prima distanță deja optimă?",
    "a": "În coadă, distanțele sunt nedescrescătoare. Înaintea unui nod de nivel k+1 sunt prelucrate toate nodurile de nivel k, astfel încât niciun drum mai scurt nu poate apărea ulterior."
  }
],
    python: `import sys
from collections import deque

# Intrare: n m s, apoi m muchii neorientate.
it = iter(map(int, sys.stdin.buffer.read().split()))
n, m, s = next(it), next(it), next(it)
g = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v = next(it), next(it)
    g[u].append(v)
    g[v].append(u)
for vecini in g:
    vecini.sort()  # Aceeași ordine ca în simulator.

def bfs():
    d = [-1] * (n + 1)
    tata = [0] * (n + 1)
    ordine = []
    q = deque([s])
    d[s] = 0  # Marcăm chiar la introducerea în coadă.
    while q:
        u = q.popleft()
        ordine.append(u)
        for v in g[u]:
            if d[v] == -1:
                d[v] = d[u] + 1
                tata[v] = u
                q.append(v)
    return ordine, d, tata

ordine, d, tata = bfs()
print(*ordine)
print(*d[1:])
print(*tata[1:])
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;
using ll = long long;
int n, m, s;
vector<vector<int>> g;
void citire() {
    cin >> n >> m >> s;
    g.resize(n + 1);
    for (int i = 0, u, v; i < m; ++i) {
        cin >> u >> v;
        g[u].push_back(v); g[v].push_back(u);
    }
    for (auto &vecini : g) sort(vecini.begin(), vecini.end());
}
void afisare(const vector<int>& a, int start = 0) {
    for (int i = start; i < (int)a.size(); ++i) cout << a[i] << ' ';
    cout << '\\n';
}
tuple<vector<int>, vector<int>, vector<int>> bfs() {
    vector<int> d(n + 1, -1), tata(n + 1), ordine;
    queue<int> q;
    d[s] = 0; q.push(s); // Marcăm la descoperire.
    while (!q.empty()) {
        int u = q.front(); q.pop(); ordine.push_back(u);
        for (int v : g[u]) if (d[v] == -1) {
            d[v] = d[u] + 1; tata[v] = u; q.push(v);
        }
    }
    return {ordine, d, tata};
}
int main() {
    citire(); auto [ordine, d, tata] = bfs();
    afisare(ordine); afisare(d, 1); afisare(tata, 1);
}
`,
  },
  "DFS": {
    intro: [
  "Parcurgerea în adâncime, numită DFS, explorează un graf continuând pe aceeași ramură atât timp cât există un vecin nevizitat. Când nu mai poate avansa, revine la nodul precedent și caută altă continuare. Imaginea potrivită este explorarea unui labirint cu un fir care marchează drumul curent: firul se scurtează la revenire, dar camerele deja vizitate rămân cunoscute. Scopul fundamental este accesibilitatea și organizarea explorării, nu minimizarea numărului de muchii.",
  "Recursivitatea exprimă natural acest comportament. Fiecare apel păstrează nodul curent și poziția până la care au fost examinați vecinii săi. Stiva afișată în simulator conține apelurile active, nu toate nodurile descoperite anterior. Un nod poate fi deja finalizat și absent din stivă, deși rămâne marcat. Înțelegerea acestei diferențe pregătește probleme mai avansate despre cicluri, timpi de intrare și ieșire sau ordonări topologice.",
  "Pentru vecini analizați crescător, DFS are o ordine deterministă, ușor de urmărit la tablă. Vectorul tata formează arborele explorării, iar o muchie care duce spre un nod marcat nu produce un apel nou. Într-un graf neorientat neconex, un singur apel vizitează numai componenta sursei; pentru întregul graf construim o pădure prin porniri repetate. La bacalaureat, atenția cade frecvent pe ordinea vizitării și pe reveniri, nu numai pe mulțimea finală a nodurilor."
],
    steps: [
  "Construim listele de adiacență, adăugând ambele sensuri pentru fiecare muchie neorientată. Sortăm vecinii crescător dacă dorim exact convenția simulatorului; fără sortare, algoritmul rămâne corect, dar ordinea poate diferi.",
  "La intrarea în dfs(u), marcăm imediat nodul u și îl adăugăm în ordinea vizitării. Aceasta este o operație de intrare, distinctă de terminarea apelului, care va avea loc după explorarea vecinilor.",
  "Examinăm fiecare vecin v al lui u. Dacă v nu este marcat, stabilim tata[v]=u și apelăm dfs(v). Apelul curent se suspendă până când explorarea acelei ramuri se încheie complet.",
  "Dacă vecinul este deja marcat, nu apelăm funcția din nou. Inclusiv muchia spre părinte este întâlnită în graful neorientat, dar marcajul împiedică întoarcerea recursivă fără sfârșit.",
  "După ultimul vecin, funcția revine la apelant. Nu ștergem marcajul la revenire: DFS obișnuit caută accesibilitatea, spre deosebire de backtrackingul care enumeră trasee și poate elibera nodurile."
],
    example: {
  "input": "6 5 1\n1 2\n1 3\n2 4\n3 4\n4 5",
  "trace": [
    "Intrare u=1: stiva=[1], viz={1}, tata[1]=0.",
    "Vecin v=2: tata[2]=1; intrare 2, stiva=[1,2], ordine=[1,2].",
    "Din u=2, v=1 este marcat; v=4 este nou, tata[4]=2, stiva=[1,2,4].",
    "Din u=4, v=2 este marcat; intrăm în 3, tata[3]=4, stiva=[1,2,4,3].",
    "În u=3, vecinii 1 și 4 sunt marcați; revenire, stiva=[1,2,4].",
    "Reluăm u=4: intrăm în 5, tata[5]=4, stiva=[1,2,4,5].",
    "Nodul 5 se încheie; apoi 4 și 2 se încheie, stiva=[1].",
    "În u=1, vecinul 3 este deja marcat; revenire finală, stiva=[], viz[6]=fals."
  ],
  "result": "Ordinea intrărilor este 1,2,4,3,5. Părinții nodurilor 2,4,3,5 sunt respectiv 1,2,4,4; nodul 6 nu este vizitat. Drumul din arbore către 3 are trei muchii, deși există muchia directă 1–3."
},
    complexity: [
  "Cu liste de adiacență, timpul parcurgerii este O(n+m): fiecare nod este marcat o singură dată și fiecare intrare din liste este examinată o singură dată. În graful neorientat există două intrări pentru fiecare muchie, ceea ce schimbă doar o constantă. Inițializarea marcajelor cere O(n), chiar dacă sunt puține noduri accesibile. Cu matrice de adiacență, fiecare apel poate scana n poziții, iar limita devine O(n²).",
  "Memoria auxiliară este O(n), incluzând marcajele, părinții, ordinea și stiva apelurilor. Un graf în formă de lanț poate produce n apeluri active simultan; într-o stea pornită din centru sunt mult mai puține. Graful ocupă O(n+m). Sortarea listelor, prezentă în programe pentru reproductibilitate, adaugă separat O(Σ deg(u) log(max(2,deg(u)))) timp și nu face parte din costul intrinsec al DFS."
],
    pitfalls: [
  "Nu confunda nodurile active cu toate nodurile vizitate. La revenire dispare apelul din stivă, dar marcajul nodului rămâne adevărat și împiedică o nouă explorare.",
  "Marcarea după apelurile recursive este prea târzie. Pe o singură muchie neorientată, cele două extremități s-ar putea reapela reciproc fără să ajungă la marcare.",
  "Arborele DFS nu furnizează în general drumuri minime. Adâncimea unui nod măsoară drumul ales de explorare, nu distanța minimă din graful inițial.",
  "Creșterea limitei de recursie Python nu garantează resurse nelimitate. Pentru lanțuri foarte lungi preferă o implementare iterativă, atentă la păstrarea stării fiecărui apel.",
  "Un vecin marcat nu dovedește singur existența unui ciclu neorientat: poate fi chiar părintele. Pentru multigrafuri trebuie urmărită identitatea muchiei părinte, nu numai extremitatea."
],
    variations: [
  "Pentru componente conexe repetăm DFS din fiecare nod nemarcat și incrementăm un contor de componente. Marcajele nu se resetează între porniri.",
  "Într-un graf orientat, trei culori disting nodurile neatinse, active și finalizate. Un arc spre un nod activ semnalează un ciclu orientat.",
  "Timpii de intrare și ieșire permit descrierea relațiilor de strămoș în arborele DFS; intervalul unui descendent este inclus în intervalul strămoșului.",
  "O implementare iterativă fidelă recursiei memorează perechi formate din nod și următorul vecin de examinat. O stivă simplă de noduri poate produce alți părinți."
],
    exercises: [
  {
    "q": "Pe lanțul 1–2–3–4 pornim din 1. Care este adâncimea maximă a stivei?",
    "a": "Există patru apeluri active înaintea primei reveniri. Ordinea intrărilor este 1,2,3,4, iar ordinea încheierilor este 4,3,2,1."
  },
  {
    "q": "De ce nodul 3 primește părintele 4 în exemplu?",
    "a": "DFS ajunge la 4 prin 2 și explorează vecinul 3 înainte de revenirea la 1. Când apelul pentru 1 reia vecinii, nodul 3 este deja marcat."
  },
  {
    "q": "Câte porniri sunt necesare pentru muchiile 1–2 și 3–4, cu nodul 5 izolat?",
    "a": "Sunt necesare trei porniri, câte una pentru fiecare componentă: {1,2}, {3,4} și {5}. Fiecare pornire creează o rădăcină a pădurii DFS."
  }
],
    faq: [
  {
    "q": "DFS găsește un drum către orice nod accesibil?",
    "a": "Da. Părinții permit reconstruirea unui drum simplu de la sursă, însă acesta nu este neapărat cel mai scurt. Pentru distanțe minime neponderate alegem BFS."
  },
  {
    "q": "Putem opri explorarea la destinație?",
    "a": "Da, pentru simpla existență a unui drum sau pentru obținerea unui martor. Oprirea anticipată nu mai produce însă întreaga ordine DFS și nici toate momentele de ieșire."
  },
  {
    "q": "De ce nu ștergem viz la revenire?",
    "a": "Pentru că dorim explorare globală fără repetări, nu enumerarea tuturor drumurilor posibile. Ștergerea marcajelor schimbă problema și poate transforma un algoritm liniar într-o căutare exponențială."
  }
],
    python: `import sys
from collections import deque

# Intrare: n m s, apoi m muchii neorientate.
it = iter(map(int, sys.stdin.buffer.read().split()))
n, m, s = next(it), next(it), next(it)
g = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v = next(it), next(it)
    g[u].append(v)
    g[v].append(u)
for vecini in g:
    vecini.sort()  # Aceeași ordine ca în simulator.

def parcurgere_dfs():
    # Pentru grafuri foarte adânci este preferabilă varianta iterativă.
    sys.setrecursionlimit(max(1000, 2 * n + 10))
    viz = [False] * (n + 1)
    tata = [0] * (n + 1)
    ordine = []
    def dfs(u):
        viz[u] = True  # Marcajul rămâne și după revenire.
        ordine.append(u)
        for v in g[u]:
            if not viz[v]:
                tata[v] = u
                dfs(v)
    dfs(s)
    return ordine, tata

ordine, tata = parcurgere_dfs()
print(*ordine)
print(*tata[1:])
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;
using ll = long long;
int n, m, s;
vector<vector<int>> g;
void citire() {
    cin >> n >> m >> s;
    g.resize(n + 1);
    for (int i = 0, u, v; i < m; ++i) {
        cin >> u >> v;
        g[u].push_back(v); g[v].push_back(u);
    }
    for (auto &vecini : g) sort(vecini.begin(), vecini.end());
}
void afisare(const vector<int>& a, int start = 0) {
    for (int i = start; i < (int)a.size(); ++i) cout << a[i] << ' ';
    cout << '\\n';
}
pair<vector<int>, vector<int>> parcurgere_dfs() {
    vector<int> viz(n + 1), tata(n + 1), ordine;
    function<void(int)> dfs = [&](int u) {
        viz[u] = 1; ordine.push_back(u); // Marcaj permanent.
        for (int v : g[u]) if (!viz[v]) {
            tata[v] = u; dfs(v);
        }
    };
    dfs(s);
    return {ordine, tata};
}
int main() {
    citire(); auto [ordine, tata] = parcurgere_dfs();
    afisare(ordine); afisare(tata, 1);
}
`,
  },
  "compare": {
    intro: [
  "BFS și DFS răspund aceleiași întrebări de bază: ce noduri pot fi atinse dintr-o sursă, respectând muchiile grafului? Diferența nu constă în mulțimea accesibilă, ci în disciplina explorării. BFS amână continuarea unei ramuri până când termină nivelul curent; DFS continuă imediat pe o ramură disponibilă. Compararea lor pe același graf este un exercițiu bun pentru a separa rezultatele obligatorii de efectele convențiilor de implementare.",
  "Coada BFS reține noduri descoperite care așteaptă prelucrarea. Stiva recursivă DFS reține apeluri active, fiecare cu propria poziție în lista de vecini. Aceste structuri nu au aceeași semnificație, chiar dacă ambele sunt desenate ca secvențe de numere. În simulator, un pas global avansează câte o operație în fiecare parcurgere, dar aceasta nu reprezintă o măsurătoare fizică a timpului. Numărul cadrelor de animație nu demonstrează că un algoritm este mai rapid în orice situație.",
  "Avantajul distinctiv al BFS este calcularea drumurilor minime în număr de muchii. DFS oferă în schimb o structură de intrări și reveniri potrivită pentru analize precum detectarea ciclurilor sau ordonarea topologică. Ambele au implementări liniare cu liste de adiacență. Alegerea se face după proprietatea cerută de problemă, nu după preferința pentru recursivitate sau după faptul că o anumită ordine pare mai intuitivă pe desen."
],
    steps: [
  "Fixăm același graf, aceeași sursă și aceeași ordine crescătoare a vecinilor pentru ambele metode. Altfel, o diferență observată ar putea proveni numai din convenții, nu din disciplina explorării.",
  "Inițializăm separat marcajele și părinții. BFS primește o coadă cu sursa și distanța zero; DFS pornește un apel din sursă. Nu partajăm vectorul viz între cele două execuții.",
  "La BFS extragem din față și descoperim toți vecinii noi ai nodului curent. La DFS alegem primul vecin nou și îi explorăm complet ramura înainte de următorul vecin al apelantului.",
  "Notăm separat ordinea descoperirii, părinții și starea structurii de control. În programe, ordinea BFS este înregistrată la extragere, care păstrează aceeași succesiune ca descoperirea, deoarece nu există duplicate.",
  "La final comparăm mulțimile vizitate și apoi diferențele de ordine și de arbori. Pentru a evalua drumul către o destinație, numărăm muchiile din lanțul părinților, fără a presupune că ambele lanțuri sunt minime."
],
    example: {
  "input": "5 5 1\n1 2\n1 3\n2 4\n3 4\n4 5",
  "trace": [
    "BFS inițial: q=[1], d[1]=0; DFS inițial: stiva=[1], vizD={1}.",
    "BFS după u=1: q=[2,3], tataB[2]=1, tataB[3]=1, d[2]=d[3]=1.",
    "DFS coboară 1→2: stiva=[1,2], tataD[2]=1, ordineD=[1,2].",
    "BFS după u=2: q=[3,4], tataB[4]=2, d[4]=2.",
    "DFS coboară 2→4: stiva=[1,2,4], tataD[4]=2.",
    "BFS după u=3: q=[4], tataB[4] rămâne 2; ordineB=[1,2,3].",
    "DFS coboară 4→3: stiva=[1,2,4,3], tataD[3]=4; apoi revine la 4.",
    "BFS după u=4: q=[5], tataB[5]=4, d[5]=3.",
    "DFS vizitează 5: stiva=[1,2,4,5], tataD[5]=4; apoi încheie toate apelurile.",
    "BFS extrage 5: q=[]; ordineB=[1,2,3,4,5], ordineD=[1,2,4,3,5]."
  ],
  "result": "Ambele metode ating {1,2,3,4,5}. BFS alege drumul 1–3 către 3, iar DFS alege 1–2–4–3. Arborii diferă, deși au fiecare patru muchii și aceeași rădăcină."
},
    complexity: [
  "Fiecare parcurgere are timp O(n+m) cu liste de adiacență. Executarea lor succesivă păstrează aceeași clasă asimptotică, deoarece suma a două costuri liniare este tot liniară. Marcarea la descoperire garantează că fiecare nod este introdus o singură dată în structura sa de control. Cu matrice, fiecare metodă poate scana n vecini posibili pentru fiecare nod, deci ajunge la O(n²). Sortarea inițială a vecinilor adaugă costul separat O(Σ deg(u) log(max(2,deg(u)))) în programele oferite.",
  "Memoria auxiliară este O(n) pentru ambele, dar distribuția diferă. Într-un lanț pornit de la capăt, DFS are stivă de ordinul n, iar coada BFS rămâne mică. Într-o stea pornită din centru, coada BFS conține aproape toate frunzele, în timp ce stiva recursivă are adâncime mică. Reprezentarea grafului ocupă O(n+m), iar păstrarea simultană a ambelor rezultate nu schimbă ordinul memoriei."
],
    pitfalls: [
  "Nu declara DFS incorect fiindcă ordinea diferă de BFS. Corectitudinea unei parcurgeri privește accesibilitatea și regulile proprii, nu reproducerea ordinii celeilalte metode.",
  "Nu compara o execuție cu vecini crescători cu alta ce folosește ordinea citirii. Fixează aceeași reprezentare dacă dorești să izolezi efectul cozii față de recursivitate.",
  "Nu transfera automat distanțele BFS în arborele DFS. Adâncimea DFS poate depăși distanța minimă chiar când destinația este vecină direct cu sursa.",
  "O stivă iterativă în care împingi toți vecinii nu reproduce neapărat părinții recursiei. Pentru echivalență exactă trebuie păstrată poziția curentă din fiecare listă.",
  "Nu folosi pașii animației ca unități de timp reale. Un cadru poate însemna examinare de muchie, descoperire sau revenire, iar detaliile implementării schimbă numărul cadrelor."
],
    variations: [
  "Pe un arbore înrădăcinat în sursă, ambele metode dau același părinte fiecărui nod: drumul simplu de la rădăcină este unic. Ordinea vizitării poate totuși diferi.",
  "Pentru verificarea bipartiției putem colora pe parcursul BFS sau DFS. BFS face vizibile nivelurile, iar muchiile dintre noduri de aceeași culoare indică o contradicție.",
  "În grafuri orientate, ambele respectă sensul arcelor și ating aceeași mulțime din aceeași sursă. Aceasta nu este automat o componentă tare conexă.",
  "La explorarea implicită a stărilor unui joc, BFS este potrivit pentru un număr minim de mutări, iar DFS poate găsi repede un martor fără garanție de optimalitate."
],
    exercises: [
  {
    "q": "Dați un graf cu patru noduri unde ordinele coincid.",
    "a": "Lanțul 1–2–3–4, cu sursa 1, produce 1,2,3,4 pentru ambele. Nu există o ramificație care să permită diferențierea explorării pe niveluri de cea pe adâncime."
  },
  {
    "q": "Dați un arbore unde ordinele diferă, dar părinții coincid.",
    "a": "Muchiile 1–2, 1–3, 2–4 dau BFS 1,2,3,4 și DFS 1,2,4,3. În ambele, părinții sunt tata[2]=1, tata[3]=1 și tata[4]=2."
  },
  {
    "q": "Care metodă alege minimum de schimbări între stații într-o rețea neponderată?",
    "a": "BFS, dacă fiecare schimbare este modelată printr-o muchie. DFS poate găsi o legătură posibilă, dar nu garantează minimul; modelarea nodurilor și muchiilor trebuie verificată înainte."
  }
],
    faq: [
  {
    "q": "Pot avea exact aceeași ordine și arbori diferiți?",
    "a": "Da. În triunghiul cu sursa 1 și vecini crescători, ambele vizitează 1,2,3. BFS atribuie lui 3 părintele 1, iar DFS îi atribuie părintele 2."
  },
  {
    "q": "Este DFS întotdeauna mai economic în memorie?",
    "a": "Nu. Un lanț lung produce o stivă recursivă mare, dar o coadă BFS mică. O ramificare foarte lată poate inversa situația; limitele generale sunt O(n) pentru ambele."
  },
  {
    "q": "Dacă vrem numai accesibilitate, pe care îl alegem?",
    "a": "Oricare este corect. Alegem după constrângerile de implementare: BFS evită recursia, iar DFS este comod când problema va cere ulterior informații despre reveniri sau despre structura arborelui de explorare."
  }
],
    python: `import sys
from collections import deque

# Intrare: n m s, apoi m muchii neorientate.
it = iter(map(int, sys.stdin.buffer.read().split()))
n, m, s = next(it), next(it), next(it)
g = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v = next(it), next(it)
    g[u].append(v)
    g[v].append(u)
for vecini in g:
    vecini.sort()  # Aceeași ordine ca în simulator.

def bfs():
    d = [-1] * (n + 1)
    tata = [0] * (n + 1)
    ordine = []
    q = deque([s])
    d[s] = 0  # Marcăm chiar la introducerea în coadă.
    while q:
        u = q.popleft()
        ordine.append(u)
        for v in g[u]:
            if d[v] == -1:
                d[v] = d[u] + 1
                tata[v] = u
                q.append(v)
    return ordine, d, tata

def parcurgere_dfs():
    # Pentru grafuri foarte adânci este preferabilă varianta iterativă.
    sys.setrecursionlimit(max(1000, 2 * n + 10))
    viz = [False] * (n + 1)
    tata = [0] * (n + 1)
    ordine = []
    def dfs(u):
        viz[u] = True  # Marcajul rămâne și după revenire.
        ordine.append(u)
        for v in g[u]:
            if not viz[v]:
                tata[v] = u
                dfs(v)
    dfs(s)
    return ordine, tata

ordine_b, d, tata_b = bfs()
ordine_d, tata_d = parcurgere_dfs()
print("BFS:", *ordine_b)
print("DFS:", *ordine_d)
print("Distanțe BFS:", *d[1:])
print("Părinți BFS:", *tata_b[1:])
print("Părinți DFS:", *tata_d[1:])
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;
using ll = long long;
int n, m, s;
vector<vector<int>> g;
void citire() {
    cin >> n >> m >> s;
    g.resize(n + 1);
    for (int i = 0, u, v; i < m; ++i) {
        cin >> u >> v;
        g[u].push_back(v); g[v].push_back(u);
    }
    for (auto &vecini : g) sort(vecini.begin(), vecini.end());
}
void afisare(const vector<int>& a, int start = 0) {
    for (int i = start; i < (int)a.size(); ++i) cout << a[i] << ' ';
    cout << '\\n';
}
tuple<vector<int>, vector<int>, vector<int>> bfs() {
    vector<int> d(n + 1, -1), tata(n + 1), ordine;
    queue<int> q;
    d[s] = 0; q.push(s); // Marcăm la descoperire.
    while (!q.empty()) {
        int u = q.front(); q.pop(); ordine.push_back(u);
        for (int v : g[u]) if (d[v] == -1) {
            d[v] = d[u] + 1; tata[v] = u; q.push(v);
        }
    }
    return {ordine, d, tata};
}
pair<vector<int>, vector<int>> parcurgere_dfs() {
    vector<int> viz(n + 1), tata(n + 1), ordine;
    function<void(int)> dfs = [&](int u) {
        viz[u] = 1; ordine.push_back(u); // Marcaj permanent.
        for (int v : g[u]) if (!viz[v]) {
            tata[v] = u; dfs(v);
        }
    };
    dfs(s);
    return {ordine, tata};
}
int main() {
    citire(); auto [ob, d, tb] = bfs(); auto [od, td] = parcurgere_dfs();
    cout << "BFS: "; afisare(ob); cout << "DFS: "; afisare(od);
    cout << "Distanțe BFS: "; afisare(d, 1);
    cout << "Părinți BFS: "; afisare(tb, 1);
    cout << "Părinți DFS: "; afisare(td, 1);
}
`,
  },
  "Dijkstra": {
    intro: [
  "Algoritmul lui Dijkstra determină costul minim al unui drum de la o sursă la fiecare nod accesibil, atunci când toate costurile muchiilor sunt nenegative. Spre deosebire de BFS, nu numără pur și simplu muchiile: un traseu cu mai multe legături poate fi mai ieftin decât o legătură directă. Aplicațiile includ distanțe rutiere, timpi de transfer sau consumuri, cu condiția ca modelul să respecte ipoteza de nenegativitate.",
  "Fiecărui nod îi asociem o etichetă d, inițial infinită, care reprezintă cel mai bun cost cunoscut până în acel moment. Eticheta este provizorie până la finalizarea nodului. La fiecare iterație alegem dintre nodurile nefinalizate unul cu eticheta minimă. Ideea decisivă este că niciun drum descoperit ulterior nu îl poate îmbunătăți: ocolul ar trebui să treacă printr-un nod cu distanță cel puțin la fel de mare și să adauge numai costuri nenegative.",
  "Simulatorul evidențiază diferența dintre relaxare și finalizare. Relaxarea poate micșora de mai multe ori distanța aceluiași nod, modificând și părintele ales. Finalizarea confirmă definitiv valoarea optimă. Programele de mai jos folosesc varianta clasică, cu selecție liniară, pentru a face vizibil acest raționament. Intrarea descrie un graf neorientat, iar nodurile sunt numerotate de la unu. Pentru un graf orientat se păstrează numai sensul citit al fiecărei muchii."
],
    steps: [
  "Inițializăm d[s]=0, toate celelalte distanțe cu infinit și toți părinții cu zero. Niciun nod nu este finalizat; infinitul semnifică lipsa unui drum cunoscut, nu un cost foarte mare deja valid.",
  "Căutăm liniar nodul nefinalizat u cu distanță minimă. În caz de egalitate alegem eticheta numerică mai mică, pentru o urmă deterministă. Dacă nu există nod cu distanță finită, încheiem căutarea.",
  "Finalizăm u. Din acest moment d[u] este optimă. Marcajul de finalizare nu trebuie confundat cu simplul fapt că un nod a primit cândva o valoare finită.",
  "Pentru fiecare vecin nefinalizat v verificăm dacă d[u]+w(u,v)<d[v]. Dacă da, relaxăm muchia: atribuim noul cost și tata[v]=u. O egalitate nu modifică părintele în implementarea prezentată.",
  "Repetăm selecția și relaxările până la epuizarea nodurilor accesibile. Afișăm −1 pentru distanțele rămase infinite; un drum concret se reconstruiește urmărind părinții de la destinație înapoi la sursă."
],
    example: {
  "input": "5 5 1\n1 2 7\n1 3 2\n2 3 1\n2 4 3\n3 4 8",
  "trace": [
    "Inițial: d=[0,∞,∞,∞,∞], finalizate={}, tata=[0,0,0,0,0].",
    "Alegem u=1, d[1]=0; finalizate={1}.",
    "Relaxăm 1–2 și 1–3: d=[0,7,2,∞,∞], tata[2]=1, tata[3]=1.",
    "Alegem u=3, d[3]=2; finalizate={1,3}.",
    "Relaxăm 3–2: 2+1<7, deci d[2]=3 și tata[2]=3.",
    "Relaxăm 3–4: 2+8<∞, deci d[4]=10 și tata[4]=3.",
    "Alegem u=2, d[2]=3; relaxăm 2–4: 3+3<10, d[4]=6, tata[4]=2.",
    "Alegem u=4, d[4]=6; nu apar îmbunătățiri, finalizate={1,2,3,4}.",
    "Nodul 5 are d[5]=∞; oprim, drumul spre 4 este 1,3,2,4."
  ],
  "result": "Distanțele afișate sunt 0,3,2,6,−1. Costul minim până la 4 este 6, obținut pe trei muchii. Etichetele lui 2 și 4 s-au îmbunătățit înaintea finalizării, iar nodul 5 a rămas inaccesibil."
},
    complexity: [
  "Varianta implementată caută minimul printr-o scanare a tuturor nodurilor la fiecare dintre cel mult n finalizări. Selecțiile costă O(n²), iar examinarea listelor de vecini adaugă O(m), deci timpul total este O(n²+m). Nu sortăm listele: regula de departajare a selecției este suficientă pentru exemplu, iar ordinea relaxărilor nu schimbă distanțele finale. Cu o matrice, limita uzuală este tot O(n²), incluzând scanarea vecinilor.",
  "Memoria auxiliară este O(n) pentru distanțe, părinți, marcaje și ordine; graful ocupă O(n+m). O variantă cu heap poate reduce timpul pe grafuri rare. Cu operație de micșorare a cheii, limita este O((n+m) log n). Cu intrări duplicate și eliminarea celor expirate, se folosește mai precis O((n+m) log(n+m)); pe grafuri simple aceasta se exprimă uzual O((n+m) log n). Această optimizare schimbă selecția minimului, nu argumentul de corectitudine."
],
    pitfalls: [
  "Nu folosi Dijkstra direct pe muchii negative. Dovada finalizării se sprijină pe nenegativitate; un exemplu favorabil nu justifică utilizarea pe toate grafurile cu costuri negative.",
  "Nu marca definitiv un nod la prima relaxare. În exemplu, nodul 2 primește inițial costul 7, apoi costul optim 3 înainte de a fi selectat.",
  "Infinitul C++ trebuie ales astfel încât distanțele valide să fie strict mai mici. Programele presupun că sumele încadrate în problemă nu ating valoarea santinelă 2^62.",
  "Nu aduna costuri la infinit. Selecția se oprește înainte de a procesa un nod inaccesibil, prevenind operații lipsite de sens și eventuale depășiri numerice.",
  "Nu confunda arborele drumurilor minime cu un APM. Dijkstra minimizează separat distanțele față de sursă, nu suma costurilor muchiilor folosite pentru conectarea tuturor nodurilor."
],
    variations: [
  "Pentru o singură destinație, ne putem opri când aceasta este finalizată, nu când primește prima etichetă finită. Atunci costul său este dovedit optim.",
  "Pentru mai multe surse, inițializăm toate distanțele lor cu zero. Algoritmul calculează costul minim până la cea mai avantajoasă sursă.",
  "Dacă există costuri negative, Bellman–Ford este o alternativă și poate detecta cicluri negative accesibile. Într-un graf orientat aciclic putem relaxa în ordine topologică.",
  "Când toate costurile sunt unu, BFS este suficient și evită selecțiile repetate de minim. Pentru costuri numai zero și unu, putem utiliza algoritmul specializat 0–1 BFS."
],
    exercises: [
  {
    "q": "Care este costul până la 4 dacă muchia 3–4 devine de cost 1?",
    "a": "Distanța devine 3, pe drumul 1–3–4. Nodurile 2 și 4 au atunci aceeași distanță; convenția selecției alege mai întâi nodul 2."
  },
  {
    "q": "Poate exista o muchie de cost zero?",
    "a": "Da. Dijkstra permite costuri nenegative, deci și zero. Relaxarea strictă și finalizarea împiedică apariția unui lanț circular de părinți în implementarea prezentată."
  },
  {
    "q": "Ce afișăm pentru sursă și pentru nodul izolat 5?",
    "a": "Pentru sursă afișăm 0, deoarece drumul vid are cost zero. Pentru nodul 5 afișăm −1, convenție de ieșire pentru infinit, nu un cost negativ calculat."
  }
],
    faq: [
  {
    "q": "De ce nu contează o egalitate la relaxare?",
    "a": "Pentru calcularea distanțelor, un drum de cost egal nu îmbunătățește eticheta. Dacă dorim o anumită regulă suplimentară de alegere a drumului, trebuie definită și implementată separat."
  },
  {
    "q": "Poate părintele unui nod să se schimbe?",
    "a": "Da, cât timp nodul nu este finalizat și descoperim un cost strict mai mic. În exemplu, părintele lui 4 se schimbă din 3 în 2."
  },
  {
    "q": "Este necesar ca graful să fie conex?",
    "a": "Nu. Algoritmul rezolvă toate nodurile accesibile din sursă, iar celelalte păstrează infinitul. O nouă sursă descrie o altă problemă de drumuri minime, nu continuarea aceleiași soluții."
  }
],
    python: `import sys

# Intrare: n m s, apoi m muchii u v cost, cu cost nenegativ.
it = iter(map(int, sys.stdin.buffer.read().split()))
n, m, s = next(it), next(it), next(it)
g = [[] for _ in range(n + 1)]
for _ in range(m):
    u, v, w = next(it), next(it), next(it)
    g[u].append((v, w))
    g[v].append((u, w))
inf = float("inf")
d = [inf] * (n + 1)
tata = [0] * (n + 1)
finalizat = [False] * (n + 1)
d[s] = 0
ordine = []
for _ in range(n):
    u = 0
    for v in range(1, n + 1):
        if not finalizat[v] and d[v] < d[u]:
            u = v
    if u == 0:  # Niciun nod accesibil rămas.
        break
    finalizat[u] = True
    ordine.append(u)
    for v, w in g[u]:
        if not finalizat[v] and d[u] + w < d[v]:
            d[v] = d[u] + w
            tata[v] = u
print(*[-1 if x == inf else x for x in d[1:]])
print(*tata[1:])
print(*ordine)
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;
using ll = long long;
int main() {
    int n, m, s; cin >> n >> m >> s;
    vector<vector<pair<int,ll>>> g(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v; ll w; cin >> u >> v >> w;
        g[u].push_back({v,w}); g[v].push_back({u,w});
    }
    const ll INF = (1LL << 62); // Sumele valide trebuie să fie sub INF.
    vector<ll> d(n + 1, INF);
    vector<int> tata(n + 1), finalizat(n + 1), ordine;
    d[s] = 0;
    for (int pas = 0; pas < n; ++pas) {
        int u = 0;
        for (int v = 1; v <= n; ++v)
            if (!finalizat[v] && d[v] < d[u]) u = v;
        if (u == 0) break;
        finalizat[u] = 1; ordine.push_back(u);
        for (auto [v,w] : g[u])
            if (!finalizat[v] && d[u] + w < d[v]) {
                d[v] = d[u] + w; tata[v] = u;
            }
    }
    for (int v = 1; v <= n; ++v) cout << (d[v] == INF ? -1 : d[v]) << ' ';
    cout << '\\n';
    for (int v = 1; v <= n; ++v) cout << tata[v] << ' ';
    cout << '\\n';
    for (int u : ordine) cout << u << ' ';
    cout << '\\n';
}
`,
  },
  "Kruskal": {
    intro: [
  "Algoritmul lui Kruskal construiește un arbore parțial de cost minim, prescurtat APM, într-un graf neorientat conex. Dorim să legăm toate nodurile alegând muchii cu sumă minimă a costurilor, fără cicluri. Un arbore pe n noduri are exact n−1 muchii, dar simpla alegere a celor mai ieftine n−1 muchii nu este suficientă: acestea pot forma un ciclu într-o zonă și pot lăsa alte noduri neconectate.",
  "Kruskal pornește cu fiecare nod într-o componentă separată și examinează muchiile în ordine crescătoare a costului. O muchie este acceptată numai dacă extremitățile se află în componente diferite. Astfel, soluția intermediară este o pădure: mai mulți arbori disjuncți care se unesc treptat. Nu există nod sursă, iar prima muchie aleasă poate apărea oriunde în graf. Acest caracter global îl deosebește de Prim, care extinde un arbore pornit dintr-un nod.",
  "Corectitudinea se explică prin proprietatea tăieturii: o muchie de cost minim care traversează o tăietură potrivită poate fi inclusă într-o soluție optimă. Când unim două componente, alegerea nu compromite existența unui APM care conține toate muchiile deja acceptate. În simulator, componentele pot fi reprezentate prin etichete explicite; programele folosesc DSU, o structură mai eficientă pentru a afla dacă două noduri sunt deja conectate prin muchiile soluției."
],
    steps: [
  "Citim fiecare muchie o singură dată ca triplet u,v,cost. Normalizăm extremitățile astfel încât u≤v și sortăm după cost, apoi după extremități, pentru a rezolva egalitățile în mod determinist.",
  "Inițializăm DSU cu n mulțimi singleton. Vectorul de reprezentanți pornește cu p[u]=u, iar dimensiunea fiecărei mulțimi este unu. Costul total este zero, iar lista muchiilor alese este vidă.",
  "Pentru următoarea muchie u–v căutăm rădăcinile componentelor prin find. Dacă rădăcinile coincid, există deja un drum între extremități în pădure; muchia ar închide un ciclu și este respinsă.",
  "Dacă rădăcinile diferă, acceptăm muchia, adăugăm costul și unim componentele. Unirea după dimensiune atașează arborele DSU mai mic celui mai mare; compresia drumurilor accelerează căutările ulterioare.",
  "După examinarea muchiilor, afișăm pădurea, suma și numărul componentelor. În cazul conex ne putem opri după n−1 acceptări; programele continuă examinarea pentru a trata uniform și grafurile neconexe."
],
    example: {
  "input": "5 6\n1 2 1\n2 3 2\n1 3 3\n3 4 4\n2 4 5\n4 5 6",
  "trace": [
    "Inițial: componente={1}|{2}|{3}|{4}|{5}, total=0, alese=0.",
    "Muchia (1,2,1): rădăcini 1 și 2; acceptăm, componente={1,2}|{3}|{4}|{5}, total=1.",
    "Muchia (2,3,2): rădăcini 1 și 3; acceptăm, componente={1,2,3}|{4}|{5}, total=3.",
    "Muchia (1,3,3): ambele rădăcini sunt 1; respingem, total=3, alese=2.",
    "Muchia (3,4,4): rădăcini 1 și 4; acceptăm, componente={1,2,3,4}|{5}, total=7.",
    "Muchia (2,4,5): rădăcinile coincid; respingem, total=7, alese=3.",
    "Muchia (4,5,6): rădăcini 1 și 5; acceptăm, componente={1,2,3,4,5}, total=13.",
    "Final: alese=4=n−1, componente=1; părinții DSU nu sunt muchiile APM."
  ],
  "result": "APM-ul ales conține 1–2, 2–3, 3–4 și 4–5, cu suma 13. Muchiile 1–3 și 2–4 sunt respinse deoarece ar crea cicluri, chiar dacă sunt mai ieftine decât unele muchii acceptate ulterior."
},
    complexity: [
  "Sortarea celor m muchii costă O(m log m). Cu unire după dimensiune și compresia drumurilor, operațiile DSU au cost amortizat O(α(n)), unde α este inversa funcției Ackermann și crește extrem de lent. Costul total este O(n+m log m+mα(n)); pe grafuri conexe netriviale, sortarea este termenul dominant uzual. Menționarea inițializării O(n) contează mai ales pentru grafuri cu multe noduri izolate și puține muchii.",
  "Memoria auxiliară este O(n) pentru DSU și cel mult O(n) pentru pădurea rezultat; lista muchiilor ocupă O(m). Simulatorul poate actualiza explicit etichetele tuturor nodurilor după fiecare unire, ceea ce duce la până la O(n²+m log m), în locul operațiilor DSU aproape constante amortizat. Diferența privește reprezentarea componentelor, nu regula de alegere a muchiilor și nici corectitudinea rezultatului."
],
    pitfalls: [
  "Nu alege mecanic primele n−1 muchii sortate. Testul componentelor este obligatoriu; muchiile ieftine pot forma cicluri și pot rata conectarea unor noduri îndepărtate.",
  "Vectorul p din DSU nu reprezintă arborele APM. El este o structură auxiliară care poate fi modificată prin compresie; păstrează separat muchiile efectiv acceptate.",
  "Nu presupune că graful este conex doar fiindcă ai epuizat lista muchiilor. Dacă rămân c componente, rezultatul este o pădure cu n−c muchii, nu un APM global.",
  "La costuri egale, alegerea poate depinde de departajare. Arbori diferiți cu același cost pot fi simultan corecți; verifică suma și proprietățile, nu numai o listă fixă.",
  "Folosește un tip numeric suficient pentru suma costurilor. În C++ programele utilizează long long, presupunând că toate sumele intermediare se încadrează în acest tip."
],
    variations: [
  "Kruskal funcționează și cu costuri negative: criteriul relevant este evitarea ciclurilor, nu nenegativitatea cerută de Dijkstra. Buclele sunt respinse automat deoarece au extremitățile în aceeași componentă.",
  "Pentru o pădure cu exact k componente într-un graf conex, putem opri după n−k muchii acceptate. Această idee apare în probleme de grupare și conectare parțială.",
  "Pentru un arbore parțial de cost maxim sortăm descrescător și păstrăm testul componentelor. Argumentul este versiunea simetrică a proprietății tăieturii.",
  "Muchiile paralele pot fi păstrate în intrare. După acceptarea uneia care unește două componente, o altă muchie între aceleași extremități va fi respinsă."
],
    exercises: [
  {
    "q": "Ce se obține dacă eliminăm muchia 4–5 din exemplu?",
    "a": "Nodul 5 rămâne izolat. Rezultatul este o pădure cu două componente, trei muchii alese și cost 7; nu există arbore care să acopere întregul graf."
  },
  {
    "q": "De ce este respinsă muchia de cost 3, dar acceptată ulterior cea de cost 6?",
    "a": "Prima unește două noduri deja conectate, deci creează ciclu. Cea de cost 6 leagă nodul 5 de restul grafului și este necesară pentru conectivitate."
  },
  {
    "q": "Câte uniri reușite există dacă rezultatul are c componente?",
    "a": "Exact n−c. Fiecare unire reușită reduce numărul componentelor cu unu, pornind de la n componente; respingerile nu schimbă acest număr."
  }
],
    faq: [
  {
    "q": "Costurile distincte garantează unicitatea APM?",
    "a": "Da, într-un graf conex, costurile tuturor muchiilor distincte implică unicitatea APM. Reciproca nu este obligatorie: un graf poate avea costuri repetate și totuși un singur APM."
  },
  {
    "q": "De ce proprietatea tăieturii justifică alegerea curentă?",
    "a": "Luăm o componentă a pădurii. Nicio muchie mai ieftină care ar lega-o de exterior nu a fost ignorată fără motiv; muchia sigură poate înlocui una cel puțin la fel de scumpă într-un optim compatibil."
  },
  {
    "q": "Trebuie să reconstruim componentele după fiecare acceptare?",
    "a": "Nu. DSU menține direct informația de apartenență prin uniri și căutări. O nouă parcurgere BFS sau DFS după fiecare muchie ar fi corectă conceptual, dar mult mai costisitoare."
  }
],
    python: `import sys

# Intrare: n m, apoi m muchii u v cost.
it = iter(map(int, sys.stdin.buffer.read().split()))
n, m = next(it), next(it)
muchii = []
for _ in range(m):
    u, v, w = next(it), next(it), next(it)
    muchii.append((w, min(u, v), max(u, v)))

def kruskal(n, muchii):
    p = list(range(n + 1))
    dim = [1] * (n + 1)
    def find(u):
        while p[u] != u:
            p[u] = p[p[u]]  # Compresia drumului.
            u = p[u]
        return u
    alese, total, componente = [], 0, n
    for w, u, v in sorted(muchii):
        a, b = find(u), find(v)
        if a == b:
            continue
        if dim[a] < dim[b]:
            a, b = b, a
        p[b] = a
        dim[a] += dim[b]
        alese.append((u, v, w))
        total += w
        componente -= 1
    return total, componente, alese

def afisare(rezultat):
    total, componente, alese = rezultat
    print(total, componente)
    for u, v, w in alese:
        print(u, v, w)

afisare(kruskal(n, muchii))
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;
using ll = long long;
using Muchie = tuple<ll,int,int>; // cost, extremități normalizate
using Rezultat = tuple<ll,int,vector<Muchie>>;
Rezultat kruskal(int n, vector<Muchie> muchii) {
    sort(muchii.begin(), muchii.end());
    vector<int> p(n + 1), dim(n + 1, 1);
    iota(p.begin(), p.end(), 0);
    function<int(int)> find = [&](int u) {
        return p[u] == u ? u : p[u] = find(p[u]);
    };
    vector<Muchie> alese; ll total = 0; int componente = n;
    for (auto [w,u,v] : muchii) {
        int a = find(u), b = find(v);
        if (a == b) continue;
        if (dim[a] < dim[b]) swap(a,b);
        p[b] = a; dim[a] += dim[b];
        alese.push_back({w,u,v}); total += w; --componente;
    }
    return {total,componente,alese};
}
void afisare(const Rezultat& r) {
    const auto& [total,componente,alese] = r;
    cout << total << ' ' << componente << '\\n';
    for (auto [w,u,v] : alese) cout << u << ' ' << v << ' ' << w << '\\n';
}
int main() {
    int n, m; cin >> n >> m;
    vector<Muchie> muchii;
    for (int i = 0; i < m; ++i) {
        int u,v; ll w; cin >> u >> v >> w;
        muchii.push_back({w,min(u,v),max(u,v)});
    }
    afisare(kruskal(n,muchii));
}
`,
  },
  "Prim": {
    intro: [
  "Algoritmul lui Prim construiește un arbore parțial de cost minim într-un graf neorientat, extinzând treptat un arbore dintr-un nod ales. La orice moment distingem nodurile deja incluse de cele exterioare. Dintre muchiile care traversează această frontieră alegem una de cost minim și adăugăm nodul exterior. Nu alegem neapărat cea mai ieftină muchie din întregul graf, deoarece o muchie dintre două noduri încă exterioare nu extinde arborele curent.",
  "Regula este diferită de cea a drumurilor minime. Prim compară costul unei singure muchii de conectare, nu suma costurilor de la rădăcină până la un nod. Arborele obținut minimizează suma tuturor muchiilor alese, nu distanțele față de sursă. Această distincție explică de ce un arbore Prim poate conține un drum mai scump de la sursă la un anumit nod decât drumul oferit de Dijkstra.",
  "În simulator, muchiile sunt scanate la fiecare extindere, ceea ce face vizibilă frontiera și motivul acceptării. Vom păstra aceeași variantă didactică în programe. Pentru un graf neconex, după epuizarea componentei curente pornim dintr-un alt nod, obținând o pădure minimă. Sursa influențează ordinea alegerilor și, în prezența egalităților, eventual muchiile rezultatului, dar nu costul optim. Corectitudinea rezultă din proprietatea tăieturii dintre nodurile incluse și restul componentei."
],
    steps: [
  "Citim muchiile neorientate și alegem sursa s. Normalizăm extremitățile pentru departajare; la început niciun nod nu este inclus, costul total este zero și lista muchiilor alese este vidă.",
  "Introducem sursa ca rădăcină a primei componente, fără a adăuga vreun cost. Un nod inițial nu are nevoie de o muchie pentru a fi conectat la el însuși.",
  "Scanăm toate muchiile și păstrăm numai candidații cu exact o extremitate inclusă. Muchiile interne ar crea cicluri, iar cele complet exterioare nu extind arborele curent.",
  "Alegem candidatul minim după cost, apoi după extremitățile normalizate. Acceptăm muchia, marcăm extremitatea exterioară și adunăm costul. Repetăm scanarea, deoarece frontiera s-a schimbat după noua includere.",
  "Când nu mai există candidat, componenta curentă este complet acoperită. Dacă au rămas noduri neincluse, alegem cea mai mică etichetă disponibilă drept rădăcină nouă și continuăm până la acoperirea tuturor nodurilor."
],
    example: {
  "input": "5 6 1\n1 2 4\n1 3 2\n2 3 1\n2 4 3\n3 4 8\n4 5 5",
  "trace": [
    "Pornire: S={1}, total=0, alese=0, componente=1.",
    "Frontieră: (1,2,4),(1,3,2); alegem (1,3,2), nodNou=3.",
    "După acceptare: S={1,3}, total=2, alese=1.",
    "Frontieră: (1,2,4),(2,3,1),(3,4,8); alegem (2,3,1), nodNou=2.",
    "După acceptare: S={1,2,3}, total=3; muchia 1–2 devine internă.",
    "Frontieră: (2,4,3),(3,4,8); alegem (2,4,3), nodNou=4, total=6.",
    "Frontieră: (4,5,5); alegem muchia, nodNou=5, S={1,2,3,4,5}, total=11.",
    "Scanarea finală nu găsește candidat; alese=4=n−1, componente=1."
  ],
  "result": "APM-ul conține, în ordinea acceptării, 1–3, 2–3, 2–4 și 4–5. Costul total este 11. Muchia de cost 1 nu este prima aleasă, deoarece inițial niciuna dintre extremitățile ei nu aparține arborelui."
},
    complexity: [
  "În varianta didactică, fiecare extindere scanează toate cele m muchii. Există cel mult n−1 extinderi reușite și câte o scanare finală fără candidat pentru fiecare componentă. În total sunt O(n) scanări, deci timpul este O(nm+n), incluzând inițializarea și alegerea rădăcinilor. Programele construiesc de la început ordinea rădăcinilor și evită o căutare liniară repetată costisitoare pe grafuri fără muchii. Pentru m=0, rămâne doar costul liniar în n.",
  "Memoria auxiliară este O(n), pentru marcaje, ordinea rădăcinilor și muchiile pădurii, iar intrarea ocupă O(m). Varianta clasică pe matrice poate menține pentru fiecare nod costul celei mai bune legături spre arbore și rulează în O(n²). Cu liste și un heap adecvat obținem limite logaritmice mai bune pentru grafuri rare. Aceste variante accelerează găsirea frontierei minime, fără a transforma cheia într-o distanță de la sursă."
],
    pitfalls: [
  "Nu selecta o muchie cu ambele extremități exterioare, oricât de ieftină ar fi. Prim trebuie să extindă arborele existent printr-un singur nod nou la fiecare acceptare.",
  "Nu accepta o muchie internă. Odată ce ambele extremități sunt incluse, aceasta nu aduce niciun nod și ar introduce un ciclu în soluția componentei.",
  "Nu actualiza cheia ca în Dijkstra prin d[u]+cost. În varianta cu chei, Prim compară doar costul muchiei u–v care ar atașa nodul v.",
  "Nu declara eșec total când frontiera devine vidă într-un graf neconex. Poți continua dintr-o componentă nouă, dar trebuie să numești rezultatul pădure minimă, nu APM global.",
  "Nu compara obligatoriu ordinea acceptării cu Kruskal. Prim poate începe cu o muchie mai scumpă decât o muchie aflată complet în exterior, fără a pierde optimalitatea."
],
    variations: [
  "În varianta cu chei, key[v] reține costul minim al unei muchii de la arbore la v, iar tata[v] reține extremitatea interioară corespunzătoare. Selectăm cheia minimă.",
  "Pentru grafuri dense, reprezentarea prin matrice și selecția liniară pot fi mai simple și eficiente decât întreținerea unei structuri cu multe operații de heap.",
  "Costurile negative sunt permise. Proprietatea tăieturii nu cere nenegativitate; această condiție aparține algoritmului Dijkstra, nu algoritmilor clasici pentru APM.",
  "Porniri diferite pot produce ordine diferite chiar când APM-ul este unic. Dacă există mai mulți arbori optimi, se pot schimba și muchiile, dar costul final rămâne același."
],
    exercises: [
  {
    "q": "Ce muchie alegem prima dacă pornim din 5 în exemplu?",
    "a": "Alegem 4–5, de cost 5, fiind singura muchie de frontieră. Continuarea poate accepta costurile 3,1,2; suma finală rămâne 11."
  },
  {
    "q": "De ce nu este aleasă muchia 1–2 după includerea lui 2?",
    "a": "Ambele extremități sunt deja în arbore, deci muchia este internă. Ea nu mai contribuie la conectarea unui nod nou și ar închide un ciclu."
  },
  {
    "q": "Ce rezultat obținem pentru trei noduri fără muchii?",
    "a": "O pădure cu trei componente, zero muchii și cost zero. Fiecare nod este ales o singură dată ca rădăcină, iar n−c=0 confirmă numărul muchiilor."
  }
],
    faq: [
  {
    "q": "Sursa schimbă valoarea optimă?",
    "a": "Nu. Pentru fiecare componentă este construit un arbore de cost minim, indiferent de rădăcină. Ordinea sau identitatea unor muchii poate varia când există egalități."
  },
  {
    "q": "Cum justificăm că muchia de frontieră este sigură?",
    "a": "Separăm arborele curent de restul nodurilor. Muchia minimă ce traversează această tăietură poate fi inclusă într-un APM compatibil, prin înlocuirea unei muchii cel puțin la fel de scumpe."
  },
  {
    "q": "Prim este o parcurgere BFS cu costuri?",
    "a": "Nu. BFS alege după ordinea descoperirii și minimizează numărul de muchii. Prim alege după costul unei muchii de frontieră și minimizează suma arborelui; scopurile și invariantele sunt diferite."
  }
],
    python: `import sys

# Intrare: n m s, apoi m muchii u v cost.
it = iter(map(int, sys.stdin.buffer.read().split()))
n, m = next(it), next(it)
s = next(it)
muchii = []
for _ in range(m):
    u, v, w = next(it), next(it), next(it)
    muchii.append((w, min(u, v), max(u, v)))

def prim(n, muchii, s):
    inclus = [False] * (n + 1)
    alese, total, componente = [], 0, 0
    radacini = [s] + [u for u in range(1, n + 1) if u != s]
    for rad in radacini:
        if inclus[rad]:
            continue
        componente += 1
        inclus[rad] = True
        while True:
            bun = None
            for w, u, v in muchii:
                if inclus[u] != inclus[v]:  # Exact un capăt în arbore.
                    if bun is None or (w, u, v) < bun:
                        bun = (w, u, v)
            if bun is None:
                break
            w, u, v = bun
            inclus[v if inclus[u] else u] = True
            alese.append((u, v, w))
            total += w
    return total, componente, alese

def afisare(rezultat):
    total, componente, alese = rezultat
    print(total, componente)
    for u, v, w in alese:
        print(u, v, w)

afisare(prim(n, muchii, s))
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;
using ll = long long;
using Muchie = tuple<ll,int,int>;
using Rezultat = tuple<ll,int,vector<Muchie>>;
Rezultat prim(int n, const vector<Muchie>& muchii, int s) {
    vector<int> inclus(n + 1), radacini{s};
    for (int u = 1; u <= n; ++u) if (u != s) radacini.push_back(u);
    vector<Muchie> alese; ll total = 0; int componente = 0;
    for (int rad : radacini) {
        if (inclus[rad]) continue;
        inclus[rad] = 1; ++componente;
        while (true) {
            bool gasit = false; Muchie bun{};
            for (auto e : muchii) {
                auto [w,u,v] = e;
                if (inclus[u] != inclus[v] && (!gasit || e < bun)) {
                    bun = e; gasit = true;
                }
            }
            if (!gasit) break;
            auto [w,u,v] = bun;
            inclus[inclus[u] ? v : u] = 1; // Adăugăm doar nodul exterior.
            alese.push_back(bun); total += w;
        }
    }
    return {total,componente,alese};
}
void afisare(const Rezultat& r) {
    const auto& [total,componente,alese] = r;
    cout << total << ' ' << componente << '\\n';
    for (auto [w,u,v] : alese) cout << u << ' ' << v << ' ' << w << '\\n';
}
int main() {
    int n, m, s; cin >> n >> m >> s;
    vector<Muchie> muchii;
    for (int i = 0; i < m; ++i) {
        int u,v; ll w; cin >> u >> v >> w;
        muchii.push_back({w,min(u,v),max(u,v)});
    }
    afisare(prim(n,muchii,s));
}
`,
  },
  "mst": {
    intro: [
  "Kruskal și Prim rezolvă aceeași problemă: alegerea unor muchii care conectează toate nodurile unui graf neorientat conex cu sumă minimă a costurilor. Rezultatul este un arbore parțial de cost minim, numit APM. Comparația lor este valoroasă deoarece arată cum două strategii aparent diferite pot fi justificate prin aceeași proprietate matematică. Kruskal conectează componente aflate oriunde în graf, iar Prim extinde un arbore prin frontiera sa.",
  "La Kruskal, soluția intermediară este o pădure cu mai multe componente. O muchie ieftină aflată departe de alte muchii deja alese poate fi acceptată imediat. La Prim, în interiorul componentei active, muchiile acceptate formează permanent un singur arbore. O muchie foarte ieftină dintre două noduri exterioare trebuie să aștepte până când unul dintre capetele ei intră în arbore. De aceea, costurile parțiale nu trebuie să coincidă după același număr de pași.",
  "Ambele metode se bazează pe proprietatea tăieturii: o muchie minimă care traversează o separare potrivită a nodurilor este o alegere sigură. Dacă există egalități, pot apărea arbori diferiți cu același cost optim. În simulator, pasul global permite observarea paralelă a deciziilor, nu compararea timpului real de execuție. Pentru grafuri neconexe, comparăm păduri minime, construite componentă cu componentă, și verificăm numărul n−c de muchii, unde c este numărul componentelor grafului."
],
    steps: [
  "Folosim același graf neorientat și aceleași costuri pentru ambele metode. Fixăm departajarea după cost și extremități, iar pentru Prim alegem explicit sursa. Kruskal nu are parametru de sursă.",
  "În Kruskal sortăm muchiile și pornim cu n componente DSU. În Prim pornim cu sursa inclusă și cu toate celelalte noduri în exteriorul arborelui activ.",
  "La fiecare decizie Kruskal testează dacă extremitățile muchiei curente au reprezentanți diferiți. Prim testează dacă exact o extremitate este inclusă și alege minimul dintre candidații de frontieră.",
  "Înregistrăm muchiile acceptate și costurile parțiale separat. O respingere Kruskal nu trebuie sincronizată artificial cu o extindere Prim; cele două evenimente au semnificații diferite în invariantele algoritmilor.",
  "Validăm rezultatele prin absența ciclurilor, acoperirea fiecărei componente și egalitatea costurilor finale. În cazul conex verificăm n−1 muchii; în cazul general verificăm n−c. Listele muchiilor pot diferi legitim la egalități."
],
    example: {
  "input": "5 6 1\n1 2 4\n1 3 2\n2 3 1\n2 4 3\n3 4 8\n4 5 5",
  "trace": [
    "Inițial: Kruskal are cK=5 și totalK=0; Prim are S={1}, totalP=0.",
    "Kruskal acceptă (2,3,1): componente={1}|{2,3}|{4}|{5}, totalK=1.",
    "Prim acceptă (1,3,2): S={1,3}, totalP=2; muchia de cost 1 era inițial exterioară.",
    "Kruskal acceptă (1,3,2): componente={1,2,3}|{4}|{5}, totalK=3.",
    "Prim acceptă (2,3,1): S={1,2,3}, totalP=3.",
    "Kruskal acceptă (2,4,3): componente={1,2,3,4}|{5}, totalK=6.",
    "Prim acceptă (2,4,3): S={1,2,3,4}, totalP=6.",
    "Kruskal respinge (1,2,4): rădăcini egale, totalK=6; Prim o ignoră ca muchie internă.",
    "Ambele acceptă (4,5,5): totalK=totalP=11, muchiiK=muchiiP=4.",
    "Kruskal respinge (3,4,8); Prim nu mai are frontieră, S={1,2,3,4,5}."
  ],
  "result": "Ambele rezultate au costul 11 și aceleași muchii, dar primele două acceptări apar în ordine inversă. În acest exemplu toate costurile sunt distincte, deci APM-ul este unic; diferența de ordine nu semnalează o contradicție."
},
    complexity: [
  "Kruskal cu DSU optimizat are timp O(n+m log m+mα(n)), de obicei prezentat prin termenul dominant al sortării. Prim în varianta simulatorului scanează toate muchiile la fiecare extindere și are O(nm+n). Programele comparative folosesc exact aceste două variante, astfel încât diferența dintre strategia globală și cea de frontieră rămâne vizibilă. Nu rezultă că orice implementare Kruskal depășește orice implementare Prim: reprezentarea și structurile auxiliare contează decisiv.",
  "Prim pe matrice poate rula în O(n²), fiind atractiv pentru grafuri dense, iar o variantă cu heap este potrivită pentru grafuri rare. Ambele metode au nevoie de O(n) memorie auxiliară pentru starea principală și rezultat, pe lângă O(n+m) sau O(m) pentru reprezentarea intrării prin liste ori muchii. Programele rulează algoritmii succesiv și păstrează cele două păduri pentru comparare; acest lucru nu schimbă ordinul memoriei. Memorarea fiecărui cadru al animației este un cost suplimentar, separat de algoritm."
],
    pitfalls: [
  "Nu confunda egalitatea costurilor finale cu egalitatea fiecărui cost parțial. Cele două strategii pot investi în regiuni diferite ale grafului înainte de a ajunge la un optim comun.",
  "Nu compara algoritmii numai prin liste identice de muchii. La egalități există adesea mai multe soluții corecte, iar departajările pot conduce la arbori diferiți.",
  "Nu transfera parametrul sursă către Kruskal. Pentru Prim rădăcina organizează explorarea; pentru Kruskal toate componentele sunt inițial simetrice și nu există sursă privilegiată.",
  "Nu folosi condiția n−1 pentru o pădure neconexă. Dacă graful are c componente, numărul corect de muchii este n−c, inclusiv componentele formate din noduri izolate.",
  "Nu confunda un APM cu arborele drumurilor minime. Egalitatea dintre rezultatele Kruskal și Prim privește suma globală a muchiilor, nu distanțele minime dintr-un nod ales."
],
    variations: [
  "Într-un triunghi cu toate costurile egale, orice pereche de muchii formează un APM. Schimbarea sursei Prim sau a departajării poate produce rezultate diferite, toate optime.",
  "Pentru grafuri cu costuri negative ambele metode rămân valabile. Evitarea ciclurilor și proprietatea tăieturii nu depind de ipoteza de nenegativitate a drumurilor minime Dijkstra.",
  "Un certificat util de optimalitate este proprietatea de ciclu: pentru fiecare muchie nealeasă, costul ei este cel puțin maximul de pe drumul dintre extremități în arborele candidat.",
  "În probleme de conectare incrementală, ideile DSU din Kruskal sunt utile separat de optimizare. Totuși, un APM dinamic complet necesită tehnici suplimentare, nu simpla acceptare a noilor muchii."
],
    exercises: [
  {
    "q": "În triunghiul cu toate cele trei costuri egale cu 2, ce cost are un APM?",
    "a": "Oricare două muchii formează un arbore de cost 4. Există trei alegeri posibile, iar ambele metode pot produce una dintre ele, în funcție de departajare."
  },
  {
    "q": "Pe două componente cu câte trei noduri, câte muchii are pădurea minimă?",
    "a": "Are n−c=6−2=4 muchii: câte două în fiecare componentă. Nu există un APM global deoarece intrarea nu conține muchii între cele două componente."
  },
  {
    "q": "De ce poate Prim alege costul 2 înaintea costului 1 în exemplu?",
    "a": "Muchia de cost 1 unește inițial două noduri exterioare. Prim trebuie să extindă arborele pornit din 1, în timp ce Kruskal poate uni orice două componente distincte."
  }
],
    faq: [
  {
    "q": "Costurile distincte impun aceeași ordine a acceptărilor?",
    "a": "Nu. Impun unicitatea arborelui optim, dar strategiile pot construi același arbore în ordine diferite. Exemplul urmărit arată tocmai inversarea primelor două alegeri."
  },
  {
    "q": "Care algoritm este mai bun pentru o matrice densă?",
    "a": "Prim cu selecție liniară este adesea o alegere naturală, cu timp O(n²). Alegerea practică depinde și de formatul intrării, de memorie și de constantele implementării."
  },
  {
    "q": "Cum verificăm o soluție fără să cerem aceeași listă de muchii?",
    "a": "Verificăm apartenența la graf, lipsa ciclurilor, conectivitatea fiecărei componente și costul optim. Pentru optimalitate putem compara cu o implementare independentă sau utiliza proprietatea de ciclu."
  }
],
    python: `import sys

# Intrare: n m s, apoi m muchii u v cost.
it = iter(map(int, sys.stdin.buffer.read().split()))
n, m = next(it), next(it)
s = next(it)
muchii = []
for _ in range(m):
    u, v, w = next(it), next(it), next(it)
    muchii.append((w, min(u, v), max(u, v)))

def kruskal(n, muchii):
    p = list(range(n + 1))
    dim = [1] * (n + 1)
    def find(u):
        while p[u] != u:
            p[u] = p[p[u]]  # Compresia drumului.
            u = p[u]
        return u
    alese, total, componente = [], 0, n
    for w, u, v in sorted(muchii):
        a, b = find(u), find(v)
        if a == b:
            continue
        if dim[a] < dim[b]:
            a, b = b, a
        p[b] = a
        dim[a] += dim[b]
        alese.append((u, v, w))
        total += w
        componente -= 1
    return total, componente, alese

def prim(n, muchii, s):
    inclus = [False] * (n + 1)
    alese, total, componente = [], 0, 0
    radacini = [s] + [u for u in range(1, n + 1) if u != s]
    for rad in radacini:
        if inclus[rad]:
            continue
        componente += 1
        inclus[rad] = True
        while True:
            bun = None
            for w, u, v in muchii:
                if inclus[u] != inclus[v]:  # Exact un capăt în arbore.
                    if bun is None or (w, u, v) < bun:
                        bun = (w, u, v)
            if bun is None:
                break
            w, u, v = bun
            inclus[v if inclus[u] else u] = True
            alese.append((u, v, w))
            total += w
    return total, componente, alese

def afisare(rezultat):
    total, componente, alese = rezultat
    print(total, componente)
    for u, v, w in alese:
        print(u, v, w)

print("Kruskal:")
afisare(kruskal(n, muchii))
print("Prim:")
afisare(prim(n, muchii, s))
`,
    cpp: `#include <bits/stdc++.h>
using namespace std;
using ll = long long;
using Muchie = tuple<ll,int,int>; // cost, extremități normalizate
using Rezultat = tuple<ll,int,vector<Muchie>>;
Rezultat kruskal(int n, vector<Muchie> muchii) {
    sort(muchii.begin(), muchii.end());
    vector<int> p(n + 1), dim(n + 1, 1);
    iota(p.begin(), p.end(), 0);
    function<int(int)> find = [&](int u) {
        return p[u] == u ? u : p[u] = find(p[u]);
    };
    vector<Muchie> alese; ll total = 0; int componente = n;
    for (auto [w,u,v] : muchii) {
        int a = find(u), b = find(v);
        if (a == b) continue;
        if (dim[a] < dim[b]) swap(a,b);
        p[b] = a; dim[a] += dim[b];
        alese.push_back({w,u,v}); total += w; --componente;
    }
    return {total,componente,alese};
}
Rezultat prim(int n, const vector<Muchie>& muchii, int s) {
    vector<int> inclus(n + 1), radacini{s};
    for (int u = 1; u <= n; ++u) if (u != s) radacini.push_back(u);
    vector<Muchie> alese; ll total = 0; int componente = 0;
    for (int rad : radacini) {
        if (inclus[rad]) continue;
        inclus[rad] = 1; ++componente;
        while (true) {
            bool gasit = false; Muchie bun{};
            for (auto e : muchii) {
                auto [w,u,v] = e;
                if (inclus[u] != inclus[v] && (!gasit || e < bun)) {
                    bun = e; gasit = true;
                }
            }
            if (!gasit) break;
            auto [w,u,v] = bun;
            inclus[inclus[u] ? v : u] = 1; // Adăugăm doar nodul exterior.
            alese.push_back(bun); total += w;
        }
    }
    return {total,componente,alese};
}
void afisare(const Rezultat& r) {
    const auto& [total,componente,alese] = r;
    cout << total << ' ' << componente << '\\n';
    for (auto [w,u,v] : alese) cout << u << ' ' << v << ' ' << w << '\\n';
}
int main() {
    int n, m, s; cin >> n >> m >> s;
    vector<Muchie> muchii;
    for (int i = 0; i < m; ++i) {
        int u,v; ll w; cin >> u >> v >> w;
        muchii.push_back({w,min(u,v),max(u,v)});
    }
    cout << "Kruskal:\\n"; afisare(kruskal(n,muchii));
    cout << "Prim:\\n"; afisare(prim(n,muchii,s));
}
`,
  },
};
