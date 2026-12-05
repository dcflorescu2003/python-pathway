import type { SimArticle } from "./types";

export const articles: Record<string, SimArticle> = {
  "rstanga": {
    intro: [
  "Afișarea cifrelor de la stânga la dreapta urmărește afișarea separată a cifrelor unui număr natural, în ordinea obișnuită de citire. Problema este suficient de mică pentru a observa fiecare apel, dar conține mecanismul central al recursivității: un apel rezolvă o parte locală și deleagă o problemă mai mică aceleiași funcții. La bacalaureat, asemenea funcții apar atât în cerințe de scriere a unui subprogram, cât și în exerciții în care trebuie stabilit rezultatul unei secvențe. Nu este suficient să recunoaștem formula; trebuie să știm când se execută fiecare instrucțiune și ce informație rămâne în așteptare.",
  "Contractul funcției trebuie citit înaintea codului. În această lecție, cerința este afișarea separată a cifrelor unui număr natural, în ordinea obișnuită de citire, nu aproximarea unui rezultat și nici simpla numărare a apelurilor. Datele sunt validate în programul principal, iar funcția recursivă primește numai argumente din domeniul precizat. Indicii vectorilor, acolo unde apar, încep de la zero, iar intervalele sunt închise la ambele capete. Exemplele Python și C++ folosesc aceeași descompunere, astfel încât diferențele de sintaxă să nu ascundă ideea matematică.",
  "Imaginează fiecare apel ca pe o fișă separată: are argumente proprii, variabile locale și un loc exact din care va continua după terminarea copilului. Stiva păstrează numai fișele active. Un rezultat întors nu se distribuie tuturor apelurilor, ci ajunge la apelantul direct. În simulator, coborârea și revenirea trebuie urmărite separat; o linie de cod aflată după apelul recursiv nu se execută imediat. Această disciplină ajută ulterior la înțelegerea parcurgerilor de arbori, a strategiilor Divide et Impera și a depanării funcțiilor recursive mai ample."
],
    steps: [
  "Precizează exact semnificația unui apel înainte de a-l executa: afișarea separată a cifrelor unui număr natural, în ordinea obișnuită de citire. Separă rezultatul cerut de informațiile auxiliare folosite pentru calcul. Într-un tabel de trasare poți avea coloane pentru argumente, operația curentă și rezultatul întors; pentru o funcție de afișare, ultima coloană va reprezenta ieșirea produsă până în acel moment.",
  "Aplică regula locală fără să amesteci nivelurile: Mai întâi rezolvăm prefixul n // 10, dacă n are cel puțin două cifre, apoi afișăm ultima cifră n % 10. Pentru o singură cifră nu mai există apel recursiv, dar cifra se afișează. Aceasta este specificația operațională a funcției. Citește toate condițiile înainte de primul apel nou, deoarece cazul de bază trebuie să fie recunoscut înainte de folosirea unei descompuneri care nu mai este valabilă.",
  "Verifică micșorarea problemei. Pentru cifre scade numărul de cifre, pentru factorial scade argumentul, iar pentru intervale scade lungimea fiecărui subinterval neterminal. Nu este suficient ca o variabilă oarecare să se schimbe: trebuie să existe o mărime nenegativă care descrește până la cazul de bază. Astfel justificăm terminarea, separat de corectitudinea rezultatului.",
  "Execută apelurile în ordinea scrisă și păstrează separat datele fiecărui cadru. Dacă există doi copii, al doilea începe numai după terminarea primului în programele prezentate. Când un copil se încheie, revino la instrucțiunea imediat următoare din părinte. Nu reporni funcția părinte de la prima linie și nu înlocui argumentul său cu argumentul copilului.",
  "Justifică rezultatul prin inducție asupra dimensiunii problemei. Verifică direct cazul de bază, apoi presupune corecte răspunsurile subproblemelor strict mai mici. Arată că regula locală le transformă exact în rezultatul promis de contract. Această demonstrație explică de ce funcționează algoritmul pentru toate datele admise; exemplul numeric este o verificare utilă, dar nu ține locul demonstrației."
],
    example: {
  "input": "2026",
  "trace": [
    "Intrăm în afis(2026): n=2026, ultima cifră este 6; afișarea ei rămâne în așteptare.",
    "Apelăm afis(202): n=202, cifra 2 va fi afișată după revenirea din afis(20).",
    "Apelăm afis(20): n=20, cifra 0 rămâne în așteptare; continuăm cu afis(2).",
    "În afis(2), n<10: nu mai apelăm funcția; afișăm 2. Ieșirea este acum „2”.",
    "Revenim în cadrul cu n=20, care și-a păstrat argumentul; afișăm 20%10=0. Ieșire: „2 0”.",
    "Revenim în cadrul cu n=202; afișăm 202%10=2. Ieșire: „2 0 2”.",
    "Revenim în cadrul inițial cu n=2026; afișăm 2026%10=6. Ieșire: „2 0 2 6”.",
    "Apelul inițial se încheie; stiva funcției este goală, iar programul afișează sfârșitul de linie."
  ],
  "result": "2 0 2 6"
},
    python: `def afis(n):
    # Prefixul se afișează înaintea ultimei cifre.
    if n >= 10:
        afis(n // 10)
    print(n % 10, end=" ")

# Exemplu de intrare: 2026
n = int(input())
if n < 0:
    raise ValueError("Numărul trebuie să fie natural")
afis(n)
print()
`,
    cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

void afis(long long n) {
    // La revenire afișăm cifra cadrului curent.
    if (n >= 10) afis(n / 10);
    cout << n % 10 << ' ';
}
int main() {
    long long n;
    if (!(cin >> n) || n < 0) return 1;
    afis(n);
    cout << '\\n';
}
`,
    complexity: [
  "Pentru un număr pozitiv cu k cifre există exact k apeluri și k afișări. Fiecare cadru face un număr constant de operații aritmetice, deci timpul este Θ(k), în modelul în care operațiile pe întregi au cost constant. Pentru zero avem un singur apel și o singură cifră afișată. Nu este corect să descriem timpul drept Θ(n): argumentul se împarte la zece, nu se micșorează cu unu.",
  "Înainte de prima afișare sunt simultan active k cadre, deci memoria auxiliară este Θ(k). Nu construim un vector de cifre, însă stiva joacă rolul unei memorii pentru prefixele întâlnite. Pentru întregii Python foarte mari, împărțirile și reprezentarea argumentelor au costuri suplimentare, iar limita de recursivitate poate fi atinsă; analiza școlară presupune întregi de dimensiune limitată."
],
    pitfalls: [
  "Mutarea afișării înaintea apelului inversează ordinea cerută. Nu este o simplă modificare de prezentare: schimbă momentul în care efectul devine vizibil.",
  "Un return imediat pentru n<10, fără afișarea cifrei, pierde prima cifră a numărului. Cazul terminal trebuie să rezolve problema, nu doar să oprească apelurile.",
  "Pentru n=0 trebuie afișat 0. Condiția if n>0 în jurul întregii funcții ar produce o ieșire goală, deși zero are o cifră în reprezentarea zecimală.",
  "Împărțirea / din Python produce un număr real; folosim // pentru prefix. În C++, împărțirea între întregi nenegativi produce direct câtul întreg.",
  "Zerourile interioare se păstrează, dar zerourile inițiale nu aparțin valorii numerice. Pentru identificatori precum 0026 trebuie citit și prelucrat un șir de caractere."
],
    variations: [
  "Afișează fiecare cifră pe câte o linie. Recurența rămâne identică; se schimbă doar separatorul, ceea ce arată diferența dintre logica parcurgerii și formatul ieșirii.",
  "Generalizează la baza b, cu b≥2: prefixul este n//b, iar ultima cifră n%b. Pentru baze peste zece este necesară și o convenție de reprezentare a cifrelor.",
  "Construiește o listă de cifre în ordinea firească. Dacă adaugi după apelul recursiv, ordinea rămâne corectă; concatenările repetate de liste pot introduce însă costuri ascunse."
],
    exercises: [
  {
    "q": "Ce afișează funcția pentru 1000?",
    "a": "Afișează 1 0 0 0. Fiecare cadru păstrează propriul rest, inclusiv resturile egale cu zero."
  },
  {
    "q": "Câte apeluri se execută pentru 7 și pentru 7301?",
    "a": "Un apel pentru 7 și patru pentru 7301; cazul de bază este deja numărul de o cifră."
  },
  {
    "q": "Ce se schimbă dacă afișarea este mutată înaintea apelului?",
    "a": "Pentru 2026 se obține 6 2 0 2; afișarea se face la coborâre, nu la revenire."
  }
],
    faq: [
  {
    "q": "De ce nu dispare ultima cifră când împărțim n?",
    "a": "Apelul copil primește altă valoare, dar variabila locală n din cadrul părinte nu este modificată. După revenire, acel cadru poate calcula în continuare n%10."
  },
  {
    "q": "Funcția întoarce numărul afișat?",
    "a": "Nu. Ea produce un efect de ieșire și nu calculează o valoare numerică de întoarcere. În Python rezultatul implicit este None, iar în C++ tipul funcției este void."
  },
  {
    "q": "Este necesară o variabilă globală?",
    "a": "Nu. Argumentul local și ordinea instrucțiunilor sunt suficiente. Evitarea variabilelor globale face funcția mai ușor de reutilizat și permite apeluri independente."
  }
],
  },
  "rdreapta": {
    intro: [
  "Afișarea cifrelor de la dreapta la stânga urmărește afișarea cifrelor unui număr natural în ordine inversă. Problema este suficient de mică pentru a observa fiecare apel, dar conține mecanismul central al recursivității: un apel rezolvă o parte locală și deleagă o problemă mai mică aceleiași funcții. La bacalaureat, asemenea funcții apar atât în cerințe de scriere a unui subprogram, cât și în exerciții în care trebuie stabilit rezultatul unei secvențe. Nu este suficient să recunoaștem formula; trebuie să știm când se execută fiecare instrucțiune și ce informație rămâne în așteptare.",
  "Contractul funcției trebuie citit înaintea codului. În această lecție, cerința este afișarea cifrelor unui număr natural în ordine inversă, nu aproximarea unui rezultat și nici simpla numărare a apelurilor. Datele sunt validate în programul principal, iar funcția recursivă primește numai argumente din domeniul precizat. Indicii vectorilor, acolo unde apar, încep de la zero, iar intervalele sunt închise la ambele capete. Exemplele Python și C++ folosesc aceeași descompunere, astfel încât diferențele de sintaxă să nu ascundă ideea matematică.",
  "Imaginează fiecare apel ca pe o fișă separată: are argumente proprii, variabile locale și un loc exact din care va continua după terminarea copilului. Stiva păstrează numai fișele active. Un rezultat întors nu se distribuie tuturor apelurilor, ci ajunge la apelantul direct. În simulator, coborârea și revenirea trebuie urmărite separat; o linie de cod aflată după apelul recursiv nu se execută imediat. Această disciplină ajută ulterior la înțelegerea parcurgerilor de arbori, a strategiilor Divide et Impera și a depanării funcțiilor recursive mai ample."
],
    steps: [
  "Precizează exact semnificația unui apel înainte de a-l executa: afișarea cifrelor unui număr natural în ordine inversă. Separă rezultatul cerut de informațiile auxiliare folosite pentru calcul. Într-un tabel de trasare poți avea coloane pentru argumente, operația curentă și rezultatul întors; pentru o funcție de afișare, ultima coloană va reprezenta ieșirea produsă până în acel moment.",
  "Aplică regula locală fără să amesteci nivelurile: Afișăm imediat n % 10 și apoi, numai dacă n≥10, apelăm funcția pentru n // 10. Toate afișările au loc la coborâre; după întoarcerea copilului nu mai avem operații utile. Aceasta este specificația operațională a funcției. Citește toate condițiile înainte de primul apel nou, deoarece cazul de bază trebuie să fie recunoscut înainte de folosirea unei descompuneri care nu mai este valabilă.",
  "Verifică micșorarea problemei. Pentru cifre scade numărul de cifre, pentru factorial scade argumentul, iar pentru intervale scade lungimea fiecărui subinterval neterminal. Nu este suficient ca o variabilă oarecare să se schimbe: trebuie să existe o mărime nenegativă care descrește până la cazul de bază. Astfel justificăm terminarea, separat de corectitudinea rezultatului.",
  "Execută apelurile în ordinea scrisă și păstrează separat datele fiecărui cadru. Dacă există doi copii, al doilea începe numai după terminarea primului în programele prezentate. Când un copil se încheie, revino la instrucțiunea imediat următoare din părinte. Nu reporni funcția părinte de la prima linie și nu înlocui argumentul său cu argumentul copilului.",
  "Justifică rezultatul prin inducție asupra dimensiunii problemei. Verifică direct cazul de bază, apoi presupune corecte răspunsurile subproblemelor strict mai mici. Arată că regula locală le transformă exact în rezultatul promis de contract. Această demonstrație explică de ce funcționează algoritmul pentru toate datele admise; exemplul numeric este o verificare utilă, dar nu ține locul demonstrației."
],
    example: {
  "input": "2026",
  "trace": [
    "În afis_invers(2026), n=2026 și n%10=6: afișăm 6 înaintea oricărui apel nou.",
    "Deoarece 2026≥10, apelăm afis_invers(202); cadrul cu n=2026 rămâne suspendat.",
    "În cadrul cu n=202 afișăm 2; ieșirea acumulată este „6 2”. Continuăm cu n=20.",
    "În cadrul cu n=20 afișăm 0; ieșirea devine „6 2 0”. Continuăm cu n=2.",
    "În cadrul cu n=2 afișăm 2; ieșirea devine „6 2 0 2”. Condiția n≥10 este falsă.",
    "Cadrul cu n=2 se încheie; revenim la n=20 fără să mai afișăm ceva.",
    "Se încheie succesiv cadrele cu n=20 și n=202; ieșirea rămâne neschimbată.",
    "Se încheie cadrul inițial cu n=2026; programul adaugă doar sfârșitul de linie."
  ],
  "result": "6 2 0 2"
},
    python: `def afis_invers(n):
    # Afișarea precedă apelul pentru prefix.
    print(n % 10, end=" ")
    if n >= 10:
        afis_invers(n // 10)

# Exemplu de intrare: 2026
n = int(input())
if n < 0:
    raise ValueError("Numărul trebuie să fie natural")
afis_invers(n)
print()
`,
    cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

void afis_invers(long long n) {
    cout << n % 10 << ' '; // Cifra apare la coborâre.
    if (n >= 10) afis_invers(n / 10);
}
int main() {
    long long n;
    if (!(cin >> n) || n < 0) return 1;
    afis_invers(n);
    cout << '\\n';
}
`,
    complexity: [
  "Numărul cu k cifre generează k apeluri, fiecare cu o afișare și cel mult o împărțire. Timpul este Θ(k), adică Θ(log n) pentru n≥2 dacă măsurăm dimensiunea prin valoarea numărului. Notația Θ(k) este mai clară fiindcă include direct și numerele mici. Citirea și scrierea cifrelor impun oricum un cost proporțional cu numărul acestora.",
  "În implementările prezentate memoria auxiliară este Θ(k). Deși ultima operație logică este apelul recursiv, Python nu elimină recursivitatea terminală, iar în C++ nu trebuie să presupunem o asemenea optimizare. O variantă cu while afișează aceeași secvență folosind Θ(1) memorie auxiliară în modelul întregilor de dimensiune fixă."
],
    pitfalls: [
  "Afișarea după apel rezolvă altă problemă: cifrele apar în ordinea obișnuită. La trasare trebuie notată poziția exactă a instrucțiunii, nu doar existența ei.",
  "Condiția n>0 folosită fără tratarea separată a lui zero poate suprima singura cifră a numărului 0. Aici afișăm înainte să decidem dacă mai coborâm.",
  "Rezultatul textual nu trebuie confundat cu un număr inversat. Pentru 1000 afișăm 0 0 0 1, în timp ce numărul obținut prin inversare ar fi doar 1.",
  "Un apel necondiționat cu n//10 ar ajunge la zero și apoi ar continua infinit cu zero. Testul n≥10 împiedică această situație.",
  "În Python nu folosim / pentru eliminarea ultimei cifre. Argumentele reale schimbă atât sensul operației modulo, cât și comportamentul opririi."
],
    variations: [
  "Înlocuiește recursivitatea cu o buclă care afișează cifra și împarte numărul la zece. Pentru zero, o structură cu prima afișare executată obligatoriu evită un caz ratat.",
  "Construiește inversul numeric cu un acumulator: noul acumulator este vechiul acumulator înmulțit cu zece plus cifra. Verifică separat depășirea tipului numeric.",
  "Afișează doar cifrele impare în ordinea extragerii. Apelul recursiv trebuie executat și pentru cifrele respinse, altfel parcurgerea se întrerupe prea devreme."
],
    exercises: [
  {
    "q": "Ce afișează funcția pentru 1000?",
    "a": "0 0 0 1; zerourile sunt cifre afișate, nu zerouri eliminate dintr-un rezultat numeric."
  },
  {
    "q": "Câte afișări apar pentru n=0?",
    "a": "Exact una, valoarea 0. Condiția pentru continuare este falsă după această afișare."
  },
  {
    "q": "Unde este adâncimea maximă pentru 506?",
    "a": "În cadrul cu n=5 sunt active trei apeluri: cele pentru 506, 50 și 5."
  }
],
    faq: [
  {
    "q": "De ce la revenire nu mai apar cifre?",
    "a": "Instrucțiunea de afișare a fost deja executată înaintea apelului. Continuarea cadrului conține doar încheierea funcției, deci nu există un al doilea efect de ieșire."
  },
  {
    "q": "Poate funcția prelucra direct numere negative?",
    "a": "Contractul folosește numere naturale. Pentru valori negative trebuie definită tratarea semnului; în plus, împărțirea întreagă negativă are convenții diferite în Python și C++."
  },
  {
    "q": "Recursivitatea terminală înseamnă automat memorie constantă?",
    "a": "Nu. Poziția apelului permite teoretic optimizarea, dar limbajul și compilatorul decid dacă o realizează. Analiza programului prezentat păstrează costul stivei."
  }
],
  },
  "rfact": {
    intro: [
  "Factorialul recursiv urmărește calcularea produsului numerelor naturale de la 1 la n, cu convenția 0!=1. Problema este suficient de mică pentru a observa fiecare apel, dar conține mecanismul central al recursivității: un apel rezolvă o parte locală și deleagă o problemă mai mică aceleiași funcții. La bacalaureat, asemenea funcții apar atât în cerințe de scriere a unui subprogram, cât și în exerciții în care trebuie stabilit rezultatul unei secvențe. Nu este suficient să recunoaștem formula; trebuie să știm când se execută fiecare instrucțiune și ce informație rămâne în așteptare.",
  "Contractul funcției trebuie citit înaintea codului. În această lecție, cerința este calcularea produsului numerelor naturale de la 1 la n, cu convenția 0!=1, nu aproximarea unui rezultat și nici simpla numărare a apelurilor. Datele sunt validate în programul principal, iar funcția recursivă primește numai argumente din domeniul precizat. Indicii vectorilor, acolo unde apar, încep de la zero, iar intervalele sunt închise la ambele capete. Exemplele Python și C++ folosesc aceeași descompunere, astfel încât diferențele de sintaxă să nu ascundă ideea matematică.",
  "Imaginează fiecare apel ca pe o fișă separată: are argumente proprii, variabile locale și un loc exact din care va continua după terminarea copilului. Stiva păstrează numai fișele active. Un rezultat întors nu se distribuie tuturor apelurilor, ci ajunge la apelantul direct. În simulator, coborârea și revenirea trebuie urmărite separat; o linie de cod aflată după apelul recursiv nu se execută imediat. Această disciplină ajută ulterior la înțelegerea parcurgerilor de arbori, a strategiilor Divide et Impera și a depanării funcțiilor recursive mai ample."
],
    steps: [
  "Precizează exact semnificația unui apel înainte de a-l executa: calcularea produsului numerelor naturale de la 1 la n, cu convenția 0!=1. Separă rezultatul cerut de informațiile auxiliare folosite pentru calcul. Într-un tabel de trasare poți avea coloane pentru argumente, operația curentă și rezultatul întors; pentru o funcție de afișare, ultima coloană va reprezenta ieșirea produsă până în acel moment.",
  "Aplică regula locală fără să amesteci nivelurile: Pentru n≤1 întoarcem 1. Altfel cerem rezultatul pentru n−1, îl memorăm în r și întoarcem n*r. Apelul părinte nu poate face înmulțirea înainte de obținerea rezultatului copilului. Aceasta este specificația operațională a funcției. Citește toate condițiile înainte de primul apel nou, deoarece cazul de bază trebuie să fie recunoscut înainte de folosirea unei descompuneri care nu mai este valabilă.",
  "Verifică micșorarea problemei. Pentru cifre scade numărul de cifre, pentru factorial scade argumentul, iar pentru intervale scade lungimea fiecărui subinterval neterminal. Nu este suficient ca o variabilă oarecare să se schimbe: trebuie să existe o mărime nenegativă care descrește până la cazul de bază. Astfel justificăm terminarea, separat de corectitudinea rezultatului.",
  "Execută apelurile în ordinea scrisă și păstrează separat datele fiecărui cadru. Dacă există doi copii, al doilea începe numai după terminarea primului în programele prezentate. Când un copil se încheie, revino la instrucțiunea imediat următoare din părinte. Nu reporni funcția părinte de la prima linie și nu înlocui argumentul său cu argumentul copilului.",
  "Justifică rezultatul prin inducție asupra dimensiunii problemei. Verifică direct cazul de bază, apoi presupune corecte răspunsurile subproblemelor strict mai mici. Arată că regula locală le transformă exact în rezultatul promis de contract. Această demonstrație explică de ce funcționează algoritmul pentru toate datele admise; exemplul numeric este o verificare utilă, dar nu ține locul demonstrației."
],
    example: {
  "input": "4",
  "trace": [
    "fact(4) nu este caz de bază; cadrul cu n=4 așteaptă r=fact(3).",
    "fact(3) așteaptă r=fact(2); pe stivă sunt acum cadrele pentru 4 și 3.",
    "fact(2) așteaptă r=fact(1); există trei înmulțiri încă neefectuate.",
    "fact(1) este caz de bază și întoarce valoarea 1 fără alt apel.",
    "În cadrul cu n=2 primim r=1 și întoarcem 2*r=2.",
    "În cadrul cu n=3 primim r=2 și întoarcem 3*r=6.",
    "În cadrul cu n=4 primim r=6 și întoarcem 4*r=24.",
    "Programul principal primește 24 și îl afișează; nu mai există cadre fact active."
  ],
  "result": "24"
},
    python: `def fact(n):
    if n <= 1:
        return 1  # Inclusiv 0! = 1.
    r = fact(n - 1)
    return n * r

# Exemplu de intrare: 4; intervalul didactic este 0..12.
n = int(input())
if not 0 <= n <= 12:
    raise ValueError("Se cere 0 <= n <= 12")
print(fact(n))
`,
    cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

long long fact(int n) {
    if (n <= 1) return 1;
    long long r = fact(n - 1);
    return n * r;
}
int main() {
    int n;
    if (!(cin >> n) || n < 0 || n > 12) return 1;
    cout << fact(n) << '\\n';
}
`,
    complexity: [
  "Pentru n≥1, cu oprire la 1, se execută n apeluri și n−1 înmulțiri. Recurența T(n)=T(n−1)+Θ(1) conduce la Θ(n), nu la un timp exponențial. La fiecare nivel există un singur copil; faptul că rezultatul numeric crește repede nu înseamnă că și numărul apelurilor crește la fel de repede.",
  "Adâncimea maximă este n pentru n≥1, deci memoria stivei este Θ(n). Pentru n=0 există un singur cadru. Varianta iterativă poate folosi un singur acumulator și memorie auxiliară constantă, dacă întregii au dimensiune fixă. Cu aritmetică de precizie arbitrară, rezultatele au tot mai multe cifre și înmulțirile nu mai au cost constant; analiza școlară separă acest aspect de structura recursiei."
],
    pitfalls: [
  "Fără cazul de bază, argumentul trece prin zero și continuă spre valori negative; nu ajunge singur la o stare care să oprească funcția.",
  "A întoarce zero pentru 0! anulează produsul tuturor apelurilor care depind de acesta. Elementul neutru al înmulțirii este 1.",
  "Confundarea lui n! cu n*(n−1) pierde toate celelalte valori ale produsului. Apelul trebuie să calculeze întregul factorial al predecesorului.",
  "Tipul int pe 32 de biți nu poate reprezenta 13!. Limita didactică 12 păstrează rezultatul în intervalul întregilor semnați de 32 de biți, fără a descrie o limită matematică.",
  "Afișarea lui r înainte de apelul recursiv nu are sens dacă r nu a fost încă atribuit. Fiecare cadru primește rezultatul doar la revenire."
],
    variations: [
  "Calculează factorialul iterativ și compară aceleași valori intermediare. Ordinea înmulțirilor se poate schimba fără schimbarea rezultatului matematic.",
  "Calculează n! modulo m, reducând după fiecare înmulțire. Operația intermediară trebuie totuși să încapă în tipul folosit înainte de aplicarea restului.",
  "Generalizează la produsul unui interval [a,b]. Cazul intervalului vid întoarce 1, iar împărțirea intervalului în două conduce la un arbore de recursie echilibrat."
],
    exercises: [
  {
    "q": "Care sunt valorile pentru n=0, n=1 și n=5?",
    "a": "1, 1 și 120. Primele două sunt cazuri de bază, iar ultima rezultă prin înmulțirile 2, 3, 4 și 5."
  },
  {
    "q": "Câte înmulțiri face fact(6) cu baza n≤1?",
    "a": "Cinci: cadrele pentru 2, 3, 4, 5 și 6 efectuează fiecare câte o înmulțire."
  },
  {
    "q": "De ce nu putem înlocui 1 cu 0 în baza funcției?",
    "a": "Zero ar fi propagat prin toate înmulțirile; pentru orice n pozitiv s-ar obține greșit rezultatul zero."
  }
],
    faq: [
  {
    "q": "De ce 0! este 1?",
    "a": "Această convenție este compatibilă cu produsul vid și cu relația 1!=1*0!. Apare firesc și în formule combinatorice, unde există o singură ordonare a unei mulțimi vide."
  },
  {
    "q": "De ce simulatorul limitează n la 12?",
    "a": "Limita păstrează valori ușor de reprezentat și de urmărit, inclusiv într-un int semnat pe 32 de biți. Nu înseamnă că factorialul nu este definit pentru numere naturale mai mari."
  },
  {
    "q": "Este nevoie de memoizare?",
    "a": "Nu pentru un singur calcul: fiecare argument este vizitat o singură dată. Memorarea tuturor rezultatelor poate fi utilă doar dacă răspundem ulterior la multe cereri independente."
  }
],
  },
  "rsuma": {
    intro: [
  "Suma recursivă a cifrelor urmărește calcularea sumei tuturor cifrelor zecimale ale unui număr natural. Problema este suficient de mică pentru a observa fiecare apel, dar conține mecanismul central al recursivității: un apel rezolvă o parte locală și deleagă o problemă mai mică aceleiași funcții. La bacalaureat, asemenea funcții apar atât în cerințe de scriere a unui subprogram, cât și în exerciții în care trebuie stabilit rezultatul unei secvențe. Nu este suficient să recunoaștem formula; trebuie să știm când se execută fiecare instrucțiune și ce informație rămâne în așteptare.",
  "Contractul funcției trebuie citit înaintea codului. În această lecție, cerința este calcularea sumei tuturor cifrelor zecimale ale unui număr natural, nu aproximarea unui rezultat și nici simpla numărare a apelurilor. Datele sunt validate în programul principal, iar funcția recursivă primește numai argumente din domeniul precizat. Indicii vectorilor, acolo unde apar, încep de la zero, iar intervalele sunt închise la ambele capete. Exemplele Python și C++ folosesc aceeași descompunere, astfel încât diferențele de sintaxă să nu ascundă ideea matematică.",
  "Imaginează fiecare apel ca pe o fișă separată: are argumente proprii, variabile locale și un loc exact din care va continua după terminarea copilului. Stiva păstrează numai fișele active. Un rezultat întors nu se distribuie tuturor apelurilor, ci ajunge la apelantul direct. În simulator, coborârea și revenirea trebuie urmărite separat; o linie de cod aflată după apelul recursiv nu se execută imediat. Această disciplină ajută ulterior la înțelegerea parcurgerilor de arbori, a strategiilor Divide et Impera și a depanării funcțiilor recursive mai ample."
],
    steps: [
  "Precizează exact semnificația unui apel înainte de a-l executa: calcularea sumei tuturor cifrelor zecimale ale unui număr natural. Separă rezultatul cerut de informațiile auxiliare folosite pentru calcul. Într-un tabel de trasare poți avea coloane pentru argumente, operația curentă și rezultatul întors; pentru o funcție de afișare, ultima coloană va reprezenta ieșirea produsă până în acel moment.",
  "Aplică regula locală fără să amesteci nivelurile: Pentru n=0 întoarcem 0. În rest separăm c=n%10, calculăm r=suma(n//10), apoi întoarcem c+r. Zero este aici suma prefixului gol; valoarea numerică a rezultatului rămâne corectă și pentru intrarea zero. Aceasta este specificația operațională a funcției. Citește toate condițiile înainte de primul apel nou, deoarece cazul de bază trebuie să fie recunoscut înainte de folosirea unei descompuneri care nu mai este valabilă.",
  "Verifică micșorarea problemei. Pentru cifre scade numărul de cifre, pentru factorial scade argumentul, iar pentru intervale scade lungimea fiecărui subinterval neterminal. Nu este suficient ca o variabilă oarecare să se schimbe: trebuie să existe o mărime nenegativă care descrește până la cazul de bază. Astfel justificăm terminarea, separat de corectitudinea rezultatului.",
  "Execută apelurile în ordinea scrisă și păstrează separat datele fiecărui cadru. Dacă există doi copii, al doilea începe numai după terminarea primului în programele prezentate. Când un copil se încheie, revino la instrucțiunea imediat următoare din părinte. Nu reporni funcția părinte de la prima linie și nu înlocui argumentul său cu argumentul copilului.",
  "Justifică rezultatul prin inducție asupra dimensiunii problemei. Verifică direct cazul de bază, apoi presupune corecte răspunsurile subproblemelor strict mai mici. Arată că regula locală le transformă exact în rezultatul promis de contract. Această demonstrație explică de ce funcționează algoritmul pentru toate datele admise; exemplul numeric este o verificare utilă, dar nu ține locul demonstrației."
],
    example: {
  "input": "4096",
  "trace": [
    "suma(4096): c=6; așteptăm r=suma(409), fără să efectuăm încă adunarea finală.",
    "suma(409): c=9; așteptăm r=suma(40), păstrând cifra 9 în cadrul curent.",
    "suma(40): c=0; așteptăm r=suma(4). Zero nu oprește parcurgerea.",
    "suma(4): c=4; așteptăm r=suma(0). Toate cele patru cifre sunt separate.",
    "suma(0) întoarce 0; cadrul cu n=4 primește r=0 și întoarce 4+0=4.",
    "Cadrul cu n=40 primește r=4 și întoarce 0+4=4.",
    "Cadrul cu n=409 primește r=4 și întoarce 9+4=13.",
    "Cadrul cu n=4096 primește r=13 și întoarce 6+13=19; programul afișează 19."
  ],
  "result": "19"
},
    python: `def suma(n):
    if n == 0:
        return 0
    c = n % 10  # Cifra cadrului curent.
    r = suma(n // 10)
    return c + r

# Exemplu de intrare: 4096
n = int(input())
if n < 0:
    raise ValueError("Numărul trebuie să fie natural")
print(suma(n))
`,
    cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int suma(long long n) {
    if (n == 0) return 0;
    int c = n % 10;
    int r = suma(n / 10);
    return c + r;
}
int main() {
    long long n;
    if (!(cin >> n) || n < 0) return 1;
    cout << suma(n) << '\\n';
}
`,
    complexity: [
  "Pentru n pozitiv cu k cifre se execută k+1 apeluri: câte unul pentru fiecare prefix nenul și unul pentru zero. Sunt k adunări, deci timpul este Θ(k) în modelul aritmetic cu cost constant. Un zero interior nu scurtează calculul, fiindcă oprirea depinde de întregul argument n, nu de ultima sa cifră.",
  "Stiva are cel mult k+1 cadre, fiecare cu argumentul și câteva variabile locale, deci memoria auxiliară este Θ(k). Suma finală nu depășește 9k, însă acest fapt nu reduce numărul cadrelor active. Pentru întregi arbitrar de mari trebuie luate separat în calcul costurile împărțirii și limita practică de recursivitate din Python."
],
    pitfalls: [
  "Condiția n%10==0 nu poate fi caz de bază: pentru 4096 ajungem la prefixul 40, dar cifra 4 trebuie prelucrată în continuare.",
  "Împărțirea cu 10 trebuie să fie întreagă. Un argument real nu reprezintă un prefix de cifre și poate conduce la o evoluție complet diferită.",
  "A uita return în ramura recursivă produce None în Python și un comportament invalid pentru o funcție C++ care trebuie să întoarcă un rezultat.",
  "Nu adăugăm numărul n întreg, ci doar ultima cifră. Formula n+suma(n//10) ar însuma prefixele, nu cifrele.",
  "Pentru produsul cifrelor nu putem înlocui mecanic adunarea cu înmulțirea păstrând baza zero. Produsul prefixului gol trebuie să fie 1, iar numărul zero necesită o convenție explicită."
],
    variations: [
  "Calculează suma pătratelor cifrelor înlocuind contribuția c cu c*c. Descompunerea argumentului și oprirea la zero rămân neschimbate.",
  "Calculează produsul cifrelor: pentru numere pozitive poți opri la o singură cifră și întoarce direct acea cifră, tratând astfel corect și intrarea zero.",
  "Repetă suma cifrelor până la o singură cifră pentru a obține rădăcina digitală. Aceasta este o problemă nouă, care aplică de mai multe ori funcția inițială."
],
    exercises: [
  {
    "q": "Care este suma cifrelor lui 10020?",
    "a": "3, deoarece contribuțiile sunt 1, 0, 0, 2 și 0; zerourile nu adaugă nimic, dar sunt parcurse."
  },
  {
    "q": "Câte apeluri face suma(80)?",
    "a": "Trei: suma(80), suma(8), suma(0). Baza zero este un apel separat."
  },
  {
    "q": "Cum modifici funcția pentru suma pătratelor cifrelor lui 23?",
    "a": "Întorci c*c+r; rezultatul este 4+9=13, fără alte schimbări ale recurenței."
  }
],
    faq: [
  {
    "q": "De ce baza întoarce zero?",
    "a": "Suma unei secvențe fără contribuții este zero, elementul neutru al adunării. Pentru intrarea numerică zero se obține tot zero, egal cu suma singurei sale cifre."
  },
  {
    "q": "Adunările se fac de la dreapta la stânga?",
    "a": "Cifrele sunt extrase de la dreapta, dar în implementarea prezentată adunările se fac la revenire, începând cu cifra din stânga. Comutativitatea ascunde această diferență în rezultatul final."
  },
  {
    "q": "Pot înlocui baza cu n<10?",
    "a": "Da, dacă întorci n în acel caz. Vei avea cu un apel mai puțin pentru numere pozitive, iar valoarea calculată va rămâne aceeași."
  }
],
  },
  "rpare": {
    intro: [
  "Suma recursivă a cifrelor pare urmărește calcularea sumei cifrelor pare, ignorând contribuția cifrelor impare. Problema este suficient de mică pentru a observa fiecare apel, dar conține mecanismul central al recursivității: un apel rezolvă o parte locală și deleagă o problemă mai mică aceleiași funcții. La bacalaureat, asemenea funcții apar atât în cerințe de scriere a unui subprogram, cât și în exerciții în care trebuie stabilit rezultatul unei secvențe. Nu este suficient să recunoaștem formula; trebuie să știm când se execută fiecare instrucțiune și ce informație rămâne în așteptare.",
  "Contractul funcției trebuie citit înaintea codului. În această lecție, cerința este calcularea sumei cifrelor pare, ignorând contribuția cifrelor impare, nu aproximarea unui rezultat și nici simpla numărare a apelurilor. Datele sunt validate în programul principal, iar funcția recursivă primește numai argumente din domeniul precizat. Indicii vectorilor, acolo unde apar, încep de la zero, iar intervalele sunt închise la ambele capete. Exemplele Python și C++ folosesc aceeași descompunere, astfel încât diferențele de sintaxă să nu ascundă ideea matematică.",
  "Imaginează fiecare apel ca pe o fișă separată: are argumente proprii, variabile locale și un loc exact din care va continua după terminarea copilului. Stiva păstrează numai fișele active. Un rezultat întors nu se distribuie tuturor apelurilor, ci ajunge la apelantul direct. În simulator, coborârea și revenirea trebuie urmărite separat; o linie de cod aflată după apelul recursiv nu se execută imediat. Această disciplină ajută ulterior la înțelegerea parcurgerilor de arbori, a strategiilor Divide et Impera și a depanării funcțiilor recursive mai ample."
],
    steps: [
  "Precizează exact semnificația unui apel înainte de a-l executa: calcularea sumei cifrelor pare, ignorând contribuția cifrelor impare. Separă rezultatul cerut de informațiile auxiliare folosite pentru calcul. Într-un tabel de trasare poți avea coloane pentru argumente, operația curentă și rezultatul întors; pentru o funcție de afișare, ultima coloană va reprezenta ieșirea produsă până în acel moment.",
  "Aplică regula locală fără să amesteci nivelurile: Pentru n=0 întoarcem 0. Memorăm c=n%10 și rezultatul r pentru n//10. Dacă c%2==0 întoarcem c+r, altfel întoarcem r. Decizia de includere se ia după revenirea apelului, ca în simulator. Aceasta este specificația operațională a funcției. Citește toate condițiile înainte de primul apel nou, deoarece cazul de bază trebuie să fie recunoscut înainte de folosirea unei descompuneri care nu mai este valabilă.",
  "Verifică micșorarea problemei. Pentru cifre scade numărul de cifre, pentru factorial scade argumentul, iar pentru intervale scade lungimea fiecărui subinterval neterminal. Nu este suficient ca o variabilă oarecare să se schimbe: trebuie să existe o mărime nenegativă care descrește până la cazul de bază. Astfel justificăm terminarea, separat de corectitudinea rezultatului.",
  "Execută apelurile în ordinea scrisă și păstrează separat datele fiecărui cadru. Dacă există doi copii, al doilea începe numai după terminarea primului în programele prezentate. Când un copil se încheie, revino la instrucțiunea imediat următoare din părinte. Nu reporni funcția părinte de la prima linie și nu înlocui argumentul său cu argumentul copilului.",
  "Justifică rezultatul prin inducție asupra dimensiunii problemei. Verifică direct cazul de bază, apoi presupune corecte răspunsurile subproblemelor strict mai mici. Arată că regula locală le transformă exact în rezultatul promis de contract. Această demonstrație explică de ce funcționează algoritmul pentru toate datele admise; exemplul numeric este o verificare utilă, dar nu ține locul demonstrației."
],
    example: {
  "input": "2738",
  "trace": [
    "pare(2738): c=8; cadrul așteaptă rezultatul r=pare(273).",
    "pare(273): c=3; cadrul așteaptă r=pare(27), fără să întrerupă parcurgerea.",
    "pare(27): c=7; cadrul așteaptă r=pare(2).",
    "pare(2): c=2; cadrul așteaptă r=pare(0).",
    "pare(0) întoarce 0; cadrul cu n=2 primește r=0, cifra 2 este pară, întoarce 2.",
    "Cadrul cu n=27 primește r=2; cifra 7 este impară, deci întoarce r=2.",
    "Cadrul cu n=273 primește r=2; cifra 3 este impară, deci întoarce tot 2.",
    "Cadrul cu n=2738 primește r=2; cifra 8 este pară, întoarce 8+2=10."
  ],
  "result": "10"
},
    python: `def pare(n):
    if n == 0:
        return 0
    c = n % 10
    r = pare(n // 10)
    # Cifra impară nu contribuie, dar prefixul este prelucrat.
    if c % 2 == 0:
        return c + r
    return r

# Exemplu de intrare: 2738
n = int(input())
if n < 0:
    raise ValueError("Numărul trebuie să fie natural")
print(pare(n))
`,
    cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int pare(long long n) {
    if (n == 0) return 0;
    int c = n % 10;
    int r = pare(n / 10);
    if (c % 2 == 0) return c + r;
    return r;
}
int main() {
    long long n;
    if (!(cin >> n) || n < 0) return 1;
    cout << pare(n) << '\\n';
}
`,
    complexity: [
  "Pentru un număr pozitiv cu k cifre sunt k+1 apeluri, indiferent câte cifre sunt pare. Fiecare cadru face un test de paritate și cel mult o adunare, deci timpul este Θ(k). Filtrarea reduce numărul contribuțiilor numerice, nu numărul cifrelor care trebuie inspectate; chiar un număr alcătuit numai din cifre impare se parcurge complet.",
  "Adâncimea maximă este k+1, iar memoria auxiliară este Θ(k) în modelul obișnuit. Nu construim o colecție a cifrelor acceptate, fiindcă fiecare contribuție este combinată imediat cu rezultatul prefixului. O implementare iterativă poate reduce memoria de lucru la Θ(1), păstrând aceeași complexitate temporală."
],
    pitfalls: [
  "Testul de paritate se aplică cifrei c. Faptul că n este par spune doar că ultima cifră este pară, nu că toate cifrele numărului trebuie adunate.",
  "În ramura impară întoarcem r, nu zero. Zero ar șterge toate contribuțiile corecte deja calculate pentru prefix.",
  "Nu oprim recursia când întâlnim o cifră impară. Ea este ignorată ca valoare, dar cifrele aflate la stânga rămân relevante.",
  "Zero este cifră pară, dar contribuția sa la sumă este zero. Dacă transformăm problema în numărare, această diferență devine vizibilă și cere atenție.",
  "Adăugarea lui 1 în loc de c numără cifrele pare. Este o variantă legitimă, însă nu rezolvă cerința de calcul al sumei."
],
    variations: [
  "Numără cifrele pare înlocuind contribuția c cu 1. Pentru numărul zero stabilește explicit răspunsul 1, fiindcă reprezentarea sa conține o cifră pară.",
  "Adună cifrele care depășesc un prag t. Condiția de selecție se schimbă, dar structura cu rezultat recursiv și contribuție locală rămâne aceeași.",
  "Calculează simultan suma cifrelor pare și suma cifrelor impare, întorcând o pereche. Fiecare cifră actualizează exact una dintre cele două componente."
],
    exercises: [
  {
    "q": "Ce întoarce funcția pentru 1357?",
    "a": "0. Toate cifrele sunt vizitate, dar niciuna nu contribuie la sumă."
  },
  {
    "q": "Care este suma cifrelor pare din 2040?",
    "a": "6, deoarece 2+0+4+0=6. Zerourile sunt pare, dar contribuția lor este nulă."
  },
  {
    "q": "Ce se obține pentru 2738 dacă adunăm 1 în locul cifrei pare?",
    "a": "2, numărul cifrelor pare 2 și 8. Aceasta nu mai este suma lor."
  }
],
    faq: [
  {
    "q": "De ce calculăm r și pentru o cifră impară?",
    "a": "Rezultatul cerut include și prefixul numărului. Cifra curentă poate fi exclusă, dar excluderea ei nu oferă informații despre paritatea celorlalte cifre."
  },
  {
    "q": "De ce p(0)=0 dacă zero este par?",
    "a": "Cerem suma, iar contribuția cifrei zero este zero. Aceeași bază nu poate fi transferată fără analiză la problema numărării cifrelor pare."
  },
  {
    "q": "Putem aduna înaintea apelului recursiv?",
    "a": "Putem folosi un acumulator și obține același rezultat. Totuși, acesta este un alt mod de organizare; implementarea de aici păstrează decizia la revenire, conform simulatorului."
  }
],
  },
  "decount": {
    intro: [
  "Numărarea elementelor pare prin Divide et Impera urmărește numărarea valorilor pare dintr-un vector prin împărțirea intervalului în două jumătăți. Problema este suficient de mică pentru a observa fiecare apel, dar conține mecanismul central al recursivității: un apel rezolvă o parte locală și deleagă o problemă mai mică aceleiași funcții. La bacalaureat, asemenea funcții apar atât în cerințe de scriere a unui subprogram, cât și în exerciții în care trebuie stabilit rezultatul unei secvențe. Nu este suficient să recunoaștem formula; trebuie să știm când se execută fiecare instrucțiune și ce informație rămâne în așteptare.",
  "Contractul funcției trebuie citit înaintea codului. În această lecție, cerința este numărarea valorilor pare dintr-un vector prin împărțirea intervalului în două jumătăți, nu aproximarea unui rezultat și nici simpla numărare a apelurilor. Datele sunt validate în programul principal, iar funcția recursivă primește numai argumente din domeniul precizat. Indicii vectorilor, acolo unde apar, încep de la zero, iar intervalele sunt închise la ambele capete. Exemplele Python și C++ folosesc aceeași descompunere, astfel încât diferențele de sintaxă să nu ascundă ideea matematică.",
  "Imaginează fiecare apel ca pe o fișă separată: are argumente proprii, variabile locale și un loc exact din care va continua după terminarea copilului. Stiva păstrează numai fișele active. Un rezultat întors nu se distribuie tuturor apelurilor, ci ajunge la apelantul direct. În simulator, coborârea și revenirea trebuie urmărite separat; o linie de cod aflată după apelul recursiv nu se execută imediat. Această disciplină ajută ulterior la înțelegerea parcurgerilor de arbori, a strategiilor Divide et Impera și a depanării funcțiilor recursive mai ample."
],
    steps: [
  "Precizează exact semnificația unui apel înainte de a-l executa: numărarea valorilor pare dintr-un vector prin împărțirea intervalului în două jumătăți. Separă rezultatul cerut de informațiile auxiliare folosite pentru calcul. Într-un tabel de trasare poți avea coloane pentru argumente, operația curentă și rezultatul întors; pentru o funcție de afișare, ultima coloană va reprezenta ieșirea produsă până în acel moment.",
  "Aplică regula locală fără să amesteci nivelurile: Lucrăm pe intervalul închis [l,r]. Pentru l=r întoarcem 1 dacă a[l] este par, altfel 0. Pentru l<r calculăm m=l+(r-l)//2, rezolvăm [l,m] și [m+1,r], apoi adunăm cele două rezultate. Aceasta este specificația operațională a funcției. Citește toate condițiile înainte de primul apel nou, deoarece cazul de bază trebuie să fie recunoscut înainte de folosirea unei descompuneri care nu mai este valabilă.",
  "Verifică micșorarea problemei. Pentru cifre scade numărul de cifre, pentru factorial scade argumentul, iar pentru intervale scade lungimea fiecărui subinterval neterminal. Nu este suficient ca o variabilă oarecare să se schimbe: trebuie să existe o mărime nenegativă care descrește până la cazul de bază. Astfel justificăm terminarea, separat de corectitudinea rezultatului.",
  "Execută apelurile în ordinea scrisă și păstrează separat datele fiecărui cadru. Dacă există doi copii, al doilea începe numai după terminarea primului în programele prezentate. Când un copil se încheie, revino la instrucțiunea imediat următoare din părinte. Nu reporni funcția părinte de la prima linie și nu înlocui argumentul său cu argumentul copilului.",
  "Justifică rezultatul prin inducție asupra dimensiunii problemei. Verifică direct cazul de bază, apoi presupune corecte răspunsurile subproblemelor strict mai mici. Arată că regula locală le transformă exact în rezultatul promis de contract. Această demonstrație explică de ce funcționează algoritmul pentru toate datele admise; exemplul numeric este o verificare utilă, dar nu ține locul demonstrației."
],
    example: {
  "input": "4\n4 7 2 9",
  "trace": [
    "count(0,3): m=1; răspunsul va fi suma rezultatelor pentru [0,1] și [2,3].",
    "count(0,1): m=0; se rezolvă mai întâi frunza [0,0].",
    "count(0,0): a[0]=4 este par, deci întoarcem 1.",
    "count(1,1): a[1]=7 este impar, deci întoarcem 0; pentru [0,1] obținem 1+0=1.",
    "count(2,3): m=2; rezultatul pentru jumătatea stângă mare este deja memorat: x=1.",
    "count(2,2): a[2]=2 este par, deci întoarcem 1.",
    "count(3,3): a[3]=9 este impar, deci întoarcem 0; pentru [2,3] obținem 1.",
    "În cadrul [0,3] avem x=1 și y=1; întoarcem x+y=2."
  ],
  "result": "2"
},
    python: `def count(a, l, r):
    if l == r:
        return int(a[l] % 2 == 0)
    m = l + (r - l) // 2
    x = count(a, l, m)
    y = count(a, m + 1, r)
    return x + y  # Intervalele sunt disjuncte.

# Exemplu de intrare: 4, apoi pe linia următoare: 4 7 2 9
import sys
v = list(map(int, sys.stdin.read().split()))
if not v or v[0] < 0 or len(v) != v[0] + 1:
    raise ValueError("Se cer n și exact n elemente")
n = v[0]
a = v[1:]
print(count(a, 0, n - 1) if n else 0)
`,
    cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int count_even(const vector<long long>& a, int l, int r) {
    if (l == r) return a[l] % 2 == 0;
    int m = l + (r - l) / 2;
    int x = count_even(a, l, m);
    int y = count_even(a, m + 1, r);
    return x + y;
}
int main() {
    int n;
    if (!(cin >> n) || n < 0) return 1;
    vector<long long> a(n);
    for (auto& x : a) if (!(cin >> x)) return 1;
    cout << (n ? count_even(a, 0, n - 1) : 0) << '\\n';
}
`,
    complexity: [
  "Pentru n elemente există n frunze, fiecare efectuând un singur test de paritate. Arborele este binar plin: fiecare apel neterminal are exact doi copii. Prin urmare are n−1 noduri interne și 2n−1 apeluri în total. Cum o combinare înseamnă o singură adunare, timpul este Θ(n), nu Θ(n log n).",
  "Jumătățirea intervalului produce o adâncime Θ(log n) pentru n≥2. Copiii se execută succesiv, astfel că nu păstrăm în stivă toate nodurile arborelui, ci numai o cale activă și câteva rezultate locale. Memoria auxiliară a funcției este Θ(log n); vectorul de intrare ocupă separat Θ(n). Trimiterea prin referință în C++ și folosirea indicilor în Python evită copierea subvectorilor."
],
    pitfalls: [
  "Intervalele [l,m] și [m,r] se suprapun și pot păstra un apel neschimbat pentru două elemente. Jumătatea dreaptă trebuie să înceapă la m+1.",
  "Condiția l=r se verifică prin == în C++. Confundarea comparației cu atribuirea schimbă indicii și strică atât oprirea, cât și accesul în vector.",
  "În cazul de bază întoarcem 1 sau 0, nu valoarea a[l]. Altfel am calcula o sumă de valori pare, nu numărul lor.",
  "Pentru n=0 nu apelăm funcția cu [0,-1]. Programul principal tratează separat vectorul vid, al cărui număr de elemente pare este zero.",
  "Nu folosim felii de vector la fiecare apel dacă dorim analiza de memorie prezentată. Copierea datelor adaugă operații pe care recurența inițială nu le include."
],
    variations: [
  "Numără elementele strict pozitive sau multiplii unui număr dat. Se modifică doar predicatul din frunză; regula de combinare prin adunare rămâne valabilă.",
  "Calculează simultan câte valori sunt pare și câte sunt impare. Întoarce o pereche și adună componentele corespunzătoare ale celor două jumătăți.",
  "Compară împărțirea în două cu împărțirea în trei intervale neintersectate. Timpul rămâne liniar dacă fiecare element apare o singură dată la frunze și combinarea are cost constant."
],
    exercises: [
  {
    "q": "Care este răspunsul pentru -4, -3, 0, 5, 6?",
    "a": "3: valorile -4, 0 și 6 sunt pare. Testul restului egal cu zero funcționează și pentru valori negative."
  },
  {
    "q": "Câte apeluri se execută pentru n=5?",
    "a": "9, deoarece arborele binar plin are 2n−1 noduri, chiar dacă jumătățile nu au mereu aceeași lungime."
  },
  {
    "q": "Este necesar ca n să fie o putere a lui doi?",
    "a": "Nu. Pentru o lungime impară, jumătățile diferă cu un element și continuă să acopere exact intervalul inițial."
  }
],
    faq: [
  {
    "q": "De ce timpul nu este logaritmic?",
    "a": "Adâncimea este logaritmică, dar sunt vizitate ambele jumătăți la fiecare împărțire. În final fiecare element este testat, deci timpul total nu poate fi subliniar în cazul general."
  },
  {
    "q": "Ce reprezintă rezultatul unui apel?",
    "a": "Numărul elementelor pare din intervalul inclusiv [l,r], nu din întregul vector. Această interpretare locală permite adunarea rezultatelor pentru intervale disjuncte."
  },
  {
    "q": "Este mai rapid decât o buclă?",
    "a": "Nu în mod obișnuit pentru acest calcul simplu. Bucla evită apelurile și are memorie constantă, însă varianta recursivă ilustrează combinarea rezultatelor independente și pregătește algoritmi mai complecși."
  }
],
  },
  "demax": {
    intro: [
  "Maximul prin Divide et Impera urmărește determinarea celei mai mari valori dintr-un vector nevid. Problema este suficient de mică pentru a observa fiecare apel, dar conține mecanismul central al recursivității: un apel rezolvă o parte locală și deleagă o problemă mai mică aceleiași funcții. La bacalaureat, asemenea funcții apar atât în cerințe de scriere a unui subprogram, cât și în exerciții în care trebuie stabilit rezultatul unei secvențe. Nu este suficient să recunoaștem formula; trebuie să știm când se execută fiecare instrucțiune și ce informație rămâne în așteptare.",
  "Contractul funcției trebuie citit înaintea codului. În această lecție, cerința este determinarea celei mai mari valori dintr-un vector nevid, nu aproximarea unui rezultat și nici simpla numărare a apelurilor. Datele sunt validate în programul principal, iar funcția recursivă primește numai argumente din domeniul precizat. Indicii vectorilor, acolo unde apar, încep de la zero, iar intervalele sunt închise la ambele capete. Exemplele Python și C++ folosesc aceeași descompunere, astfel încât diferențele de sintaxă să nu ascundă ideea matematică.",
  "Imaginează fiecare apel ca pe o fișă separată: are argumente proprii, variabile locale și un loc exact din care va continua după terminarea copilului. Stiva păstrează numai fișele active. Un rezultat întors nu se distribuie tuturor apelurilor, ci ajunge la apelantul direct. În simulator, coborârea și revenirea trebuie urmărite separat; o linie de cod aflată după apelul recursiv nu se execută imediat. Această disciplină ajută ulterior la înțelegerea parcurgerilor de arbori, a strategiilor Divide et Impera și a depanării funcțiilor recursive mai ample."
],
    steps: [
  "Precizează exact semnificația unui apel înainte de a-l executa: determinarea celei mai mari valori dintr-un vector nevid. Separă rezultatul cerut de informațiile auxiliare folosite pentru calcul. Într-un tabel de trasare poți avea coloane pentru argumente, operația curentă și rezultatul întors; pentru o funcție de afișare, ultima coloană va reprezenta ieșirea produsă până în acel moment.",
  "Aplică regula locală fără să amesteci nivelurile: Pentru intervalul închis [l,r], dacă l=r întoarcem a[l]. În rest împărțim la m=l+(r-l)//2, calculăm x pentru [l,m] și y pentru [m+1,r], apoi întoarcem valoarea mai mare dintre x și y. Aceasta este specificația operațională a funcției. Citește toate condițiile înainte de primul apel nou, deoarece cazul de bază trebuie să fie recunoscut înainte de folosirea unei descompuneri care nu mai este valabilă.",
  "Verifică micșorarea problemei. Pentru cifre scade numărul de cifre, pentru factorial scade argumentul, iar pentru intervale scade lungimea fiecărui subinterval neterminal. Nu este suficient ca o variabilă oarecare să se schimbe: trebuie să existe o mărime nenegativă care descrește până la cazul de bază. Astfel justificăm terminarea, separat de corectitudinea rezultatului.",
  "Execută apelurile în ordinea scrisă și păstrează separat datele fiecărui cadru. Dacă există doi copii, al doilea începe numai după terminarea primului în programele prezentate. Când un copil se încheie, revino la instrucțiunea imediat următoare din părinte. Nu reporni funcția părinte de la prima linie și nu înlocui argumentul său cu argumentul copilului.",
  "Justifică rezultatul prin inducție asupra dimensiunii problemei. Verifică direct cazul de bază, apoi presupune corecte răspunsurile subproblemelor strict mai mici. Arată că regula locală le transformă exact în rezultatul promis de contract. Această demonstrație explică de ce funcționează algoritmul pentru toate datele admise; exemplul numeric este o verificare utilă, dar nu ține locul demonstrației."
],
    example: {
  "input": "4\n3 8 2 5",
  "trace": [
    "maxim(0,3): m=1; vom compara maximele intervalelor [0,1] și [2,3].",
    "maxim(0,1): m=0; coborâm la elementul a[0]=3.",
    "maxim(0,0) întoarce 3, singura valoare din intervalul său.",
    "maxim(1,1) întoarce 8; cadrul [0,1] compară x=3 cu y=8 și întoarce 8.",
    "maxim(2,3): m=2; maximul jumătății stângi mari este deja x=8.",
    "maxim(2,2) întoarce 2; acest rezultat este local jumătății drepte.",
    "maxim(3,3) întoarce 5; cadrul [2,3] compară 2 și 5 și întoarce 5.",
    "Cadrul [0,3] compară x=8 cu y=5 și întoarce maximul global 8."
  ],
  "result": "8"
},
    python: `def maxim(a, l, r):
    if l == r:
        return a[l]  # Nu folosim zero ca valoare implicită.
    m = l + (r - l) // 2
    x = maxim(a, l, m)
    y = maxim(a, m + 1, r)
    return max(x, y)

# Exemplu de intrare: 4, apoi pe linia următoare: 3 8 2 5
import sys
v = list(map(int, sys.stdin.read().split()))
if not v or v[0] <= 0 or len(v) != v[0] + 1:
    raise ValueError("Se cer n > 0 și exact n elemente")
a = v[1:]
print(maxim(a, 0, len(a) - 1))
`,
    cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

long long maxim(const vector<long long>& a, int l, int r) {
    if (l == r) return a[l];
    int m = l + (r - l) / 2;
    long long x = maxim(a, l, m);
    long long y = maxim(a, m + 1, r);
    return max(x, y);
}
int main() {
    int n;
    if (!(cin >> n) || n <= 0) return 1;
    vector<long long> a(n);
    for (auto& x : a) if (!(cin >> x)) return 1;
    cout << maxim(a, 0, n - 1) << '\\n';
}
`,
    complexity: [
  "Un apel neterminal face exact o comparație între cele două maxime primite. Cu n frunze și n−1 noduri interne rezultă exact n−1 comparații între valori și 2n−1 apeluri. Timpul este Θ(n). Acest număr de comparații este optim: fiecare valoare care nu este maxim trebuie să piardă cel puțin o comparație pentru a fi eliminată din competiție.",
  "Împărțirea echilibrată produce o stivă de adâncime Θ(log n), iar fiecare cadru memorează un număr constant de indici și rezultate. Memoria auxiliară este astfel Θ(log n), separat de vectorul cu Θ(n) valori. Nu memorăm întregul arbore; acesta este o reprezentare a dependențelor, nu o structură construită explicit în implementările date."
],
    pitfalls: [
  "Întoarcerea lui zero în frunză sau inițializarea artificială a rezultatului cu zero greșește pentru vectori cu toate valorile negative. Frunza trebuie să întoarcă elementul real.",
  "Apelul pe un vector vid nu are maxim numeric definit în contractul nostru. Programul principal respinge n=0 în loc să inventeze un rezultat.",
  "Compararea indicilor în locul valorilor produce o poziție sau un număr fără legătură cu maximul cerut. x și y sunt aici valori, nu poziții.",
  "Folosirea intervalului drept [m,r] dublează mijlocul și poate împiedica terminarea. Convenția închisă cere separarea [l,m], [m+1,r].",
  "Trimiterea vectorului prin valoare în C++ îl copiază la fiecare apel. Referința constantă păstrează datele nemodificate și evită acest cost inutil."
],
    variations: [
  "Întoarce poziția maximului, comparând valorile de la pozițiile primite. La egalitate stabilește explicit dacă preferi prima sau ultima apariție.",
  "Calculează simultan minimul și maximul. Rezultatul fiecărui apel devine o pereche, combinată separat pentru cele două extreme.",
  "Construiește un arbore de intervale pentru interogări repetate de maxim și actualizări. Ideea împărțirii este similară, dar rezultatele intermediare sunt păstrate între cereri."
],
    exercises: [
  {
    "q": "Care este maximul pentru -9, -2, -7?",
    "a": "-2. Nicio valoare zero nu este introdusă artificial în comparații."
  },
  {
    "q": "Câte comparații între maxime se fac pentru șase elemente?",
    "a": "Cinci. Fiecare dintre cele cinci noduri interne face o comparație."
  },
  {
    "q": "Pentru 8, 8, 3 se poate identifica prima apariție folosind doar valoarea întoarsă?",
    "a": "Nu. Valoarea 8 nu conține poziția; trebuie întors un indice sau o pereche valoare-poziție."
  }
],
    faq: [
  {
    "q": "Funcționează și cu numere negative?",
    "a": "Da. Recursia nu folosește un prag zero, ci compară exclusiv valori existente în vector. Ordinea relativă rămâne corectă indiferent de semnul numerelor."
  },
  {
    "q": "De ce trebuie cercetate ambele jumătăți?",
    "a": "Fără informații suplimentare, maximul poate fi oriunde. Un element neinspectat ar putea depăși toate valorile cunoscute, deci nu putem elimina arbitrar o jumătate."
  },
  {
    "q": "Trebuie sortat vectorul înainte?",
    "a": "Nu. Sortarea rezolvă o problemă mai dificilă și ar costa în general mai mult. Compararea maximelor locale este suficientă și nu schimbă ordinea elementelor."
  }
],
  },
  "merge": {
    intro: [
  "Merge Sort: sortarea prin interclasare urmărește sortarea crescătoare a unui vector prin împărțire și interclasarea jumătăților deja sortate. Problema este suficient de mică pentru a observa fiecare apel, dar conține mecanismul central al recursivității: un apel rezolvă o parte locală și deleagă o problemă mai mică aceleiași funcții. La bacalaureat, asemenea funcții apar atât în cerințe de scriere a unui subprogram, cât și în exerciții în care trebuie stabilit rezultatul unei secvențe. Nu este suficient să recunoaștem formula; trebuie să știm când se execută fiecare instrucțiune și ce informație rămâne în așteptare.",
  "Contractul funcției trebuie citit înaintea codului. În această lecție, cerința este sortarea crescătoare a unui vector prin împărțire și interclasarea jumătăților deja sortate, nu aproximarea unui rezultat și nici simpla numărare a apelurilor. Datele sunt validate în programul principal, iar funcția recursivă primește numai argumente din domeniul precizat. Indicii vectorilor, acolo unde apar, încep de la zero, iar intervalele sunt închise la ambele capete. Exemplele Python și C++ folosesc aceeași descompunere, astfel încât diferențele de sintaxă să nu ascundă ideea matematică.",
  "Imaginează fiecare apel ca pe o fișă separată: are argumente proprii, variabile locale și un loc exact din care va continua după terminarea copilului. Stiva păstrează numai fișele active. Un rezultat întors nu se distribuie tuturor apelurilor, ci ajunge la apelantul direct. În simulator, coborârea și revenirea trebuie urmărite separat; o linie de cod aflată după apelul recursiv nu se execută imediat. Această disciplină ajută ulterior la înțelegerea parcurgerilor de arbori, a strategiilor Divide et Impera și a depanării funcțiilor recursive mai ample."
],
    steps: [
  "Precizează exact semnificația unui apel înainte de a-l executa: sortarea crescătoare a unui vector prin împărțire și interclasarea jumătăților deja sortate. Separă rezultatul cerut de informațiile auxiliare folosite pentru calcul. Într-un tabel de trasare poți avea coloane pentru argumente, operația curentă și rezultatul întors; pentru o funcție de afișare, ultima coloană va reprezenta ieșirea produsă până în acel moment.",
  "Aplică regula locală fără să amesteci nivelurile: Pentru l≥r nu avem nimic de sortat. Altfel sortăm [l,m] și [m+1,r], apoi interclasăm folosind doi indici. La egalitate alegem din stânga, pentru stabilitate. Copiem rezultatul auxiliar în intervalul original numai după terminarea interclasării. Aceasta este specificația operațională a funcției. Citește toate condițiile înainte de primul apel nou, deoarece cazul de bază trebuie să fie recunoscut înainte de folosirea unei descompuneri care nu mai este valabilă.",
  "Verifică micșorarea problemei. Pentru cifre scade numărul de cifre, pentru factorial scade argumentul, iar pentru intervale scade lungimea fiecărui subinterval neterminal. Nu este suficient ca o variabilă oarecare să se schimbe: trebuie să existe o mărime nenegativă care descrește până la cazul de bază. Astfel justificăm terminarea, separat de corectitudinea rezultatului.",
  "Execută apelurile în ordinea scrisă și păstrează separat datele fiecărui cadru. Dacă există doi copii, al doilea începe numai după terminarea primului în programele prezentate. Când un copil se încheie, revino la instrucțiunea imediat următoare din părinte. Nu reporni funcția părinte de la prima linie și nu înlocui argumentul său cu argumentul copilului.",
  "Justifică rezultatul prin inducție asupra dimensiunii problemei. Verifică direct cazul de bază, apoi presupune corecte răspunsurile subproblemelor strict mai mici. Arată că regula locală le transformă exact în rezultatul promis de contract. Această demonstrație explică de ce funcționează algoritmul pentru toate datele admise; exemplul numeric este o verificare utilă, dar nu ține locul demonstrației."
],
    example: {
  "input": "4\n7 2 5 1",
  "trace": [
    "merge_sort(0,3): m=1; vectorul inițial este [7,2,5,1].",
    "Sortăm [0,1]: frunzele [0,0] și [1,1] sunt deja sortate.",
    "Interclasăm [7] cu [2]: comparăm 7 și 2, alegem 2, apoi copiem 7; vectorul devine [2,7,5,1].",
    "Sortăm [2,3]: frunzele [2,2] și [3,3] sunt deja sortate.",
    "Interclasăm [5] cu [1]: alegem 1, apoi 5; vectorul devine [2,7,1,5].",
    "Interclasarea finală pornește cu i=0, j=2, k=0; comparăm 2 și 1, copiem 1 în auxiliar.",
    "Acum i=0, j=3, k=1; comparăm 2 și 5, copiem 2 și avansăm i la 1.",
    "Cu i=1, j=3, k=2 comparăm 7 și 5, copiem 5; jumătatea dreaptă este epuizată.",
    "Copiem restul stâng, valoarea 7, pe poziția auxiliară 3; secvența auxiliară este [1,2,5,7].",
    "Copiem auxiliarul în a[0..3]; vectorul final este [1,2,5,7]."
  ],
  "result": "1 2 5 7"
},
    python: `def merge_sort(a, temp, l, r):
    if l >= r:
        return
    m = l + (r - l) // 2
    merge_sort(a, temp, l, m)
    merge_sort(a, temp, m + 1, r)
    i, j, k = l, m + 1, l
    while i <= m and j <= r:
        if a[i] <= a[j]:  # Egalitatea favorizează stânga.
            temp[k] = a[i]
            i += 1
        else:
            temp[k] = a[j]
            j += 1
        k += 1
    while i <= m:
        temp[k] = a[i]
        i += 1
        k += 1
    while j <= r:
        temp[k] = a[j]
        j += 1
        k += 1
    for k in range(l, r + 1):
        a[k] = temp[k]

# Exemplu de intrare: 4, apoi pe linia următoare: 7 2 5 1
import sys
v = list(map(int, sys.stdin.read().split()))
if not v or v[0] < 0 or len(v) != v[0] + 1:
    raise ValueError("Se cer n și exact n elemente")
a = v[1:]
merge_sort(a, [0] * len(a), 0, len(a) - 1)
print(*a)
`,
    cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

void merge_sort(vector<long long>& a, vector<long long>& temp, int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    merge_sort(a, temp, l, m);
    merge_sort(a, temp, m + 1, r);
    int i = l, j = m + 1, k = l;
    while (i <= m && j <= r) {
        if (a[i] <= a[j]) temp[k++] = a[i++];
        else temp[k++] = a[j++];
    }
    while (i <= m) temp[k++] = a[i++];
    while (j <= r) temp[k++] = a[j++];
    for (k = l; k <= r; ++k) a[k] = temp[k];
}
int main() {
    int n;
    if (!(cin >> n) || n < 0) return 1;
    vector<long long> a(n), temp(n);
    for (auto& x : a) if (!(cin >> x)) return 1;
    merge_sort(a, temp, 0, n - 1);
    for (auto x : a) cout << x << ' ';
    cout << '\\n';
}
`,
    complexity: [
  "Interclasarea unui interval cu s elemente costă Θ(s): fiecare valoare este copiată în auxiliar și apoi înapoi. Pentru jumătăți aproximativ egale avem T(n)=2T(n/2)+Θ(n), deci Θ(n log n). La fiecare nivel suma lungimilor intervalelor este n, iar numărul nivelurilor este logaritmic. Implementarea dată păstrează acest ordin inclusiv pentru intrări deja sortate.",
  "Vectorul auxiliar alocat o singură dată ocupă Θ(n), iar stiva are Θ(log n) cadre. Memoria auxiliară totală este Θ(n), termenul dominant. Nu atribuim algoritmului memorie constantă doar fiindcă rezultatul apare în vectorul inițial: interclasarea folosește efectiv un al doilea spațiu de stocare."
],
    pitfalls: [
  "Interclasarea înaintea sortării recursive a jumătăților încalcă premisa esențială: primele elemente rămase reprezintă minime doar în secvențe deja sortate.",
  "Alegerea din dreapta la egalitate păstrează ordinea numerică, dar pierde stabilitatea. Pentru înregistrări cu aceeași cheie, ordinea inițială poate conta.",
  "Dacă scriem direct peste elementele încă necitite din vector, le putem distruge. Auxiliarul separă datele de intrare ale interclasării de rezultatul produs.",
  "După terminarea unei jumătăți trebuie copiat tot restul celeilalte. Bucla principală singură nu acoperă toate elementele.",
  "Confundarea limitelor inclusive cu limite exclusive pierde ultimul element sau accesează în afara vectorului. Aici toate intervalele recursive sunt închise."
],
    variations: [
  "Numără inversiunile: când alegi un element din dreapta strict mai mic decât cel din stânga, el formează inversiuni cu toate elementele stângi rămase.",
  "Implementează varianta iterativă, interclasând blocuri de lungimi 1, 2, 4 și așa mai departe. Dispare stiva recursivă, dar rămâne necesar auxiliarul liniar.",
  "Sortează înregistrări după o cheie, păstrând ordinea relativă la egalitate. Marchează duplicatele cu etichete pentru a verifica vizual stabilitatea, nu doar ordinea valorilor."
],
    exercises: [
  {
    "q": "Câte comparații cere interclasarea [2,7] cu [1,5]?",
    "a": "Trei comparații între elemente: 2 cu 1, 2 cu 5, 7 cu 5. Ultimul 7 se copiază fără altă comparație de valori."
  },
  {
    "q": "Care este numărul maxim de comparații pentru două secvențe de lungime 2?",
    "a": "Trei. În general pentru lungimi p și q nenule sunt necesare cel mult p+q−1 comparații între elemente."
  },
  {
    "q": "Ce ordine au etichetele după sortarea stabilă a [2a,1,2b]?",
    "a": "[1,2a,2b]. Elementele egale 2a și 2b păstrează ordinea lor relativă inițială."
  }
],
    faq: [
  {
    "q": "De ce sortarea este stabilă?",
    "a": "Prin inducție, fiecare jumătate își păstrează ordinea egalităților. La combinare alegem din stânga la egalitate, iar elementele stângi apăreau înaintea celor drepte în secvența inițială."
  },
  {
    "q": "Vectorul vid este acceptat?",
    "a": "Da. Apelul inițial are l=0 și r=-1, iar condiția l≥r îl încheie imediat. Programul afișează o linie goală, reprezentând secvența sortată vidă."
  },
  {
    "q": "De ce nu ajung doar schimburi între capetele intervalului?",
    "a": "Interclasarea trebuie să aleagă repetat minimul dintre două secvențe ordonate. Schimburile izolate nu mențin în general această proprietate și pot distruge date încă necesare."
  }
],
  },
  "quick": {
    intro: [
  "Quick Sort: sortarea prin partiționare urmărește sortarea crescătoare prin așezarea unui pivot pe poziția sa finală și sortarea separată a părților. Problema este suficient de mică pentru a observa fiecare apel, dar conține mecanismul central al recursivității: un apel rezolvă o parte locală și deleagă o problemă mai mică aceleiași funcții. La bacalaureat, asemenea funcții apar atât în cerințe de scriere a unui subprogram, cât și în exerciții în care trebuie stabilit rezultatul unei secvențe. Nu este suficient să recunoaștem formula; trebuie să știm când se execută fiecare instrucțiune și ce informație rămâne în așteptare.",
  "Contractul funcției trebuie citit înaintea codului. În această lecție, cerința este sortarea crescătoare prin așezarea unui pivot pe poziția sa finală și sortarea separată a părților, nu aproximarea unui rezultat și nici simpla numărare a apelurilor. Datele sunt validate în programul principal, iar funcția recursivă primește numai argumente din domeniul precizat. Indicii vectorilor, acolo unde apar, încep de la zero, iar intervalele sunt închise la ambele capete. Exemplele Python și C++ folosesc aceeași descompunere, astfel încât diferențele de sintaxă să nu ascundă ideea matematică.",
  "Imaginează fiecare apel ca pe o fișă separată: are argumente proprii, variabile locale și un loc exact din care va continua după terminarea copilului. Stiva păstrează numai fișele active. Un rezultat întors nu se distribuie tuturor apelurilor, ci ajunge la apelantul direct. În simulator, coborârea și revenirea trebuie urmărite separat; o linie de cod aflată după apelul recursiv nu se execută imediat. Această disciplină ajută ulterior la înțelegerea parcurgerilor de arbori, a strategiilor Divide et Impera și a depanării funcțiilor recursive mai ample."
],
    steps: [
  "Precizează exact semnificația unui apel înainte de a-l executa: sortarea crescătoare prin așezarea unui pivot pe poziția sa finală și sortarea separată a părților. Separă rezultatul cerut de informațiile auxiliare folosite pentru calcul. Într-un tabel de trasare poți avea coloane pentru argumente, operația curentă și rezultatul întors; pentru o funcție de afișare, ultima coloană va reprezenta ieșirea produsă până în acel moment.",
  "Aplică regula locală fără să amesteci nivelurile: Alegem pivotul a[l], memorat într-o variabilă. Scanăm pozițiile l+1..r; p delimitează elementele strict mai mici. Când găsim unul, mărim p și îl schimbăm cu a[p]. La sfârșit schimbăm a[l] cu a[p]. Recursia continuă numai în [l,p−1] și [p+1,r]. Aceasta este specificația operațională a funcției. Citește toate condițiile înainte de primul apel nou, deoarece cazul de bază trebuie să fie recunoscut înainte de folosirea unei descompuneri care nu mai este valabilă.",
  "Verifică micșorarea problemei. Pentru cifre scade numărul de cifre, pentru factorial scade argumentul, iar pentru intervale scade lungimea fiecărui subinterval neterminal. Nu este suficient ca o variabilă oarecare să se schimbe: trebuie să existe o mărime nenegativă care descrește până la cazul de bază. Astfel justificăm terminarea, separat de corectitudinea rezultatului.",
  "Execută apelurile în ordinea scrisă și păstrează separat datele fiecărui cadru. Dacă există doi copii, al doilea începe numai după terminarea primului în programele prezentate. Când un copil se încheie, revino la instrucțiunea imediat următoare din părinte. Nu reporni funcția părinte de la prima linie și nu înlocui argumentul său cu argumentul copilului.",
  "Justifică rezultatul prin inducție asupra dimensiunii problemei. Verifică direct cazul de bază, apoi presupune corecte răspunsurile subproblemelor strict mai mici. Arată că regula locală le transformă exact în rezultatul promis de contract. Această demonstrație explică de ce funcționează algoritmul pentru toate datele admise; exemplul numeric este o verificare utilă, dar nu ține locul demonstrației."
],
    example: {
  "input": "6\n4 1 6 3 2 5",
  "trace": [
    "quick(0,5): pivot=4, p=0, vectorul este [4,1,6,3,2,5]. Alegem elementul inițial ca pivot.",
    "j=1: a[1]=1<4, deci p=1 și schimbul este cu sine; vectorul rămâne [4,1,6,3,2,5].",
    "j=2: a[2]=6 nu este mai mic decât 4; p rămâne 1, fără schimb.",
    "j=3: a[3]=3<4, deci p=2 și schimbăm 6 cu 3; vectorul devine [4,1,3,6,2,5].",
    "j=4: a[4]=2<4, deci p=3 și schimbăm 6 cu 2; vectorul devine [4,1,3,2,6,5].",
    "j=5: a[5]=5≥4; p rămâne 3. Schimbăm pivotul a[0] cu a[3]: [2,1,3,4,6,5].",
    "Pivotul 4 este definitiv pe poziția 3. Părțile sunt [2,1,3] și [6,5], nu trebuie încă să fie sortate.",
    "quick(0,2): pivot=2; valoarea 1 trece în zona mică, 3 rămâne în dreapta; schimbul final produce [1,2,3,4,6,5].",
    "Intervalele [0,0] și [2,2] sunt terminale. Continuăm quick(4,5), cu pivot=6 și p=4.",
    "Valoarea 5<6 mărește p la 5; schimbul final produce [1,2,3,4,5,6]. Subintervalele rămase sunt terminale."
  ],
  "result": "1 2 3 4 5 6"
},
    python: `def partition(a, l, r):
    pivot = a[l]
    p = l
    for j in range(l + 1, r + 1):
        if a[j] < pivot:
            p += 1
            a[p], a[j] = a[j], a[p]
    a[l], a[p] = a[p], a[l]  # Pivotul ajunge definitiv la p.
    return p

def quick(a, l, r):
    if l >= r:
        return
    p = partition(a, l, r)
    quick(a, l, p - 1)
    quick(a, p + 1, r)

# Exemplu de intrare: 6, apoi pe linia următoare: 4 1 6 3 2 5
import sys
v = list(map(int, sys.stdin.read().split()))
if not v or v[0] < 0 or len(v) != v[0] + 1:
    raise ValueError("Se cer n și exact n elemente")
a = v[1:]
quick(a, 0, len(a) - 1)
print(*a)
`,
    cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int partition_first(vector<long long>& a, int l, int r) {
    long long pivot = a[l];
    int p = l;
    for (int j = l + 1; j <= r; ++j) {
        if (a[j] < pivot) {
            ++p;
            swap(a[p], a[j]);
        }
    }
    swap(a[l], a[p]);
    return p;
}
void quick(vector<long long>& a, int l, int r) {
    if (l >= r) return;
    int p = partition_first(a, l, r);
    quick(a, l, p - 1);
    quick(a, p + 1, r);
}
int main() {
    int n;
    if (!(cin >> n) || n < 0) return 1;
    vector<long long> a(n);
    for (auto& x : a) if (!(cin >> x)) return 1;
    quick(a, 0, n - 1);
    for (auto x : a) cout << x << ' ';
    cout << '\\n';
}
`,
    complexity: [
  "Partiționarea unui interval de lungime s face s−1 comparații cu pivotul și are timp Θ(s). Pentru împărțiri echilibrate obținem Θ(n log n). Același ordin apare în medie dacă ordinea de intrare este o permutare uniform aleatoare a unor valori distincte. Fără o ipoteză probabilistică sau alegere aleatoare a pivotului, cuvântul „mediu” nu reprezintă o garanție pentru orice intrare.",
  "Cu primul element pivot, un vector deja sortat produce intervale de lungimi 0 și n−1, deci Θ(n²) timp. La fel se întâmplă aici pentru toate valorile egale, fiindcă testul este strict. Partiționarea folosește Θ(1) memorie, dar stiva simplă are Θ(log n) adâncime în caz echilibrat și Θ(n) în cel nefavorabil. Algoritmul nu are deci memorie auxiliară constantă în această implementare."
],
    pitfalls: [
  "Nu combinăm limite din scheme diferite de partiționare. Aici p este poziția definitivă a pivotului; în alte scheme poate fi doar o frontieră între două regiuni.",
  "Reintroducerea pivotului în apelul [l,p] poate păstra intervalul neschimbat când p=r. Folosim [l,p−1] și [p+1,r] pentru micșorare sigură.",
  "După partiționare părțile nu sunt obligatoriu sortate. Singura garanție este relația lor cu pivotul, iar recursia rămâne necesară.",
  "Valorile egale sunt trimise în dreapta în schema dată. Un număr mare de duplicate poate degrada performanța, chiar dacă rezultatul numeric rămâne corect.",
  "Ordinea exactă a elementelor din părți depinde de schema de schimburi. Exemplul teoretic 1 3 2 | 4 | 6 5 exprimă aceeași separare ca 2 1 3 | 4 | 6 5, fără a impune o partiționare unică."
],
    variations: [
  "Alege aleator pivotul și mută-l pe poziția l înaintea aceleiași partiționări. Pentru valori distincte se obține timp așteptat Θ(n log n), indiferent de ordinea inițială.",
  "Folosește partiționarea în trei regiuni: mai mici, egale și mai mari decât pivotul. Nu mai sortezi recursiv regiunea egală, ceea ce ajută mult pe intrări cu duplicate.",
  "Recurge numai pe partea mai mică și continuă iterativ pe cea mai mare. Stiva devine O(log n) chiar în cazul nefavorabil, dar timpul poate rămâne pătratic."
],
    exercises: [
  {
    "q": "Unde ajunge pivotul 4 în exemplul dat, cu indici de la zero?",
    "a": "Pe poziția 3: există exact trei valori strict mai mici decât el, anume 1, 3 și 2."
  },
  {
    "q": "Ce complexitate are schema pentru n valori identice?",
    "a": "Θ(n²): niciun element nu trece în zona strict mai mică, iar recursia continuă pe n−1 elemente."
  },
  {
    "q": "Este stabilă implementarea prezentată?",
    "a": "Nu. Schimburile pot inversa ordinea relativă a elementelor cu chei egale; corectitudinea ordinii numerice nu implică stabilitate."
  }
],
    faq: [
  {
    "q": "De ce exemplul intermediar diferă de teoria scurtă?",
    "a": "Teoria arată o separare validă în raport cu pivotul, nu o unică ordine internă. Schema explicită de aici produce 2 1 3 | 4 | 6 5; ambele părți respectă aceleași inegalități."
  },
  {
    "q": "Mai trebuie interclasare după recursie?",
    "a": "Nu. Toate valorile din partea stângă sunt mai mici decât pivotul, iar cele din dreapta sunt cel puțin egale cu el. După sortarea părților, întregul interval este deja ordonat."
  },
  {
    "q": "Python poate sorta recursiv orice vector mare cu această funcție?",
    "a": "Nu: o intrare nefavorabilă poate depăși limita de recursivitate. Exemplul este didactic; pentru utilizare generală sunt preferabile sortarea bibliotecii sau o gestionare explicită a stivei."
  }
],
  },
};
