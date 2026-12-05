import type { SimArticle } from "./types";

export const articles: Record<string, SimArticle> = {
  "change": {
    intro: [
      "Problema schimbării unei sume cere să reprezentăm o valoare întreagă nenegativă S folosind monede dintr-o mulțime de valori strict pozitive. Din fiecare tip avem oricâte exemplare, iar obiectivul este minimizarea numărului total de monede, nu doar obținerea sumei. Modelul apare la restul oferit la casă, dar și în probleme despre pachete, capacități sau unități de măsură. Disponibilitatea nelimitată este o ipoteză esențială: un portofel cu stoc finit descrie altă problemă.",
      "Strategia Greedy face alegerea care pare cea mai avantajoasă imediat: folosește cea mai mare monedă care încape în restul curent. După alegere, nu mai examinează alternativa de a renunța la acea monedă. Intuiția este atrăgătoare, deoarece o monedă mare acoperă repede o parte importantă din sumă. Totuși, un avantaj local nu implică automat un număr global minim. La bacalaureat și la olimpiadă trebuie separate riguros descrierea strategiei, demonstrarea terminării și demonstrarea optimalității.",
      "Simulatorul arată lista ordonată, alegerile și restul, astfel încât putem observa exact unde strategia pierde o soluție mai bună. Pentru valorile 1, 3 și 4, suma 6 produce alegerea 4, apoi două monede de 1, deși două monede de 3 sunt suficiente. Existența monedei 1 garantează că strategia ajunge la rest zero, nu că obține optimul. Un sistem pentru care Greedy este optim la orice sumă se numește canonic; această proprietate trebuie cunoscută sau demonstrată, nu presupusă din câteva teste."
    ],
    steps: [
      "Citim numărul p de tipuri, suma S și valorile monedelor. Verificăm că S este nenegativă și fiecare valoare este strict pozitivă. Valorile duplicate pot fi eliminate fără schimbarea problemei, deoarece numărul de exemplare este deja nelimitat. În implementarea de mai jos păstrăm duplicatele: ele nu schimbă rezultatul, doar pot adăuga verificări inutile.",
      "Sortăm descrescător valorile. Ordinea este chiar regula de prioritate a strategiei, nu o simplă preferință de afișare. Inițializăm rest=S și o listă goală alese. Invariantul de urmărit este suma(alese)+rest=S; el exprimă conservarea sumei după fiecare alegere.",
      "Pentru fiecare valoare c, cât timp rest este cel puțin c, adăugăm c în rezultat și efectuăm rest=rest−c. Putem folosi aceeași valoare repetat, întrucât stocul nu este limitat. Restul scade strict, deci bucla nu poate continua la infinit.",
      "Când c nu mai încape, trecem la următoarea valoare mai mică. Nu reluăm tipurile mari: după ce restul a devenit mai mic decât ele, nicio scădere ulterioară nu le va face din nou utilizabile. Putem încheia anticipat când rest devine zero.",
      "La final, rest=0 înseamnă că am construit o reprezentare validă. Dacă rest>0, raportăm eșecul strategiei și păstrăm distinct această situație de imposibilitatea matematică. De exemplu, cu valorile 4 și 3 pentru suma 6, alegerea inițială 4 blochează Greedy, deși reprezentarea 3+3 există."
    ],
    example: {
      "input": "p=3, S=6; valori: 1 3 4",
      "trace": [
        "Inițial: S=6, rest=6, alese=[], număr=0.",
        "După sortare: valori=[4,3,1], rest=6.",
        "c=4: 6≥4; alegem 4, rest=2, alese=[4], număr=1.",
        "c=4: 2<4; încheiem folosirea acestui tip, rest=2.",
        "c=3: 2<3; nu alegem nimic, alese=[4].",
        "c=1: 2≥1; alegem 1, rest=1, număr=2.",
        "c=1: 1≥1; alegem 1, rest=0, număr=3.",
        "Verificare: suma(alese)=6; alternativa [3,3] are număr=2."
      ],
      "result": "Greedy obține 4+1+1, adică 3 monede. Soluția optimă are 2 monede: 3+3. Nicio singură monedă disponibilă nu valorează 6, deci optimul este într-adevăr 2."
    },
    python: `import sys

def main():
    date = list(map(int, sys.stdin.buffer.read().split()))
    if len(date) < 2:
        raise ValueError("Lipsesc p și S")
    p, suma = date[:2]
    monede = date[2:]
    if p < 0 or len(monede) != p or suma < 0 or any(c <= 0 for c in monede):
        raise ValueError("Date de intrare invalide")
    monede.sort(reverse=True)
    rest = suma
    alese = []
    # Folosim fiecare tip de câte ori încape în rest.
    for c in monede:
        while rest >= c:
            alese.append(c)
            rest -= c
        if rest == 0:
            break
    if rest:
        print("Greedy nu a găsit o reprezentare; rest =", rest)
    else:
        print("Număr Greedy:", len(alese))
        print(*alese)

if __name__ == "__main__":
    main()
`,
    cpp: `#include <algorithm>
#include <functional>
#include <iostream>
#include <vector>
using namespace std;
int main() {
    int p; long long suma;
    if (!(cin >> p >> suma) || p < 0 || suma < 0) return 1;
    vector<long long> monede(p), alese;
    for (auto &c : monede)
        if (!(cin >> c) || c <= 0) return 1;
    sort(monede.begin(), monede.end(), greater<long long>());
    long long rest = suma;
    // Păstrăm explicit monedele pentru afișarea soluției.
    for (long long c : monede) {
        while (rest >= c) {
            alese.push_back(c);
            rest -= c;
        }
        if (rest == 0) break;
    }
    if (rest) cout << "Greedy nu a găsit o reprezentare; rest = " << rest << '\\n';
    else {
        cout << "Număr Greedy: " << alese.size() << '\\n';
        for (auto c : alese) cout << c << ' ';
        cout << '\\n';
    }
}
`,
    complexity: [
      "Pentru p tipuri și K monede efectiv selectate, sortarea costă O(p log p), scanarea tipurilor O(p), iar alegerile O(K). Timpul total este O(p log p+p+K), scris frecvent O(p log p+K) pentru p cel puțin 2. Aceeași evaluare se aplică și când strategia eșuează: K numără atunci numai monedele alese înaintea blocajului.",
      "Lista tipurilor ocupă O(p), iar rezultatul explicit O(K), deci memoria totală pentru date și soluție este O(p+K). Dacă ne interesează numai numărul de monede, folosim câtul și restul împărțirii la fiecare valoare, eliminând bucla pe exemplare. După sortare, această variantă parcurge O(p) tipuri și poate memora doar cantitățile; nu trebuie atribuit însă acest timp programului care construiește explicit toate cele K monede."
    ],
    pitfalls: [
      "Nu confunda o reprezentare validă cu una minimă. Verificarea sumei confirmă doar fezabilitatea, iar contraexemplul 1,3,4 pentru 6 infirmă optimalitatea generală.",
      "Nu concluziona că suma este imposibilă când rămâne rest nenul. Greedy poate rata o combinație care ar necesita schimbarea unei alegeri deja făcute.",
      "Nu accepta moneda zero: condiția buclei ar rămâne adevărată fără scăderea restului. Valorile negative distrug și ele argumentul de terminare.",
      "Nu folosi o singură dată fiecare tip. O asemenea implementare ar impune artificial stoc unu și ar rezolva un model diferit.",
      "Nu testa doar sume egale cu valori disponibile. Acestea ascund ușor defectele strategiei; testează și suma zero, tipuri prea mari și exemple necanonice."
    ],
    variations: [
      "Pentru valori 1,b,b² și așa mai departe, cu b întreg cel puțin 2, gruparea a b monede egale într-una superioară justifică reprezentarea Greedy minimă.",
      "Cu stocuri limitate, fiecare alegere reduce și disponibilitatea unui tip. Programarea dinamică trebuie adaptată; formula pentru stoc nelimitat nu se copiază mecanic.",
      "Pentru un sistem arbitrar, DP pe sume calculează minimul exact și poate reconstrui monedele. Este utilă când S permite alocarea unui tablou de lungime S+1."
    ],
    exercises: [
      {
        "q": "Ce produce Greedy pentru valorile 1,5,10 și suma 18?",
        "a": "Alege 10,5,1,1,1: cinci monede. Pentru aceste valori rezultatul este minim; cu o monedă de 10, restul 8 cere cel puțin patru monede."
      },
      {
        "q": "Dă un eșec Greedy pentru valorile 3 și 4, deși există soluție.",
        "a": "S=6: se alege 4 și rămâne 2. Reprezentarea 3+3 ar folosi două monede, dar strategia nu revine asupra primei decizii."
      },
      {
        "q": "Care este soluția pentru S=0, indiferent de tipurile pozitive?",
        "a": "Lista vidă, cu zero monede. Nu este necesară nicio alegere; valoarea optimă a obiectivului este zero."
      }
    ],
    faq: [
      {
        "q": "Este suficient ca cel mai mare divizor comun al valorilor să dividă suma?",
        "a": "Nu pentru orice sumă nenegativă. Valorile 4 și 6 au divizor comun 2, însă suma 2 nu se poate forma. Condiția este necesară, nu suficientă."
      },
      {
        "q": "De ce este necesară o demonstrație dacă toate testele au trecut?",
        "a": "Testele acoperă doar un număr finit de situații. O afirmație despre toate sumele cere un argument matematic sau o caracterizare demonstrată a sistemului."
      },
      {
        "q": "Cum verific invariantul în timpul depanării?",
        "a": "După fiecare alegere poți verifica suma monedelor selectate plus restul. Recalcularea sumei servește depanării, dar poate încetini programul dacă este făcută repetat."
      }
    ],
  },
  "activities": {
    intro: [
      "Avem n activități care solicită aceeași resursă: o sală, un laborator sau un singur procesor. Fiecare activitate are un început s și un final f, cu s<f, iar obiectivul este să alegem cât mai multe activități fără suprapuneri. Toate au aceeași importanță, indiferent de durată. Nu căutăm ocuparea maximă a sălii în minute și nici profitul maxim. Precizarea funcției obiectiv este primul pas, deoarece probleme cu aceleași intervale pot necesita algoritmi complet diferiți.",
      "Convenția simulatorului permite ca o activitate să înceapă exact când alta se termină. Putem interpreta intervalele ca fiind semiînchise, [s,f), astfel încât capătul final nu intră în conflict cu începutul următor. Fiecare element își păstrează identificatorul original chiar după sortare. Această separare dintre poziția curentă și identitatea datelor este importantă la reconstruirea soluției: utilizatorul dorește activitățile din enunț, nu indicii lor accidentali dintr-un tablou reordonat.",
      "Alegerea Greedy corectă este activitatea compatibilă care se termină cel mai devreme. Ea lasă liber un interval viitor cel puțin la fel de mare ca orice altă primă alegere. Spre deosebire de schimbarea monedelor arbitrare, aici există un argument de schimb care demonstrează optimalitatea. Problema este un exemplu fundamental pentru clasele X–XI: implementarea este scurtă, însă justificarea explică de ce un criteriu aparent simplu rezolvă exact problema, în timp ce alte criterii intuitive pot eșua."
    ],
    steps: [
      "Citim perechile început, final și atașăm fiecăreia ID-ul din intrare, numerotat de la 1. Verificăm început<final. Excluderea duratelor nule evită ambiguități de modelare care ar necesita convenții suplimentare. Momentele pot fi negative: algoritmul compară capete, nu presupune că programul începe la ora zero.",
      "Sortăm după final crescător. Pentru rezultate reproductibile, la egalitate ordonăm după început, apoi după ID. Aceste criterii secundare nu schimbă numărul maxim de activități, dar stabilesc ce soluție afișăm atunci când există mai multe optime.",
      "Pornim cu soluția vidă și fără un ultim final definit. Acceptăm prima activitate din ordine, dacă există. În program folosim explicit absența unei alegeri, în loc de a inițializa ultimul final cu zero, ceea ce ar respinge greșit intervalele situate înainte de zero.",
      "Pentru fiecare activitate următoare verificăm început≥ultim_final. Dacă este adevărat, adăugăm ID-ul și actualizăm ultim_final cu finalul ei. Altfel o respingem definitiv. Invariantul este că lista aleasă conține numai activități compatibile, în ordine cronologică, iar ultim_final descrie exact ultima activitate acceptată.",
      "Demonstrăm alegerea sigură prin schimb. Luăm o soluție optimă și prima ei activitate a. Dacă g este activitatea cu final minim, avem final(g)≤final(a). Înlocuind a cu g, toate activitățile ulterioare rămân compatibile, deci numărul nu scade. Există astfel o soluție optimă care începe cu alegerea Greedy.",
      "Aplicăm același argument subproblemei formate din activitățile care încep după finalul ales. Prin repetare, fiecare alegere poate fi inclusă într-o soluție optimă. La terminare, obținem nu doar o soluție maximală, la care nu mai putem adăuga ceva, ci una de cardinal maxim, adică având cel mai mare număr posibil de activități."
    ],
    example: {
      "input": "n=6; ID 1:(0,3), 2:(1,2), 3:(2,4), 4:(3,5), 5:(4,6), 6:(6,7)",
      "trace": [
        "Inițial: alese=[], ultim_final=nedefinit.",
        "După sortare: ID-uri=[2,1,3,4,5,6], finale=[2,3,4,5,6,7].",
        "ID=2, s=1, f=2: prima alegere; alese=[2], ultim_final=2.",
        "ID=1, s=0, f=3: 0<2; respinsă, ultim_final=2.",
        "ID=3, s=2, f=4: 2≥2; alese=[2,3], ultim_final=4.",
        "ID=4, s=3, f=5: 3<4; respinsă, alese=[2,3].",
        "ID=5, s=4, f=6: 4≥4; alese=[2,3,5], ultim_final=6.",
        "ID=6, s=6, f=7: 6≥6; alese=[2,3,5,6], ultim_final=7."
      ],
      "result": "Sunt selectate activitățile 2,3,5,6, adică intervalele [1,2), [2,4), [4,6), [6,7). Numărul maxim este 4; egalitatea dintre un final și începutul următor este permisă."
    },
    python: `import sys

def main():
    date = list(map(int, sys.stdin.buffer.read().split()))
    if not date:
        raise ValueError("Lipsește n")
    n = date[0]
    if n < 0 or len(date) != 1 + 2 * n:
        raise ValueError("Număr incorect de intervale")
    activitati = []
    for i in range(n):
        s, f = date[1 + 2 * i:3 + 2 * i]
        if s >= f:
            raise ValueError("Durata trebuie să fie pozitivă")
        activitati.append((f, s, i + 1))
    activitati.sort()
    alese = []
    ultim_final = None
    # Acceptăm și începutul egal cu finalul precedent.
    for f, s, ident in activitati:
        if ultim_final is None or s >= ultim_final:
            alese.append(ident)
            ultim_final = f
    print(len(alese))
    print(*alese)

if __name__ == "__main__":
    main()
`,
    cpp: `#include <algorithm>
#include <iostream>
#include <tuple>
#include <vector>
using namespace std;
int main() {
    int n;
    if (!(cin >> n) || n < 0) return 1;
    vector<tuple<long long, long long, int>> activitati;
    for (int i = 1; i <= n; ++i) {
        long long s, f;
        if (!(cin >> s >> f) || s >= f) return 1;
        activitati.emplace_back(f, s, i);
    }
    sort(activitati.begin(), activitati.end());
    vector<int> alese;
    long long ultim_final = 0;
    bool exista = false;
    // Indicatorul permite și momente negative.
    for (auto [f, s, id] : activitati) {
        if (!exista || s >= ultim_final) {
            alese.push_back(id);
            ultim_final = f;
            exista = true;
        }
    }
    cout << alese.size() << '\\n';
    for (int id : alese) cout << id << ' ';
    cout << '\\n';
}
`,
    complexity: [
      "Sortarea celor n activități necesită O(n log n) timp în cazul general. După sortare, fiecare interval este examinat exact o dată și executăm doar comparații, eventual o adăugare în rezultat și o actualizare. Scanarea este O(n), deci timpul total rămâne O(n log n). Dacă intrarea este deja ordonată după final și putem folosi această garanție, etapa de selecție este liniară.",
      "Stocarea intervalelor și a identificatorilor selectați necesită O(n) memorie totală. Scanarea propriu-zisă folosește doar ultimul final și câteva variabile, deci O(1) memorie de lucru în afara datelor și rezultatului. Implementările de sortare pot avea memorie auxiliară diferită; în special, sortarea Python poate folosi O(n). Nu trebuie confundată această analiză cu memoria necesară istoricului vizual al unui simulator."
    ],
    pitfalls: [
      "Nu sorta după început. Intervalul [0,10) poate bloca activitățile [1,2), [2,3), [3,4), deși acestea produc un rezultat mai numeros.",
      "Nu înlocui criteriul cu durata minimă. Intervalul scurt [3,5) intersectează ambele intervale compatibile [0,4) și [4,8); alegerea sa poate reduce rezultatul de la două la unu.",
      "Nu folosi început>ultim_final dacă enunțul permite egalitatea. Schimbarea operatorului respinge activități perfect compatibile și modifică problema rezolvată.",
      "Nu pierde ID-urile originale după sortare. Poziția unei activități în lista ordonată nu mai coincide, în general, cu numărul ei din intrare.",
      "Nu considera profitul maxim echivalent cu numărul maxim. O singură activitate valoroasă poate fi preferabilă mai multora ieftine, iar argumentul de schimb de aici nu conservă profitul."
    ],
    variations: [
      "În selecția ponderată, fiecare interval are un profit. După sortare, programarea dinamică compară omiterea intervalului cu includerea lui după ultimul predecesor compatibil.",
      "În problema numărului minim de săli vrem să programăm toate activitățile. Sortăm după început și urmărim finalurile sălilor într-o structură de priorități, nu eliminăm activități.",
      "Dacă între activități este obligatorie o pauză fixă d, compatibilitatea devine început≥ultim_final+d. Criteriul finalului minim rămâne potrivit, prin același argument de schimb."
    ],
    exercises: [
      {
        "q": "Ce alegem pentru (0,3),(1,2),(2,4)?",
        "a": "Activitățile a doua și a treia. Finalul 2 este cel mai mic, iar începutul 2 al ultimei activități este compatibil cu el."
      },
      {
        "q": "Câte activități alegem dacă n=0?",
        "a": "Zero. Soluția vidă este optimă; nu accesăm primul element și nu avem nevoie de o valoare numerică pentru ultimul final."
      },
      {
        "q": "Pot exista soluții optime diferite?",
        "a": "Da. Pentru [0,2) și [1,2), urmate de [2,3), oricare dintre primele două poate fi aleasă. Ambele soluții au câte două activități."
      }
    ],
    faq: [
      {
        "q": "De ce nu contează durata în criteriul principal?",
        "a": "Compatibilitatea activităților viitoare depinde de momentul eliberării resursei. Un început mai târziu sau o durată mai mică nu garantează un final mai devreme."
      },
      {
        "q": "Sunt permise momente negative?",
        "a": "Da. De exemplu, [−5,−2) și [−2,1) sunt compatibile. Absența unei alegeri inițiale trebuie reprezentată separat, nu prin presupunerea că timpul pornește de la zero."
      },
      {
        "q": "O soluție maximală este întotdeauna maximă?",
        "a": "Nu. Alegând numai [0,10), nu mai putem adăuga intervale din interiorul lui, deci soluția este maximală. Totuși, mai multe intervale scurte din interior pot forma o soluție mai numeroasă."
      }
    ],
  },
  "fraction": {
    intro: [
      "Rucsacul fracționar modelează alegerea unor cantități din produse divizibile, astfel încât valoarea transportată să fie maximă fără depășirea capacității W. Fiecare obiect are greutate strict pozitivă și valoare nenegativă, iar din el putem lua orice fracție între zero și unu. Valoarea fracției este proporțională cu greutatea luată. Exemple potrivite sunt cerealele, lichidele sau materialele omogene, unde separarea nu introduce pierderi și nu schimbă calitatea pe unitatea de masă.",
      "Diferența față de rucsacul 0/1 este decisivă: acolo un obiect se ia integral sau deloc, aici poate fi împărțit. În varianta fracționară, alegerea locală după raportul valoare/greutate este optimă. Raportul reprezintă densitatea valorică, adică valoarea unei unități de capacitate consumate. Nu alegem neapărat obiectul cel mai valoros și nici pe cel mai ușor; comparăm beneficiul obținut pentru aceeași cantitate de resursă limitată.",
      "Simulatorul păstrează pentru fiecare obiect greutatea, valoarea și ID-ul original, apoi urmărește capacitatea rămasă și fracția selectată. Articolul folosește aceeași convenție: fracția cantitate/greutate este adimensională, iar valoarea câștigată este fracție înmulțit cu valoarea obiectului. Ipotezele trebuie verificate înainte de aplicarea strategiei. Dacă produsele sunt indivizibile, au taxe fixe de deschidere sau oferă reduceri neliniare, raportul constant nu mai descrie fidel problema, iar demonstrația Greedy nu mai poate fi transferată automat."
    ],
    steps: [
      "Citim n, capacitatea W și perechile greutate, valoare. Cerem greutăți strict pozitive, capacitate și valori nenegative. În programele prezentate datele sunt numere reale finite, iar C++ folosește long double. ID-ul obiectului este poziția sa în intrare, numerotată de la 1, și este păstrat independent de sortare.",
      "Calculăm pentru fiecare obiect raportul r=valoare/greutate și sortăm descrescător după r. La egalitate folosim ID-ul crescător pentru o afișare deterministă. Două obiecte cu același raport pot fi interschimbate fără modificarea valorii obținute dintr-o aceeași greutate totală.",
      "Inițializăm capacitatea rămasă R=W și valoarea totală V=0. Pentru obiectul curent cu greutatea g alegem cantitatea q=min(g,R), apoi fracția x=q/g. Dacă R este cel puțin g, obiectul este luat integral; altfel folosim exact fracția care umple rucsacul.",
      "Actualizăm V cu q·r și R cu R−q. Memorăm ID-ul și fracția x pentru reconstruire. Invariantul este că greutatea totală selectată plus R rămâne egală cu W, iar fiecare fracție se află între zero și unu. În calcule reale, verificările numerice ale egalității trebuie făcute cu toleranță, nu prin presupunerea unei reprezentări zecimale exacte.",
      "Ne oprim când capacitatea este epuizată sau când nu mai există obiecte. Dacă greutatea tuturor obiectelor este mai mică decât W, rămâne spațiu liber și aceasta nu înseamnă eșec: capacitatea este o limită superioară, nu o obligație de umplere. Obiectele cu valoare zero pot fi luate sau omise fără modificarea obiectivului.",
      "Justificăm optimalitatea prin schimb de cantități. Dacă o soluție folosește greutate dintr-un obiect cu raport mic, dar lasă disponibilă greutate dintr-unul cu raport mai mare, înlocuim o cantitate δ din primul cu aceeași cantitate din al doilea. Greutatea nu crește, iar valoarea crește cu δ ori diferența rapoartelor. Repetarea schimburilor produce ordinea Greedy, deci există o soluție optimă de această formă."
    ],
    example: {
      "input": "n=3, W=5; ID 1:(greutate=4,valoare=8), ID 2:(3,3), ID 3:(2,1)",
      "trace": [
        "Inițial: R=5, V=0, fracții=[0,0,0].",
        "Rapoarte: r1=8/4=2, r2=3/3=1, r3=1/2=0,5.",
        "După sortare: ID-uri=[1,2,3], R=5.",
        "ID=1: q=min(4,5)=4, x1=4/4=1.",
        "După ID=1: R=1, V=0+4·2=8.",
        "ID=2: q=min(3,1)=1, x2=1/3.",
        "După ID=2: R=0, V=8+1·1=9.",
        "ID=3 nu mai este folosit: x3=0, R=0, V=9."
      ],
      "result": "Valoarea maximă este 9. Luăm integral obiectul 1 și o treime din obiectul 2; greutatea totală este 4+1=5. Obiectul 3 rămâne neales deoarece are densitate valorică inferioară."
    },
    python: `import math
import sys

def main():
    date = sys.stdin.buffer.read().split()
    if len(date) < 2:
        raise ValueError("Lipsesc n și W")
    n, capacitate = int(date[0]), float(date[1])
    if n < 0 or len(date) != 2 + 2 * n or not math.isfinite(capacitate) or capacitate < 0:
        raise ValueError("Date invalide")
    obiecte = []
    for i in range(n):
        g, v = map(float, date[2 + 2 * i:4 + 2 * i])
        if not math.isfinite(g) or not math.isfinite(v) or g <= 0 or v < 0:
            raise ValueError("Greutate sau valoare invalidă")
        r = v / g
        if not math.isfinite(r):
            raise ValueError("Raport în afara domeniului numeric")
        obiecte.append((r, i + 1, g))
    obiecte.sort(key=lambda x: (-x[0], x[1]))
    rest, total = capacitate, 0.0
    alese = []
    # Cantitatea poate reprezenta doar o parte din obiect.
    for raport, ident, greutate in obiecte:
        if rest <= 0:
            break
        cantitate = min(greutate, rest)
        alese.append((ident, cantitate / greutate))
        total += cantitate * raport
        rest -= cantitate
    print(f"Valoare: {total:.6f}")
    for ident, fractie in alese:
        print(ident, f"{fractie:.6f}")

if __name__ == "__main__":
    main()
`,
    cpp: `#include <algorithm>
#include <cmath>
#include <iomanip>
#include <iostream>
#include <vector>
using namespace std;
struct Obiect { long double raport, greutate; int id; };
int main() {
    int n; long double capacitate;
    if (!(cin >> n >> capacitate) || n < 0 || !isfinite(capacitate) || capacitate < 0) return 1;
    vector<Obiect> obiecte;
    for (int i = 1; i <= n; ++i) {
        long double g, v;
        if (!(cin >> g >> v) || !isfinite(g) || !isfinite(v) || g <= 0 || v < 0) return 1;
        long double r = v / g;
        if (!isfinite(r)) return 1;
        obiecte.push_back({r, g, i});
    }
    sort(obiecte.begin(), obiecte.end(), [](const Obiect& a, const Obiect& b) {
        if (a.raport != b.raport) return a.raport > b.raport;
        return a.id < b.id;
    });
    vector<pair<int, long double>> alese;
    long double rest = capacitate, total = 0;
    // Memorăm fracția în raport cu greutatea inițială.
    for (auto o : obiecte) {
        if (rest <= 0) break;
        long double q = min(o.greutate, rest);
        alese.push_back({o.id, q / o.greutate});
        total += q * o.raport;
        rest -= q;
    }
    cout << fixed << setprecision(6) << "Valoare: " << total << '\\n';
    for (auto [id, fractie] : alese) cout << id << ' ' << fractie << '\\n';
}
`,
    complexity: [
      "Calcularea rapoartelor necesită O(n) operații, sortarea O(n log n), iar selecția examinează cel mult n obiecte. Timpul total este O(n log n), presupunând operații aritmetice de cost constant pe tipurile numerice folosite. Capacitatea W nu apare ca factor în acest timp: nu parcurgem toate valorile întregi până la W, cum s-ar întâmpla într-o programare dinamică pe capacități.",
      "Datele și rezultatul ocupă O(n) memorie. În ordinea Greedy, cel mult un obiect este luat strict fracționar: după prima cantitate mai mică decât greutatea disponibilă, capacitatea devine zero. Această proprietate descrie soluția construită, nu toate soluțiile optime posibile; la rapoarte egale pot exista și soluții optime cu mai multe fracții. Scanarea folosește O(1) variabile suplimentare, fără lista rezultatului și memoria sortării."
    ],
    pitfalls: [
      "Nu calcula raportul prin împărțire întreagă. Valorile 5/2 și 4/2 trebuie diferențiate ca 2,5 și 2; trunchierea poate produce o ordine greșită.",
      "Nu confunda fracția cu greutatea luată. Dacă luăm o unitate dintr-un obiect de greutate trei, fracția este 1/3, nu 1.",
      "Nu adăuga valoarea integrală pentru un obiect parțial. Contribuția corectă este valoare·fracție, echivalent cu raport·cantitate.",
      "Nu aplica strategia direct rucsacului 0/1. Pentru W=3 și obiectele (2,4),(3,5), raportul preferă primul, dar alegerea integrală optimă este al doilea.",
      "Nu rotunji rapoartele înainte de sortare. Rotunjirea destinată afișării poate inversa priorități apropiate; păstrează precizia internă și formatează numai rezultatul."
    ],
    variations: [
      "Rucsacul 0/1 cere decizii indivizibile și se poate aborda prin DP pentru capacități întregi moderate. Argumentul schimbului unei cantități δ nu mai este disponibil.",
      "Pentru date întregi, compararea rapoartelor se poate face prin produse în cruce. Trebuie ales un tip suficient de larg pentru a evita depășirea capacității numerice.",
      "Dacă valorile pot fi negative și umplerea nu este obligatorie, obiectele cu valoare negativă trebuie omise. Programele de aici restrâng explicit intrarea la valori nenegative."
    ],
    exercises: [
      {
        "q": "Pentru W=5 și obiectele (4,8),(3,3), care este rezultatul?",
        "a": "Luăm primul integral și o treime din al doilea. Valoarea este 8+1=9, iar capacitatea este utilizată integral."
      },
      {
        "q": "Ce se întâmplă pentru W=0?",
        "a": "Nu alegem nimic și obținem valoarea zero. Programul se oprește înainte de a introduce vreun obiect în rezultat."
      },
      {
        "q": "Ce alegem pentru W=10 și unicul obiect (3,12)?",
        "a": "Luăm obiectul integral, obținem valoarea 12 și lăsăm capacitate 7 nefolosită. Nu există exemplare suplimentare ale aceluiași obiect."
      }
    ],
    faq: [
      {
        "q": "Fiecare obiect poate fi folosit de mai multe ori?",
        "a": "Nu. Putem lua cel mult greutatea sa disponibilă, adică fracția unu. Divizibilitatea nu înseamnă stoc nelimitat."
      },
      {
        "q": "De ce este sigur să umplem cu obiectul cu raport maxim?",
        "a": "Orice unitate de greutate atribuită unui raport inferior poate fi înlocuită cu una disponibilă la raportul maxim, fără pierdere de valoare."
      },
      {
        "q": "Rezultatul zecimal afișat este exact?",
        "a": "Nu neapărat. O fracție precum 1/3 nu are reprezentare zecimală finită. Șase zecimale reprezintă o aproximare pentru afișare; demonstrația matematică lucrează cu valori exacte."
      }
    ],
  },
  "comparecoins": {
    intro: [
      "Compararea Greedy cu programarea dinamică pentru schimbarea monedelor clarifică diferența dintre o strategie rapidă și un algoritm exact. Datele sunt o sumă întreagă nenegativă S și p valori strict pozitive, fiecare disponibilă în număr nelimitat. Ambele metode urmăresc același obiectiv: numărul minim de monede care însumează exact S. Pentru o comparație corectă nu schimbăm stocurile, valorile sau criteriul de optimizare între cele două execuții.",
      "Greedy folosește moneda maximă care încape în rest și nu revine asupra deciziilor. Programarea dinamică rezolvă toate sumele de la zero până la S, analizând fiecare posibilă ultimă monedă. Această explorare nu enumeră separat toate permutările monedelor; combină rezultate optime deja calculate pentru subprobleme. Deși efectuează mai multe operații, DP oferă garanția optimalității și poate certifica imposibilitatea atunci când nicio combinație nu formează suma cerută.",
      "Simulatorul urmărește pașii Greedy, iar la final prezintă tabelul DP și optimul. Nu trebuie interpretat ca două execuții sincronizate la nivel de instrucțiune: o alegere Greedy și o actualizare DP nu reprezintă aceeași unitate de lucru. Scopul pedagogic este observarea rezultatului și a informațiilor păstrate de fiecare metodă. Greedy reține o singură direcție de construcție, pe când DP păstrează răspunsuri pentru toate sumele intermediare, evitând să piardă alternative care devin importante ulterior."
    ],
    steps: [
      "Construim mai întâi rezultatul Greedy prin sortare descrescătoare și alegeri repetate. Memorăm monedele selectate și restul final. Dacă restul este nenul, rezultatul trebuie etichetat ca eșec al strategiei, nu ca dovadă că problema nu are soluție. Numărul monedelor unei soluții incomplete nu se compară cu un optim valid.",
      "Definim dp[s] ca numărul minim de monede necesare pentru suma exactă s. Inițial dp[0]=0, iar celelalte stări sunt inaccesibile. Folosim santinela INF=S+1: cu valori întregi pozitive, o reprezentare a unei sume cel mult S nu poate avea mai mult de S monede.",
      "Parcurgem s crescător de la 1 la S. Pentru fiecare valoare c≤s, dacă dp[s−c] este accesibil, testăm candidatul dp[s−c]+1. Păstrăm minimul și valoarea c care l-a produs. Starea s−c are indice strict mai mic, deci a fost deja rezolvată; moneda zero ar distruge tocmai această dependență strictă.",
      "Corectitudinea rezultă analizând ultima monedă a unei reprezentări optime. Dacă aceasta are valoarea c, restul s−c trebuie reprezentat optim: altfel l-am înlocui cu o reprezentare mai scurtă și am îmbunătăți soluția inițială. Recurența examinează toate valorile posibile ale lui c, deci nu poate omite ultima monedă a optimului.",
      "Dacă dp[S] rămâne INF, declarăm suma imposibilă. Altfel reconstruim pornind de la t=S: extragem ultima[t], o adăugăm în rezultat și efectuăm t=t−ultima[t]. La fiecare pas t scade strict, iar după dp[S] pași ajungem la zero. În caz de egalitate păstrăm primul candidat găsit, fără a afecta minimul.",
      "Comparăm separat fezabilitatea și calitatea. Dacă Greedy reușește și numărul lui coincide cu dp[S], este optim pentru acea instanță. Dacă folosește mai multe monede sau eșuează deși DP găsește soluție, avem un contraexemplu. Egalitatea pe o singură sumă nu demonstrează că sistemul monetar este canonic pentru toate sumele."
    ],
    example: {
      "input": "p=3, S=6; valori: 1 3 4",
      "trace": [
        "Inițial Greedy: rest=6, alese=[]; DP: dp[0]=0, celelalte INF=7.",
        "Greedy alege 4: rest=2, alese=[4].",
        "Greedy alege 1: rest=1, alese=[4,1].",
        "Greedy alege 1: rest=0, alese=[4,1,1], număr=3.",
        "DP, s=1: prin c=1 obținem dp[1]=1, ultima[1]=1.",
        "DP, s=2: prin c=1 obținem dp[2]=2, ultima[2]=1.",
        "DP, s=3: prin c=3 obținem dp[3]=1, ultima[3]=3.",
        "DP, s=4: prin c=4 obținem dp[4]=1, ultima[4]=4.",
        "DP, s=5: minimul este dp[5]=2, de exemplu 4+1.",
        "DP, s=6: prin c=3 obținem dp[3]+1=2, ultima[6]=3.",
        "Reconstrucție: t=6→3→0, monede=[3,3]; dp=[0,1,2,1,1,2,2]."
      ],
      "result": "Greedy utilizează 3 monede, iar DP certifică optimul de 2 monede. Diferența de o monedă este o diferență de calitate a soluției, nu o măsură a timpului de execuție."
    },
    python: `import sys

def main():
    date = list(map(int, sys.stdin.buffer.read().split()))
    if len(date) < 2:
        raise ValueError("Lipsesc p și S")
    p, suma = date[:2]
    monede = date[2:]
    if p < 0 or len(monede) != p or suma < 0 or any(c <= 0 for c in monede):
        raise ValueError("Date invalide")
    rest, greedy = suma, []
    for c in sorted(monede, reverse=True):
        while rest >= c:
            greedy.append(c)
            rest -= c
    if rest:
        print("Greedy: eșec; rest =", rest)
    else:
        print("Greedy:", len(greedy), greedy)
    inf = suma + 1
    dp = [inf] * (suma + 1)
    ultima = [-1] * (suma + 1)
    dp[0] = 0
    # Fiecare tranziție adaugă ultima monedă a reprezentării.
    for s in range(1, suma + 1):
        for c in monede:
            if c <= s and dp[s - c] != inf and dp[s - c] + 1 < dp[s]:
                dp[s] = dp[s - c] + 1
                ultima[s] = c
    print("Tabel DP:", " ".join("INF" if x == inf else str(x) for x in dp))
    if dp[suma] == inf:
        print("DP: imposibil")
    else:
        t, optim = suma, []
        while t > 0:
            optim.append(ultima[t])
            t -= ultima[t]
        print("DP:", dp[suma], optim)

if __name__ == "__main__":
    main()
`,
    cpp: `#include <algorithm>
#include <functional>
#include <iostream>
#include <limits>
#include <vector>
using namespace std;
int main() {
    int p, S;
    if (!(cin >> p >> S) || p < 0 || S < 0 || S == numeric_limits<int>::max()) return 1;
    vector<int> monede(p);
    for (int &c : monede) if (!(cin >> c) || c <= 0) return 1;
    auto ord = monede;
    sort(ord.begin(), ord.end(), greater<int>());
    int rest = S;
    vector<int> greedy;
    for (int c : ord) while (rest >= c) {
        greedy.push_back(c); rest -= c;
    }
    if (rest) cout << "Greedy: eșec; rest = " << rest << '\\n';
    else {
        cout << "Greedy: " << greedy.size() << " : ";
        for (int c : greedy) cout << c << ' ';
        cout << '\\n';
    }
    int INF = S + 1;
    vector<int> dp(static_cast<size_t>(S) + 1, INF), ultima(static_cast<size_t>(S) + 1, -1);
    dp[0] = 0;
    // Sumele precedente sunt rezolvate înaintea sumei curente.
    for (int s = 1; s <= S; ++s) for (int c : monede)
        if (c <= s && dp[s-c] != INF && dp[s-c] + 1 < dp[s]) {
            dp[s] = dp[s-c] + 1; ultima[s] = c;
        }
    cout << "Tabel DP: ";
    for (int x : dp) {
        if (x == INF) cout << "INF "; else cout << x << ' ';
    }
    cout << '\\n';
    if (dp[S] == INF) cout << "DP: imposibil\\n";
    else {
        cout << "DP: " << dp[S] << " : ";
        for (int t = S; t > 0; t -= ultima[t]) cout << ultima[t] << ' ';
        cout << '\\n';
    }
}
`,
    complexity: [
      "DP parcurge S sume și, pentru fiecare, toate cele p tipuri: timpul tranzițiilor este O(S·p). Inițializarea și afișarea tabloului costă O(S), iar citirea tipurilor O(p), deci o formulă care acoperă inclusiv p=0 este O(S·p+S+p). Tablourile dp și ultima ocupă O(S) memorie; reconstrucția necesită O(L) timp, unde L=dp[S]≤S pentru o sumă accesibilă.",
      "Greedy costă O(p log p+p+K), cu K monede explicit selectate, și folosește O(p+K) memorie cu datele și rezultatul. Programul comparativ cumulează costurile celor două metode. DP este pseudo-polinomială: depinde de valoarea numerică S, nu doar de numărul de cifre care o reprezintă. Pentru sume foarte mari, un tablou de S+1 celule poate fi nepractic, chiar dacă suma încape comod într-un tip întreg."
    ],
    pitfalls: [
      "Nu inițializa toate stările DP cu zero. Zero înseamnă o reprezentare fără monede și este corect numai pentru suma zero; celelalte stări trebuie marcate inaccesibile.",
      "Nu aduna unu la o santinelă infinită fără verificare. Cu anumite reprezentări ale infinitului poate apărea depășire numerică sau un rezultat fals accesibil.",
      "Nu folosi dp[s−1]+1 indiferent de tipuri. Tranziția este permisă numai dacă există moneda aleasă, iar indicele trebuie să fie s−c pentru acea valoare c.",
      "Nu reconstrui dintr-o stare imposibilă. Un predecesor nemodificat nu descrie o monedă reală și poate produce indici invalizi sau bucle fără terminare.",
      "Nu deduce viteza din numărul pașilor grafici. Simulatorul prezintă concepte; o comparație de performanță reală cere aceleași date, implementări controlate și măsurarea timpului."
    ],
    variations: [
      "Pentru a număra combinațiile de monede, nu minimul lor, starea și recurența se schimbă. Ordinea buclelor devine importantă pentru a nu număra separat permutările aceleiași combinații.",
      "Pentru stoc limitat trebuie urmărit consumul fiecărui tip sau folosită o transformare adecvată. Refolosirea nelimitată a unei monede ar produce soluții interzise.",
      "Împărțirea valorilor și a sumei prin cel mai mare divizor comun poate reduce tabloul DP când suma este divizibilă cu acesta. Dacă nu este, imposibilitatea este imediată."
    ],
    exercises: [
      {
        "q": "Compară metodele pentru valorile 3,4 și S=6.",
        "a": "Greedy alege 4 și rămâne cu rest 2. DP găsește 3+3, deci două monede. Avem un eșec de fezabilitate al strategiei, nu al problemei."
      },
      {
        "q": "Ce obținem pentru valorile 2,4 și S=3?",
        "a": "Ambele metode nu găsesc reprezentare, iar DP certifică imposibilitatea. Orice sumă de valori pare este pară, deci 3 nu poate fi obținut."
      },
      {
        "q": "Pentru 1,3,4 și S=5, egalitatea rezultatelor demonstrează canonicitatea?",
        "a": "Nu. Ambele folosesc două monede, 4+1, însă la suma 6 Greedy folosește trei monede, iar optimul folosește două."
      }
    ],
    faq: [
      {
        "q": "Este necesară moneda 1 pentru DP?",
        "a": "Nu. Unele stări pot rămâne inaccesibile, iar recurența le tratează explicit. Moneda 1 garantează accesibilitatea tuturor sumelor, nu corectitudinea algoritmului."
      },
      {
        "q": "De ce putem folosi aceeași valoare de mai multe ori în DP?",
        "a": "Starea dp[s−c] poate conține deja moneda c. Adăugarea încă unui exemplar este permisă de ipoteza stocului nelimitat."
      },
      {
        "q": "Cum testăm sistematic o implementare Greedy?",
        "a": "Pentru un prag moderat calculăm DP și comparăm fiecare sumă cu Greedy. Orice diferență este un contraexemplu valid, dar absența diferențelor până la prag nu este singură o demonstrație universală."
      }
    ],
  },
};
