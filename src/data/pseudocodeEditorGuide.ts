// Exemplele și ghidul din pagina /pseudocod/editor. Testele rulează fiecare exemplu.

export const editorExamples = [
  { title: "Suma 1..n", about: "Structura pentru și un acumulator inițializat cu 0.", input: "10", output: "Suma este 55",
    code: `// Suma numerelor de la 1 la n
citeste n
suma <- 0
pentru i <- 1, n executa
  suma <- suma + i
sfarsit pentru
scrie "Suma este", suma` },
  { title: "Maximul din n valori", about: "Maximul pornește de la prima valoare citită, deci merge și pentru numere negative.", input: "4\n-7\n-2\n-9\n-5", output: "-2",
    code: `citeste n
citeste x
maxim <- x
pentru i <- 2, n executa
  citeste x
  daca x > maxim atunci
    maxim <- x
  sfarsit daca
sfarsit pentru
scrie maxim` },
  { title: "Suma cifrelor", about: "n mod 10 ia ultima cifră, iar n div 10 o elimină.", input: "9045", output: "18",
    code: `citeste n
s <- 0
cat timp n <> 0 executa
  s <- s + n mod 10
  n <- n div 10
sfarsit cat timp
scrie s` },
  { title: "Palindrom", about: "Numărul inițial este copiat, deoarece bucla îl transformă pe n în 0.", input: "4554", output: "DA",
    code: `citeste n
copie <- n
ogl <- 0
cat timp n <> 0 executa
  ogl <- ogl * 10 + n mod 10
  n <- n div 10
sfarsit cat timp
daca copie = ogl atunci
  scrie "DA"
altfel
  scrie "NU"
sfarsit daca` },
  { title: "Număr prim", about: "Căutăm un divizor numai până la radicalul lui n.", input: "97", output: "prim",
    code: `citeste n
prim <- 1
daca n < 2 atunci
  prim <- 0
sfarsit daca
d <- 2
cat timp d * d <= n si prim = 1 executa
  daca n mod d = 0 atunci
    prim <- 0
  sfarsit daca
  d <- d + 1
sfarsit cat timp
daca prim = 1 atunci
  scrie "prim"
altfel
  scrie "nu este prim"
sfarsit daca` },
  { title: "CMMDC", about: "Algoritmul lui Euclid cu împărțiri repetate.", input: "48\n18", output: "6",
    code: `citeste a, b
cat timp b <> 0 executa
  r <- a mod b
  a <- b
  b <- r
sfarsit cat timp
scrie a` },
  { title: "Validarea datelor", about: "Structura repetă cere valoarea din nou până când este corectă.", input: "15\n0\n8", output: "Nota acceptată: 8",
    code: `repeta
  citeste nota
pana cand nota >= 1 si nota <= 10
scrie "Nota acceptată:", nota` },
];

export const editorSyntax = {
  statements: [
    ["citeste a, b", "Citește valori și le păstrează în variabile, în ordinea scrisă."],
    ["scrie \"Total:\", s", "Afișează texte și valori pe un rând. Virgula din program devine spațiu."],
    ["x <- x + 1", "Calculează expresia din dreapta și păstrează rezultatul în variabila din stânga."],
    ["daca c atunci\n  ...\naltfel\n  ...\nsfarsit daca", "Execută o singură ramură. Partea cu altfel poate lipsi."],
    ["cat timp c executa\n  ...\nsfarsit cat timp", "Verifică întâi condiția, apoi execută corpul. Se oprește când condiția este falsă."],
    ["pentru i <- 1, n executa\n  ...\nsfarsit pentru", "Contorul trece prin toate valorile, cu pasul 1. Ambele limite sunt incluse."],
    ["pentru i <- 10, 1, -3 executa", "A treia valoare este pasul. Aici i ia valorile 10, 7, 4, 1."],
    ["repeta\n  ...\npana cand c", "Execută corpul, apoi verifică. Se oprește când condiția este adevărată."],
    ["// text", "Comentariu: este ignorat la executare."],
  ],
  operators: [
    ["+  -  *", "adunare, scădere, înmulțire", "2 * a + b"],
    ["/", "împărțire reală", "7 / 2 este 3.5"],
    ["div", "câtul împărțirii întregi", "7 div 2 este 3"],
    ["mod", "restul împărțirii întregi", "7 mod 2 este 1"],
    ["[x]", "partea întreagă", "[7 / 2] este 3"],
    ["rad(x)", "rădăcina pătrată", "rad(49) este 7"],
    ["=  <>  <  <=  >  >=", "comparații", "x <> 0"],
    ["si  sau  nu", "operatori logici", "x >= 1 si x <= 10"],
  ],
  visual: `citeste n
s <- 0
pentru i <- 1, n executa
| daca i mod 2 = 0 atunci
| | s <- s + i
| |[]
|[]
scrie s`,
};

export const editorMessages = [
  ["Nu mai sunt date de intrare disponibile", "Algoritmul citește mai multe valori decât ai scris.", "Pune fiecare valoare pe linia ei și numără instrucțiunile citeste."],
  ["Buclă infinită detectată", "Condiția nu se schimbă în 10 000 de repetări.", "Verifică dacă variabila din condiție este modificată în corpul buclei."],
  ["Nu pot evalua condiția", "O variabilă nu are valoare sau lipsește un operator.", "Inițializează variabilele și verifică parantezele."],
];

export const editorFaq = [
  { q: "Pseudocodul meu trebuie scris exact așa?", a: "Nu. La școală există mai multe notații acceptate. Aceasta este forma pe care o înțelege editorul. Urmează notația cerută de profesor sau de enunț." },
  { q: "Pot folosi vectori?", a: "Da, cu notația v[i]. Atribuie valori elementelor, de exemplu v[1] <- 5, apoi folosește-le în expresii. În citire folosește întâi o variabilă simplă: citeste x, apoi v[i] <- x." },
  { q: "Cum scriu numere cu zecimale?", a: "Cu punct, nu cu virgulă: 3.5. Virgula separă valori diferite." },
  { q: "Se salvează algoritmul?", a: "Nu. Dacă închizi sau reîncarci pagina, textul se pierde. Copiază-l într-un fișier dacă vrei să îl păstrezi." },
  { q: "Care este diferența față de simulator?", a: "Editorul arată numai rezultatul final. Simulatorul execută câte o instrucțiune și arată valorile variabilelor după fiecare pas." },
];
