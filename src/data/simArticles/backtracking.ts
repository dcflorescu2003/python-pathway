import type { SimArticle } from "./types";

export const articles: Record<string, SimArticle> = {
  perm: {
    intro: [
  "O permutare a mulțimii {1,…,n} este o ordonare a tuturor elementelor sale, fiecare folosit exact o dată. De exemplu, 2 1 3 diferă de 1 2 3 deoarece pozițiile au semnificație. Generarea permutărilor apare când repartizăm persoane pe locuri numerotate, stabilim ordinea unor operații sau examinăm toate tururile posibile ale unor obiecte distincte. La bacalaureat, aceeași structură se recunoaște în probleme cu cifre distincte ori cu așezări supuse unor restricții suplimentare. Important este să identificăm obiectele și pozițiile înainte de a scrie recursivitatea.",
  "Backtrackingul construiește soluția treptat, nu produce mai întâi toate șirurile posibile pentru a le filtra ulterior. Vectorul x reține prefixul deja acceptat, iar nivelul k reprezintă lungimea acestui prefix. La fiecare apel încercăm valorile de la 1 la n și alegem numai valori nefolosite. Un vector boolean folosit permite verificarea apartenenței în timp constant. Astfel, dacă prefixul este [2,1], valoarea 2 este respinsă imediat, fără explorarea vreunei continuări care ar păstra această repetare.",
  "Arborele căutării are rădăcina prefixul vid și frunze la adâncimea n. Coborârea înseamnă adăugarea unei valori, iar revenirea înseamnă anularea exactă a acelei alegeri. În simulator sunt vizibile încercarea, validarea, adăugarea, soluția și revenirea; acestea sunt momente pedagogice distincte, chiar dacă programul le comprimă în câteva instrucțiuni. Faptul că interfața păstrează ultimele opt soluții nu modifică numărul soluțiilor generate. Istoricul vizual nu trebuie confundat nici cu vectorul curent, nici cu memoria auxiliară strict necesară algoritmului."
],
    steps: [
  "Pornim cu x gol și cu toate marcajele false. Invariantul apelului este că x conține k valori distincte din intervalul 1…n, iar folosit[v] este adevărat exact pentru valorile din prefix. Verificarea acestui invariant pe hârtie ajută mai mult decât memorarea unui șablon de cod.",
  "Dacă lungimea prefixului este n, afișăm o copie textuală a soluției și încheiem apelul. Nu mai alegem alt candidat la acest nivel: toate pozițiile au fost deja ocupate. Pentru n=0, aceeași regulă produce o singură permutare vidă, reprezentată explicit prin simbolul ∅.",
  "Altfel, parcurgem candidații v în ordine crescătoare. Când folosit[v] este adevărat, trecem la următoarea valoare; respingerea nu modifică starea. Când marcajul este fals, adăugăm v la sfârșitul lui x și activăm marcajul corespunzător înaintea apelului recursiv.",
  "Apelăm aceeași funcție pentru prefixul extins. În acel apel, toate valorile anterioare rămân ocupate. Variabila locală a buclei aparține apelului său, astfel încât revenirea continuă exact de unde a fost suspendată căutarea, nu reia automat bucla de la început.",
  "După revenire, eliminăm ultimul element și dezactivăm marcajul său. Această restaurare este obligatorie inclusiv după afișarea unei soluții. Completitudinea rezultă deoarece orice permutare are la fiecare nivel un candidat disponibil; unicitatea rezultă deoarece două ramuri diferite fixează valori diferite pe prima poziție unde se despart."
],
    example: {
  "input": "n = 3",
  "trace": [
    "k=0, x=[], folosit={}; încercăm v=1.",
    "k=1, x=[1], folosit={1}; v=1 este respins, v=2 este acceptat.",
    "k=2, x=[1,2], folosit={1,2}; alegem v=3.",
    "k=3, x=[1,2,3]; afișăm soluția 1.",
    "k=1, x=[1]; după restaurare alegem v=3, apoi v=2: afișăm [1,3,2].",
    "k=0, x=[]; încheiem ramura cu 1 și alegem v=2.",
    "k=3, x=[2,1,3]; afișăm, apoi ramura soră produce [2,3,1].",
    "k=0, x=[]; alegem v=3 și obținem [3,1,2], apoi [3,2,1].",
    "k=0, x=[], folosit={}; toți candidații au fost examinați."
  ],
  "result": "În ordine lexicografică: 123, 132, 213, 231, 312, 321. Scrierea compactă este potrivită aici deoarece valorile au o singură cifră; programele folosesc spații pentru a evita ambiguitățile."
},
    python: `# Generăm permutările valorilor 1,...,n.
n = int(input())
if n < 0:
    raise SystemExit("n trebuie să fie nenegativ")
x = []
folosit = [False] * (n + 1)
def bt():
    if len(x) == n:
        print(*x) if x else print("∅")
        return
    for v in range(1, n + 1):
        if not folosit[v]:
            x.append(v)
            folosit[v] = True
            bt()
            # Refacem starea existentă înaintea alegerii.
            folosit[v] = False
            x.pop()
bt()
`,
    cpp: `#include <iostream>
#include <vector>
using namespace std;
int n;
vector<int> x;
vector<bool> folosit;
void bt() {
    if ((int)x.size() == n) {
        if (x.empty()) cout << "∅";
        for (int v : x) cout << v << ' ';
        cout << '\\n';
        return;
    }
    for (int v = 1; v <= n; ++v) if (!folosit[v]) {
        x.push_back(v); folosit[v] = true;
        bt();
        // Anulăm alegerea înaintea următorului candidat.
        folosit[v] = false; x.pop_back();
    }
}
int main() {
    if (!(cin >> n) || n < 0) return 0;
    folosit.assign(n + 1, false);
    bt();
}
`,
    complexity: [
  "Există n! soluții: pentru prima poziție avem n opțiuni, pentru următoarea n−1 și continuăm până la o singură opțiune. Afișarea fiecărei soluții scrie n valori, deci timpul total este Θ(n·n!) în modelul în care scrierea unei valori este o operație. Buclele care testează și valori ocupate nu schimbă acest ordin pentru implementarea prezentată: numărul nodurilor interne este O(n!), iar fiecare scanează n candidați.",
  "Memoria de lucru este O(n): prefixul, marcajele și stiva apelurilor au dimensiuni liniare. Afișăm imediat soluțiile, fără să le memorăm pe toate. Dacă am construi o listă cu toate rezultatele, spațiul ar deveni Θ(n·n!). Pentru valori mari, timpul factorial și volumul ieșirii constituie obstacolul principal, înainte ca economia câtorva instrucțiuni să conteze practic."
],
    pitfalls: [
  "Marcajul uitat la revenire face ca o valoare să rămână interzisă în ramuri independente. Rezultatul tipic este afișarea unei singure soluții sau a unei fracțiuni din numărul așteptat, deși prima soluție pare corectă.",
  "Compararea lui k cu n−1 înainte de adăugare poate afișa prefixe incomplete. Alege o semnificație unică pentru nivel: aici este numărul valorilor deja fixate, nu indicele ultimei poziții.",
  "Salvarea aceleiași liste mutabile într-un istoric produce referințe către un obiect care se schimbă ulterior. Pentru memorare folosește o copie a prefixului la fiecare soluție, nu obiectul original.",
  "Elementele egale din date nu sunt automat obiecte distincte. Dacă intrarea ar fi [1,1,2], permutarea indicilor ar genera afișări repetate; problema ar necesita o regulă suplimentară de eliminare a duplicatelor."
],
    variations: [
  "Permutările cu poziții interzise adaugă un test înaintea coborârii. De exemplu, pentru deranjamente cerem ca valoarea plasată pe poziția i să fie diferită de i, folosind aceeași convenție de indexare.",
  "Pentru permutări ale unui șir de valori distincte, alegem indici nefolosiți și afișăm valorile asociate. Schema rămâne identică, dar ordinea lexicografică a valorilor cere sortarea inițială.",
  "Dacă dorim doar numărul permutărilor fără alte restricții, calculăm factorialul, fără enumerare. Generarea este justificată când fiecare rezultat trebuie examinat sau când restricțiile depind de prefix."
],
    exercises: [
  {
    "q": "Câte soluții apar pentru n=4 și câte încep cu 2?",
    "a": "Sunt 4!=24 soluții, dintre care 3!=6 încep cu 2; după fixarea primei valori permutăm cele trei valori rămase."
  },
  {
    "q": "Care este a patra soluție pentru n=3?",
    "a": "Este 2 3 1, deoarece ramura începută cu 1 furnizează două soluții, iar ramura începută cu 2 începe cu 2 1 3."
  },
  {
    "q": "De ce prefixul [1,1] este invalid?",
    "a": "Valoarea 1 apare de două ori. Marcajul folosit[1] era deja adevărat după prima alegere, deci a doua alegere trebuie respinsă înaintea recursivității."
  }
],
    faq: [
  {
    "q": "De ce nu ajunge să verific ultima valoare?",
    "a": "Noua valoare trebuie comparată cu întregul prefix, direct sau prin marcaje; o repetare poate fi separată de mai multe poziții."
  },
  {
    "q": "Este necesar vectorul folosit?",
    "a": "Nu pentru corectitudine: putem căuta candidatul în prefix. Marcajele fac testul constant și exprimă clar apartenența la soluția parțială."
  },
  {
    "q": "Pot opri după prima soluție?",
    "a": "Da, propagând un indicator de oprire prin apeluri. Nu mai enumerăm toate permutările, iar complexitatea trebuie analizată pentru noul obiectiv."
  }
],
  },
  arr: {
    intro: [
  "Un aranjament de n elemente luate câte k este o secvență ordonată de k valori distincte alese din {1,…,n}. Nu folosim obligatoriu toate valorile, dar nu avem voie să repetăm una. Pentru n=3 și k=2, secvențele 1 2 și 2 1 sunt rezultate diferite. Interpretarea apare natural la acordarea unor premii distincte: persoana care primește premiul întâi are alt rol decât persoana care primește premiul al doilea. Alegerea participanților și atribuirea rolurilor se fac simultan.",
  "Față de permutări se schimbă în primul rând condiția de oprire. Prefixul are nevoie de numai k poziții, chiar dacă universul candidaților conține n valori. În simulator, nivelul trebuie comparat cu k, nu cu n. Dacă n=5 și k=2, după două alegeri avem o soluție completă; cele trei valori nefolosite nu reprezintă o eroare și nu trebuie adăugate. Această separare între dimensiunea domeniului și lungimea rezultatului este esențială în multe probleme de backtracking.",
  "Construim soluțiile în ordine lexicografică alegând candidații crescător la fiecare nivel. Vectorul x păstrează ordinea alegerilor, iar marcajele spun ce valori sunt deja prezente. Arborele are adâncimea k, cu n posibilități inițiale, apoi n−1, n−2 și așa mai departe. Un apel nu trebuie să cunoască ramurile deja încheiate; el are nevoie numai de prefixul curent și de valorile ocupate. Această independență explică de ce restaurarea stării permite reutilizarea acelorași structuri pe întreaga căutare."
],
    steps: [
  "Citim n și k și verificăm condiția 0≤k≤n. În programele prezentate o pereche nevalidă nu produce rezultate. Inițial, x este gol, iar folosit[v] este fals pentru fiecare valoare admisă. Lungimea lui x este singura sursă de adevăr pentru nivelul curent.",
  "La intrarea în funcție, verificăm dacă lungimea este k. Dacă da, afișăm secvența și revenim imediat. Pentru k=0 există exact o secvență vidă, indiferent de n; este un caz matematic firesc, nu absența tuturor soluțiilor.",
  "Pentru un prefix incomplet încercăm fiecare v dintre 1 și n. Acceptăm v numai dacă marcajul său este fals. Nu cerem ca v să depășească ultima valoare: o asemenea restricție ar transforma aranjamentele în combinații și ar pierde rezultate ordonate corecte.",
  "Adăugăm v, îl marcăm și apelăm recursiv funcția. Invariantul spune că prefixul are valori distincte și lungime cel mult k. Dacă invariantul era adevărat înaintea alegerii, verificarea marcajului garantează păstrarea lui după extindere, deci orice frunză afișată este un aranjament valid.",
  "La revenire ștergem marcajul și eliminăm ultima valoare. Pentru orice aranjament dorit putem urmări succesiv valorile sale în arbore, deoarece niciuna nu a fost folosită anterior. Prin urmare rezultatul va apărea. Două ramuri distincte diferă pe o poziție, deci nu pot afișa aceeași secvență."
],
    example: {
  "input": "n = 3, k = 2",
  "trace": [
    "lungime=0, x=[], folosit={}; alegem v=1.",
    "lungime=1, x=[1]; v=1 este respins deoarece folosit[1]=adevărat.",
    "lungime=2, x=[1,2]; afișăm și revenim, fără completare până la n.",
    "lungime=2, x=[1,3]; afișăm după înlocuirea ultimei alegeri.",
    "lungime=0, x=[]; restaurăm ramura lui 1 și alegem v=2.",
    "lungime=2, x=[2,1]; afișăm; apoi v=2 este respins la nivelul al doilea.",
    "lungime=2, x=[2,3]; afișăm și revenim până la rădăcină.",
    "lungime=1, x=[3]; continuările admise sunt v=1 și v=2.",
    "lungime=2: afișăm [3,1], apoi [3,2]; la final x=[] și folosit={}."
  ],
  "result": "Rezultatele sunt 12, 13, 21, 23, 31, 32, adică șase aranjamente. Numai două valori sunt scrise în fiecare rezultat, deși domeniul conține trei valori."
},
    python: `# Citim mărimea domeniului și lungimea rezultatului.
n, k = map(int, input().split())
if n < 0 or not 0 <= k <= n:
    raise SystemExit
x = []
folosit = [False] * (n + 1)
def bt():
    if len(x) == k:
        print(*x) if x else print("∅")
        return
    for v in range(1, n + 1):
        if not folosit[v]:
            x.append(v)
            folosit[v] = True
            bt()
            # Valoarea devine disponibilă ramurilor următoare.
            folosit[v] = False
            x.pop()
bt()
`,
    cpp: `#include <iostream>
#include <vector>
using namespace std;
int n, k;
vector<int> x;
vector<bool> folosit;
void bt() {
    if ((int)x.size() == k) {
        if (x.empty()) cout << "∅";
        for (int v : x) cout << v << ' ';
        cout << '\\n'; return;
    }
    for (int v = 1; v <= n; ++v) if (!folosit[v]) {
        x.push_back(v); folosit[v] = true;
        bt();
        folosit[v] = false; x.pop_back();
    }
}
int main() {
    if (!(cin >> n >> k) || n < 0 || k < 0 || k > n) return 0;
    folosit.assign(n + 1, false); bt();
}
`,
    complexity: [
  "Numărul soluțiilor este A(n,k)=n!/(n−k)!, produsul celor k numere descrescătoare începând cu n. Afișarea costă Θ(k·A(n,k)) pentru k≥1. Mai precis, buclele implementării fac n·Σ A(n,d) teste, pentru d de la 0 la k−1. Această cantitate este O(k·A(n,k)), deoarece fiecare termen n·A(n,d) este cel mult A(n,k). Prin includerea afișării, timpul total este Θ(k·A(n,k)) pentru parametrii valizi cu k pozitiv.",
  "Memoria auxiliară este O(n+k): marcajele ocupă n+1 poziții, prefixul și stiva cel mult k poziții fiecare. Cum k≤n, putem scrie și O(n), însă forma detaliată arată rolul fiecărui parametru. Pentru k=0 afișarea soluției vide este constantă, dar inițializarea marcajelor din acest program consumă tot O(n) timp și spațiu. Păstrarea tuturor soluțiilor ar adăuga Θ(k·A(n,k)) celule pentru k pozitiv."
],
    pitfalls: [
  "Oprirea la lungimea n generează permutări complete, nu aranjamentele cerute. Testează cu n=4 și k=2: orice rezultat care are patru valori dovedește imediat confuzia între parametri.",
  "Condiția v>x[-1] elimină ordini legitime. Ea este potrivită combinațiilor, însă aici 4 1 și 1 4 au roluri distincte și trebuie păstrate amândouă.",
  "Permiterea repetărilor schimbă formula în n la puterea k. Dacă nu folosești nici marcaje, nici o verificare echivalentă în prefix, programul rezolvă o altă problemă, chiar dacă numărul pozițiilor este corect.",
  "Afișarea valorilor rămase nefolosite după prefix nu completează o soluție, ci introduce informații care nu îi aparțin. Ieșirea trebuie să conțină exact cele k valori alese și să păstreze ordinea lor."
],
    variations: [
  "Aranjamentele cu repetiție permit reutilizarea valorilor. Eliminăm marcajele, păstrăm adâncimea k și obținem n^k șiruri; interpretarea poate fi un cod de acces cu simboluri repetabile.",
  "Atribuirea unor sarcini distincte unor persoane folosește poziția drept sarcină și valoarea drept persoană. Restricțiile de eligibilitate se verifică înainte de apelul recursiv, fără a modifica structura generală.",
  "Pentru k=n obținem exact permutările, iar pentru k=1 obținem valorile individuale. Aceste cazuri oferă verificări simple ale implementării și ajută la observarea legăturii dintre formulele combinatorice."
],
    exercises: [
  {
    "q": "Câte aranjamente avem pentru n=4, k=2?",
    "a": "Sunt 4·3=12. Prima poziție are patru opțiuni, iar a doua are trei, fiindcă prima valoare nu poate fi refolosită."
  },
  {
    "q": "Câte aranjamente de lungime trei încep cu 5 pentru n=5?",
    "a": "Sunt A(4,2)=12: valoarea 5 este fixată, iar cele două poziții rămase folosesc ordonat valori distincte dintre celelalte patru."
  },
  {
    "q": "Ce rezultat avem pentru n=3, k=0?",
    "a": "Un singur aranjament vid. Programul îl afișează ca ∅, deoarece nu există poziții de completat."
  }
],
    faq: [
  {
    "q": "De ce ordinea schimbă rezultatul?",
    "a": "Pozițiile reprezintă roluri diferite. Schimbarea ocupanților schimbă atribuirea chiar dacă mulțimea persoanelor alese rămâne aceeași."
  },
  {
    "q": "Pot număra fără generare?",
    "a": "Da, în absența restricțiilor suplimentare folosim produsul n·(n−1)·…·(n−k+1), alegând un tip numeric suficient de mare."
  },
  {
    "q": "Este necesar un parametru pentru nivel?",
    "a": "Nu în aceste programe: lungimea vectorului x reprezintă nivelul. Un parametru explicit este echivalent dacă rămâne sincronizat cu prefixul."
  }
],
  },
  comb: {
    intro: [
  "O combinație de n elemente luate câte k este un grup de k valori distincte din {1,…,n}, fără a distinge ordinea. Grupul {1,3} este identic cu {3,1}. Aplicațiile includ alegerea unei comisii, selectarea unor capitole sau formarea unei echipe fără funcții individuale. Când enunțul spune numai ce obiecte alegem, nu și pe ce poziții le așezăm, combinațiile sunt adesea modelul potrivit. Înainte de implementare trebuie totuși verificat dacă există roluri ascunse care ar face ordinea relevantă.",
  "Pentru a nu genera același grup de k! ori, alegem o reprezentare canonică: valorile din vector sunt strict crescătoare. Nu sortăm ulterior toate rezultatele și nu folosim o mulțime pentru eliminarea duplicatelor. Restricția se aplică chiar în timpul construcției: după ultima valoare p sunt admiși numai candidații mai mari decât p. Astfel, fiecare grup are exact o reprezentare, obținută prin ordonarea crescătoare a elementelor sale, iar repetările sunt excluse implicit.",
  "Simulatorul ilustrează această regulă, dar nu elimină anticipat toate prefixele imposibil de completat. Un prefix poate respecta ordinea și totuși să nu mai aibă destule valori disponibile. Programele de mai jos păstrează deliberat această convenție: bucla începe corect de la următorul candidat și merge până la n, chiar când unele alegeri vor conduce la blocaj. Separarea dintre validitate locală și posibilitatea completării este utilă pedagogic; ulterior putem adăuga o limită superioară mai strânsă pentru optimizare."
],
    steps: [
  "Pornim cu prefixul vid și cu primul candidat posibil egal cu 1. Invariantul este că x este strict crescător, are valori din intervalul cerut și nu depășește lungimea k. Nu este necesar un vector de marcaje, deoarece o valoare deja aleasă nu mai poate apărea după ea însăși.",
  "Dacă lungimea prefixului este k, afișăm combinația și revenim. Pentru k=0 afișăm mulțimea vidă o singură dată. Dacă k depășește n, nu există combinații de această mărime; programele încheie execuția fără rezultate.",
  "Într-un apel cu limita inferioară start, parcurgem valorile de la start la n. Alegem v și îl adăugăm în x. Creșterea strictă este garantată prin limitele buclei, nu printr-o verificare separată care ar putea uita unele elemente anterioare.",
  "Continuăm cu start=v+1. Dacă noul start depășește n înainte ca lungimea să ajungă la k, bucla este vidă și apelul revine fără afișare. Acesta este un blocaj normal, nu o situație care trebuie transformată artificial într-o soluție.",
  "După apel, eliminăm v și continuăm cu următorul candidat. Corectitudinea are trei componente: creșterea asigură validitatea, reprezentarea crescătoare a oricărui grup asigură completitudinea, iar prima poziție diferită dintre două ramuri asigură unicitatea. Aceste argumente explică exact de ce nu apar simultan secvențele 1 2 și 2 1."
],
    example: {
  "input": "n = 4, k = 2",
  "trace": [
    "x=[], start=1; alegem v=1.",
    "x=[1], start=2; alegem v=2 și afișăm [1,2].",
    "x=[1], start=2; după revenire alegem v=3 și afișăm [1,3].",
    "x=[1], start=2; alegem v=4 și afișăm [1,4].",
    "x=[], start=1; alegem v=2, apoi v=3: afișăm [2,3].",
    "x=[2], start=3; alegem v=4 și afișăm [2,4].",
    "x=[], start=1; alegem v=3, apoi v=4: afișăm [3,4].",
    "x=[4], start=5; lungimea este 1<k, dar nu există candidat: blocaj.",
    "x=[], start=1; ultima ramură s-a încheiat, avem 6 soluții."
  ],
  "result": "Se obțin 12, 13, 14, 23, 24, 34. Prefixul [4] este explorat fără rezultat, iar [3,2] nu este niciodată construit, deoarece încalcă reprezentarea crescătoare."
},
    python: `# Generăm combinații prin prefixe strict crescătoare.
n, k = map(int, input().split())
if n < 0 or not 0 <= k <= n:
    raise SystemExit
x = []
def bt(start):
    if len(x) == k:
        print(*x) if x else print("∅")
        return
    for v in range(start, n + 1):
        x.append(v)
        bt(v + 1)
        # Eliminăm numai alegerea acestui apel.
        x.pop()
bt(1)
`,
    cpp: `#include <iostream>
#include <vector>
using namespace std;
int n, k;
vector<int> x;
void bt(int start) {
    if ((int)x.size() == k) {
        if (x.empty()) cout << "∅";
        for (int v : x) cout << v << ' ';
        cout << '\\n'; return;
    }
    for (int v = start; v <= n; ++v) {
        x.push_back(v);
        bt(v + 1);
        x.pop_back();
    }
}
int main() {
    if (!(cin >> n >> k) || n < 0 || k < 0 || k > n) return 0;
    bt(1);
}
`,
    complexity: [
  "Numărul rezultatelor este C(n,k)=n!/(k!(n−k)!). Pentru implementarea fără tăiere anticipată, la adâncimea d apar toate cele C(n,d) prefixe crescătoare, inclusiv unele fără continuări suficiente. Cum fiecare iterație creează un asemenea nod, costul căutării este Θ(Σ C(n,d)), cu d între 0 și k. Afișarea adaugă Θ(k·C(n,k)) pentru k pozitiv. Formula completă este deci Θ(Σ C(n,d)+k·C(n,k)), nu doar costul afișării.",
  "Diferența contează pentru k apropiat de n: la k=n avem o singură soluție, dar această versiune vizitează toate submulțimile ca prefixe și poate consuma timp Θ(2^n). Prefixul și stiva ocupă O(k+1) memorie auxiliară, fără stocarea rezultatelor. Dacă limităm v la n−(k−len(x))+1, excludem prefixele imposibil de completat; este o optimizare corectă, însă traseul vizual nu mai coincide cu versiunea intenționat mai simplă."
],
    pitfalls: [
  "Folosirea condiției v≥ultima permite repetări. Pentru combinații obișnuite este necesară creșterea strictă; egalitatea ar corespunde unei probleme diferite, combinațiile cu repetiție.",
  "Marcarea valorilor fără restricția de ordine generează aranjamente. Faptul că niciun element nu se repetă într-o soluție nu este suficient pentru a elimina duplicatele obținute prin reordonarea aceluiași grup.",
  "Afișarea unui prefix blocat înainte de lungimea k produce grupuri prea mici. Soluția se recunoaște exclusiv prin lungimea cerută, nu prin absența candidaților disponibili.",
  "Aplicarea limitei optimizate cu o eroare de unitate poate elimina ultima combinație validă. Verifică manual cazul în care mai trebuie ales exact un element: limita superioară trebuie să rămână n."
],
    variations: [
  "Combinațiile cu repetiție permit valori egale și apelează continuarea cu start=v. Reprezentarea devine nedescrescătoare, iar numărul rezultatelor pentru n pozitiv este C(n+k−1,k).",
  "Combinațiile cu sumă fixată păstrează creșterea și adaugă suma prefixului. Pentru valori pozitive putem tăia ramurile a căror sumă depășește ținta, justificând separat orice altă limită numerică folosită.",
  "Pentru a număra fără enumerare putem utiliza triunghiul lui Pascal sau o formulă multiplicativă atent implementată. Aceste metode evită arborele căutării, dar nu produc efectiv grupurile cerute de o problemă de generare."
],
    exercises: [
  {
    "q": "Câte combinații există pentru n=5, k=3?",
    "a": "C(5,3)=10. Alegerea celor trei elemente este echivalentă cu alegerea celor două elemente care rămân în afara grupului."
  },
  {
    "q": "De ce nu apare [2,1]?",
    "a": "După alegerea lui 2, următorul candidat începe de la 3. Grupul {1,2} a fost deja reprezentat unic prin [1,2]."
  },
  {
    "q": "Ce limită folosim pentru primul element când n=6, k=4?",
    "a": "În versiunea optimizată primul element este cel mult 3, fiindcă după el trebuie să rămână alte trei valori mai mari."
  }
],
    faq: [
  {
    "q": "Trebuie sortată fiecare soluție?",
    "a": "Nu. Vectorul este crescător prin construcție, iar sortarea ulterioară ar ascunde o generare inutilă a mai multor ordonări."
  },
  {
    "q": "De ce nu folosim marcaje?",
    "a": "Valoarea următoare depășește toate valorile precedente, astfel încât reutilizarea unui element este imposibilă chiar fără marcaje."
  },
  {
    "q": "Este mereu timpul proporțional cu numărul soluțiilor?",
    "a": "Nu. Prefixele fără continuare pot domina timpul, cum se întâmplă pentru k=n în versiunea fără tăiere anticipată."
  }
],
  },
  sub: {
    intro: [
  "O submulțime a mulțimii {1,…,n} conține fiecare element fie o dată, fie deloc. Ordinea elementelor nu definește o submulțime nouă, iar cardinalul poate varia de la zero la n. Alegerea vidă este inclusă. Modelul apare în selectarea unor obiecte pentru un rucsac, activarea unor opțiuni independente sau alegerea disciplinelor unui program. Pentru a recunoaște această structură, întrebăm dacă pentru fiecare element avem o decizie independentă de tipul îl aleg sau nu îl aleg, înaintea eventualelor restricții suplimentare.",
  "Reprezentarea utilizată de simulator este un vector binar x de lungime n. Poziția i corespunde elementului i+1 dacă indexăm vectorul de la zero. Valoarea 0 înseamnă excludere, iar 1 înseamnă includere. Așadar, x nu stochează elementele submulțimii, ci deciziile despre ele. Pentru n=3, vectorul [0,1,1] reprezintă mulțimea {2,3}, nu mulțimea formată din cifrele 0 și 1. Această distincție elimină o confuzie frecventă când se trece de la permutări la submulțimi.",
  "Arborele este binar complet: fiecare prefix incomplet are exact două continuări, mai întâi 0 și apoi 1. Nu există verificarea distinctivității valorilor, fiindcă repetarea biților este normală; două poziții diferite discută elemente diferite. După n decizii afișăm reprezentarea și elementele incluse. Astfel generăm inclusiv vectorul cu toate valorile zero, care reprezintă mulțimea vidă, și vectorul cu toate valorile unu, care reprezintă mulțimea întreagă. Fiecare frunză are aceeași adâncime, chiar dacă submulțimile afișate au cardinalități diferite."
],
    steps: [
  "Inițializăm prefixul binar x ca listă vidă. Lungimea lui arată câte elemente au primit deja o decizie. Invariantul spune că primele len(x) elemente sunt procesate, iar pentru celelalte nu s-a luat încă nicio hotărâre; ele nu trebuie confundate cu elemente excluse definitiv.",
  "Dacă lungimea este n, construim lista elementelor pentru care bitul corespunzător este 1. Afișăm separat șirul deciziilor și submulțimea. Conversia se face doar la frunze, deoarece numai acolo toate elementele au primit o decizie și obiectul este complet definit.",
  "Altfel adăugăm bitul 0 și continuăm recursiv. Aceasta explorează toate submulțimile care exclud elementul curent, păstrând neschimbate deciziile anterioare. Nu înseamnă că excludem și elementele viitoare: pentru ele vor exista în continuare ambele opțiuni.",
  "După revenire eliminăm decizia 0, apoi încercăm 1 prin aceeași buclă de candidați. La fiecare alegere există un apel și o eliminare simetrică. Restaurarea privește o decizie de pe ultima poziție, nu o valoare numerică aleasă din mulțimea inițială.",
  "Corectitudinea rezultă din corespondența bijectivă dintre șiruri binare și submulțimi. Oricărei submulțimi îi asociem unic bitul 1 exact pe pozițiile elementelor sale. Arborele produce fiecare șir binar o singură dată, deci produce toate submulțimile fără omisiuni și fără duplicate. Ordinea ramurilor explică și ordinea exactă a afișării."
],
    example: {
  "input": "n = 2",
  "trace": [
    "lungime=0, x=[]; următorul element analizat este 1.",
    "lungime=1, x=[0]; elementul 1 este exclus, următorul este 2.",
    "lungime=2, x=[0,0]; afișăm 00 → ∅.",
    "lungime=1, x=[0]; anulăm decizia despre elementul 2.",
    "lungime=2, x=[0,1]; afișăm 01 → {2}.",
    "lungime=0, x=[]; anulăm și decizia despre elementul 1.",
    "lungime=1, x=[1]; elementul 1 este inclus.",
    "lungime=2, x=[1,0]; afișăm 10 → {1}.",
    "lungime=2, x=[1,1]; după restaurare afișăm 11 → {1,2}.",
    "lungime=0, x=[]; căutarea este încheiată, număr rezultate=4."
  ],
  "result": "Ordinea este ∅, {2}, {1}, {1,2}. Nu este ordinea crescătoare după cardinal; ea este ordinea lexicografică a vectorilor binari când încercăm 0 înainte de 1."
},
    python: `# Fiecare bit decide dacă includem elementul de pe poziția sa.
n = int(input())
if n < 0:
    raise SystemExit
x = []
def bt():
    if len(x) == n:
        biti = "".join(map(str, x)) or "ε"
        alese = [i + 1 for i, bit in enumerate(x) if bit == 1]
        text = "{" + ",".join(map(str, alese)) + "}" if alese else "∅"
        print(biti, "->", text)
        return
    for bit in (0, 1):
        x.append(bit)
        bt()
        # Anulăm decizia înaintea ramurii următoare.
        x.pop()
bt()
`,
    cpp: `#include <iostream>
#include <vector>
using namespace std;
int n;
vector<int> x;
void bt() {
    if ((int)x.size() == n) {
        if (x.empty()) cout << "ε";
        for (int bit : x) cout << bit;
        cout << " -> ";
        bool exista = false;
        for (int bit : x) if (bit) exista = true;
        if (!exista) cout << "∅";
        else {
            cout << '{'; bool primul = true;
            for (int i = 0; i < n; ++i) if (x[i]) {
                if (!primul) cout << ',';
                cout << i + 1; primul = false;
            }
            cout << '}';
        }
        cout << '\\n'; return;
    }
    for (int bit = 0; bit <= 1; ++bit) {
        x.push_back(bit); bt(); x.pop_back();
    }
}
int main() {
    if (!(cin >> n) || n < 0) return 0;
    bt();
}
`,
    complexity: [
  "Există 2^n rezultate, deoarece fiecare dintre cele n elemente are două opțiuni independente. Arborele complet are 1+2+…+2^n=2^(n+1)−1 noduri, deci explorarea fără afișare este Θ(2^n). La fiecare frunză programele parcurg n biți pentru a construi sau afișa reprezentarea. Timpul total devine Θ(n·2^n) pentru n≥1; nu putem pretinde timp liniar câtă vreme cerem explicit o ieșire exponențial de mare.",
  "Memoria auxiliară este O(n), incluzând prefixul, stiva și reprezentarea temporară a unei singure submulțimi. Rezultatele sunt transmise imediat către ieșire. Dacă am reține toate submulțimile ca liste de elemente, numărul total al aparițiilor elementelor ar fi n·2^(n−1), deoarece fiecare element apare în exact jumătate dintre submulțimi. Pentru n=0 există o singură frunză, reprezentând mulțimea vidă, iar costul este constant."
],
    pitfalls: [
  "Eliminarea soluției cu toți biții zero pierde mulțimea vidă. Chiar dacă într-o aplicație particulară alegerea vidă este interzisă, aceasta trebuie filtrată explicit, fără schimbarea definiției generale a generării.",
  "Afișarea lui x drept lista elementelor alese confundă indicatorii cu elementele. Pentru x=[1,0,1], submulțimea este {1,3}; al doilea 1 nu înseamnă o a doua apariție a elementului 1.",
  "Folosirea unui vector folosit pentru biți împiedică apariția a două zerouri sau a două valori unu. Biții se pot repeta liber, deoarece distinctivitatea privește elementele originale, deja identificate prin poziții.",
  "Oprirea când numărul valorilor unu ajunge la o anumită limită nu descrie automat o submulțime completă în reprezentarea binară. Elementele rămase au nevoie de decizii explicite ori de o regulă justificată de completare."
],
    variations: [
  "Submulțimile cu exact k elemente pot fi obținute numărând biții unu. Pentru eficiență tăiem ramura când am depășit k sau când nici includerea tuturor elementelor rămase nu ar atinge k.",
  "Problema sumei unei submulțimi atașează fiecărui element o valoare și urmărește suma curentă. Tăierea la depășirea țintei este sigură numai cu ipoteze potrivite, de exemplu valori strict pozitive.",
  "Enumerarea prin măști de biți parcurge numerele de la 0 la 2^n−1. Este o alternativă iterativă, dar ordinea afișării depinde de asocierea pozițiilor cu biții mai semnificativi sau mai puțin semnificativi.",
  "Codul Gray ordonează submulțimile astfel încât două rezultate consecutive să difere printr-un singur element. Este util pentru actualizări incrementale, însă nu coincide cu ordinea ramurilor binare din simulator."
],
    exercises: [
  {
    "q": "Câte submulțimi cu două elemente are {1,2,3,4}?",
    "a": "C(4,2)=6. În reprezentarea binară sunt exact șase șiruri de lungime patru care conțin două valori unu."
  },
  {
    "q": "Ce submulțime reprezintă 10110?",
    "a": "Pozițiile cu bitul 1 sunt 1, 3 și 4, deci submulțimea este {1,3,4}; lungimea domeniului este cinci."
  },
  {
    "q": "Câte submulțimi ale lui {1,…,6} conțin elementul 2?",
    "a": "Sunt 2^5=32. Decizia pentru elementul 2 este fixată la 1, iar celelalte cinci decizii rămân independente."
  }
],
    faq: [
  {
    "q": "De ce există 2^0=1 submulțimi?",
    "a": "Mulțimea vidă are o singură submulțime, ea însăși. Nu avem decizii de luat, dar avem un rezultat complet."
  },
  {
    "q": "De ce nu apar duplicate?",
    "a": "Fiecare element are o poziție unică în vector, iar două submulțimi diferite diferă prin cel puțin o decizie binară."
  },
  {
    "q": "Obțin combinații dacă fixez numărul de biți unu?",
    "a": "Da. Submulțimile de cardinal k sunt exact combinațiile de n elemente luate câte k, doar reprezentarea internă este diferită."
  }
],
  },
  queen: {
    intro: [
  "Problema celor n regine cere așezarea a n regine pe o tablă n×n astfel încât două regine să nu se atace. O regină atacă pe linie, pe coloană și pe ambele direcții diagonale. Enumerăm toate configurațiile, nu numai o configurație convenabilă și nici toate așezările arbitrare de piese. Este un exemplu clasic de satisfacere a restricțiilor: o soluție trebuie să respecte simultan mai multe condiții locale, iar o încălcare deja produsă nu poate fi reparată prin adăugarea altor regine.",
  "Reprezentarea elimină structural conflictele pe linii. Punem exact o regină pe fiecare linie, iar x[r] este coloana reginei de pe linia r. Programele folosesc indici de la zero în interior și afișează coloane numerotate de la unu. Astfel, vectorul [2,4,1,3] din simulator corespunde vectorului intern [1,3,0,2]. Nu este nevoie să memorăm o matrice întreagă pentru căutare; tabla desenată este o interpretare vizuală a vectorului. Prefixul de lungime r descrie primele r linii deja ocupate.",
  "La plasarea pe linia r verificăm numai reginele anterioare. Două poziții (r,c) și (j,x[j]) se află pe aceeași diagonală exact când |r−j|=|c−x[j]|. În cod folosim echivalentul algebric: diagonalele au r−c constant, respectiv r+c constant. Păstrăm mulțimi pentru coloane și cele două tipuri de diagonale, astfel încât testele să fie directe. În simulator, o încercare respinsă nu rămâne pe tablă; numai prefixul valid definește configurația curentă și poate fi extins recursiv."
],
    steps: [
  "Pornim fără regine, cu x gol și cu toate coloanele și diagonalele libere. Linia curentă r este lungimea prefixului. Invariantul spune că fiecare linie anterioară conține exact o regină și că nicio pereche din prefix nu se atacă; acesta este contractul apelului recursiv.",
  "Dacă r=n, am ocupat toate liniile și afișăm vectorul coloanelor. Pentru n=1 obținem imediat singura configurație [1]. Pentru n=2 și n=3 toate ramurile ajung în blocaj înaintea ultimei linii, astfel încât nu apare nicio soluție.",
  "Parcurgem coloanele c în ordine crescătoare. Respingem candidatul dacă este ocupată coloana c, diagonala r−c sau diagonala r+c. Valorile negative ale lui r−c sunt perfect normale în mulțimi; într-un tablou boolean ar trebui deplasate prin adăugarea lui n−1.",
  "Pentru un candidat valid, adăugăm coloana în x și activăm cele trei marcaje. Apelul recursiv se ocupă exclusiv de linia următoare. Nu mai verificăm liniile viitoare acum, fiindcă nu conțin încă regine; ele vor fi testate când le vine rândul în construcție.",
  "La revenire eliminăm coloana din prefix și ștergem exact cele trei marcaje introduse. Această operație este sigură deoarece două regine din prefix nu partajează niciun asemenea marcaj. Orice soluție validă poate fi urmărită linie cu linie în arbore, iar două ramuri diferite fixează coloane diferite pe o linie, garantând enumerarea completă fără duplicate."
],
    example: {
  "input": "n = 4; în urmă folosim linii și coloane numerotate de la 1",
  "trace": [
    "r=1, x=[]; încercăm c=1 și acceptăm x=[1].",
    "r=2, x=[1]; c=1 este ocupată, c=2 este pe diagonală; acceptăm c=3.",
    "r=3, x=[1,3]; nu există coloană validă, deci revenim la x=[1].",
    "r=2, x=[1]; acceptăm c=4, apoi r=3 acceptă c=2.",
    "r=4, x=[1,4,2]; toate coloanele sunt ocupate sau atacate: blocaj.",
    "r=1, x=[]; după epuizarea ramurii cu 1 alegem c=2.",
    "r=2, x=[2]; c=4 este validă, obținem x=[2,4].",
    "r=3, x=[2,4]; alegem c=1, apoi r=4 alege c=3.",
    "r=5, x=[2,4,1,3]; afișăm prima soluție și revenim.",
    "r=5, x=[3,1,4,2]; o ramură ulterioară produce a doua soluție; total=2."
  ],
  "result": "Pentru n=4 există două configurații: [2,4,1,3] și [3,1,4,2]. Sunt simetrice prin reflexie, dar sunt soluții distincte deoarece ocupă pătrate diferite ale tablei."
},
    python: `# Coloanele sunt indexate intern de la zero.
n = int(input())
if n < 1:
    raise SystemExit
x = []
coloane, d1, d2 = set(), set(), set()
def bt():
    r = len(x)
    if r == n:
        print(*(c + 1 for c in x))
        return
    for c in range(n):
        if c in coloane or r - c in d1 or r + c in d2:
            continue
        x.append(c)
        coloane.add(c)
        d1.add(r - c)
        d2.add(r + c)
        bt()
        # Restaurăm toate resursele ocupate de această regină.
        d2.remove(r + c)
        d1.remove(r - c)
        coloane.remove(c)
        x.pop()
bt()
`,
    cpp: `#include <iostream>
#include <vector>
using namespace std;
int n;
vector<int> x;
vector<bool> coloane, d1, d2;
void bt() {
    int r = (int)x.size();
    if (r == n) {
        for (int c : x) cout << c + 1 << ' ';
        cout << '\\n'; return;
    }
    for (int c = 0; c < n; ++c) {
        int a = r - c + n - 1, b = r + c;
        if (coloane[c] || d1[a] || d2[b]) continue;
        x.push_back(c); coloane[c] = d1[a] = d2[b] = true;
        bt();
        coloane[c] = d1[a] = d2[b] = false; x.pop_back();
    }
}
int main() {
    if (!(cin >> n) || n < 1) return 0;
    coloane.assign(n, false);
    d1.assign(2 * n - 1, false); d2.assign(2 * n - 1, false);
    bt();
}
`,
    complexity: [
  "Fără diagonale am enumera permutări ale coloanelor, deci numărul prefixelor valide este cel mult Σ A(n,r), pentru r între 0 și n. Acest total este O(n!), dar fiecare nod intern al implementării scanează n coloane. O limită superioară sigură pentru timpul de căutare este O(n·n!), la care afișarea celor S soluții contribuie O(n·S), deja acoperit deoarece S≤n!. Diagonalele reduc mult explorarea în practică; limita nu afirmă că toate permutările sunt efectiv construite.",
  "Vectorul, marcajele și stiva ocupă O(n) memorie auxiliară. În Python, testele în mulțimi au cost mediu constant; în C++, tablourile booleene oferă acces direct, iar deplasarea indicilor diagonalelor evită valori negative. Dacă am verifica fiecare candidat prin comparare cu toate reginele anterioare, testul ar costa O(n), deci analiza ar necesita un factor suplimentar. Păstrarea tuturor configurațiilor ar consuma în plus Θ(n·S) spațiu."
],
    pitfalls: [
  "Verificarea exclusivă a coloanelor produce toate permutările, inclusiv multe atacuri diagonale. De exemplu, [1,2,3,4] are coloane distincte, dar toate reginele sunt pe aceeași diagonală principală.",
  "Formula fără module pentru diferențe poate rata una dintre direcțiile diagonalelor. Folosește fie egalitatea modulelor, fie ambele familii de sume și diferențe; nu verifica numai r−c.",
  "Combinarea indicilor de la zero cu cei de la unu schimbă interpretarea afișării și poate deplasa greșit marcajele. Alege o convenție internă și convertește numai la intrare sau la ieșire.",
  "Ștergerea unui singur marcaj după recursivitate lasă restricții false pentru ramurile următoare. Anularea trebuie să fie oglinda completă a plasării, inclusiv pentru ambele diagonale."
],
    variations: [
  "Dacă dorim o singură configurație, propagăm un indicator de succes și oprim căutarea. Această cerință diferă de enumerare: nu trebuie prezentat numărul configurațiilor găsite înainte de oprire drept numărul total.",
  "Pentru pătrate interzise adăugăm un test de accesibilitate înaintea plasării. Reginele fixate inițial trebuie validate între ele și apoi respectate la liniile corespunzătoare, nu tratate ca simple obstacole.",
  "Numărarea până la simetriile tablei necesită o regulă de reprezentare pentru rotații și reflexii. Nu putem împărți întotdeauna numărul total la opt, fiindcă unele configurații au simetrii proprii."
],
    exercises: [
  {
    "q": "De ce n=2 nu are soluții?",
    "a": "Două regine aflate pe linii și coloane distincte într-o tablă 2×2 sunt obligatoriu pe aceeași diagonală. Coloane egale ar produce deja un atac vertical."
  },
  {
    "q": "Este [2,4,1,3] valid pentru n=4?",
    "a": "Da. Coloanele sunt distincte, diferențele linie−coloană sunt −1,−2,2,1, iar sumele sunt 3,6,4,7; în fiecare familie valorile sunt distincte."
  },
  {
    "q": "Câte regine există într-un prefix de lungime trei?",
    "a": "Exact trei, pe primele trei linii. Linia următoare este a patra în numerotarea afișată, respectiv are indice intern 3."
  }
],
    faq: [
  {
    "q": "De ce nu verificăm atacurile pe linii?",
    "a": "Reprezentarea pune o singură regină pe fiecare linie. Nicio alegere permisă de structură nu poate crea două regine pe aceeași linie."
  },
  {
    "q": "Este un algoritm polinomial?",
    "a": "Nu. Tăierea ramurilor reduce căutarea, dar această enumerare are o limită superioară factorială, nu una polinomială în n."
  },
  {
    "q": "De ce eliminăm marcajele după o soluție?",
    "a": "Pentru a putea explora alte configurații independente. O soluție completă este finalul unei ramuri, nu finalul obligatoriu al întregului algoritm."
  }
],
  },
  maze: {
    intro: [
  "Considerăm o matrice cu valori 0 și 1: zero înseamnă celulă liberă, iar unu înseamnă obstacol. Căutăm toate traseele simple dintre colțul stânga-sus și colțul dreapta-jos, folosind numai deplasări ortogonale. Un traseu este simplu dacă nu trece de două ori prin aceeași celulă. Nu cerem traseul cel mai scurt și nu permitem mișcări diagonale. Problema modelează explorarea unor coridoare, enumerarea rutelor alternative sau verificarea efectului unor blocaje, dar numărul rezultatelor poate deveni foarte mare chiar pentru hărți aparent mici.",
  "Starea curentă este traseul parcurs de la intrare până la celula în care ne aflăm. Marcajul vizitat se referă exclusiv la acest traseu, nu la întreaga istorie a explorării. La coborâre marcăm celula, iar la revenire o eliberăm. Aceasta este diferența esențială față de un DFS obișnuit pentru accesibilitate, unde marcajele rămân definitive. O celulă poate participa la multe trasee diferite, atât timp cât într-un singur traseu nu apare de două ori. Marcajele permanente ar elimina alternative corecte.",
  "Păstrăm convențiile simulatorului: vecinii sunt încercați în ordinea sus, dreapta, jos, stânga. Pentru o matrice cu C coloane, celula cu indici interni (r,c) primește numărul r·C+c+1. Numerotarea este utilă pentru afișare, însă deplasările se verifică prin coordonate, nu prin adunări naive ale identificatorilor. De exemplu, ultima celulă a unei linii și prima celulă a liniei următoare au identificatori consecutivi, dar nu sunt vecine orizontal. Un traseu este afișat ca succesiune de identificatori ai celulelor vizitate."
],
    steps: [
  "Citim numărul liniilor, numărul coloanelor și matricea, fiecare linie conținând valori separate prin spații. Dacă intrarea sau ieșirea este blocată, nu există traseu. În caz contrar marcăm intrarea, o adăugăm în traseu și pornim funcția recursivă din coordonatele (0,0).",
  "Invariantul spune că traseul începe la intrare, se termină în celula curentă, folosește numai celule libere distincte și are exact celulele sale marcate. Prin urmare orice extensie trebuie să păstreze atât continuitatea geometrică, cât și absența repetărilor.",
  "Dacă poziția curentă este ieșirea, afișăm traseul și revenim imediat. Nu continuăm din ieșire spre alte celule: cerința privește trasee care se termină acolo. Pentru o matrice 1×1 cu valoarea zero există un singur traseu, format numai din intrare.",
  "Încercăm cele patru direcții în ordinea stabilită. Pentru fiecare calculăm coordonatele vecinului și verificăm mai întâi limitele matricei, apoi absența obstacolului și a marcajului. În special în Python, verificarea limitelor trebuie făcută înaintea indexării, deoarece indicii negativi pot accesa legal alte celule.",
  "Pentru un vecin admis îl marcăm, adăugăm identificatorul și apelăm recursiv. După revenire eliminăm identificatorul și ștergem marcajul. Fiecare traseu simplu are o succesiune unică de vecini, deci va fi urmărit de o singură ramură. Toate extensiile valide sunt încercate, ceea ce dovedește și completitudinea enumerării."
],
    example: {
  "input": "R = 2, C = 2; matricea este 0 0 / 0 0",
  "trace": [
    "poziție=(0,0), traseu=[1], marcate={1}; sus este în afara matricei.",
    "poziție=(0,0); dreapta=(0,1) este liberă, marcăm 2.",
    "poziție=(0,1), traseu=[1,2]; sus și dreapta ies din matrice.",
    "poziție=(0,1); jos=(1,1) este liberă, marcăm 4.",
    "poziție=(1,1), traseu=[1,2,4]; afișăm prima soluție și revenim.",
    "poziție=(0,1), traseu=[1,2]; celula 4 este eliberată, stânga=1 este marcată.",
    "poziție=(0,0), traseu=[1]; eliberăm 2 și încercăm jos=3.",
    "poziție=(1,0), traseu=[1,3]; sus=1 este respinsă, dreapta=4 este acceptată.",
    "poziție=(1,1), traseu=[1,3,4]; afișăm a doua soluție.",
    "poziție=(0,0), traseu=[1]; toate direcțiile sunt epuizate, total=2."
  ],
  "result": "Cele două trasee sunt 1→2→4 și 1→3→4. Ambele au două deplasări și trei celule; în alte matrice traseele enumerate pot avea lungimi diferite."
},
    python: `# Intrare: R C, apoi R linii cu C valori separate prin spații.
R, C = map(int, input().split())
if R <= 0 or C <= 0:
    raise SystemExit
a = [list(map(int, input().split())) for _ in range(R)]
if any(len(linie) != C or any(v not in (0, 1) for v in linie) for linie in a):
    raise SystemExit("Matrice invalidă")
if a[0][0] or a[R - 1][C - 1]:
    raise SystemExit
viz = [[False] * C for _ in range(R)]
traseu = [1]
viz[0][0] = True
directii = [(-1, 0), (0, 1), (1, 0), (0, -1)]
def bt(r, c):
    if (r, c) == (R - 1, C - 1):
        print(*traseu)
        return
    for dr, dc in directii:
        nr, nc = r + dr, c + dc
        if 0 <= nr < R and 0 <= nc < C and a[nr][nc] == 0 and not viz[nr][nc]:
            viz[nr][nc] = True
            traseu.append(nr * C + nc + 1)
            bt(nr, nc)
            # Celula poate participa la alte trasee după revenire.
            traseu.pop()
            viz[nr][nc] = False
bt(0, 0)
`,
    cpp: `#include <iostream>
#include <vector>
using namespace std;
int R, C;
vector<vector<int>> a;
vector<vector<bool>> viz;
vector<int> traseu;
const int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
void bt(int r, int c) {
    if (r == R - 1 && c == C - 1) {
        for (int id : traseu) cout << id << ' ';
        cout << '\\n'; return;
    }
    for (int d = 0; d < 4; ++d) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nr >= R || nc < 0 || nc >= C) continue;
        if (a[nr][nc] || viz[nr][nc]) continue;
        viz[nr][nc] = true; traseu.push_back(nr * C + nc + 1);
        bt(nr, nc);
        traseu.pop_back(); viz[nr][nc] = false;
    }
}
int main() {
    if (!(cin >> R >> C) || R <= 0 || C <= 0) return 0;
    a.assign(R, vector<int>(C));
    for (auto &linie : a) for (int &v : linie)
        if (!(cin >> v) || (v != 0 && v != 1)) return 0;
    if (a[0][0] || a[R - 1][C - 1]) return 0;
    viz.assign(R, vector<bool>(C, false));
    viz[0][0] = true; traseu.push_back(1); bt(0, 0);
}
`,
    complexity: [
  "Notăm cu F numărul celulelor libere. Adâncimea unui traseu este cel mult F. Prima extensie are cel mult patru opțiuni, iar ulterior celula precedentă este deja marcată, deci rămân cel mult trei opțiuni. Rezultă o limită superioară grosieră O(3^F) pentru nodurile căutării, nu o formulă exactă pentru numărul traseelor. Dacă S este numărul soluțiilor, afișarea costă O(F·S). O exprimare sigură pentru timpul total este O(R·C+3^F+F·S), incluzând citirea și inițializarea.",
  "Matricea și marcajele ocupă O(R·C), iar traseul și stiva ocupă O(F); memoria totală este O(R·C). Aceasta nu include ieșirea, deoarece soluțiile nu sunt păstrate simultan. Dacă memorăm toate traseele, spațiul suplimentar poate ajunge la O(F·S). Nu putem promite eficiența unei simple parcurgeri DFS: aceeași celulă este reexplorată în multe contexte de traseu, iar această repetare este necesară pentru enumerarea tuturor alternativelor simple."
],
    pitfalls: [
  "Marcajele permanente păstrează doar o explorare de accesibilitate și pierd trasee. După întoarcerea dintr-un vecin, marcajul său trebuie șters chiar dacă acea ramură a găsit deja o soluție.",
  "Omiterea marcajelor permite reveniri ciclice între două celule. Recursivitatea poate continua indefinit fără să ajungă la o soluție, deși matricea are dimensiune finită.",
  "Inversarea sensului valorilor 0 și 1 schimbă complet harta. Verifică explicit convenția datelor înaintea testului de accesibilitate, mai ales când adaptezi un program din altă problemă.",
  "Folosirea numărului de celule ca lungime în pași introduce o eroare de unitate. Un traseu cu L celule are L−1 deplasări; pentru matricea 1×1 lungimea în pași este zero.",
  "Alegerea primului traseu afișat nu garantează minimul. Ordinea direcțiilor determină ordinea explorării, nu ordinea lungimilor, deoarece backtrackingul urmărește o ramură până la capăt înaintea altora."
],
    variations: [
  "Pentru cel mai scurt traseu într-un labirint neponderat folosim BFS și părinți pentru reconstrucție. Nu este necesară enumerarea tuturor traseelor, iar timpul devine liniar în dimensiunea grilei.",
  "Dacă sunt permise numai deplasări spre dreapta și în jos, nu pot apărea cicluri. Numărarea traseelor poate fi rezolvată prin programare dinamică, folosind rezultatele celulelor precedente.",
  "Pentru lungime exactă L urmărim numărul deplasărilor și tăiem ramurile prea lungi. Distanța Manhattan până la ieșire oferă o limită inferioară, chiar dacă obstacolele pot impune ocoluri mai mari."
],
    exercises: [
  {
    "q": "Ce trasee rămân în grila 2×2 dacă celula 2 devine obstacol?",
    "a": "Rămâne numai 1→3→4. Traseul prin dreapta este blocat, iar traseul prin jos este încă valid."
  },
  {
    "q": "Câte trasee există într-o matrice 1×1 liberă?",
    "a": "Unul singur, [1], cu zero deplasări. Intrarea coincide cu ieșirea și satisface imediat condiția de soluție."
  },
  {
    "q": "Care este identificatorul celulei (2,1) într-o matrice cu patru coloane?",
    "a": "Indicii i și j pornesc de la 0, dar identificatorii celulelor pornesc de la 1: id = i·m + j + 1 = 2·4 + 1 + 1 = 10. m este numărul coloanelor, nu al liniilor."
  }
],
    faq: [
  {
    "q": "De ce permitem refolosirea unei celule după revenire?",
    "a": "Interdicția privește repetarea în același traseu. După anularea ramurii, celula poate aparține altui traseu independent."
  },
  {
    "q": "Este primul traseu întotdeauna cel mai scurt?",
    "a": "Nu. Pentru minim în număr de deplasări folosim BFS; ordinea sus, dreapta, jos, stânga nu oferă o garanție de optimalitate."
  },
  {
    "q": "Ce se întâmplă dacă ieșirea este blocată?",
    "a": "Nu există soluție. Programele verifică acest caz înaintea explorării pentru a evita căutarea inutilă a tuturor prefixelor posibile."
  }
],
  },
};
