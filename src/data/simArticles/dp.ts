import type { SimArticle } from "./types";

export const articles: Record<string, SimArticle> = {
 "stairs": {
  "intro": [
   "Problema scărilor cere numărul secvențelor de pași prin care ajungem de la nivelul zero la treapta n, dacă fiecare pas urcă exact una sau două trepte. Ordinea pașilor contează: pentru trei trepte, secvențele 1,2 și 2,1 sunt diferite, chiar dacă folosesc aceleași lungimi. Nu căutăm drumul cel mai scurt și nici numărul posibilităților de a împărți un număr fără ordine. Această precizare schimbă atât răspunsul, cât și interpretarea tabelului.",
   "Enumerarea tuturor urcărilor prin backtracking este firească pentru valori mici. Totuși, foarte multe ramuri ajung la aceeași întrebare: câte continuări există pentru un anumit număr de trepte rămase? Programarea dinamică elimină repetarea acestor calcule. În loc să păstrăm fiecare traseu, memorăm câte trasee duc la fiecare nivel. Tabelul simulatorului reprezintă aceste numere, nu pașii unei singure persoane și nici un traseu ales arbitrar.",
   "Exemplul este potrivit pentru începutul studiului programării dinamice deoarece separă clar starea, baza și tranziția. În problemele de liceu, aceeași structură apare la deplasări pe poziții, alcătuirea unor șiruri și pavări cu piese mici. Relația seamănă cu Fibonacci, dar inițializarea este diferită. Pentru a evita învățarea mecanică, vom deduce fiecare termen din semnificația lui, inclusiv cazul aparent neobișnuit în care scara nu are nicio treaptă."
  ],
  "steps": [
   "Definim dp[i] drept numărul modurilor de a ajunge exact la treapta i, pornind de la zero. Cuvântul „exact” exclude secvențele care depășesc destinația. Toate stările folosesc aceleași reguli, astfel încât răspunsul final va fi chiar dp[n], fără o transformare suplimentară.",
   "Stabilim dp[0]=1: există o singură secvență vidă, care nu execută niciun pas. Dacă n este cel puțin unu, avem dp[1]=1, corespunzător pasului de lungime unu. Valoarea de la zero este un element neutru pentru construcție, nu afirmația că persoana a urcat deja o treaptă.",
   "Împărțim urcările până la i în două clase după ultimul pas. Dacă acesta are lungimea unu, înainte eram la i−1. Dacă are lungimea doi, înainte eram la i−2. Clasele sunt disjuncte deoarece o secvență nu poate avea simultan două ultime lungimi diferite. Împreună acoperă toate posibilitățile admise.",
   "Obținem dp[i]=dp[i−1]+dp[i−2] pentru i≥2 și completăm tabelul crescător. Corectitudinea se justifică inductiv: bazele sunt adevărate, iar când calculăm i, numerele pentru ambele poziții precedente sunt deja corecte. Adăugarea ultimului pas stabilește o corespondență între soluțiile mici și cele numărate acum.",
   "Afișăm dp[n]. Implementarea de mai jos păstrează întregul vector pentru apropierea de simulator. Pentru verificare manuală, urmărim după fiecare iterație indicele i, cele două valori citite și suma scrisă. O celulă încă necalculată nu trebuie confundată cu o stare care are zero soluții."
  ],
  "example": {
   "input": "n=6; intrare standard: 6",
   "trace": [
    "n=6; se alocă dp[0..6].",
    "dp[0]=1; secvența vidă este baza.",
    "dp[1]=1; singura urcare este [1].",
    "i=2: dp[0]=1, dp[1]=1, dp[2]=2.",
    "i=3: dp[1]=1, dp[2]=2, dp[3]=3.",
    "i=4: dp[2]=2, dp[3]=3, dp[4]=5.",
    "i=5: dp[3]=3, dp[4]=5, dp[5]=8.",
    "i=6: dp[4]=5, dp[5]=8, dp[6]=13."
   ],
   "result": "Există 13 urcări distincte. De exemplu, [2,2,2] și [1,1,1,1,1,1] sunt două dintre ele; programul afișează numai numărul total."
  },
  "python": "# Citim un număr nenegativ de trepte.\nn = int(input())\ndp = [0] * (n + 1)\ndp[0] = 1\nif n >= 1:\n    dp[1] = 1\n# Fiecare urcare se încheie cu un pas de unu sau doi.\nfor i in range(2, n + 1):\n    dp[i] = dp[i - 1] + dp[i - 2]\nprint(dp[n])\n",
  "cpp": "#include <iostream>\n#include <vector>\n#include <boost/multiprecision/cpp_int.hpp>\nusing namespace std;\nusing boost::multiprecision::cpp_int;\nint main() {\n    int n; cin >> n;\n    vector<cpp_int> dp(n + 1);\n    dp[0] = 1;\n    if (n >= 1) dp[1] = 1;\n    // Numărăm separat cele două ultime lungimi posibile.\n    for (int i = 2; i <= n; ++i)\n        dp[i] = dp[i - 1] + dp[i - 2];\n    cout << dp[n] << '\\n';\n}\n",
  "complexity": [
   "Sunt n+1 stări, iar fiecare stare nouă necesită două citiri și o adunare. În modelul uzual în care operațiile aritmetice au cost constant, timpul este O(n), iar vectorul ocupă O(n) celule. Nu există o buclă ascunsă peste toate urcările; tocmai aceasta este diferența față de enumerare.",
   "Dacă dorim numai răspunsul, două variabile sunt suficiente, deci memoria auxiliară devine O(1) numere. Pentru rezultate exacte foarte mari, aceste numere nu au însă dimensiune constantă: numărul biților crește liniar cu n. Python și tipul cpp_int folosit aici evită depășirea, dar adunările devin mai costisitoare; analiza O(n) presupune explicit modelul aritmetic simplificat."
  ],
  "pitfalls": [
   "Nu inițializa dp[0] cu zero. Atunci calculul pentru două trepte ar pierde urcarea formată dintr-un singur pas de doi, iar toate valorile următoare ar fi greșite.",
   "Nu împărți rezultatul la doi pentru a identifica secvențele inversate. Ordinea pașilor este parte din soluție, iar unele secvențe sunt chiar identice cu inversarea lor.",
   "Nu accesa dp[1] atunci când n=0 și vectorul are o singură celulă. Condiția din implementare tratează separat acest caz de frontieră.",
   "Nu confunda numărul urcărilor cu numărul minim de pași. Pentru șase trepte minimul este trei pași, dar numărul urcărilor este treisprezece.",
   "Nu folosi automat un întreg pe 32 de biți pentru rezultate mari. O relație simplă poate produce valori care depășesc rapid reprezentarea aleasă."
  ],
  "variations": [
   "Dacă sunt permise lungimile 1,2,3, împărțim soluțiile în trei clase și adunăm trei stări precedente. Pentru indicii negativi contribuția este zero.",
   "Dacă anumite trepte sunt interzise, dp[i] devine zero pe acele poziții. Trebuie precizat dacă interdicția privește aterizarea sau și trecerea peste o treaptă.",
   "Dacă cerem exact k pași, starea primește încă o dimensiune: dp[i][k]. Numărul treptelor nu mai descrie singur întreaga informație relevantă.",
   "Pentru răspuns modulo M, reducem fiecare adunare modulo M. Demonstrația combinatorică rămâne aceeași; se schimbă doar reprezentarea valorilor."
  ],
  "exercises": [
   {
    "q": "Câte urcări există pentru n=4?",
    "a": "Cinci: 1111, 112, 121, 211 și 22. Clasificarea după ultimul pas dă trei plus două."
   },
   {
    "q": "Ce rezultat are n=0 și de ce?",
    "a": "Rezultatul este 1, corespunzător secvenței vide. Aceasta permite extinderea corectă printr-un prim pas."
   },
   {
    "q": "Pentru n=5, câte urcări se termină cu doi?",
    "a": "Sunt dp[3]=3: oricărei urcări până la trei îi adăugăm un pas de doi."
   }
  ],
  "faq": [
   {
    "q": "De ce putem aduna cele două numere?",
    "a": "Clasele definite prin ultimul pas nu se suprapun și acoperă toate urcările. Fără aceste două proprietăți, simpla adunare nu ar fi justificată."
   },
   {
    "q": "Este acesta chiar șirul Fibonacci?",
    "a": "Cu F[0]=0 și F[1]=1, avem dp[n]=F[n+1]. Relația este aceeași, dar bazele deplasează indicii."
   },
   {
    "q": "Putem afla și toate urcările din tabel?",
    "a": "Tabelul păstrează numere, nu liste. Putem enumera ulterior ramurile compatibile, însă timpul va depinde de numărul urcărilor afișate."
   }
  ]
 },
 "fib": {
  "intro": [
   "Șirul Fibonacci este definit prin F[0]=0, F[1]=1 și regula potrivit căreia fiecare termen următor este suma celor doi precedenți. Cerința de aici este calcularea unui singur termen F[n], nu generarea tuturor descompunerilor lui n și nici găsirea unei aproximări zecimale. Indexarea de la zero face parte din enunț și trebuie păstrată în exemple, cod și răspunsuri.",
   "O implementare recursivă directă pare să copieze perfect definiția matematică. Totuși, pentru F[6] ea calculează F[4] atât prin F[5], cât și direct, iar suprapunerile continuă în profunzime. Programarea dinamică observă că aceeași întrebare are întotdeauna același răspuns. Memorând termenii și calculându-i în ordine, înlocuim un arbore mare de apeluri cu un șir de stări distincte.",
   "În pregătirea pentru bacalaureat și olimpiade, Fibonacci este mai ales un model pentru analiza dependențelor și alegerea cazurilor de bază. Poate descrie anumite populații idealizate sau structuri combinatorice, dar nu trebuie confundat cu o predicție biologică realistă. Simulatorul evidențiază o singură celulă nouă la fiecare pas; acest lucru arată că o stare este rezolvată o singură dată, nu că termenii mari ar avea neapărat reprezentări numerice mici."
  ],
  "steps": [
   "Definim dp[i]=F[i]. Spre deosebire de alte probleme, aici starea reproduce direct obiectul matematic cerut. Nu încercăm să interpretăm dp[i] ca un optim sau ca o sumă de valori alese. Această disciplină previne importarea accidentală a inițializării de la problema scărilor.",
   "Alocăm n+1 poziții, stabilim dp[0]=0 și, numai dacă există poziția unu, dp[1]=1. Cele două baze sunt necesare deoarece recurența are ordinul doi. Pentru n=0 programul trebuie să se oprească firesc cu răspunsul zero, fără să citească sau să scrie în afara vectorului.",
   "Parcurgem indicii i de la doi la n. Înaintea fiecărei iterații, toate valorile dp[0],...,dp[i−1] sunt corecte. Scriem dp[i]=dp[i−1]+dp[i−2]. Această proprietate este invariantul buclei: ea este adevărată înainte de prima iterație și rămâne adevărată după fiecare atribuire.",
   "Justificăm rezultatul prin inducție matematică. Bazele coincid cu definiția, iar ipoteza inductivă garantează că cei doi termeni folosiți sunt exact cei doriți. Relația de definiție produce atunci termenul corect la i. La final, invariantul acoperă indicele n, deci dp[n] este răspunsul cerut.",
   "Separăm calculul de afișare. Programul afișează numai F[n], deși vectorul păstrează și termenii intermediari pentru studiu. Dacă am folosi două variabile, am calcula întâi suma într-o variabilă temporară și abia apoi am deplasa perechea, ca să nu distrugem prematur o valoare necesară."
  ],
  "example": {
   "input": "n=7; intrare standard: 7",
   "trace": [
    "n=7; dp[0]=0 și dp[1]=1.",
    "i=2: dp[1]=1, dp[0]=0, dp[2]=1.",
    "i=3: dp[2]=1, dp[1]=1, dp[3]=2.",
    "i=4: dp[3]=2, dp[2]=1, dp[4]=3.",
    "i=5: dp[4]=3, dp[3]=2, dp[5]=5.",
    "i=6: dp[5]=5, dp[4]=3, dp[6]=8.",
    "i=7: dp[6]=8, dp[5]=5, dp[7]=13.",
    "La ieșire: n=7, răspuns=dp[7]=13."
   ],
   "result": "Al șaptelea termen în convenția F[0]=0 este 13. Vectorul complet este [0,1,1,2,3,5,8,13]."
  },
  "python": "# Construim termenii în ordinea dependențelor.\nn = int(input())\ndp = [0] * (n + 1)\nif n >= 1:\n    dp[1] = 1\nfor i in range(2, n + 1):\n    dp[i] = dp[i - 1] + dp[i - 2]\n# Afișăm termenul, nu indicele său.\nprint(dp[n])\n",
  "cpp": "#include <iostream>\n#include <vector>\n#include <boost/multiprecision/cpp_int.hpp>\nusing namespace std;\nusing boost::multiprecision::cpp_int;\nint main() {\n    int n; cin >> n;\n    vector<cpp_int> dp(n + 1);\n    if (n >= 1) dp[1] = 1;\n    // Bazele rămân valabile inclusiv pentru n egal cu zero.\n    for (int i = 2; i <= n; ++i)\n        dp[i] = dp[i - 1] + dp[i - 2];\n    cout << dp[n] << '\\n';\n}\n",
  "complexity": [
   "Calculăm n−1 termeni noi pentru n≥2, fiecare printr-o adunare. În modelul aritmetic de cost constant, timpul este O(n), iar memoria este O(n) numere. Recursivitatea fără memorare are, în schimb, un număr exponențial de apeluri deoarece rezolvă repetat aceleași subprobleme. Adâncimea stivei sale este liniară, nu exponențială.",
   "Două variabile reduc memoria la O(1) numere dacă nu păstrăm istoricul. Pentru rezultate exacte, F[n] are Θ(n) biți; vectorul complet folosește Θ(n²) biți, iar adunările succesive au în total O(n²) cost în modelul uzual pe biți. Python și cpp_int asigură precizia necesară, dar nu transformă numerele arbitrar de mari în obiecte de dimensiune constantă."
  ],
  "pitfalls": [
   "Nu porni de la F[0]=1. Aceasta este baza numărării urcărilor pe scări, nu convenția Fibonacci folosită aici; rezultatele ar fi deplasate.",
   "Nu considera două atribuiri succesive asupra aceleiași perechi ca fiind simultane. După modificarea primei variabile, a doua expresie poate citi deja o valoare nouă.",
   "Nu folosi recursivitate simplă pentru indici mari doar fiindcă definiția este recursivă. Forma matematică nu impune o anumită strategie de implementare.",
   "Nu calcula exact prin formula cu radicali și rotunjire pentru indici arbitrari. Erorile reprezentării în virgulă mobilă pot schimba întregul obținut.",
   "Nu presupune că long long rezolvă orice limită. Pentru convenția aceasta, F[93] depășește maximul întregului semnat uzual pe 64 de biți."
  ],
  "variations": [
   "Memoizarea păstrează funcția recursivă, dar salvează rezultatul fiecărui indice. Se obține timp liniar, cu un cost suplimentar pentru apeluri și stivă.",
   "Exponențierea matricei de tranziție permite calcularea unui termen cu O(log n) operații aritmetice. Este utilă atunci când indicele este foarte mare.",
   "Metoda dublării rapide calculează perechi de termeni folosind identități pentru indici pari și impari. Numărul etapelor devine logaritmic, fără a elimina costul numerelor mari.",
   "Pentru ultima cifră sau un rest modulo M, efectuăm fiecare adunare modulo M. Nu este necesar să construim întâi întregul exact uriaș."
  ],
  "exercises": [
   {
    "q": "Care sunt F[0], F[1] și F[2]?",
    "a": "Valorile sunt 0,1,1. Al treilea număr din enumerare are indicele doi, deoarece indexarea începe la zero."
   },
   {
    "q": "Cât este F[8] dacă F[6]=8 și F[7]=13?",
    "a": "F[8]=21, prin adunarea celor doi termeni precedenți. Nu înmulțim termenul anterior cu o constantă."
   },
   {
    "q": "Care este ultima cifră a lui F[10]?",
    "a": "F[10]=55, deci cifra este 5. Același rezultat se obține păstrând numai resturile modulo zece."
   }
  ],
  "faq": [
   {
    "q": "De ce este nevoie de două baze?",
    "a": "O relație care citește cei doi termeni anteriori nu poate produce singură începutul șirului. Bazele fixează șirul dintre toate șirurile cu aceeași recurență."
   },
   {
    "q": "Trebuie să memorez întregul vector?",
    "a": "Nu pentru un singur termen. Vectorul este util pentru explicarea dependențelor sau pentru mai multe întrebări despre indici deja calculați."
   },
   {
    "q": "Fibonacci și scările au aceleași valori?",
    "a": "Nu la același indice: numărul urcărilor pentru n trepte este F[n+1]. Relația comună nu înseamnă inițializări identice."
   }
  ]
 },
 "nonadj": {
  "intro": [
   "Avem un vector de valori și dorim să alegem anumite poziții astfel încât suma valorilor selectate să fie maximă, fără două poziții consecutive. Restricția privește indicii, nu diferența dintre valori. Putem alege prima și a treia poziție chiar dacă au valori egale. În această versiune, alegerea vidă este permisă și are suma zero, aspect esențial atunci când apar numere negative.",
   "O interpretare este planificarea unor zile de lucru: fiecare zi aduce un câștig, dar după o zi lucrată trebuie să existe cel puțin o zi liberă. Alegerea locală a celui mai mare câștig disponibil nu garantează optimul, fiindcă o zi foarte profitabilă poate bloca două zile ale căror câștiguri însumate sunt mai bune. Programarea dinamică compară sistematic includerea și excluderea ultimei poziții din fiecare prefix.",
   "Simulatorul folosește dp[i] pentru primele i elemente, deși vectorul de intrare începe la indicele zero. Astfel, ultimul element al prefixului este a[i−1]. Această diferență trebuie înțeleasă înainte de scrierea recurenței. Metoda este un exemplu simplu de optimizare pe un lanț și apare în selecții cu incompatibilități locale, planificări cu pauze și probleme despre mulțimi independente într-un graf de tip drum."
  ],
  "steps": [
   "Definim dp[i] ca suma maximă admisă folosind numai primele i elemente. Nu impunem ca ultimul element să fie ales. Această libertate permite compararea corectă a soluțiilor și explică de ce răspunsul nu trebuie să conțină neapărat ultima poziție a vectorului.",
   "Inițializăm dp[0]=0. Dacă există un element, dp[1]=max(0,a[0]): putem fie să îl alegem, fie să nu alegem nimic. Aceste baze tratează corect vectorul gol și valorile negative, fără artificii ulterioare care să repare un rezultat greșit.",
   "Pentru un prefix de lungime i≥2, examinăm soluțiile care nu includ a[i−1]. Ele folosesc exclusiv primele i−1 elemente, deci cea mai bună sumă este dp[i−1]. Această opțiune păstrează toate alegerile anterioare și nu adaugă nicio restricție nouă.",
   "Dacă includem a[i−1], trebuie să excludem poziția imediat precedentă. Restul poate fi orice selecție optimă din primele i−2 elemente, deci obținem dp[i−2]+a[i−1]. Nu este nevoie să știm dacă poziția i−3 a fost aleasă: prefixul permis se termină suficient de departe.",
   "Scriem dp[i]=max(dp[i−1],dp[i−2]+a[i−1]) și avansăm crescător. Orice soluție este într-una dintre cele două categorii, iar înlocuirea prefixului ei cu un prefix optim nu strică validitatea. Aceasta justifică recurența și, prin inducție după lungimea prefixului, corectitudinea întregului algoritm.",
   "Afișăm dp[n]. Pentru reconstrucție, pornim de la n: dacă valoarea coincide cu dp[i−1], putem exclude ultimul element; altfel îl alegem și coborâm la i−2. La egalitate pot exista mai multe răspunsuri corecte, deci o regulă consecventă este suficientă dacă nu se cere o departajare specială."
  ],
  "example": {
   "input": "n=6; a=[4,7,3,9,-2,5]; intrare: 6 urmat de 4 7 3 9 -2 5",
   "trace": [
    "dp[0]=0; nu avem elemente.",
    "dp[1]=max(0,4)=4.",
    "i=2: exclude=4, include=0+7=7, dp[2]=7.",
    "i=3: exclude=7, include=4+3=7, dp[3]=7.",
    "i=4: exclude=7, include=7+9=16, dp[4]=16.",
    "i=5: exclude=16, include=7-2=5, dp[5]=16.",
    "i=6: exclude=16, include=16+5=21, dp[6]=21.",
    "Reconstrucție: i=6 alegem 5; i=4 alegem 9; i=2 alegem 7."
   ],
   "result": "Suma maximă este 21, prin valorile 7,9,5 de pe pozițiile 2,4,6 numerotate de la unu. Nicio pereche de poziții alese nu este consecutivă."
  },
  "python": "import sys\n# Intrare: n, apoi cele n valori, separate prin spații.\ndata = list(map(int, sys.stdin.buffer.read().split()))\nn = data[0]\na = data[1:1 + n]\ndp = [0] * (n + 1)\nif n:\n    dp[1] = max(0, a[0])\nfor i in range(2, n + 1):\n    # Alegerea ultimului element interzice vecinul său.\n    dp[i] = max(dp[i - 1], dp[i - 2] + a[i - 1])\nprint(dp[n])\n",
  "cpp": "#include <algorithm>\n#include <iostream>\n#include <vector>\n#include <boost/multiprecision/cpp_int.hpp>\nusing namespace std;\nusing boost::multiprecision::cpp_int;\nint main() {\n    int n; cin >> n;\n    vector<cpp_int> a(n), dp(n + 1);\n    for (auto &x : a) cin >> x;\n    if (n) dp[1] = a[0] > 0 ? a[0] : cpp_int(0);\n    for (int i = 2; i <= n; ++i) {\n        // Separăm candidatul pentru a compara două întregi exacte.\n        cpp_int take = dp[i - 2] + a[i - 1];\n        dp[i] = max(dp[i - 1], take);\n    }\n    cout << dp[n] << '\\n';\n}\n",
  "complexity": [
   "Sunt n+1 stări și exact două opțiuni pentru fiecare stare neinițială. Timpul este O(n), incluzând citirea datelor, iar tabelul ocupă O(n) numere. Nu enumerăm toate submulțimile și nici nu verificăm fiecare selecție posibilă. Numărul soluțiilor fezabile poate fi mare, dar valoarea optimă a unui prefix se rezumă într-o singură celulă.",
   "Memoria de calcul poate scădea la O(1) numere păstrând numai ultimele două optime, dacă nu avem nevoie de reconstrucție; vectorul de intrare poate fi și el procesat pe rând. Codul prezent păstrează datele și tabelul pentru claritate. Estimările presupun operații aritmetice de cost constant; la întregi foarte mari trebuie inclus și costul biților, iar tipul cpp_int evită depășirea în C++."
  ],
  "pitfalls": [
   "Nu inițializa dp[1] direct cu a[0] dacă sunt permise valori negative. Pentru un singur element negativ, selecția vidă este mai bună.",
   "Nu aduna a[i−1] la dp[i−1]. Acea stare poate include deja vecinul interzis, iar suma ar descrie o selecție nevalidă.",
   "Nu confunda poziții neconsecutive cu valori diferite. Două valori identice pot fi alese dacă indicii lor respectă restricția.",
   "Nu presupune că o valoare negativă trebuie aleasă ca să ajungi la una pozitivă ulterioară. Selecția nu este un traseu care trebuie să viziteze fiecare poziție.",
   "Nu cere o reconstrucție unică atunci când există egalități. Aceeași sumă optimă poate proveni din submulțimi diferite, toate admise de enunț."
  ],
  "variations": [
   "Dacă elementele formează un cerc, prima și ultima poziție sunt vecine. Pentru cel puțin două elemente comparăm cazurile care exclud prima, respectiv ultima poziție.",
   "Dacă trebuie aleasă cel puțin o poziție, baza și semnificația stărilor trebuie ajustate. Pentru un vector complet negativ răspunsul devine cea mai mare valoare, nu zero.",
   "Dacă între două poziții alese cerem cel puțin k poziții libere, includerea poziției curente se combină cu un prefix mai scurt, deplasat cu k+1.",
   "Dacă impunem exact p alegeri, adăugăm o dimensiune pentru numărul elementelor selectate și marcăm explicit stările imposibile."
  ],
  "exercises": [
   {
    "q": "Care este optimul pentru [5,1,5]?",
    "a": "Este 10, alegând prima și a treia poziție. Valoarea din mijloc este omisă, deci restricția este respectată."
   },
   {
    "q": "Ce obținem pentru [-4,-2,-7]?",
    "a": "Zero, prin selecția vidă. Alegerea lui −2 ar fi corectă numai într-o variantă care interzice selecția vidă."
   },
   {
    "q": "Care este optimul pentru [2,9,2,2]?",
    "a": "Este 11, alegând pozițiile 2 și 4. Ele nu sunt consecutive, deși între ele se află un singur element."
   }
  ],
  "faq": [
   {
    "q": "De ce ajunge să memorăm suma, nu selecția?",
    "a": "Pentru tranziție, prefixul se combină cu o poziție suficient de îndepărtată. Componența exactă nu mai influențează compatibilitatea; este necesară doar pentru afișarea alegerilor."
   },
   {
    "q": "Poate dp să scadă?",
    "a": "Nu. Orice selecție din primele i−1 elemente rămâne disponibilă în primele i, deci dp[i] este cel puțin dp[i−1]."
   },
   {
    "q": "Este suficient să alegem alternativ poziții pare sau impare?",
    "a": "Nu. O selecție optimă poate schimba paritatea indicilor după o pauză mai mare; recurența acoperă și aceste combinații."
   }
  ]
 },
 "coins": {
  "intro": [
   "Primim valori pozitive de monede și o sumă țintă S. Din fiecare tip avem oricâte monede, iar obiectivul este să formăm exact suma cerută folosind un număr minim de monede. Două precizări sunt decisive: stocul nu se epuizează, iar depășirea sumei nu este permisă. Unele sume pot fi imposibile, de exemplu o sumă impară când toate monedele au valori pare.",
   "Strategia care ia mereu cea mai mare monedă disponibilă pare naturală, dar nu este corectă pentru orice sistem de valori. Cu monedele 1,3,4 și suma șase, ea produce 4+1+1, în timp ce 3+3 folosește numai două monede. Programarea dinamică nu încearcă să ghicească prima alegere: compară toate posibilitățile pentru ultima monedă, utilizând răspunsuri deja calculate pentru sume mai mici.",
   "În simulator, dp[s] exprimă un minim, nu numărul modurilor de plată. Simbolul infinit indică o sumă imposibilă, nu doar o celulă încă necalculată. Distincția este importantă pentru înțelegerea tranzițiilor și pentru implementarea unei santinele sigure. Problema modelează un automat cu stoc nelimitat, dar aceeași idee apare la descompuneri de lungimi, acoperirea exactă a unei cantități și optimizări cu operații repetabile de cost unitar."
  ],
  "steps": [
   "Definim dp[s] drept numărul minim de monede necesare pentru suma exactă s. Starea nu reține ordinea monedelor deoarece obiectivul depinde numai de numărul lor și de suma totală. Răspunsul final va fi dp[S], dacă această stare este accesibilă.",
   "Inițializăm dp[0]=0: suma zero se formează fără monede. Restul celulelor primesc o santinelă INF=S+1. Aceasta este sigură pentru valori întregi strict pozitive, deoarece orice plată a unei sume cel mult S folosește cel mult S monede. Pentru S=0, răspunsul rămâne zero.",
   "Parcurgem s crescător de la unu la S. Pentru fiecare valoare c verificăm întâi c≤s, apoi accesibilitatea lui dp[s−c]. Dacă prefixul este posibil, adăugarea unei monede produce candidatul dp[s−c]+1. Păstrăm minimul dintre candidați și valoarea curentă a celulei.",
   "Justificarea pornește de la o soluție optimă pentru s și ultima ei monedă c. După eliminarea acesteia rămâne o plată pentru s−c; dacă plata rămasă nu ar fi optimă, am înlocui-o cu una mai scurtă și am îmbunătăți soluția inițială. Așadar, unul dintre candidații testați atinge optimul.",
   "Valorile pozitive asigură s−c<s, deci toate dependențele sunt calculate înaintea stării curente. Fiecare candidat construit este valid, iar argumentul anterior arată că nu pierdem soluția optimă. Dacă niciun candidat nu este accesibil, INF rămâne neschimbat și suma este într-adevăr imposibilă.",
   "La final afișăm −1 pentru imposibilitate, altfel minimul. Pentru a afișa monedele efective, am salva moneda care a îmbunătățit fiecare sumă și am scădea repetat valoarea ei pornind de la S. Programul prezent afișează numai numărul, conform obiectivului de bază."
  ],
  "example": {
   "input": "p=3, S=6, monede=[1,3,4]; intrare: 3 6 urmat de 1 3 4",
   "trace": [
    "INF=7; dp[0]=0; dp[1..6]=7.",
    "s=1: c=1 dă dp[0]+1=1; dp[1]=1.",
    "s=2: c=1 dă dp[1]+1=2; dp[2]=2.",
    "s=3: c=1 dă 3, c=3 dă 1; dp[3]=1.",
    "s=4: c=1 dă 2, c=3 dă 2, c=4 dă 1; dp[4]=1.",
    "s=5: c=1 dă 2, c=3 dă 3, c=4 dă 2; dp[5]=2.",
    "s=6: c=1 dă 3, c=3 dă 2, c=4 dă 3; dp[6]=2.",
    "Reconstrucție posibilă: s=6, c=3, s=3, c=3, s=0."
   ],
   "result": "Minimul este 2, realizat prin 3+3. Soluția 4+1+1 este validă, dar nu optimă, chiar dacă începe cu cea mai mare monedă."
  },
  "python": "import sys\n# Intrare: numărul tipurilor, suma, apoi valorile pozitive.\ndata = list(map(int, sys.stdin.buffer.read().split()))\np, S = data[:2]\ncoins = data[2:2 + p]\nINF = S + 1\ndp = [INF] * (S + 1)\ndp[0] = 0\nfor s in range(1, S + 1):\n    for c in coins:\n        # Nu extindem o sumă imposibilă.\n        if c <= s and dp[s - c] != INF:\n            dp[s] = min(dp[s], dp[s - c] + 1)\nprint(-1 if dp[S] == INF else dp[S])\n",
  "cpp": "#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int p, S; cin >> p >> S;\n    vector<int> coins(p);\n    for (int &c : coins) cin >> c;\n    const int INF = S + 1;\n    vector<int> dp(S + 1, INF);\n    dp[0] = 0;\n    for (int s = 1; s <= S; ++s)\n        for (int c : coins)\n            // Intrarea garantează valori strict pozitive.\n            if (c <= s && dp[s - c] != INF)\n                dp[s] = min(dp[s], dp[s - c] + 1);\n    cout << (dp[S] == INF ? -1 : dp[S]) << '\\n';\n}\n",
  "complexity": [
   "Pentru fiecare dintre cele S sume pozitive examinăm p tipuri de monede, deci timpul este O(S·p), la care se adaugă citirea și inițializarea. Pentru a include și cazurile S=0 sau p=0, putem scrie O(S·p+S+p). Vectorul DP ocupă O(S) memorie, iar stocarea valorilor monedelor încă O(p). Nu memorăm fiecare plată posibilă.",
   "Complexitatea este pseudo-polinomială în suma țintă: depinde de valoarea numerică S, nu doar de numărul de biți folosiți pentru a o scrie. O sumă cu puține cifre poate fi totuși prea mare pentru alocarea tabelului. Dacă salvăm ultima monedă pentru reconstrucție, folosim încă O(S) memorie, fără schimbarea ordinului asimptotic."
  ],
  "pitfalls": [
   "Nu accepta monede de valoare zero sau negativă. Ele distrug ordinea strictă a dependențelor, iar modelul problemei presupune explicit valori pozitive.",
   "Nu confunda minimizarea numărului de monede cu numărarea plăților. În a doua problemă folosim adunări, iar ordinea buclelor poate schimba ceea ce numărăm.",
   "Nu considera automat orice sumă accesibilă. Fără moneda unu există adesea goluri, care trebuie păstrate ca imposibilități în tabel.",
   "Nu aduna unu la valoarea maximă a unui tip întreg folosită drept infinit. Santinela aleasă și verificarea accesibilității evită depășirile inutile.",
   "Nu modifica stocul unei monede după utilizare. În această versiune, aceeași valoare poate fi folosită oricât; varianta cu stoc limitat cere alte stări sau tranziții."
  ],
  "variations": [
   "Cu stoc limitat pentru fiecare valoare, trebuie urmărit consumul sau procesate grupuri de monede. Recurența simplă pentru disponibilitate nelimitată nu mai este suficientă.",
   "Pentru numărul combinațiilor de plată, dp[s] are alt sens și contribuțiile se adună. Parcurgerea monedelor în exterior evită numărarea separată a ordinilor aceleiași combinații.",
   "Dacă fiecare monedă are un cost propriu de utilizare, înlocuim incrementul unu cu acel cost. Minimizăm atunci costul total, nu numărul pieselor.",
   "Un test necesar pentru accesibilitate este divizibilitatea lui S cu cel mai mare divizor comun al valorilor. Testul singur nu garantează formarea tuturor sumelor mici."
  ],
  "exercises": [
   {
    "q": "Monedele 2 și 4 pot forma suma 7?",
    "a": "Nu. Orice combinație are sumă pară, deci programul păstrează starea imposibilă și afișează −1."
   },
   {
    "q": "Care este minimul pentru monedele 2,5 și suma 10?",
    "a": "Două monede de cinci. Cinci monede de doi formează aceeași sumă, dar nu ating minimul."
   },
   {
    "q": "Ce răspuns are suma zero fără niciun tip de monedă?",
    "a": "Zero. Plata vidă este validă și nu necesită existența unei valori disponibile."
   }
  ],
  "faq": [
   {
    "q": "Trebuie sortate monedele?",
    "a": "Nu pentru corectitudinea acestei implementări. Sortarea poate permite oprirea buclei când c depășește s, dacă adaptăm codul corespunzător."
   },
   {
    "q": "Valorile duplicate schimbă răspunsul?",
    "a": "Nu schimbă minimul când stocul este nelimitat. Ele produc verificări repetate și pot fi eliminate pentru eficiență."
   },
   {
    "q": "De ce este permis să folosim din nou aceeași monedă?",
    "a": "Starea dp[s−c] poate conține deja monede de valoare c. Acest lucru este intenționat și exprimă disponibilitatea nelimitată."
   }
  ]
 },
 "paths": {
  "intro": [
   "Într-o matrice cu n linii și m coloane, numărăm traseele de la celula din stânga sus la cea din dreapta jos. La fiecare pas putem coborî o linie sau avansa o coloană spre dreapta. Nu există obstacole și nu sunt permise diagonale, reveniri spre stânga sau deplasări în sus. Dimensiunile sunt strict pozitive, iar coordonatele celulelor încep de la zero.",
   "Două trasee sunt diferite dacă succesiunile mișcărilor lor diferă. Într-o matrice cu două linii și trei coloane, fiecare traseu conține un pas în jos și doi spre dreapta, dar poziția pasului vertical poate varia. Cerem numărul traseelor, nu lungimea lor: toate au exact n+m−2 mișcări. Această observație separă problema de căutarea unui drum minim într-un labirint general.",
   "Programarea dinamică folosește faptul că orice traseu ajuns într-o celulă are un ultim pas bine determinat, venit fie de sus, fie din stânga. Simulatorul completează tabelul pe linii și însumează aceste două contribuții. Modelul apare în deplasări monotone, numărarea unor ordonări și probleme combinatorice pe grile. Deși există și o formulă cu coeficienți binomiali, tabelul este mai ușor de adaptat când regulile grilei se schimbă."
  ],
  "steps": [
   "Definim dp[i][j] ca numărul traseelor care pornesc din (0,0) și ajung exact la (i,j). Starea nu descrie numărul mișcărilor și nu reprezintă un marcaj de vizitare. Același punct poate fi atins pe multe trasee diferite, toate rezumate printr-un singur număr.",
   "Stabilim dp[0][0]=1. Există un traseu vid, care rămâne în celula de start fără mișcări. Această bază asigură propagarea numărării pe prima linie și prima coloană. Dacă matricea are o singură celulă, baza este și răspunsul final.",
   "Pentru orice altă celulă, ultimul pas vine din (i−1,j), dacă i>0, sau din (i,j−1), dacă j>0. Cele două clase sunt disjuncte: un traseu nu poate avea simultan două penultime celule diferite. Prin urmare, adunăm contribuțiile predecesorilor existenți, iar din afara matricei considerăm contribuția zero.",
   "Parcurgem liniile de sus în jos și, în fiecare linie, coloanele de la stânga la dreapta. Predecesorul de sus aparține unei linii terminate, iar cel din stânga a fost calculat în aceeași linie. Nu este necesară o coadă de explorare, deoarece ordinea calculului este deja cunoscută din direcțiile permise.",
   "Corectitudinea se demonstrează prin inducție după i+j, adică după distanța în mișcări față de start. Fiecare predecesor are această sumă mai mică exact cu unu. Dacă numerele lor sunt corecte, clasificarea după ultimul pas produce exact toate traseele până la celula curentă, fără omisiuni și fără dublări.",
   "Afișăm dp[n−1][m−1]. Prima linie și prima coloană vor conține numai valori unu, fiindcă acolo nu există alegeri de direcție. Aceste margini oferă un test rapid pentru implementare: o valoare zero sau mai mare decât unu pe margine indică o inițializare ori o tranziție incorectă."
  ],
  "example": {
   "input": "n=3, m=3; intrare standard: 3 3",
   "trace": [
    "dp[0][0]=1; acesta este startul.",
    "(i,j)=(0,1): sus=0, stânga=1, dp=1.",
    "(i,j)=(0,2): sus=0, stânga=1, dp=1.",
    "(i,j)=(1,0): sus=1, stânga=0, dp=1.",
    "(i,j)=(1,1): sus=1, stânga=1, dp=2.",
    "(i,j)=(1,2): sus=1, stânga=2, dp=3.",
    "(i,j)=(2,0): sus=1, stânga=0, dp=1.",
    "(i,j)=(2,1): sus=2, stânga=1, dp=3.",
    "(i,j)=(2,2): sus=3, stânga=3, dp=6."
   ],
   "result": "Există 6 trasee. Fiecare conține doi pași în jos și doi spre dreapta; alegerea celor două poziții verticale dintre patru explică independent rezultatul."
  },
  "python": "# Dimensiunile sunt strict pozitive; grila nu are obstacole.\nn, m = map(int, input().split())\ndp = [[0] * m for _ in range(n)]\ndp[0][0] = 1\nfor i in range(n):\n    for j in range(m):\n        if i == 0 and j == 0:\n            continue\n        # În afara matricei nu există trasee.\n        top = dp[i - 1][j] if i > 0 else 0\n        left = dp[i][j - 1] if j > 0 else 0\n        dp[i][j] = top + left\nprint(dp[n - 1][m - 1])\n",
  "cpp": "#include <iostream>\n#include <vector>\n#include <boost/multiprecision/cpp_int.hpp>\nusing namespace std;\nusing boost::multiprecision::cpp_int;\nint main() {\n    int n, m; cin >> n >> m;\n    vector<vector<cpp_int>> dp(n, vector<cpp_int>(m));\n    dp[0][0] = 1;\n    for (int i = 0; i < n; ++i)\n        for (int j = 0; j < m; ++j) {\n            if (i == 0 && j == 0) continue;\n            // Adunăm numai predecesorii existenți.\n            if (i > 0) dp[i][j] += dp[i - 1][j];\n            if (j > 0) dp[i][j] += dp[i][j - 1];\n        }\n    cout << dp[n - 1][m - 1] << '\\n';\n}\n",
  "complexity": [
   "Vizităm fiecare dintre cele n·m celule o singură dată și executăm cel mult două citiri și o adunare relevantă. Timpul este O(nm), iar tabelul complet ocupă O(nm) numere. Numărul traseelor nu influențează numărul celulelor calculate; de aceea numărarea este mult mai rapidă decât enumerarea și afișarea tuturor traseelor.",
   "Putem păstra numai o linie de lungime m: înainte de actualizare, dp[j] reprezintă contribuția de sus, iar dp[j−1] pe cea nouă din stânga. Memoria devine O(m) numere. Aceste estimări consideră aritmetica de cost constant; pentru numărare exactă, lungimea numerelor crește cu dimensiunile grilei. Implementările folosesc întregi de precizie arbitrară pentru a evita depășirea."
  ],
  "pitfalls": [
   "Nu inițializa startul cu zero. Atunci toate contribuțiile rămân zero și programul ar afirma greșit că niciun traseu nu există.",
   "Nu adăuga diagonala fără să schimbi enunțul. Un pas diagonal produce alte succesiuni de mișcări și altă problemă de numărare.",
   "Nu confunda numărul liniilor cu numărul pașilor verticali. Sunt n−1 deplasări în jos și m−1 spre dreapta, deoarece pornim deja într-o celulă.",
   "Nu folosi dp=[ [0]*m ]*n în Python. Acea construcție reutilizează aceeași listă pentru toate liniile, astfel încât o modificare afectează mai multe rânduri.",
   "Nu accesa în Python indicele −1 pentru un vecin inexistent. El indică ultima poziție a listei și poate ascunde eroarea fără o excepție."
  ],
  "variations": [
   "Cu obstacole, atribuim zero celulelor blocate și păstrăm recurența în rest. Dacă startul este blocat, baza devine zero, nu unu.",
   "Dacă permitem și mișcarea diagonală, adăugăm contribuția din (i−1,j−1). Lungimile traseelor nu mai sunt toate identice.",
   "Pentru o grilă fără obstacole, formula este C(n+m−2,n−1). Ea oferă o verificare independentă, dar calculul exact al combinațiilor trebuie și el implementat atent.",
   "Dacă permitem și întoarceri în sus sau stânga, apar cicluri. Numărul plimbărilor poate fi infinit, iar recurența aciclică de aici nu se mai aplică."
  ],
  "exercises": [
   {
    "q": "Câte trasee sunt într-o matrice 1×5?",
    "a": "Unul singur: toate cele patru mișcări sunt spre dreapta. Lipsa alegerilor explică valorile unu de pe margine."
   },
   {
    "q": "Câte trasee sunt într-o matrice 2×4?",
    "a": "Patru. Există o mișcare în jos, care poate ocupa oricare dintre cele patru poziții ale succesiunii."
   },
   {
    "q": "Se schimbă răspunsul dacă schimbăm n cu m?",
    "a": "Nu. Transpunerea grilei schimbă rolurile direcțiilor și stabilește o corespondență între trasee; de exemplu 3×4 și 4×3 au câte zece."
   }
  ],
  "faq": [
   {
    "q": "De ce nu marcăm celulele vizitate?",
    "a": "Nu explorăm un singur traseu, ci numărăm toate prefixele de traseu. Marcarea globală ar elimina contribuții valide care ajung ulterior în aceeași celulă."
   },
   {
    "q": "Un traseu poate trece de două ori prin aceeași celulă?",
    "a": "Nu cu mișcări numai în jos și dreapta. Suma coordonatelor crește strict la fiecare pas, deci revenirea este imposibilă."
   },
   {
    "q": "Putem păstra doar două linii?",
    "a": "Da, și chiar una singură. Pentru explicație folosim tabelul complet, deoarece face vizibile separat toate stările și contribuțiile lor."
   }
  ]
 },
 "maxpath": {
  "intro": [
   "Avem o matrice de valori și căutăm un traseu de la colțul din stânga sus la colțul din dreapta jos care maximizează suma celulelor vizitate. Sunt permise numai mișcări în jos și spre dreapta. Includem atât valoarea de la plecare, cât și pe cea de la sosire. Spre deosebire de numărarea traseelor, aici nu adunăm numere de posibilități, ci comparăm sume și reținem cea mai bună.",
   "Valorile pot fi negative. Robotul din interpretarea simulatorului trebuie să ajungă la destinație chiar dacă unele celule reduc punctajul; nu poate renunța la start și nu poate începe dintr-o celulă convenabilă. Prin urmare, o valoare zero folosită pentru un vecin inexistent poate crea un traseu fictiv mai avantajos decât toate traseele reale. Tratarea marginilor este parte din corectitudine, nu doar un detaliu tehnic.",
   "O alegere lacomă a vecinului cu valoarea imediată mai mare nu garantează suma finală maximă. Un vecin modest poate conduce către o regiune mult mai profitabilă. Programarea dinamică rezumă toate drumurile până la fiecare celulă prin suma optimă realizabilă acolo. Deoarece toate continuările depind numai de poziția curentă, putem abandona prefixele mai slabe fără să pierdem un răspuns optim. Aceasta este proprietatea fundamentală care justifică metoda."
  ],
  "steps": [
   "Definim dp[i][j] ca suma maximă a unui traseu valid din (0,0) până la (i,j), incluzând valoarea acestei celule. Nu permitem un traseu vid în interiorul matricei și nu folosim regula max(0,...) întâlnită în alte probleme despre subsecvențe sau submatrice.",
   "Inițializăm dp[0][0]=a[0][0]. Pe prima linie există o singură posibilitate de venire, din stânga, iar pe prima coloană numai de sus. Calculăm aceste margini prin sume cumulative, chiar dacă rezultatele lor sunt negative. Astfel, fiecare stare construită corespunde unui traseu real pornit din colț.",
   "Într-o celulă interioară avem doi predecesori. Calculăm dp[i][j]=a[i][j]+max(dp[i−1][j],dp[i][j−1]). Adăugăm valoarea curentă o singură dată, după alegerea celui mai bun prefix. Cele două variante reprezintă alternative, nu două contribuții care ar trebui însumate între ele.",
   "Parcurgem matricea pe linii. Pentru fiecare celulă, ambele stări necesare sunt deja disponibile. Demonstrația folosește inducția după suma coordonatelor: un traseu optim trebuie să aibă, până la penultima celulă, un prefix optim. Altfel, l-am înlocui cu unul mai bun și am obține o sumă finală mai mare, contradicție.",
   "Afișăm dp[n−1][m−1]. Dacă dorim traseul, pornim din destinație și alegem un predecesor care justifică egalitatea din recurență. La egalitate putem alege oricare dintre ei. Pe margini alegerea este impusă, iar după atingerea startului inversăm lista coordonatelor pentru afișare în ordinea deplasării."
  ],
  "example": {
   "input": "n=2, m=3; matricea: [-1,5,-2] / [2,-4,3]; intrare: 2 3 urmat de cele două linii",
   "trace": [
    "(0,0): a=-1, dp=-1; nu folosim un start artificial zero.",
    "(0,1): stânga=-1, a=5, dp=4.",
    "(0,2): stânga=4, a=-2, dp=2.",
    "(1,0): sus=-1, a=2, dp=1.",
    "(1,1): sus=4, stânga=1, a=-4, dp=0.",
    "(1,2): sus=2, stânga=0, a=3, dp=5.",
    "Reconstrucție: (1,2) vine din (0,2), deoarece 2>0.",
    "Continuare: (0,2)←(0,1)←(0,0); suma=-1+5-2+3=5."
   ],
   "result": "Suma maximă este 5. Traseul merge de două ori spre dreapta și apoi în jos; o valoare negativă intermediară poate aparține unui traseu optim."
  },
  "python": "import sys\n# Intrare: n, m și apoi n*m valori, inclusiv negative.\ndata = list(map(int, sys.stdin.buffer.read().split()))\nn, m = data[:2]\na = [data[2 + i*m:2 + (i+1)*m] for i in range(n)]\ndp = [[0] * m for _ in range(n)]\nfor i in range(n):\n    for j in range(m):\n        if i == 0 and j == 0:\n            dp[i][j] = a[i][j]\n        elif i == 0:\n            dp[i][j] = dp[i][j - 1] + a[i][j]\n        elif j == 0:\n            dp[i][j] = dp[i - 1][j] + a[i][j]\n        else:\n            # Comparăm doar predecesori care există.\n            dp[i][j] = a[i][j] + max(dp[i - 1][j], dp[i][j - 1])\nprint(dp[n - 1][m - 1])\n",
  "cpp": "#include <algorithm>\n#include <iostream>\n#include <vector>\n#include <boost/multiprecision/cpp_int.hpp>\nusing namespace std;\nusing boost::multiprecision::cpp_int;\nint main() {\n    int n, m; cin >> n >> m;\n    vector<vector<cpp_int>> a(n, vector<cpp_int>(m)), dp=a;\n    for (auto &row : a) for (auto &x : row) cin >> x;\n    for (int i=0; i<n; ++i) for (int j=0; j<m; ++j) {\n        // Marginile nu au doi predecesori.\n        if (i==0 && j==0) dp[i][j]=a[i][j];\n        else if (i==0) dp[i][j]=dp[i][j-1]+a[i][j];\n        else if (j==0) dp[i][j]=dp[i-1][j]+a[i][j];\n        else dp[i][j]=a[i][j]+max(dp[i-1][j],dp[i][j-1]);\n    }\n    cout << dp[n-1][m-1] << '\\n';\n}\n",
  "complexity": [
   "Timpul este O(nm), deoarece fiecare celulă este citită și procesată o singură dată, cu un număr constant de comparații și adunări. Tabelul DP ocupă O(nm) numere, la fel ca matricea de intrare. Păstrarea unui predecesor pentru fiecare celulă dublează aproximativ stocarea, dar nu schimbă ordinul complexității.",
   "Pentru valoarea optimă fără reconstrucție, putem păstra o singură linie și procesa datele în flux, obținând O(m) memorie auxiliară. Reconstrucția din tabelul complet costă O(n+m), deoarece fiecare pas micșorează o coordonată. Estimările aritmetice presupun numere cu operații de cost constant; întregii de precizie arbitrară din cod păstrează exactitatea și pentru sume care depășesc tipurile fixe."
  ],
  "pitfalls": [
   "Nu considera vecinii inexistenți egali cu zero. Pentru matricea cu o singură linie [-5,-2], rezultatul corect este −7, nu −2.",
   "Nu confunda matricea a cu tabelul dp. Prima conține punctaje locale, al doilea sume optime cumulative; compararea lor directă nu reconstruiește drumul corect.",
   "Nu aduna ambii predecesori. Un traseu intră într-o celulă printr-o singură muchie și nu poate colecta simultan ambele prefixe.",
   "Nu elimina celulele negative. Ele pot fi obligatorii sau pot permite accesul către valori pozitive mai mari, iar traseul trebuie să rămână continuu.",
   "Nu aplica alegerea vecinului imediat mai mare ca demonstrație de optimalitate. Viitorul din cele două regiuni poate avea valori foarte diferite."
  ],
  "variations": [
   "Pentru suma minimă înlocuim maximul cu minimul. Marginile și obligativitatea pornirii din colț rămân neschimbate.",
   "Cu obstacole, marcăm separat celulele inaccesibile și nu le extindem. O valoare negativă mare nu este întotdeauna o santinelă sigură fără limite cunoscute.",
   "Pentru numărul traseelor de sumă maximă, păstrăm în fiecare stare atât optimul, cât și numărul modurilor de a-l realiza; la egalitate adunăm numerele.",
   "Dacă permitem mișcări care formează cicluri, dependențele nu mai sunt aciclice. Recurența pe linii trebuie înlocuită cu un algoritm potrivit noilor restricții."
  ],
  "exercises": [
   {
    "q": "Care este optimul pentru matricea 1 5 / 2 3?",
    "a": "Nouă, pe traseul 1,5,3. Cealaltă posibilitate are suma șase, deci nu este optimă."
   },
   {
    "q": "Ce rezultat are matricea cu o singură celulă −8?",
    "a": "−8. Traseul include obligatoriu celula de start, care este și destinația; alegerea vidă nu este permisă."
   },
   {
    "q": "Pentru o singură coloană [2,−7,4], care este suma?",
    "a": "−1. Există un singur traseu și trebuie vizitate toate cele trei celule, indiferent de semnul valorilor."
   }
  ],
  "faq": [
   {
    "q": "De ce putem abandona prefixele mai slabe?",
    "a": "Din aceeași celulă, continuările disponibile sunt identice. Adăugarea aceleiași continuări nu poate transforma un prefix mai slab într-un rezultat mai bun."
   },
   {
    "q": "Este necesar să stocăm direcțiile?",
    "a": "Nu dacă păstrăm toate sumele și putem verifica recurența la reconstrucție. Direcțiile simplifică însă afișarea și departajarea egalităților."
   },
   {
    "q": "Pot exista mai multe trasee optime?",
    "a": "Da. Egalitatea dintre două sume predecesoare poate produce ramuri diferite cu același punctaj final; orice astfel de traseu este corect."
   }
  ]
 },
 "lis": {
  "intro": [
   "Un subșir se obține păstrând anumite elemente ale unui vector în ordinea lor inițială, fără obligația ca pozițiile să fie consecutive. Căutăm lungimea maximă a unui subșir strict crescător, numită frecvent LIS. Strict înseamnă că fiecare valoare aleasă este mai mare decât precedenta, nu egală. Vectorul de intrare nu se sortează, deoarece ordinea lui face parte din problemă.",
   "De exemplu, din 3,1,2,5,4 putem alege 1,2,5 sau 1,2,4, ambele de lungime trei. Nu putem alege 1,2,3,4,5, fiindcă trei apare înainte de unu. Nici nu suntem limitați la secvențe continue: între două elemente alese pot exista oricâte poziții omise. Aceste distincții sunt importante la citirea enunțurilor de liceu, unde termenii subșir și secvență pot fi folosiți neuniform și trebuie verificați prin definiție.",
   "Simulatorul prezintă metoda pătratică, potrivită pentru înțelegerea stărilor și pentru limite moderate. Ideea nu este să memorăm direct optimul fiecărui prefix, deoarece pentru prelungire contează și ultima valoare aleasă. În schimb, fixăm poziția finală a subșirului. Astfel, compatibilitatea cu un element nou poate fi verificată printr-o simplă comparație între două valori ale vectorului."
  ],
  "steps": [
   "Definim dp[i] ca lungimea maximă a unui subșir strict crescător care se termină exact pe poziția i. Această condiție nu este opțională: ea garantează că ultima valoare este a[i]. Inițial, dp[i]=1, deoarece elementul singur formează un subșir valid pentru orice poziție existentă.",
   "Parcurgem i crescător. Pentru fiecare i examinăm toate pozițiile j<i. Dacă a[j]<a[i], putem prelungi cu a[i] orice subșir optim terminat la j. Candidatul are lungimea dp[j]+1, iar dp[i] devine maximul dintre valoarea curentă și acest candidat.",
   "Dacă a[j]≥a[i], nu folosim acea poziție ca predecesor. Egalitatea este exclusă de cerința de creștere strictă, iar o valoare mai mare ar produce o scădere. Comparăm valorile a[j] și a[i], nu lungimile dp[j] și dp[i]; cele două tablouri au semnificații complet diferite.",
   "Corectitudinea rezultă privind penultimul element al unui subșir optim terminat la i. Dacă subșirul are mai mult de un element, acel penultim indice j este mai mic decât i și valoarea lui este strict mai mică. Prefixul poate fi înlocuit cu un subșir optim terminat la j, deci unul dintre candidații testați atinge optimul.",
   "După calcularea tuturor stărilor, răspunsul este maximul dp[i], nu neapărat ultima celulă. Subșirul optim se poate încheia înaintea finalului vectorului. Pentru vectorul gol, definim răspunsul zero și evităm apelarea maximului unei colecții vide fără o valoare implicită.",
   "Pentru reconstrucție, salvăm parent[i]=j atunci când îmbunătățim dp[i]. Pornim de la o poziție cu valoare maximă, urmărim părinții și inversăm elementele colectate. La egalitate nu este obligatorie schimbarea părintelui, dacă nu avem o cerință suplimentară precum subșirul lexicografic minim."
  ],
  "example": {
   "input": "n=6; a=[3,1,2,5,4,0]; intrare: 6 urmat de 3 1 2 5 4 0",
   "trace": [
    "Inițial: dp=[1,1,1,1,1,1].",
    "i=0: a[i]=3, nu există j<i, dp[0]=1.",
    "i=1: a[i]=1, 3<1 este fals, dp[1]=1.",
    "i=2: a[i]=2, j=1 permite 1<2, dp[2]=dp[1]+1=2.",
    "i=3: a[i]=5, j=0 dă 2, j=1 dă 2, j=2 dă 3; dp[3]=3.",
    "i=4: a[i]=4, j=2 dă 3, j=3 este respins deoarece 5<4 este fals; dp[4]=3.",
    "i=5: a[i]=0, toate comparațiile sunt false; dp[5]=1.",
    "Final: dp=[1,1,2,3,3,1], maxim=3, deși ultima stare este 1."
   ],
   "result": "Lungimea maximă este 3. Un subșir optim este [1,2,5], pe indicii 1,2,3 de la zero; [1,2,4] este o altă soluție corectă."
  },
  "python": "import sys\n# Intrare: n urmat de cele n valori ale vectorului.\ndata = list(map(int, sys.stdin.buffer.read().split()))\nn = data[0]\na = data[1:1 + n]\ndp = [1] * n\nfor i in range(n):\n    for j in range(i):\n        # Egalitatea nu este permisă într-un subșir strict crescător.\n        if a[j] < a[i]:\n            dp[i] = max(dp[i], dp[j] + 1)\nprint(max(dp, default=0))\n",
  "cpp": "#include <algorithm>\n#include <iostream>\n#include <vector>\n#include <boost/multiprecision/cpp_int.hpp>\nusing namespace std;\nusing boost::multiprecision::cpp_int;\nint main() {\n    int n; cin >> n;\n    vector<cpp_int> a(n);\n    for (auto &x : a) cin >> x;\n    vector<int> dp(n, 1);\n    int answer=0;\n    for (int i=0; i<n; ++i) {\n        for (int j=0; j<i; ++j)\n            if (a[j] < a[i]) dp[i]=max(dp[i],dp[j]+1);\n        // Optimul global se poate termina pe orice poziție.\n        answer=max(answer,dp[i]);\n    }\n    cout << answer << '\\n';\n}\n",
  "complexity": [
   "Pentru poziția i verificăm exact i predecesori. Numărul total de comparații este 0+1+...+(n−1)=n(n−1)/2, deci timpul este O(n²). Inițializarea și găsirea maximului sunt liniare și nu schimbă ordinul dominant. Memoria este O(n) pentru date și lungimi; părinții pentru reconstrucție ar necesita încă O(n) poziții.",
   "Există o metodă O(n log n) care păstrează cea mai mică valoare finală posibilă pentru fiecare lungime și folosește căutare binară. Ea nu este aceeași definiție de stare ca în simulator. Analiza presupune comparații de cost constant; pentru valori întregi cu foarte mulți biți trebuie inclus și costul comparării, în timp ce lungimile DP rămân cel mult n."
  ],
  "pitfalls": [
   "Nu sorta vectorul înaintea calculului. Sortarea pierde ordinea inițială și poate produce un șir crescător care nu este subșir al datelor originale.",
   "Nu înlocui < cu ≤. Pentru [2,2,2], răspunsul strict este unu, nu trei; schimbarea operatorului definește o altă problemă.",
   "Nu afișa automat dp[n−1]. Ultimul element poate fi prea mic pentru a continua vreun subșir lung, deși optimul global a fost deja atins anterior.",
   "Nu cere indici consecutivi. Aceasta ar transforma problema în găsirea celei mai lungi secvențe crescătoare continue, care are o soluție diferită și mai simplă.",
   "Nu interpreta vectorul de minime finale din metoda rapidă ca fiind întotdeauna un subșir real. Pentru reconstrucție sunt necesare legături între poziții."
  ],
  "variations": [
   "Pentru subșir nedescrescător permitem egalitatea în tranziție. În metoda rapidă se schimbă și poziția căutată binar pentru tratarea duplicatelor.",
   "Pentru subșir strict descrescător inversăm comparația dintre valori. Ordinea indicilor rămâne crescătoare, deoarece nu inversăm timpul apariției elementelor.",
   "Pentru suma maximă a unui subșir crescător, starea păstrează o sumă, iar candidatul adaugă valoarea curentă în loc de unu.",
   "Pentru numărul subșirurilor de lungime maximă, memorăm separat lungimea optimă și numărul modurilor care o ating; trebuie precizat dacă distingem pozițiile duplicate."
  ],
  "exercises": [
   {
    "q": "Care este LIS pentru [5,4,3,2]?",
    "a": "Lungimea este unu. Orice element singur este valid, dar nicio pereche în ordinea inițială nu este strict crescătoare."
   },
   {
    "q": "Care este lungimea pentru [2,2,3]?",
    "a": "Doi, printr-unul dintre elementele doi urmat de trei. Cele două valori egale nu pot fi alese consecutiv în subșirul strict."
   },
   {
    "q": "Pentru [1,4,2,3], care sunt stările?",
    "a": "dp=[1,2,2,3]. Ultima stare folosește subșirul 1,2,3, care omite valoarea patru din mijloc."
   }
  ],
  "faq": [
   {
    "q": "De ce nu ajunge optimul prefixului?",
    "a": "El nu spune cu ce valoare se termină subșirul. Un subșir mai scurt, dar terminat într-o valoare mai mică, poate fi singurul care se prelungește."
   },
   {
    "q": "Valorile negative schimbă algoritmul?",
    "a": "Nu. Comparația strictă este definită și pentru ele, iar fiecare element continuă să formeze singur un subșir de lungime unu."
   },
   {
    "q": "Rezultatul este unic?",
    "a": "Lungimea optimă este un număr unic, dar subșirurile care o realizează pot fi numeroase. Reconstrucția unui singur exemplu nu le enumeră pe toate."
   }
  ]
 },
 "knap": {
  "intro": [
   "În problema rucsacului 0/1 avem n obiecte, fiecare cu o greutate întreagă strict pozitivă și o valoare. Alegem obiecte întregi, fiecare cel mult o dată, astfel încât greutatea totală să nu depășească o capacitate W și valoarea totală să fie maximă. Putem lăsa spațiu nefolosit și putem să nu alegem nimic. Denumirea 0/1 exprimă tocmai cele două decizii pentru fiecare obiect.",
   "Nu este varianta fracționară: nu putem lua o jumătate de obiect. Prin urmare, sortarea după raportul valoare/greutate nu garantează optimul. Un obiect foarte atractiv raportat la greutate poate bloca o combinație mai valoroasă. Programarea dinamică compară includerea și excluderea fiecărui obiect pentru fiecare capacitate posibilă, fără să se bazeze pe o alegere locală ireversibilă.",
   "Simulatorul folosește un tabel ale cărui linii reprezintă numărul obiectelor disponibile, iar coloanele capacitatea maximă admisă. Această interpretare trebuie deosebită de umplerea exactă: o stare la capacitatea cinci poate folosi numai patru unități de greutate. Modelul apare în selectarea unui bagaj, a unor investiții indivizibile sau a unor sarcini cu buget limitat. Este o problemă fundamentală pentru înțelegerea dinamicii cu două dimensiuni și a optimizării memoriei."
  ],
  "steps": [
   "Definim dp[i][j] ca valoarea maximă folosind numai primele i obiecte și o greutate totală cel mult j. Numărul i este o lungime de prefix, deci obiectul curent are indicele i−1 în vectorii g și v. Nu cerem ca obiectul curent să apară în soluție.",
   "Inițializăm dp[0][j]=0 pentru orice capacitate: fără obiecte, singura alegere este cea vidă. Pentru greutăți strict pozitive, dp[i][0]=0. Inițializarea întregului tabel cu zero este corectă aici deoarece alegerea vidă este permisă pentru fiecare capacitate, chiar dacă unele valori ale obiectelor sunt negative.",
   "Prima opțiune este excluderea obiectului curent. Valoarea candidat este dp[i−1][j], deoarece putem folosi aceleași obiecte anterioare și întregul buget j. Copiem acest candidat chiar și atunci când obiectul nu încape, astfel încât optimul deja cunoscut să nu fie pierdut.",
   "Dacă g[i−1]≤j, testăm includerea. Candidatul este dp[i−1][j−g[i−1]]+v[i−1]. Citim obligatoriu linia precedentă, care nu conține încă obiectul curent. Acesta este mecanismul care împiedică reutilizarea unui obiect și face diferența față de rucsacul cu disponibilitate nelimitată.",
   "Păstrăm maximul celor două opțiuni. Orice selecție validă fie exclude, fie include obiectul curent, iar cele două cazuri acoperă toate posibilitățile. În cazul includerii, obiectele rămase formează o soluție pentru capacitatea redusă și prefixul precedent; înlocuirea ei cu un optim nu afectează validitatea. Inducția după i justifică fiecare linie.",
   "Afișăm dp[n][W]. Pentru reconstrucție coborâm prin linii: dacă valoarea este egală cu cea de pe linia precedentă, putem exclude obiectul; altfel îl alegem și reducem capacitatea. La fiecare pas scădem i, indiferent de decizie, tocmai fiindcă fiecare obiect poate apărea cel mult o dată."
  ],
  "example": {
   "input": "n=3, W=5; obiecte (greutate,valoare): (2,3),(3,5),(4,6); intrare: 3 5 și trei perechi",
   "trace": [
    "i=0: dp[0][0..5]=[0,0,0,0,0,0].",
    "i=1, j=2: exclude=0, include=dp[0][0]+3=3; dp=3.",
    "i=1: linia completă este [0,0,3,3,3,3].",
    "i=2, j=3: exclude=3, include=dp[1][0]+5=5; dp=5.",
    "i=2, j=5: exclude=3, include=dp[1][2]+5=8; dp=8.",
    "i=2: linia completă este [0,0,3,5,5,8].",
    "i=3, j=4: exclude=5, include=dp[2][0]+6=6; dp=6.",
    "i=3, j=5: exclude=8, include=dp[2][1]+6=6; dp=8.",
    "i=3: linia finală este [0,0,3,5,6,8]."
   ],
   "result": "Valoarea optimă este 8, alegând primele două obiecte. Greutatea lor totală este exact 5, dar această egalitate este o proprietate a exemplului, nu o obligație generală."
  },
  "python": "import sys\n# Intrare: n, W, apoi perechi greutate și valoare.\ndata = list(map(int, sys.stdin.buffer.read().split()))\nn, W = data[:2]\nitems = [(data[2 + 2*i], data[3 + 2*i]) for i in range(n)]\ndp = [[0] * (W + 1) for _ in range(n + 1)]\nfor i, (g, v) in enumerate(items, start=1):\n    for j in range(W + 1):\n        dp[i][j] = dp[i - 1][j]\n        if g <= j:\n            # Linia precedentă exclude reutilizarea obiectului curent.\n            dp[i][j] = max(dp[i][j], dp[i - 1][j - g] + v)\nprint(dp[n][W])\n",
  "cpp": "#include <algorithm>\n#include <iostream>\n#include <vector>\n#include <boost/multiprecision/cpp_int.hpp>\nusing namespace std;\nusing boost::multiprecision::cpp_int;\nint main() {\n    int n, W; cin >> n >> W;\n    vector<int> g(n);\n    vector<cpp_int> v(n);\n    for (int i=0; i<n; ++i) cin >> g[i] >> v[i];\n    vector<vector<cpp_int>> dp(n+1,vector<cpp_int>(W+1));\n    for (int i=1; i<=n; ++i) for (int j=0; j<=W; ++j) {\n        dp[i][j]=dp[i-1][j];\n        if (g[i-1]<=j) {\n            // Obiectul curent apare numai în candidatul nou.\n            cpp_int take=dp[i-1][j-g[i-1]]+v[i-1];\n            dp[i][j]=max(dp[i][j],take);\n        }\n    }\n    cout << dp[n][W] << '\\n';\n}\n",
  "complexity": [
   "Tabelul are (n+1)(W+1) stări și fiecare se calculează prin cel mult o adunare și o comparație. Timpul și memoria sunt O(nW) pentru dimensiuni pozitive; forma care include și capacitatea zero este O((n+1)(W+1)). Complexitatea este pseudo-polinomială, deoarece W este o valoare numerică, pe când scrierea sa în intrare necesită numai O(log W) biți.",
   "Memoria poate deveni O(W) dacă procesăm capacitățile descrescător pentru fiecare obiect. Astfel, dp[j−g] păstrează valoarea de dinaintea obiectului curent. Parcurgerea crescătoare ar permite reutilizarea sa. Codul prezent păstrează tabelul complet pentru simulator și reconstrucție; analiza presupune operații aritmetice de cost constant, iar valorile foarte mari adaugă costul reprezentării și al operațiilor pe biți."
  ],
  "pitfalls": [
   "Nu citi dp[i][j−g] în varianta bidimensională 0/1. Acea linie poate include deja obiectul curent, ceea ce ar transforma problema într-una cu reutilizare.",
   "Nu impune umplerea exactă prin inițializarea tuturor capacităților pozitive ca imposibile. Enunțul permite greutate totală mai mică decât W.",
   "Nu folosi raportul valoare/greutate ca regulă garantată pentru obiecte indivizibile. Demonstrația rucsacului fracționar presupune tocmai posibilitatea de a lua fracțiuni.",
   "Nu confunda valoarea obiectului cu greutatea sa când reduci capacitatea. Bugetul se diminuează cu greutatea, iar valoarea se adaugă în obiectiv.",
   "Nu parcurge capacitățile crescător după comprimarea la o singură linie. Direcția buclei devine parte din corectitudine și controlează de câte ori poate fi ales un obiect."
  ],
  "variations": [
   "În rucsacul nelimitat putem lua oricâte exemplare din fiecare tip. O singură linie parcursă crescător permite intenționat reutilizarea.",
   "Pentru umplere exactă, stările inițiale pozitive sunt imposibile și extindem numai stări accesibile. Răspunsul poate rămâne imposibil chiar dacă există obiecte.",
   "Dacă valorile totale sunt mici, dar W este foarte mare, putem defini stări după valoare și minimiza greutatea necesară pentru fiecare valoare realizabilă.",
   "În varianta fracționară putem împărți obiectele și folosi sortarea după raport. Este o altă problemă, cu o justificare greedy diferită de cea a dinamicii."
  ],
  "exercises": [
   {
    "q": "W=3 și un singur obiect (2,5): care este optimul?",
    "a": "Cinci. Rămâne o unitate de capacitate liberă, iar obiectul nu poate fi luat de două ori."
   },
   {
    "q": "Ce rezultat avem dacă toate greutățile depășesc W?",
    "a": "Zero, prin selecția vidă. Nu există obligația de a include un obiect sau de a umple capacitatea."
   },
   {
    "q": "W=4, obiecte (2,3),(3,4): care este optimul?",
    "a": "Patru, alegând numai al doilea obiect. Valoarea șase ar necesita două exemplare din primul și ar încălca restricția 0/1."
   }
  ],
  "faq": [
   {
    "q": "De ce sunt suficiente două opțiuni?",
    "a": "Față de obiectul curent, orice selecție fie îl conține, fie nu îl conține. După fixarea acestui fapt, restul este o subproblemă pe prefixul precedent."
   },
   {
    "q": "Pot exista valori negative?",
    "a": "Da, cu alegerea vidă permisă ele pot fi ignorate. Greutățile sunt însă presupuse strict pozitive în această prezentare și în convențiile implementării."
   },
   {
    "q": "Cum verific o implementare comprimată?",
    "a": "Compară rezultatele cu tabelul complet pe exemple mici, inclusiv un singur obiect care ar încăpea de două ori. Acest test detectează frecvent direcția greșită a buclei."
   }
  ]
 }
};
