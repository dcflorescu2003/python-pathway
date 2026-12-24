import type { Guide } from "./types";
import schoolAsset from "@/assets/tutorial-creeaza-cont-school.png.asset.json";
import xpCapitoleAsset from "@/assets/tutorial-xp-capitole.png.asset.json";
import xpRoadmapAsset from "@/assets/tutorial-xp-roadmap.png.asset.json";
import vietiBarAsset from "@/assets/tutorial-vieti-bar.png.asset.json";
import problemsListAsset from "@/assets/tutorial-problems-list.png.asset.json";
import problemEditorAsset from "@/assets/tutorial-problem-editor.png.asset.json";
import joinClassAsset from "@/assets/tutorial-join-class.png.asset.json";
import provocariAcasaAsset from "@/assets/tutorial-provocari-acasa.png.asset.json";
import premiumAsset from "@/assets/tutorial-premium-elev.png.asset.json";

export const studentGuide: Guide = {
  audience: "Elevi",
  path: "/tutoriale/elevi",
  title: "Ghidul elevului: cum înveți Python cu PyRo",
  metaTitle: "Ghidul elevului: cum înveți Python cu PyRo | PyRo",
  description: "Tot ce trebuie să știi ca elev: cont, lecții, XP, inimi, probleme în editor, clasa profesorului, teste, provocări, Premium și un plan de lucru pe săptămâni.",
  intro: [
    "Ghidul te ia de la primul cont până la primul test dat la clasă. Îl poți citi în ordine sau poți sări direct la partea de care ai nevoie.",
    "Ideea de bază este simplă: înveți puțin, exersezi imediat și revii a doua zi. Lecțiile sunt scurte tocmai ca să poți face asta în fiecare zi.",
  ],
  sections: [
    {
      id: "creeaza-cont",
      title: "Creezi contul și alegi școala",
      body: ["PyRo funcționează pe telefon, din Google Play sau App Store, și pe calculator, în browser. Contul este același, deci progresul te urmează."],
      steps: [
        "Deschide aplicația și apasă „Să începem”.",
        "Alege „Sunt Elev”.",
        "Creează contul cu email și parolă, cu Google sau cu Apple.",
        "Dacă ai folosit emailul, deschide mesajul primit și apasă linkul de confirmare.",
        "Caută-ți liceul și selectează-l. Poți continua și fără liceu și îl alegi mai târziu.",
        "Alege un nickname. Pe acesta îl văd ceilalți elevi în clasamente.",
      ],
      image: { src: schoolAsset.url, alt: "Alegerea liceului: scrii o parte din nume și selectezi din listă" },
      after: [
        "Liceul contează pentru clasamente: te poți compara cu elevii din clasă, din liceu, din oraș și din toată țara. Dacă școala ta nu apare, poți trimite o cerere din ecranul de căutare.",
        "Alege cu atenție rolul. Contul de profesor are alte funcții și nu intră în clasamente.",
      ],
      tip: "Ai intrat cu Google sau Apple? Setează și o parolă din Cont → Profil. Te vei putea conecta de pe orice calculator, inclusiv din laborator.",
    },
    {
      id: "lectii-xp-nivele",
      title: "Lecții, XP și niveluri",
      body: [
        "Lecțiile sunt grupate pe capitole, de la recapitularea noțiunilor de bază la prelucrări numerice, liste, sortare, funcții, fișiere și interfețe. Într-o lecție alternezi explicații scurte cu exerciții: alegi răspunsul, completezi spații, ordonezi linii de cod sau scrii cod.",
        "Primești XP când termini o lecție sau rezolvi o problemă. Dacă reiei o lecție și obții un scor mai bun, primești câteva puncte în plus. Repetarea unei lecții deja perfecte nu mai aduce XP.",
      ],
      image: { src: xpCapitoleAsset.url, alt: "Pagina Acasă, cu lista capitolelor și progresul fiecăruia" },
      table: {
        head: ["Nivelul", "Avatarul"],
        rows: [["1", "Oul Misterios"], ["2–3", "Baby Python"], ["4–6", "Little Snake"], ["7–9", "Code Crawler"], ["10–12", "Script Serpent"], ["13–15", "Loop Viper"], ["16–18", "Data Cobra"], ["19–21", "Algorithm Anaconda"], ["22–24", "Recursion King"], ["25", "Master of Python"]],
      },
      after: [
        "Capitolul următor se deschide după ce termini cel puțin jumătate din lecțiile celui curent. Lecțiile de tip „Practică” nu intră în acest calcul.",
      ],
    },
    {
      id: "sari-peste",
      title: "Știi deja materia? Sari peste lecții",
      body: [
        "Dacă ai învățat deja Python, nu trebuie să parcurgi totul de la zero. Apasă pe o lecție blocată și alege provocarea de skip.",
        "Primești 20 de întrebări din lecțiile dinaintea ei. Provocarea se încheie la a treia greșeală, iar fiecare greșeală îți ia și o inimă. Dacă reușești, se deblochează toate lecțiile până la cea aleasă. Dacă nu, poți încerca din nou după 30 de minute.",
      ],
      image: { src: xpRoadmapAsset.url, alt: "Drumul spre Master: cele 10 stadii ale avatarului" },
      tip: "Provocarea este și un test bun de recapitulare. Întrebările greșite îți arată ce lecții merită reluate.",
    },
    {
      id: "vieti-streak",
      title: "Inimile și seria zilnică",
      body: [
        "Ai 5 inimi. Pierzi una la fiecare răspuns greșit dintr-o lecție. Rostul lor este să te facă să citești întrebarea înainte să apeși.",
        "Când rămâi fără inimi în aplicația mobilă, aștepți 30 de minute și se refac toate cinci. Poți scurta așteptarea urmărind o reclamă. Pe web, inimile se refac, de regulă, imediat. Cu Elev Premium sunt nelimitate.",
        "Seria zilnică, streak-ul, numără zilele la rând în care ai lucrat. O lecție sau o problemă pe zi este suficientă. Dacă sari o zi întreagă, seria pornește din nou. Restul progresului rămâne neschimbat.",
      ],
      image: { src: vietiBarAsset.url, alt: "Inimile, seria zilnică și XP-ul, în partea de sus a paginii Acasă" },
      tip: "Activează notificările în aplicația mobilă. Primești seara un memento dacă ai uitat de lecția zilei.",
    },
    {
      id: "rezolva-problema",
      title: "Rezolvi probleme în editorul Python",
      body: ["La lecții recunoști răspunsul corect. La probleme îl construiești singur. De aceea, pentru teste și pentru BAC, problemele sunt cel mai bun antrenament."],
      steps: [
        "Deschide „Probleme” din meniul de jos și alege un capitol. Poți căuta și după numele problemei.",
        "Citește cerința și exemplul. Notează ce primești la intrare și ce trebuie afișat.",
        "Scrie programul. Codul rulează direct în browser, fără instalare.",
        "Apasă „Rulează teste”. Pentru fiecare test vezi rezultatul așteptat și pe cel obținut de tine.",
        "Dacă te blochezi, deschide întâi indiciul, apoi mai încearcă o dată.",
      ],
      image: { src: problemEditorAsset.url, alt: "Cerința, exemplul, indiciul și editorul de cod" },
      after: [
        "Executarea este oprită după 10 secunde. Cauza obișnuită este o buclă care nu se termină: verifică dacă variabila din condiție se schimbă.",
        "După ce ai rulat testele, dacă programul nu le trece pe toate, poți apăsa „Vezi rezolvarea”. Atunci primești un singur punct XP pentru problemă, iar profesorul vede că ai folosit rezolvarea. Nu este o greșeală să o deschizi, dar rescrie apoi programul fără să te uiți.",
      ],
      tip: "Pe telefon este comod să faci lecții. Pentru probleme folosește un calculator: scrii mai repede și vezi cerința lângă cod.",
    },
    {
      id: "greseli-editor",
      title: "Când programul nu trece testele",
      body: ["Cele mai multe eșecuri au cauze simple. Verifică-le în această ordine."],
      table: {
        head: ["Ce vezi", "Cauză frecventă", "Ce verifici"],
        rows: [
          ["Rezultat corect, dar test picat", "Ai afișat text în plus, de exemplu „Suma este”", "Afișează exact ce cere enunțul"],
          ["Eroare la primul rând", "Datele sunt pe același rând", "Folosește input().split() dacă enunțul spune asta"],
          ["TypeError la adunare", "input() dă text, nu număr", "Convertește cu int() sau float()"],
          ["Trece exemplul, pică alt test", "Un caz limită: 0, 1, valori egale", "Testează manual aceste valori"],
          ["Oprit după 10 secunde", "Buclă infinită", "Vezi ce se modifică în while"],
        ],
      },
      image: { src: problemsListAsset.url, alt: "Lista problemelor, grupate pe capitole" },
    },
    {
      id: "alatura-te-clasei",
      title: "Intri în clasa profesorului",
      body: ["Profesorul îți dă un cod de 6 caractere. Îl introduci o singură dată."],
      steps: [
        "Deschide „Cont” și scrie codul în caseta „Cod clasă”.",
        "Completează numele și prenumele, așa cum apar în catalog.",
        "Confirmă. Testele și provocările clasei apar în contul tău.",
      ],
      image: { src: joinClassAsset.url, alt: "Caseta pentru codul clasei, în pagina Cont" },
      after: [
        "Numele real este vizibil numai profesorului. Colegii văd în clasamente nickname-ul.",
        "Poți fi într-o singură clasă la un moment dat. Dacă te muți, părăsește întâi clasa veche din tabul Elev.",
      ],
    },
    {
      id: "test-sau-provocare",
      title: "Teste și provocări",
      body: [
        "O provocare este o temă: lecții sau probleme alese de profesor, pe care le lucrezi în ritmul tău și le poți relua. Pentru ele primești cu 10% mai mult XP. Dacă există un termen, poți termina și după el, dar apare mențiunea „După termen”.",
        "Un test se dă o singură dată și poate avea limită de timp. Cronometrul pornește când îl deschizi și merge mai departe chiar dacă ieși.",
      ],
      image: { src: provocariAcasaAsset.url, alt: "Cardul „Vezi provocări” din pagina Acasă" },
      steps: [
        "Înainte de test, verifică bateria și conexiunea și oprește notificările.",
        "Deschide testul de pe dispozitivul pe care vei lucra. Pe altul nu va mai merge fără acordul profesorului.",
        "Nu părăsi ecranul testului. În funcție de setările alese de profesor, testul se poate trimite automat după câteva secunde.",
        "Răspunsurile se salvează pe parcurs. Dacă pică internetul, continuă: se sincronizează la reconectare.",
        "După trimitere vezi „Rezultat în așteptare” până când profesorul publică notele. Atunci poți compara răspunsurile tale cu cele corecte.",
      ],
      tip: "Ai ieșit din test fără să vrei? Spune-i imediat profesorului. El poate vedea ce s-a întâmplat și îți poate permite să continui.",
    },
    {
      id: "tandem",
      title: "Lucrați în doi: rezolvarea în tandem",
      body: [
        "Profesorul poate marca o problemă ca „tandem”. Tu și un coleg scrieți același program, în același timp, fiecare din contul lui.",
        "Împărțiți munca înainte să scrieți: unul citește datele și scrie o funcție, celălalt scrie restul. Când testele trec, amândoi primiți XP.",
      ],
    },
    {
      id: "premium-elev",
      title: "Ce aduce Elev Premium",
      body: ["Poți învăța și fără abonament. Premium este util dacă lucrezi mult și te opresc inimile sau reclamele."],
      table: {
        head: ["", "Gratuit", "Elev Premium"],
        rows: [
          ["Inimi", "5, se refac", "nelimitate"],
          ["Reclame", "pot apărea", "fără reclame"],
          ["Probleme premium", "nu", "da"],
          ["Sumar personalizat", "nu", "da"],
        ],
      },
      image: { src: premiumAsset.url, alt: "Sumarul personalizat: lecții de îmbunătățit și lecții stăpânite" },
      after: [
        "Sumarul personalizat îți arată lecțiile la care ai sub 80% și pe cele la care ai cel puțin 90%. Prețul curent apare în aplicație înainte de plată. Abonamentul se reînnoiește lunar și îl poți opri din Cont → „Gestionează abonamentul”.",
      ],
    },
    {
      id: "plan-de-lucru",
      title: "Un plan de lucru pentru 4 săptămâni",
      body: ["Planul cere cam 20 de minute pe zi. Adaptează-l la ritmul tău și la ce lucrați la clasă."],
      table: {
        head: ["Săptămâna", "În fiecare zi", "La final de săptămână"],
        rows: [
          ["1", "o lecție din fundamente", "5 probleme cu decizii și bucle"],
          ["2", "o lecție de prelucrări numerice", "5 probleme cu cifre și divizori"],
          ["3", "o lecție despre liste", "5 probleme cu liste"],
          ["4", "o problemă nouă și o lecție reluată", "un set de probleme în 45 de minute, fără indicii"],
        ],
      },
      after: [
        "Când un exercițiu nu îți iese, citește și teoria. Lecțiile detaliate de pe site au exemple, figuri și exerciții rezolvate pentru clasele a IX-a, a X-a și a XI-a.",
      ],
    },
  ],
  faq: [
    { q: "PyRo este gratuit?", a: "Da, poți parcurge lecții și rezolva probleme gratuit. Abonamentul Elev Premium este opțional." },
    { q: "Mi-am uitat parola. Ce fac?", a: "Pe ecranul de autentificare apasă „Ai uitat parola?”, scrie adresa de email și folosește linkul primit." },
    { q: "Am lucrat pe telefon și nu văd progresul pe calculator.", a: "Verifică dacă ai intrat cu același cont. Apoi folosește „Resincronizează progresul din cloud” din Cont → Profil." },
    { q: "Mă poate vedea oricine cu numele real?", a: "Nu. În clasamente apare nickname-ul. Numele din catalog este vizibil numai profesorului clasei." },
    { q: "Pot părăsi o clasă?", a: "Da, din tabul Elev. Progresul la lecții și probleme rămâne în contul tău." },
    { q: "Pot să îmi șterg contul?", a: "Da, din Cont → „Șterge contul”. Ștergerea este definitivă." },
  ],
  links: [
    { to: "/invata", label: "Lecții detaliate de Python pentru clasele IX–XI" },
    { to: "/pseudocod", label: "Lecții și probleme de pseudocod" },
    { to: "/simulatoare", label: "Simulatoare de algoritmi, pas cu pas" },
    { to: "/support", label: "Ajutor și contact" },
  ],
};
