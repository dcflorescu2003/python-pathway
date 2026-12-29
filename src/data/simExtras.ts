// Secțiuni suplimentare pentru simulatoare: figură, experimente și o problemă rezolvată.
// Rezultatele afișate sunt obținute prin executarea codului.
export interface SimExtra {
  figure: { src: string; alt: string; caption: string; width: number; height: number };
  experiments: { input: string; watch: string; result: string }[];
  problem: { title: string; statement: string; idea: string[]; code: string; output: string };
  links: { to: string; label: string }[];
}

export const simExtras: Record<string, SimExtra> = {
  "rstanga": {
    "figure": {
      "src": "/images/lectii/sim-cifre-stanga-dreapta.svg",
      "alt": "Apelurile pentru 2026, 202, 20 și 2; cifrele 2, 0, 2, 6 sunt afișate de la apelul cel mai adânc spre primul.",
      "caption": "Afișarea pornește din apelul cel mai adânc.",
      "width": 720,
      "height": 354
    },
    "experiments": [
      {
        "input": "2026",
        "watch": "Prima cifră apare abia după 4 apeluri.",
        "result": "2 0 2 6"
      },
      {
        "input": "7",
        "watch": "Un singur apel, fără revenire.",
        "result": "7"
      },
      {
        "input": "1000",
        "watch": "Zerourile se afișează și ele.",
        "result": "1 0 0 0"
      }
    ],
    "problem": {
      "title": "Scrierea în baza 2",
      "statement": "Se citește un număr natural n. Afișează reprezentarea lui în baza 2.",
      "idea": [
        "Restul împărțirii la 2 ne dă ultima cifră binară, la fel cum restul împărțirii la 10 dă ultima cifră zecimală. Avem deci aceeași problemă, cu 2 în loc de 10.",
        "Apelul stă înaintea afișării, ca în simulator. Dacă l-am muta după ea, cifrele binare ar ieși în ordine inversă."
      ],
      "code": "def binar(n):\n    if n > 1:\n        binar(n // 2)\n    print(n % 2, end=\"\")\n\nfor n in [13, 8, 0]:\n    print(n, \"-> \", end=\"\")\n    binar(n)\n    print()",
      "output": "13 -> 1101\n8 -> 1000\n0 -> 0"
    },
    "links": [
      {
        "to": "/invata/recursivitate/recursivitate-prelucrari-numerice",
        "label": "Recursivitate: prelucrări numerice"
      },
      {
        "to": "/invata/recursivitate/stiva-de-apeluri",
        "label": "Stiva de apeluri"
      }
    ]
  },
  "rdreapta": {
    "figure": {
      "src": "/images/lectii/sim-cifre-dreapta-stanga.svg",
      "alt": "Apelurile pentru 2026, 202, 20 și 2, fiecare cu cifra afișată înainte de apelul următor: 6, 2, 0, 2.",
      "caption": "Fiecare cifră este afișată înainte de apelul următor.",
      "width": 720,
      "height": 354
    },
    "experiments": [
      {
        "input": "2026",
        "watch": "Cifra apare înaintea apelului următor.",
        "result": "6 2 0 2"
      },
      {
        "input": "1000",
        "watch": "Se afișează cifre, nu numărul inversat.",
        "result": "0 0 0 1"
      },
      {
        "input": "0",
        "watch": "Cifra 0 este afișată o dată.",
        "result": "0"
      }
    ],
    "problem": {
      "title": "Până la prima cifră impară",
      "statement": "Se citește n. Afișează cifrele de la dreapta la stânga și oprește-te după prima cifră impară întâlnită.",
      "idea": [
        "Reținem ultima cifră și o afișăm. Continuăm numai dacă este pară și dacă mai există cifre.",
        "Condiția de oprire are două părți: am găsit o cifră impară sau s-a terminat numărul. Ambele se verifică înaintea apelului."
      ],
      "code": "def pana_la_impar(n):\n    c = n % 10\n    print(c, end=\" \")\n    if c % 2 == 0 and n >= 10:\n        pana_la_impar(n // 10)\n\nfor n in [53284, 2468, 17]:\n    print(n, \"-> \", end=\"\")\n    pana_la_impar(n)\n    print()",
      "output": "53284 -> 4 8 2 3 \n2468 -> 8 6 4 2 \n17 -> 7"
    },
    "links": [
      {
        "to": "/invata/recursivitate/recursivitate-prelucrari-numerice",
        "label": "Recursivitate: prelucrări numerice"
      },
      {
        "to": "/invata/recursivitate/stiva-de-apeluri",
        "label": "Stiva de apeluri"
      }
    ]
  },
  "rfact": {
    "figure": {
      "src": "/images/lectii/sim-factorial.svg",
      "alt": "Apelurile fact(4), fact(3), fact(2), fact(1) și valorile întoarse 1, 2, 6, 24.",
      "caption": "Produsele se calculează la revenire.",
      "width": 720,
      "height": 354
    },
    "experiments": [
      {
        "input": "0",
        "watch": "Cazul de bază, fără înmulțiri.",
        "result": "1"
      },
      {
        "input": "4",
        "watch": "Patru apeluri și trei înmulțiri.",
        "result": "24"
      },
      {
        "input": "12",
        "watch": "Cea mai mare valoare acceptată de simulator.",
        "result": "479001600"
      }
    ],
    "problem": {
      "title": "Câte zerouri are n! la final",
      "statement": "Se citește n. Află câte cifre de 0 sunt la sfârșitul lui n!, fără să calculezi factorialul.",
      "idea": [
        "Un zero final apare dintr-o pereche 2·5. Factorii 2 sunt mai mulți decât factorii 5, deci numărăm doar factorii 5.",
        "Multiplii lui 5 până la n sunt n // 5. Multiplii lui 25 conțin încă un 5, cei ai lui 125 încă unul. Obținem zerouri(n) = n // 5 + zerouri(n // 5)."
      ],
      "code": "from math import factorial\n\ndef zerouri(n):\n    if n < 5:\n        return 0\n    return n // 5 + zerouri(n // 5)\n\nprint(\"10! =\", factorial(10))\nfor n in [10, 25, 100]:\n    print(n, \"->\", zerouri(n))",
      "output": "10! = 3628800\n10 -> 2\n25 -> 6\n100 -> 24"
    },
    "links": [
      {
        "to": "/invata/recursivitate/cum-functioneaza-recursivitatea",
        "label": "Cum funcționează recursivitatea"
      },
      {
        "to": "/invata/recursivitate/stiva-de-apeluri",
        "label": "Stiva de apeluri"
      }
    ]
  },
  "rsuma": {
    "figure": {
      "src": "/images/lectii/sim-suma-cifrelor.svg",
      "alt": "Numărul 4096 împărțit în cifre; valorile întoarse cresc de la 0 la 4, 4, 13 și 19.",
      "caption": "Rezultatul crește la fiecare revenire.",
      "width": 720,
      "height": 300
    },
    "experiments": [
      {
        "input": "4096",
        "watch": "Urmărește valoarea r la revenire.",
        "result": "19"
      },
      {
        "input": "80",
        "watch": "Trei apeluri: 80, 8, 0.",
        "result": "8"
      },
      {
        "input": "999",
        "watch": "Cea mai mare sumă pentru trei cifre.",
        "result": "27"
      }
    ],
    "problem": {
      "title": "Cifra de control",
      "statement": "Adunăm cifrele unui număr, apoi cifrele rezultatului, până rămâne o singură cifră. Afișează toate valorile intermediare.",
      "idea": [
        "Avem două funcții recursive. Prima calculează suma cifrelor. A doua se oprește când numărul are o singură cifră, altfel se aplică sumei.",
        "Rezultatul final este legat de împărțirea la 9: un număr pozitiv are cifra de control 9 exact când este multiplu de 9."
      ],
      "code": "def suma(n):\n    if n == 0:\n        return 0\n    return n % 10 + suma(n // 10)\n\ndef control(n):\n    print(n, end=\" \")\n    if n >= 10:\n        control(suma(n))\n\nfor n in [987654, 4096, 729]:\n    control(n)\n    print()",
      "output": "987654 39 12 3 \n4096 19 10 1 \n729 18 9"
    },
    "links": [
      {
        "to": "/invata/recursivitate/recursivitate-prelucrari-numerice",
        "label": "Recursivitate: prelucrări numerice"
      },
      {
        "to": "/invata/prelucrari-numerice/cifrele-unui-numar",
        "label": "Cifrele unui număr"
      }
    ]
  },
  "rpare": {
    "figure": {
      "src": "/images/lectii/sim-suma-cifre-pare.svg",
      "alt": "Cifrele 2, 7, 3, 8; 2 și 8 sunt marcate ca pare, iar suma trece prin 2, 2, 2 și 10.",
      "caption": "Cifrele impare lasă suma neschimbată.",
      "width": 720,
      "height": 300
    },
    "experiments": [
      {
        "input": "2738",
        "watch": "Suma nu se schimbă la 7 și la 3.",
        "result": "10"
      },
      {
        "input": "1357",
        "watch": "Nicio cifră pară.",
        "result": "0"
      },
      {
        "input": "2040",
        "watch": "Zerourile sunt pare, dar nu măresc suma.",
        "result": "6"
      }
    ],
    "problem": {
      "title": "Două sume dintr-o singură parcurgere",
      "statement": "Calculează în același timp suma cifrelor pare și suma cifrelor impare.",
      "idea": [
        "Funcția poate întoarce o pereche de valori. Cazul de bază întoarce (0, 0).",
        "La revenire actualizăm o singură componentă, în funcție de paritatea cifrei. Astfel numărul este parcurs o singură dată."
      ],
      "code": "def sume(n):\n    if n == 0:\n        return 0, 0\n    pare, impare = sume(n // 10)\n    c = n % 10\n    if c % 2 == 0:\n        return pare + c, impare\n    return pare, impare + c\n\nfor n in [2738, 123456]:\n    print(n, \"->\", *sume(n))",
      "output": "2738 -> 10 10\n123456 -> 12 9"
    },
    "links": [
      {
        "to": "/invata/recursivitate/recursivitate-prelucrari-numerice",
        "label": "Recursivitate: prelucrări numerice"
      },
      {
        "to": "/invata/recursivitate/stiva-de-apeluri",
        "label": "Stiva de apeluri"
      }
    ]
  },
  "decount": {
    "figure": {
      "src": "/images/lectii/sim-numarare-pare.svg",
      "alt": "Arborele apelurilor pentru 4 7 2 9; frunzele întorc 1, 0, 1, 0, jumătățile 1 și 1, rădăcina 2.",
      "caption": "Fiecare nod adună rezultatele celor doi fii.",
      "width": 720,
      "height": 350
    },
    "experiments": [
      {
        "input": "4 7 2 9",
        "watch": "Șapte apeluri pentru patru elemente.",
        "result": "2"
      },
      {
        "input": "-4 -3 0 5 6",
        "watch": "Și 0, și numerele negative pot fi pare.",
        "result": "3"
      },
      {
        "input": "1 3 5",
        "watch": "Cinci apeluri, toate întorc 0.",
        "result": "0"
      }
    ],
    "problem": {
      "title": "Perechi vecine egale",
      "statement": "Câte poziții i au proprietatea că elementul i este egal cu elementul i + 1?",
      "idea": [
        "O pereche se poate afla în stânga, în dreapta sau chiar la mijloc, cu un element în fiecare jumătate. Primele două cazuri le rezolvă apelurile recursive.",
        "Pentru al treilea comparăm a[m] cu a[m + 1]. Când combinăm jumătăți, trebuie să ne gândim mereu ce se întâmplă la graniță."
      ],
      "code": "def vecini(a, l, r):\n    if l == r:\n        return 0\n    m = (l + r) // 2\n    total = vecini(a, l, m) + vecini(a, m + 1, r)\n    if a[m] == a[m + 1]:\n        total += 1\n    return total\n\na = [3, 3, 5, 5, 5, 2]\nprint(vecini(a, 0, len(a) - 1))",
      "output": "3"
    },
    "links": [
      {
        "to": "/invata/divide-et-impera/metoda-divide-et-impera",
        "label": "Metoda Divide et Impera"
      }
    ]
  },
  "demax": {
    "figure": {
      "src": "/images/lectii/sim-maxim-turneu.svg",
      "alt": "Turneu cu 3 8 2 5: câștigă 8 și 5, apoi 8.",
      "caption": "Maximul ca învingător al unui turneu.",
      "width": 720,
      "height": 350
    },
    "experiments": [
      {
        "input": "3 8 2 5",
        "watch": "Trei comparații între maxime.",
        "result": "8"
      },
      {
        "input": "-9 -2 -7",
        "watch": "Toate valorile sunt negative.",
        "result": "-2"
      },
      {
        "input": "5 5 5",
        "watch": "Egalitatea nu schimbă valoarea maximă.",
        "result": "5"
      }
    ],
    "problem": {
      "title": "Minimul și maximul, cu mai puține comparații",
      "statement": "Află minimul și maximul unei liste și numără comparațiile dintre elemente.",
      "idea": [
        "Separat, minimul și maximul ar cere 2(n − 1) comparații, adică 14 pentru 8 elemente.",
        "Dacă ne oprim la perechi, o singură comparație ne dă și minimul, și maximul perechii. Combinarea a două jumătăți cere încă două. Pentru 8 elemente ajung 10."
      ],
      "code": "comparatii = 0\n\ndef minmax(a, l, r):\n    global comparatii\n    if l == r:\n        return a[l], a[l]\n    if r == l + 1:\n        comparatii += 1\n        return (a[l], a[r]) if a[l] < a[r] else (a[r], a[l])\n    m = (l + r) // 2\n    min1, max1 = minmax(a, l, m)\n    min2, max2 = minmax(a, m + 1, r)\n    comparatii += 2\n    return min(min1, min2), max(max1, max2)\n\na = [3, 8, 2, 5, 9, 1, 7, 4]\nprint(*minmax(a, 0, len(a) - 1))\nprint(\"comparații:\", comparatii)",
      "output": "1 9\ncomparații: 10"
    },
    "links": [
      {
        "to": "/invata/divide-et-impera/metoda-divide-et-impera",
        "label": "Metoda Divide et Impera"
      }
    ]
  },
  "merge": {
    "figure": {
      "src": "/images/lectii/sim-merge-sort.svg",
      "alt": "Lista 7 2 5 1 se împarte până la elemente, apoi se unește în 2 7 și 1 5 și în final 1 2 5 7.",
      "caption": "Împărțire, apoi interclasare.",
      "width": 720,
      "height": 400
    },
    "experiments": [
      {
        "input": "7 2 5 1",
        "watch": "Urmărește unirea lui 2 7 cu 1 5.",
        "result": "1 2 5 7"
      },
      {
        "input": "1 2 3 4",
        "watch": "Se fac aceleași împărțiri, deși lista e sortată.",
        "result": "1 2 3 4"
      },
      {
        "input": "4 3 2 1",
        "watch": "Din nou, aceleași împărțiri.",
        "result": "1 2 3 4"
      }
    ],
    "problem": {
      "title": "Numărul de inversiuni",
      "statement": "O inversiune este o pereche de poziții i < j cu a[i] > a[j]. Câte inversiuni are o listă?",
      "idea": [
        "Două bucle imbricate ar face aproximativ n²/2 comparații. Interclasarea ne dă răspunsul din mers.",
        "Când luăm un element din dreapta înaintea celor rămase în stânga, el este mai mic decât toate acestea. Adăugăm deci numărul elementelor rămase în stânga."
      ],
      "code": "def sorteaza(a):\n    if len(a) <= 1:\n        return a, 0\n    m = len(a) // 2\n    st, inv1 = sorteaza(a[:m])\n    dr, inv2 = sorteaza(a[m:])\n    rez, i, j, inv = [], 0, 0, inv1 + inv2\n    while i < len(st) and j < len(dr):\n        if st[i] <= dr[j]:\n            rez.append(st[i])\n            i += 1\n        else:\n            rez.append(dr[j])\n            j += 1\n            inv += len(st) - i\n    return rez + st[i:] + dr[j:], inv\n\nfor a in [[7, 2, 5, 1], [1, 2, 3], [4, 3, 2, 1]]:\n    print(a, \"->\", sorteaza(a)[1])",
      "output": "[7, 2, 5, 1] -> 5\n[1, 2, 3] -> 0\n[4, 3, 2, 1] -> 6"
    },
    "links": [
      {
        "to": "/invata/divide-et-impera/sortarea-prin-interclasare",
        "label": "Sortarea prin interclasare"
      },
      {
        "to": "/invata/liste-ordonate/interclasarea-listelor-ordonate",
        "label": "Interclasarea listelor ordonate"
      }
    ]
  },
  "quick": {
    "figure": {
      "src": "/images/lectii/sim-quick-sort.svg",
      "alt": "Lista 4 1 6 3 2 5 cu pivotul 4; după partiționare, valorile mai mici sunt în stânga pivotului.",
      "caption": "Pivotul 4 ajunge pe poziția lui finală.",
      "width": 720,
      "height": 300
    },
    "experiments": [
      {
        "input": "4 1 6 3 2 5",
        "watch": "Pivotul 4 ajunge al patrulea.",
        "result": "1 2 3 4 5 6"
      },
      {
        "input": "1 2 3 4 5",
        "watch": "Fiecare partiționare separă un singur element.",
        "result": "1 2 3 4 5"
      },
      {
        "input": "3 3 3",
        "watch": "Valorile egale rămân în dreapta.",
        "result": "3 3 3"
      }
    ],
    "problem": {
      "title": "Al k-lea cel mai mic element",
      "statement": "Găsește al k-lea element în ordine crescătoare, fără să sortezi toată lista.",
      "idea": [
        "După partiționare știm poziția finală p a pivotului. Dacă p este chiar poziția căutată, am terminat.",
        "Altfel continuăm într-o singură parte: în stânga dacă poziția căutată este mai mică decât p, în dreapta dacă este mai mare. Cealaltă parte nu mai contează."
      ],
      "code": "def partitioneaza(a, l, r):\n    pivot, p = a[l], l\n    for i in range(l + 1, r + 1):\n        if a[i] < pivot:\n            p += 1\n            a[i], a[p] = a[p], a[i]\n    a[l], a[p] = a[p], a[l]\n    return p\n\ndef al_k_lea(a, k):\n    l, r = 0, len(a) - 1\n    while True:\n        p = partitioneaza(a, l, r)\n        if p == k - 1:\n            return a[p]\n        if p < k - 1:\n            l = p + 1\n        else:\n            r = p - 1\n\nprint(al_k_lea([7, 2, 9, 4, 1], 3))\nprint(al_k_lea([4, 1, 6, 3, 2, 5], 5))",
      "output": "4\n5"
    },
    "links": [
      {
        "to": "/invata/divide-et-impera/metoda-divide-et-impera",
        "label": "Metoda Divide et Impera"
      },
      {
        "to": "/invata/generare-sortare/eficienta-algoritmilor",
        "label": "Eficiența algoritmilor"
      }
    ]
  },
  "nonadj": {
    "figure": {
      "src": "/images/lectii/sim-suma-fara-vecini.svg",
      "alt": "Lista 4 7 3 9 -2 5 și tabelul dp: 0 4 7 7 16 16 21; sunt alese 7, 9 și 5.",
      "caption": "Tabelul dp și elementele alese.",
      "width": 720,
      "height": 290
    },
    "experiments": [
      {
        "input": "4 7 3 9",
        "watch": "7 și 9 au un element între ele.",
        "result": "16"
      },
      {
        "input": "5 1 1 5",
        "watch": "Între elementele alese pot fi mai multe libere.",
        "result": "10"
      },
      {
        "input": "-4 -2 -7",
        "watch": "Cel mai bine este să nu alegem nimic.",
        "result": "0"
      }
    ],
    "problem": {
      "title": "Elemente așezate pe cerc",
      "statement": "Elementele stau acum pe un cerc, deci primul și ultimul nu pot fi alese împreună. Care este suma maximă?",
      "idea": [
        "În orice alegere corectă lipsește primul element sau lipsește ultimul. Rezolvăm de două ori problema obișnuită: o dată fără primul, o dată fără ultimul.",
        "Răspunsul este maximul celor două. Pentru 6 1 2 9, pe o linie puteam lua 6 și 9. Pe cerc ele sunt vecine."
      ],
      "code": "def pe_linie(a):\n    precedent, curent = 0, 0\n    for x in a:\n        precedent, curent = curent, max(curent, precedent + x)\n    return curent\n\ndef pe_cerc(a):\n    if len(a) == 1:\n        return max(0, a[0])\n    return max(pe_linie(a[1:]), pe_linie(a[:-1]))\n\na = [6, 1, 2, 9]\nprint(\"pe linie:\", pe_linie(a))\nprint(\"pe cerc:\", pe_cerc(a))",
      "output": "pe linie: 15\npe cerc: 10"
    },
    "links": [
      {
        "to": "/invata/programare-dinamica-probleme-clasice/probleme-pe-un-vector",
        "label": "Programare dinamică pe un vector"
      },
      {
        "to": "/invata/programare-dinamica-probleme-clasice/ideea-programarii-dinamice",
        "label": "Ideea programării dinamice"
      }
    ]
  },
  "coins": {
    "figure": {
      "src": "/images/lectii/sim-numar-minim-monede.svg",
      "alt": "Tabelul dp pentru sumele 0–6 cu monedele 1, 3, 4: 0 1 2 1 1 2 2; săgeată de la 3 la 6 cu moneda 3.",
      "caption": "Suma 6 se obține din suma 3, plus încă o monedă de 3.",
      "width": 720,
      "height": 290
    },
    "experiments": [
      {
        "input": "S = 6, monede 1 3 4",
        "watch": "Tabelul alege 3 + 3, nu 4 + 1 + 1.",
        "result": "2"
      },
      {
        "input": "S = 8, monede 1 4 5",
        "watch": "Greedy ar începe cu 5.",
        "result": "2"
      },
      {
        "input": "S = 7, monede 2 4",
        "watch": "Sumele impare rămân ∞.",
        "result": "imposibil"
      }
    ],
    "problem": {
      "title": "Ce monede folosim",
      "statement": "Pe lângă numărul minim, afișează și monedele folosite.",
      "idea": [
        "Pentru fiecare sumă reținem moneda care a dat cel mai bun rezultat. Este ultima monedă a plății.",
        "La final mergem înapoi: scriem moneda reținută pentru S, scădem valoarea ei și repetăm până la 0. Costul reconstrucției este doar numărul monedelor."
      ],
      "code": "def plata(S, monede):\n    INF = S + 1\n    dp = [0] + [INF] * S\n    ultima = [0] * (S + 1)\n    for s in range(1, S + 1):\n        for c in monede:\n            if c <= s and dp[s - c] + 1 < dp[s]:\n                dp[s] = dp[s - c] + 1\n                ultima[s] = c\n    if dp[S] == INF:\n        return None\n    rez = []\n    while S > 0:\n        rez.append(ultima[S])\n        S -= ultima[S]\n    return rez\n\nprint(plata(12, [1, 6, 9]))\nprint(plata(6, [1, 3, 4]))\nprint(plata(7, [2, 4]))",
      "output": "[6, 6]\n[3, 3]\nNone"
    },
    "links": [
      {
        "to": "/invata/programare-dinamica-probleme-clasice/ideea-programarii-dinamice",
        "label": "Ideea programării dinamice"
      },
      {
        "to": "/simulatoare/greedy-vs-programare-dinamica",
        "label": "Simulator: Greedy și programare dinamică"
      }
    ]
  },
  "maxpath": {
    "figure": {
      "src": "/images/lectii/sim-drum-suma-maxima.svg",
      "alt": "Matricea 1 5 1 / 2 1 1 / 9 9 1 și tabelul dp; drumul optim 1, 2, 9, 9, 1 are suma 22.",
      "caption": "Drumul optim pornește spre 2, nu spre 5.",
      "width": 720,
      "height": 320
    },
    "experiments": [
      {
        "input": "1 5 / 2 3",
        "watch": "Două drumuri posibile: 9 și 6.",
        "result": "9"
      },
      {
        "input": "1 5 1 / 2 1 1 / 9 9 1",
        "watch": "Vecinul mai mare, 5, duce la un drum mai slab.",
        "result": "22"
      },
      {
        "input": "2 / -7 / 4",
        "watch": "Un singur drum, deci și -7 se adună.",
        "result": "-1"
      }
    ],
    "problem": {
      "title": "Afișarea drumului",
      "statement": "Afișează suma maximă și mutările drumului: D pentru dreapta, J pentru jos.",
      "idea": [
        "Tabelul conține deja tot ce ne trebuie. Pornim din colțul final și ne întrebăm din ce vecin am venit.",
        "Alegem vecinul cu valoarea dp mai mare. Pe prima linie putem veni numai din stânga, iar pe prima coloană numai de sus. Mutările se obțin invers, deci le inversăm la final."
      ],
      "code": "def drum(a):\n    n, m = len(a), len(a[0])\n    dp = [linie[:] for linie in a]\n    for i in range(n):\n        for j in range(m):\n            vecini = []\n            if i > 0:\n                vecini.append(dp[i - 1][j])\n            if j > 0:\n                vecini.append(dp[i][j - 1])\n            if vecini:\n                dp[i][j] += max(vecini)\n    i, j, mutari = n - 1, m - 1, []\n    while i > 0 or j > 0:\n        if j == 0 or (i > 0 and dp[i - 1][j] >= dp[i][j - 1]):\n            mutari.append(\"J\")\n            i -= 1\n        else:\n            mutari.append(\"D\")\n            j -= 1\n    return dp[-1][-1], \"\".join(reversed(mutari))\n\nprint(*drum([[1, 5, 1], [2, 1, 1], [9, 9, 1]]))\nprint(*drum([[-1, 5, -2], [2, -4, 3]]))",
      "output": "22 JJDD\n5 DDJ"
    },
    "links": [
      {
        "to": "/invata/programare-dinamica-probleme-clasice/drumuri-in-matrice",
        "label": "Drumuri în matrice"
      },
      {
        "to": "/simulatoare/drumuri-in-matrice",
        "label": "Simulator: numărul drumurilor în matrice"
      }
    ]
  },
  "change": {
    "figure": {
      "src": "/images/lectii/sim-greedy-monede.svg",
      "alt": "Suma 6: Greedy alege 4, 1, 1, iar soluția optimă este 3, 3.",
      "caption": "Prima alegere, 4, strică soluția cu două monede.",
      "width": 720,
      "height": 290
    },
    "experiments": [
      {
        "input": "S = 18, monede 1 5 10",
        "watch": "Aici Greedy găsește optimul.",
        "result": "10 5 1 1 1"
      },
      {
        "input": "S = 6, monede 1 3 4",
        "watch": "Trei monede, deși ajung două.",
        "result": "4 1 1"
      },
      {
        "input": "S = 6, monede 3 4",
        "watch": "După 4 rămâne 2 și nu mai putem continua.",
        "result": "eșec, rest 2"
      }
    ],
    "problem": {
      "title": "Pentru ce sume greșește Greedy",
      "statement": "Primim un set de monede care conține moneda 1. Găsește cea mai mică sumă, de cel mult 1000, pentru care Greedy folosește prea multe monede.",
      "idea": [
        "Calculăm optimul cu programare dinamică și îl comparăm cu rezultatul Greedy pentru fiecare sumă.",
        "Dacă nu găsim nicio diferență până la 1000, am verificat doar aceste sume. O demonstrație pentru toate sumele cere un argument matematic."
      ],
      "code": "def greedy(S, monede):\n    total = 0\n    for c in sorted(monede, reverse=True):\n        total += S // c\n        S %= c\n    return total\n\ndef prima_greseala(monede, limita=1000):\n    dp = [0]\n    for s in range(1, limita + 1):\n        dp.append(1 + min(dp[s - c] for c in monede if c <= s))\n        if greedy(s, monede) != dp[s]:\n            return s\n    return None\n\nfor monede in [[1, 3, 4], [1, 10, 25], [1, 5, 10, 50]]:\n    print(monede, \"->\", prima_greseala(monede))",
      "output": "[1, 3, 4] -> 6\n[1, 10, 25] -> 30\n[1, 5, 10, 50] -> None"
    },
    "links": [
      {
        "to": "/invata/greedy-divide-et-impera/metoda-greedy",
        "label": "Metoda Greedy"
      },
      {
        "to": "/simulatoare/greedy-vs-programare-dinamica",
        "label": "Simulator: Greedy și programare dinamică"
      }
    ]
  },
  "queen": {
    "figure": {
      "src": "/images/lectii/sim-n-regine.svg",
      "alt": "Tablă 4 pe 4 cu regine pe coloanele 2, 4, 1, 3.",
      "caption": "Soluția 2 4 1 3: nicio pereche pe aceeași coloană sau diagonală.",
      "width": 720,
      "height": 380
    },
    "experiments": [
      {
        "input": "n = 3",
        "watch": "Toate ramurile se blochează.",
        "result": "0 soluții"
      },
      {
        "input": "n = 4",
        "watch": "A doua soluție este oglindirea primei.",
        "result": "2 soluții"
      },
      {
        "input": "n = 6",
        "watch": "Mai puține soluții decât pentru n = 5.",
        "result": "4 soluții"
      }
    ],
    "problem": {
      "title": "Câte soluții există",
      "statement": "Pentru n de la 1 la 8, afișează numărul de soluții și numărul de regine așezate în timpul căutării.",
      "idea": [
        "Nu păstrăm soluțiile, le numărăm. Funcția întoarce câte soluții se pot obține continuând așezarea curentă.",
        "Contorul de așezări arată cât lucrează algoritmul. Pentru n = 8 sunt 8⁸ = 16 777 216 moduri de a pune câte o regină pe fiecare linie, dar backtracking-ul face mult mai puține așezări."
      ],
      "code": "asezari = 0\n\ndef numara(n, x):\n    global asezari\n    linie = len(x)\n    if linie == n:\n        return 1\n    total = 0\n    for c in range(n):\n        if all(c != x[i] and abs(c - x[i]) != linie - i for i in range(linie)):\n            asezari += 1\n            total += numara(n, x + [c])\n    return total\n\nfor n in range(1, 9):\n    asezari = 0\n    solutii = numara(n, [])\n    print(n, solutii, asezari)",
      "output": "1 1 1\n2 0 2\n3 0 5\n4 2 16\n5 10 53\n6 4 152\n7 40 551\n8 92 2056"
    },
    "links": [
      {
        "to": "/invata/backtracking-programare-dinamica/problema-reginelor",
        "label": "Problema reginelor"
      },
      {
        "to": "/invata/backtracking-programare-dinamica/metoda-backtracking",
        "label": "Metoda backtracking"
      }
    ]
  },
  "Prim": {
    "figure": {
      "src": "/images/lectii/sim-prim.svg",
      "alt": "Graf cu 5 noduri; muchiile alese sunt 1–3, 3–2, 2–4 și 4–5, cu costul total 11.",
      "caption": "Ordinea în care Prim alege muchiile, pornind din nodul 1.",
      "width": 720,
      "height": 360
    },
    "experiments": [
      {
        "input": "Graful din exemplu, start 1",
        "watch": "Muchia de cost 1 este aleasă a doua.",
        "result": "cost 11"
      },
      {
        "input": "Același graf, start 5",
        "watch": "Se schimbă ordinea, nu și costul.",
        "result": "cost 11"
      },
      {
        "input": "Triunghi cu costurile 1, 2, 3",
        "watch": "Muchia de cost 3 ar închide un ciclu.",
        "result": "cost 3"
      }
    ],
    "problem": {
      "title": "Varianta cu heap",
      "statement": "Rescrie algoritmul fără să parcurgi toate muchiile la fiecare pas.",
      "idea": [
        "Păstrăm într-un heap muchiile care pleacă din arbore. Cea mai ieftină este mereu în vârf.",
        "O muchie din heap poate deveni inutilă dacă între timp nodul ei a intrat în arbore. O recunoaștem la extragere și o ignorăm. Timpul devine O(m log m)."
      ],
      "code": "from heapq import heappush, heappop\n\ndef prim(n, muchii, start):\n    vecini = [[] for _ in range(n + 1)]\n    for u, v, c in muchii:\n        vecini[u].append((c, u, v))\n        vecini[v].append((c, v, u))\n    in_arbore = [False] * (n + 1)\n    in_arbore[start] = True\n    heap, ales = [], []\n    for m in vecini[start]:\n        heappush(heap, m)\n    while heap:\n        c, u, v = heappop(heap)\n        if in_arbore[v]:\n            continue\n        in_arbore[v] = True\n        ales.append((u, v, c))\n        for m in vecini[v]:\n            heappush(heap, m)\n    return ales\n\nmuchii = [(1, 2, 4), (1, 3, 2), (2, 3, 1), (2, 4, 3), (3, 4, 8), (4, 5, 5)]\nfor start in [1, 5]:\n    ales = prim(5, muchii, start)\n    print(ales, \"cost\", sum(c for _, _, c in ales))",
      "output": "[(1, 3, 2), (3, 2, 1), (2, 4, 3), (4, 5, 5)] cost 11\n[(5, 4, 5), (4, 2, 3), (2, 3, 1), (3, 1, 2)] cost 11"
    },
    "links": [
      {
        "to": "/invata/algoritmi-pe-grafuri/algoritmul-lui-prim",
        "label": "Algoritmul lui Prim"
      },
      {
        "to": "/simulatoare/kruskal-vs-prim",
        "label": "Simulator: Kruskal și Prim"
      }
    ]
  }
};
