# Plan: alegerea clasei, noul ecran de start și locul pentru clasele următoare

## Ce construim

1. Un elev își alege **clasa** (a IX-a … a XII-a) și **punctul de start** (de la clasa a IX-a sau direct de la clasa lui).
2. Ecranul de start se schimbă: capitolele clasei curente sunt **deschise**, clasele anterioare apar **minimizate**, clasele următoare sunt **blocate**.
3. Profesorii nu aleg o clasă: văd **toate clasele deschise**, cu acces la lecțiile fiecăreia.
4. Adăugarea unei clase noi (a XI-a, a XII-a, Bac, Admitere) devine o **modificare de date**, nu de cod.

## Cum arată pentru un elev

```text
┌──────────────────────────────────────────┐
│  Clasa a X-a            [ schimbă ]      │   ← bandă de clasă, mereu vizibilă
│  Începe de la: clasa a X-a               │
├──────────────────────────────────────────┤
│  CLASA A X-A  ·  deschisă                │
│   1. Liste ordonate          ▓▓▓▓░ 4/9   │
│   2. Mulțimi                 ░░░░░ 0/7   │
│   3. Șiruri de caractere     🔒          │
│   ...                                    │
├──────────────────────────────────────────┤
│  ▸ CLASA A IX-A  ·  recapitulează  12/37 │   ← minimizat, se deschide la atingere
├──────────────────────────────────────────┤
│  🔒 Clasa a XI-a   ·  revine             │
│  🔒 Clasa a XII-a  ·  revine             │
│  🔒 Pregătire Bac  ·  revine             │
└──────────────────────────────────────────┘
```

- **Clasa deschisă** = clasa din care ai ales să începi. Aici se aplică lanțul actual de deblocare (50% din lecțiile capitolului anterior).
- **Clasele mai mici** = minimizate, dar accesibile: le poți oricând deschide și recapitula, fără blocare.
- **Clasele mai mari** = blocate, cu eticheta „revine".
- Dacă un elev de a X-a alege să înceapă de la a IX-a, atunci a IX-a devine clasa deschisă, iar a X-a se deblochează când o termină sau când alege el să treacă.

## Cum arată pentru un profesor

- Profesorii nu trec prin alegerea clasei sau a punctului de start.
- Toate clasele cu conținut publicat apar **deschise**, în ordinea a IX-a, a X-a, apoi cele următoare pe măsură ce sunt disponibile.
- Pot consulta lecțiile oricărei clase fără restricțiile de progres ale elevilor și pot trece rapid între clase.
- Traseele fără conținut sunt marcate „În pregătire”, nu afișate ca lecții disponibile.
- Instrumentele pentru clasele de elevi, teste și provocări rămân separate, accesibile prin „Prof”. Nu se adaugă un tablou de bord nou în locul lecțiilor.
- Drepturile de verificare, notare și abonament ale profesorilor rămân neschimbate.

## Ce se întâmplă cu elevii care au deja cont

- Toți elevii care au deja cont primesc **automat clasa a IX-a**, atât ca clasă studiată, cât și ca punct de start.
- Nimeni nu vede un ecran nou la intrare și nimeni nu pierde accesul la progresul existent.
- Își pot schimba clasa oricând din ecranul **Cont**.

## Ce se schimbă în baza de date

| Tabel | Coloană nouă | Rol |
|---|---|---|
| `chapters` | `grade smallint not null default 9` | clasa căreia îi aparține capitolul |
| `problem_chapters` | `grade smallint not null default 9` | la fel, pentru probleme |
| `profiles` | `study_grade smallint` | clasa în care este elevul |
| `profiles` | `start_grade smallint` | clasa de care a ales să înceapă |

- Cele 6 capitole existente rămân `grade = 9`.
- Toate conturile existente primesc `study_grade = 9` și `start_grade = 9`.
- CAPITOLELE DE CLASA A X-A EXISTĂ AZI DOAR CA DATE STATICE PE WEB (17 capitole în `src/data/learnChapters.ts`, cu `grade: 9 | 10 | 11`). În baza de date sunt doar 6 capitole, toate de clasa a IX-a. Ca un elev de a X-a să aibă lecții în aplicație, capitolele și lecțiile de clasa a X-a trebuie introduse în baza de date cu `grade = 10`.
- Politicile RLS rămân neschimbate: `chapters` și `lessons` sunt deja citite de toți utilizatorii autentificați; filtrarea pe clasă se face în aplicație, nu prin politique.

## Ce se schimbă în cod

