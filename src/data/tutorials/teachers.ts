import type { Guide } from "./types";
import teacherVerificationAsset from "@/assets/teacher-verification-form.png.asset.json";
import classManagerAsset from "@/assets/class-manager.png.asset.json";
import challengeAssignerAsset from "@/assets/challenge-assigner.png.asset.json";
import testResultsAsset from "@/assets/test-results.png.asset.json";

export const teacherGuide: Guide = {
  audience: "Profesori",
  path: "/tutoriale/profesori",
  title: "Ghidul profesorului: PyRo la ora de informatică",
  metaTitle: "Ghidul profesorului: PyRo la ora de informatică | PyRo",
  description: "Pas cu pas pentru profesori: verificarea contului, clase și co-profesori, provocări, teste cu măsuri anti-fraudă, corectare, competențe, rapoarte și planuri.",
  intro: [
    "Ghidul urmează ordinea firească a lucrului cu o clasă: îți activezi contul, aduci elevii, dai o temă, dai un test, publici notele și citești rezultatele.",
    "Pentru prima oră nu ai nevoie de tot. Sunt suficiente trei lucruri: un cont de profesor, o clasă și o provocare scurtă.",
  ],
  sections: [
    {
      id: "flux",
      title: "Drumul complet, pe scurt",
      body: ["Schema arată etapele. Fiecare este explicată în secțiunile următoare."],
      image: { src: "/images/ghid/flux-profesor.svg", alt: "Etapele: cont, clasă, provocare, test, publicarea notelor, raport" },
    },
    {
      id: "profesor-verificat",
      title: "Contul de profesor și verificarea",
      body: [
        "Activezi modul profesor din Cont: alegi liceul și completezi numele. Din acel moment poți crea clase, provocări și teste cu exerciții.",
        "Verificarea confirmă că ești cadru didactic. Deblochează testele predefinite, mărește limita de teste salvate și îți oferă 2 coduri de invitație pentru colegi.",
      ],
      table: {
        head: ["Metoda", "Ce trimiți", "Când se aprobă"],
        rows: [
          ["Cod de invitație", "codul primit de la școală sau de la administrator", "imediat, dacă este valid"],
          ["Cod de la un profesor", "codul unui coleg verificat", "imediat, dacă este valid"],
          ["Link public", "o pagină în care apari ca profesor, de exemplu site-ul școlii", "după verificare manuală"],
          ["Document", "legitimație sau adeverință", "după verificare manuală"],
        ],
      },
      image: { src: teacherVerificationAsset.url, alt: "Formularul de verificare, cu cele patru metode" },
      after: ["Dacă încarci un document, acoperă CNP-ul, seria și celelalte date care nu sunt necesare. Contează numai numele, școala și calitatea de profesor. În timpul verificării poți răspunde la întrebări direct în conversația din cont."],
      tip: "Revenirea la un cont de elev șterge definitiv clasele, testele și provocările create. Nu folosi această opțiune doar ca să vezi aplicația ca elev: creează un al doilea cont.",
    },
    {
      id: "creeaza-clasa",
      title: "Creezi o clasă și aduci elevii",
      body: ["O clasă se face în mai puțin de un minut."],
      steps: [
        "Deschide contul, tabul „Clase”, și apasă „Creează clasă nouă”.",
        "Dă-i un nume ușor de recunoscut, de exemplu „IX B, 2026–2027”.",
        "Afișează codul de 6 caractere pe tablă sau trimite-l în grupul clasei.",
        "Elevii îl introduc în pagina Cont și își scriu numele și prenumele din catalog.",
      ],
      image: { src: classManagerAsset.url, alt: "Crearea unei clase noi, din tabul Clase" },
      after: [
        "Numele reale sunt vizibile numai pentru profesorii clasei. În clasamente, elevii apar cu nickname-ul.",
        "Un elev poate fi într-o singură clasă. Dacă îl elimini, progresul lui rămâne, dar nu mai vede testele și provocările clasei.",
      ],
      tip: "Rezervă cinci minute din prima oră pentru înscriere și verifică lista pe loc. Numele greșite se corectează mai ușor atunci decât înaintea unui test.",
    },
    {
      id: "co-profesori",
      title: "Lucrezi cu un coleg la aceeași clasă",
      body: [
        "La orele pe grupe, poți invita un co-profesor printr-un cod special. El vede elevii și progresul lor, poate da provocări și poate nota testele clasei. Nu poate șterge clasa și nu poate elimina elevi.",
        "Cu un co-profesor poți partaja și teste. Colegul le previzualizează și le copiază în contul lui, iar pentru fiecare test aveți o discuție comună.",
      ],
    },
    {
      id: "trimite-provocare",
      title: "Dai o temă: provocările",
      body: ["O provocare este o selecție de lecții și probleme. Elevii o lucrează în ritmul lor și pot relua fiecare element. Este potrivită pentru temă, recapitulare și recuperare."],
      steps: [
        "Deschide clasa și apasă „Atribuie”.",
        "Alege elemente din fila „Lecții” sau „Probleme”.",
        "Dă-i un nume, de exemplu „Tema 3: cifrele unui număr”.",
        "Opțional, stabilește data publicării și termenul limită.",
        "Publică sau salvează ca draft. Draftul este vizibil numai profesorilor clasei.",
      ],
      image: { src: challengeAssignerAsset.url, alt: "Alegerea lecțiilor pentru o provocare" },
      after: [
        "Pentru fiecare elev vezi ce a terminat, cel mai bun scor și dacă a deschis rezolvarea unei probleme. Termenul expiră la sfârșitul zilei, ora României. Cine termină mai târziu apare cu mențiunea neutră „După termen”.",
      ],
      tip: "Trei sau patru elemente sunt suficiente pentru o temă. Pune întâi o lecție, apoi două probleme de dificultate crescătoare.",
    },
    {
      id: "tandem",
      title: "Programare în perechi: tandemul",
      body: [
        "Cu planul Profesor AI poți activa „Rezolvare în tandem” pentru problemele dintr-o provocare. Doi elevi scriu același program, în timp real, fiecare din contul lui. Dacă testele trec, amândoi primesc XP.",
        "Echipele se pot forma aleator sau le stabilești tu. La număr impar, o echipă are trei elevi. După ce o echipă a rezolvat problema, componența nu se mai schimbă.",
        "Tandemul merge bine la probleme cu funcții: fiecare elev scrie câte o funcție, apoi testează împreună programul.",
      ],
    },
    {
      id: "construieste-test",
      title: "Construiești un test",
      body: ["Un test poate combina trei surse: banca de testare, conținutul public al aplicației și întrebările tale. Testele predefinite întregi sunt disponibile după verificarea contului."],
      image: { src: "/images/ghid/creare-test.png", alt: "Setările testului: puncte din oficiu, timp, variante și nivelul anti-fraudă" },
      table: {
        head: ["Tip de item", "Corectare"],
        rows: [
          ["Quiz, adevărat/fals", "automată"],
          ["Completare de spații", "automată; poți accepta mai multe variante"],
          ["Ordonarea liniilor de cod", "automată"],
          ["Problemă cu program", "automată, prin teste; punctaj parțial cu AI, opțional"],
          ["Răspuns deschis", "manuală sau cu AI"],
        ],
      },
      steps: [
        "Scrie titlul și stabilește punctele din oficiu.",
        "Alege limita de timp. Pentru 45 de minute de oră, lasă 5 minute pentru intrare și explicații.",
        "Alege variantele: aceleași întrebări în ordine aleatorie sau două seturi făcute de tine, A și B.",
        "Adaugă itemii și punctajele. Urmărește totalul afișat.",
        "Previzualizează testul și rezolvă-l o dată, ca un elev.",
        "Distribuie-l unei clase și stabilește, dacă vrei, cât timp este disponibil.",
      ],
      tip: "Cronometrează-te când rezolvi testul. Elevii au nevoie de mult mai mult timp decât tine, mai ales la problemele cu program.",
    },
    {
      id: "cum-functioneaza-testele",
      title: "În timpul testului",
      body: [
        "Elevii primesc numere în ordine alfabetică, iar variantele A și B alternează. Cronometrul pornește la deschiderea testului și nu se oprește dacă elevul iese. Răspunsurile se salvează pe parcurs, inclusiv când internetul se întrerupe pentru scurt timp.",
        "Copierea enunțului și lipirea de text sunt blocate. Alegi și cât de strictă este reacția când elevul părăsește ecranul.",
      ],
      table: {
        head: ["Modul", "Ce se întâmplă la ieșirea din test", "Când îl folosești"],
        rows: [
          ["Strict", "se trimite automat după 1 secundă", "evaluare în laborator, pe calculatoare pregătite"],
          ["Normal", "se trimite automat după 3 secunde", "majoritatea testelor"],
          ["Relaxat", "după 5 secunde este salvat și marcat „Întrerupt”", "pe telefoane sau cu internet instabil"],
        ],
      },
      after: [
        "Testul merge pe un singur dispozitiv pentru fiecare elev. Dacă altcineva încearcă să îl deschidă de pe alt aparat, accesul este blocat, iar tu vezi încercarea în rezultate.",
      ],
    },
    {
      id: "probleme-tehnice",
      title: "Când apare o problemă tehnică",
      body: ["Toate butoanele de mai jos se află în pagina de rezultate a testului, lângă numele elevului."],
      table: {
        head: ["Situația", "Ce apeși", "Efectul"],
        rows: [
          ["Test întrerupt sau timp expirat din cauza conexiunii", "Permite continuarea", "elevul revine, cu răspunsurile păstrate"],
          ["S-a descărcat telefonul", "Permite dispozitiv nou", "continuă de pe alt aparat; schimbarea rămâne notată"],
          ["Vrei ca elevul să dea testul din nou", "Permite reluarea", "răspunsurile vechi sunt șterse definitiv"],
        ],
      },
      tip: "Nu confunda „Permite continuarea” cu „Permite reluarea”. A doua șterge tot ce a lucrat elevul.",
    },
    {
      id: "notare-ai",
      title: "Corectezi și publici notele",
      body: [
        "Itemii cu răspuns fix sunt corectați imediat. Programele sunt rulate pe teste. Poți modifica orice punctaj și poți adăuga un comentariu pentru elev.",
        "Corectarea cu AI este disponibilă profesorilor verificați care au planul Profesor AI. Alegi cel mult 4 itemi pe test: probleme sau răspunsuri deschise. AI-ul propune un punctaj și un feedback, iar decizia finală este a ta.",
        "Elevii văd „Rezultat în așteptare” până când apeși „Publică notele”. După publicare văd scorul, răspunsurile lor și pe cele corecte. Dacă o altă grupă dă același test mai târziu, publică notele numai după ce termină toți.",
      ],
      image: { src: testResultsAsset.url, alt: "Un program trimis de elev, cu feedback și punctaj care poate fi modificat" },
      tip: "Citește întotdeauna feedbackul propus de AI înainte de publicare, mai ales la soluții corecte scrise altfel decât te aștepți.",
    },
    {
      id: "profil-competente",
      title: "Profilul de competențe",
      body: [
        "Exercițiile, problemele și itemii de test sunt legați de competențele din programă: competențe generale, competențe specifice și microcompetențe. Aplicația adună rezultatele și afișează un nivel pentru fiecare.",
        "Procentul arată cât de corect lucrează elevul. Nivelul ține cont și de cât a parcurs, deci 100% la două exerciții nu înseamnă „Avansat”.",
      ],
      image: { src: "/images/ghid/niveluri-competente.svg", alt: "Pragurile nivelurilor: de bază, consolidat, avansat" },
      table: {
        head: ["Nivelul", "Corectitudine", "Lecții parcurse", "Probleme rezolvate"],
        rows: [
          ["Avansat", "cel puțin 85%", "cel puțin 90%", "cel puțin 30%"],
          ["Consolidat", "cel puțin 70%", "cel puțin 50%", "-"],
          ["De bază", "cel puțin 50%", "cel puțin 25%", "-"],
          ["În curs de dobândire", "sub pragurile de mai sus", "", ""],
        ],
      },
      after: ["Poți vedea separat rezultatele numai din teste. Diferența dintre ele și activitatea generală este utilă: un elev bun acasă și slab la test are, poate, nevoie de exercițiu cu timp limitat."],
    },
    {
      id: "analitice-rapoarte",
      title: "Statistici și rapoarte",
      body: [
        "Fișa fiecărui elev cuprinde XP-ul, seria zilnică, lecțiile, problemele, testele și provocările. Problemele rezolvate după deschiderea soluției sunt marcate distinct. O poți descărca în PDF, în varianta pentru profesor sau într-o variantă simplă, pentru părinți.",
        "Rezultatele unui test se exportă în CSV sau PDF.",
        "Cu Profesor AI, clasa are și fila „Statistici”: elevi activi, medii, elevi cu risc, competențe de consolidat, itemii cu cel mai mic punctaj și evoluția pe 30 de zile. De aici descarci raportul complet și raportul pentru părinți.",
      ],
      tip: "Înaintea ședinței cu părinții, folosește varianta pentru părinți. Prima pagină conține numai date generale despre clasă, fără numele elevilor.",
    },
    {
      id: "premium-profesor",
      title: "Ce primești la fiecare nivel de cont",
      body: ["Prețul curent al planului Profesor AI apare în aplicație, înainte de plată. Abonamentul este lunar și se poate opri oricând din cont."],
      table: {
        head: ["", "Neverificat", "Verificat", "Profesor AI"],
        rows: [
          ["Teste salvate", "20", "40", "60"],
          ["Clase, provocări, teste proprii", "da", "da", "da"],
          ["Teste predefinite", "nu", "da", "da, dacă ești verificat"],
          ["Corectare cu AI", "nu", "nu", "până la 4 itemi pe test, dacă ești verificat"],
          ["Statistici pe clasă", "nu", "nu", "da"],
          ["Tandem", "nu", "nu", "da"],
        ],
      },
    },
    {
      id: "scenariu-ora",
      title: "Un scenariu pentru o oră de laborator",
      body: ["Exemplul este pentru o lecție despre cifrele unui număr, la clasa a IX-a. Îl poți adapta oricărei teme."],
      table: {
        head: ["Minute", "Activitatea", "În PyRo"],
        rows: [
          ["0–5", "întrebare de început: ce rămâne din 352 după împărțirea la 10?", "-"],
          ["5–15", "explicație pe tablă, cu tabel de urmărire", "lecția „Cifrele unui număr”, proiectată"],
          ["15–30", "elevii rezolvă individual sau în perechi", "o provocare cu două probleme"],
          ["30–40", "discutați două soluții diferite și o greșeală frecventă", "rezultatele provocării"],
          ["40–50", "bilet de ieșire", "un test de 3 itemi, cu 5 minute"],
        ],
      },
      after: ["Lecțiile de pe site pot fi proiectate direct. Au figuri, exemple cu rezultatul afișat și exemple greșite marcate clar, bune pentru discuție."],
    },
  ],
  faq: [
    { q: "Trebuie să fiu verificat ca să încep?", a: "Nu. Poți crea clase, provocări și teste și fără verificare. Verificarea deblochează testele predefinite și o limită mai mare de teste." },
    { q: "Elevii au nevoie de abonament?", a: "Nu. Pot intra în clasă, pot da teste și pot rezolva provocări cu un cont gratuit." },
    { q: "Merge pe calculatoarele din laborator?", a: "Da, într-un browser actual. Programele Python rulează în browser, fără instalare. Este nevoie de internet." },
    { q: "Pot folosi testul altui coleg?", a: "Da, dacă sunteți co-profesori la o clasă și testul a fost partajat. Îl copiezi și îl modifici în contul tău." },
    { q: "Am atins limita de teste. Ce fac?", a: "Șterge teste vechi de care nu mai ai nevoie, verifică-ți contul sau treci la Profesor AI. Exportă întâi rezultatele pe care vrei să le păstrezi." },
    { q: "AI-ul poate da note singur?", a: "Propune punctaje pentru itemii aleși de tine. Elevii le văd numai după ce publici notele, iar tu poți modifica orice punctaj." },
  ],
  links: [
    { to: "/invata", label: "Lecții de proiectat la clasă, pentru clasele IX–XI" },
    { to: "/pseudocod/simulator", label: "Simulatorul de pseudocod, pas cu pas" },
    { to: "/simulatoare", label: "Simulatoare pentru grafuri, recursivitate și programare dinamică" },
    { to: "/support", label: "Ajutor și contact" },
  ],
};