**Date (sursa unică pentru clase)**
- `src/data/learnGrades.ts`: tipul `Grade` devine o listă de **trasee** — `clasa-9`, `clasa-10`, `clasa-11`, `clasa-12`, `bac`, `admitere` — fiecare cu titlu, descriere, culoare și ordone. Adăugarea unei clase noi = o intrare nouă în listă.
- `src/data/learnChapters.ts`: păstrează `grade`, dar devine derivat din aceeași listă de trasee.

**Cont și onboarding**
- `src/hooks/useAuth.tsx` / un hook nou `useStudentGrade()`: citește `study_grade` și `start_grade` din `profiles`.
- Componentă nouă `src/components/onboarding/GradeOnboarding.tsx`: doi pași (clasă → punct de start), cu aceleași reguli vizuale ca `SchoolOnboarding` (confetti, butoane de 48 px, safe-area). Se afișează doar pentru conturile noi.
- `src/pages/Index.tsx`: după selectarea liceului, dacă contul nu are încă o clasă, se afișează ecranul de clasă.
- Ecranul **Cont** (`/auth`): selector de clasă și de punct de start, ca să poată schimba oricând.

**Ecranul de start**
- `src/hooks/useChapters.ts`: adaugă `grade` la tipul `Chapter` și la maparea din baza de date.
- `src/lib/gradePath.ts` (nou): funcții pure — `chaptersForGrade()`, `isGradeOpen()`, `isGradeMinimized()`, `isGradeLocked()`. Toată logica de vizibilitate stă aici, ca să poată fi testată fără browser.
- `src/pages/Index.tsx`: randarea se sparge în trei secțiuni (deschisă / minimizate / blocate). Lanțul de 50% se aplică **în interiorul clasei deschise**, nu între clase.
- `src/pages/ProblemsPage.tsx` și `src/hooks/useProblems.ts`: problemele se filtrează după aceeași regulă.
- `src/components/layout/BottomNav.tsx`: nicio schimbare de etichete.

**Cache**
- `src/lib/catalogCache.ts`: cheile `pyro-catalog-v1-*` devin `pyro-catalog-v2-*`, pentru că payload-ul capitolelor capătă câmpul `grade`. Un client cu cache vechi primește automat catalogul nou.
- În datele din cache fără `grade`, valoarea lipsă se tratează ca `9`, ca să nu dispară capitolele.

**Profesori**
- Refolosim identificarea rolului de profesor, după verificarea tuturor stărilor de cont relevante înainte de implementare.
- `src/pages/Index.tsx`: pentru profesori, toate secțiunile de clasă cu conținut publicat sunt deschise, fără selector obligatoriu de clasă și fără blocare după progres.
- `src/pages/ProblemsPage.tsx`: profesorii pot consulta problemele tuturor claselor disponibile.
- Nu introducem `TeacherWorkspace`; păstrăm accesul separat la instrumentele profesorilor.

## Teste

- `src/lib/gradePath.test.ts`: o clasă deschisă, clasele mai mici minimizate, clasele mai mari blocate; elev de a X-a care începe de la a IX-a; profesor cu toate clasele disponibile deschise, fără blocare după progres.
- Verificare pentru profesori: fără alegere obligatorie de clasă, acces la lecțiile din IX și X, păstrarea accesului separat la instrumentele de profesor.
- `src/data/learnGrades.test.ts`: fiecare trasee are titlu, descriere și ordone unică; capitolele se mapează pe un trasee existent.
- `src/hooks/useChapters.test.ts` (sau test pe mapare): un rând de capitol fără `grade` este tratat ca clasa a IX-a.
- Teste existente care ating `Index.tsx` și catalogul rămân verzi.

## Livrare

1. Migrare bază de date (coloane noi + valori implicite).
2. Hook-uri și logică de trasee + teste.
3. Ecran de onboarding pentru clasă.
4. Noul ecran de start: clasă selectată pentru elev, toate clasele disponibile deschise pentru profesor.
5. Filtrarea problemelor.
6. Bump de versiune, `npx cap sync`, publicare.

## Decizii

- **Elev de a X-a care alege să înceapă de la a IX-a** — confirmat: a IX-a devine clasa deschisă, iar a X-a se deblochează când o termină sau când alege el să treacă.
- **Elevii existenți** — confirmat: rămân automat la clasa a IX-a și își pot schimba clasa din Cont.
- **Profesori** — confirmat: nu aleg o clasă; văd toate clasele disponibile deschise și pot consulta lecțiile din fiecare.
