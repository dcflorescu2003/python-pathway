-- Competențe clasa a X-a (matematică-informatică). Se poate rula de mai multe ori.
DO $$
DECLARE
  v_g uuid;
  v_s uuid;
BEGIN

  SELECT id INTO v_g FROM public.competencies_general WHERE regexp_replace(code, '\D', '', 'g') = '1';
  IF v_g IS NULL THEN
    INSERT INTO public.competencies_general (code, title, sort_order) VALUES ('CG 1', 'Identifică principalele caracteristici ale modelelor conceptuale și operaționale', 1) RETURNING id INTO v_g;
  END IF;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 1.1', 'Identifică modul de organizare a datelor în mulțimi, șiruri de caractere, dicționare și modele mixte', v_g, 10, 1011)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M201', 'Recunoaște mulțimea ca model neliniar', 'Elemente distincte, fără poziție și fără ordine.', v_s, 'A', 10, 201),
    ('M202', 'Recunoaște șirul de caractere ca model liniar', 'Identifică pozițiile, primul și ultimul caracter.', v_s, 'A', 10, 202),
    ('M203', 'Recunoaște dicționarul ca model asociativ', 'Distinge cheia de valoarea asociată.', v_s, 'A', 10, 203),
    ('M204', 'Recunoaște un model mixt', 'Identifică nivelurile unei liste de liste sau ale unei liste de dicționare.', v_s, 'A', 10, 204)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 1.2', 'Identifică etapele căutării binare și ale interclasării', v_g, 10, 1012)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M205', 'Identifică situațiile în care lista trebuie să fie ordonată', 'Verifică dacă se poate aplica o căutare binară sau o interclasare.', v_s, 'A', 10, 205),
    ('M206', 'Recunoaște elementele căutării binare', 'Capetele porțiunii, mijlocul, condiția de oprire.', v_s, 'A', 10, 206),
    ('M207', 'Recunoaște etapele interclasării', 'Compararea elementelor curente, scrierea celui mai mic, copierea elementelor rămase.', v_s, 'A', 10, 207)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 1.3', 'Identifică etapele metodelor Divide et Impera și Greedy', v_g, 10, 1013)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M208', 'Identifică etapele metodei Divide et Impera', 'Împărțirea în subprobleme, rezolvarea și combinarea rezultatelor.', v_s, 'A', 10, 208),
    ('M209', 'Identifică elementele metodei Greedy', 'Criteriul de alegere, verificarea și adăugarea la soluție.', v_s, 'A', 10, 209),
    ('M210', 'Asociază o problemă cu metoda potrivită', 'Recunoaște din enunț probleme specifice celor două metode.', v_s, 'A', 10, 210)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 1.4', 'Identifică elementele de limbaj pentru prelucrarea datelor din aceste modele', v_g, 10, 1014)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M211', 'Recunoaște sintaxa pentru mulțimi', 'Crearea mulțimilor, set(), operatorii și metodele clasei set.', v_s, 'A', 10, 211),
    ('M212', 'Recunoaște accesul la caractere și subșiruri', 'Indici pozitivi și negativi, slicing.', v_s, 'A', 10, 212),
    ('M213', 'Recunoaște metodele uzuale ale clasei str', 'find, count, replace, split, join, upper, lower, isdigit.', v_s, 'A', 10, 213),
    ('M214', 'Recunoaște sintaxa pentru dicționare', 'Crearea, accesul prin cheie, get, items, keys, values.', v_s, 'A', 10, 214),
    ('M215', 'Recunoaște accesul la un element dintr-un model mixt', 'De exemplu A[i][j] sau elevi[i]["nota"].', v_s, 'A', 10, 215)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 1.5', 'Identifică elementele de sintaxă ale subprogramelor recursive', v_g, 10, 1015)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M216', 'Identifică condiția de oprire și autoapelul', 'Le localizează în definiția unui subprogram.', v_s, 'A', 10, 216),
    ('M217', 'Recunoaște un subprogram recursiv', 'Îl deosebește de unul care apelează numai alte subprograme.', v_s, 'A', 10, 217),
    ('M218', 'Identifică parametrii și valoarea returnată', 'Precizează cum se schimbă parametrii de la un apel la altul.', v_s, 'A', 10, 218)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;

  SELECT id INTO v_g FROM public.competencies_general WHERE regexp_replace(code, '\D', '', 'g') = '2';
  IF v_g IS NULL THEN
    INSERT INTO public.competencies_general (code, title, sort_order) VALUES ('CG 2', 'Explică principiile care stau la baza acestor modele', 2) RETURNING id INTO v_g;
  END IF;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 2.1', 'Explică principiile de organizare și prelucrare a datelor în aceste modele', v_g, 10, 1021)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M219', 'Explică operațiile cu mulțimi', 'Reuniune, intersecție, diferență, incluziune, eventual cu diagrame.', v_s, 'A', 10, 219),
    ('M220', 'Explică parcurgerea unui șir de caractere', 'Pe poziții sau direct pe caractere.', v_s, 'A', 10, 220),
    ('M221', 'Explică legătura dintre cheie și valoare', 'De ce cheile sunt unice și ce se întâmplă la o nouă atribuire.', v_s, 'A', 10, 221),
    ('M222', 'Explică organizarea datelor pe linii și coloane', 'Rolul fiecărui indice într-o listă de liste.', v_s, 'A', 10, 222)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 2.2', 'Explică etapele căutării binare și ale interclasării', v_g, 10, 1022)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M223', 'Explică înjumătățirea porțiunii de căutare', 'De ce o comparație elimină o parte din listă.', v_s, 'A', 10, 223),
    ('M224', 'Urmărește pas cu pas o căutare binară', 'Determină st, dr și m la fiecare pas.', v_s, 'A', 10, 224),
    ('M225', 'Urmărește pas cu pas o interclasare', 'Determină indicii și elementul scris la fiecare pas.', v_s, 'A', 10, 225)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 2.3', 'Explică etapele metodelor Divide et Impera și Greedy', v_g, 10, 1023)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M226', 'Explică descompunerea și combinarea rezultatelor', 'Pentru un algoritm Divide et Impera dat.', v_s, 'A', 10, 226),
    ('M227', 'Explică alegerea făcută la fiecare pas Greedy', 'Leagă alegerea de criteriul folosit.', v_s, 'A', 10, 227),
    ('M228', 'Urmărește executarea unui algoritm Divide et Impera sau Greedy', 'Determină rezultatele intermediare.', v_s, 'A', 10, 228)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 2.4', 'Explică rolul elementelor de limbaj folosite la prelucrarea datelor', v_g, 10, 1024)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M229', 'Explică diferența dintre tipurile mutabile și imutabile', 'str față de list, set și dict.', v_s, 'A', 10, 229),
    ('M230', 'Explică efectul metodelor și al operatorilor pentru șiruri', 'Inclusiv compararea lexicografică.', v_s, 'A', 10, 230),
    ('M231', 'Explică efectul metodelor și al operatorilor pentru mulțimi', 'Distinge operațiile care modifică mulțimea de cele care creează una nouă.', v_s, 'A', 10, 231),
    ('M232', 'Explică efectul metodelor pentru dicționare', 'Inclusiv diferența dintre d[cheie] și d.get(cheie).', v_s, 'A', 10, 232)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 2.5', 'Explică mecanismul de executare a subprogramelor recursive', v_g, 10, 1025)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M233', 'Explică stiva de apeluri', 'Ordinea în care pornesc și se încheie apelurile.', v_s, 'A', 10, 233),
    ('M234', 'Explică ce se execută înainte și după autoapel', 'Leagă poziția instrucțiunii de ordinea afișării.', v_s, 'A', 10, 234),
    ('M235', 'Determină rezultatul unui apel recursiv', 'Urmărește apelurile pentru valori mici.', v_s, 'A', 10, 235)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;

  SELECT id INTO v_g FROM public.competencies_general WHERE regexp_replace(code, '\D', '', 'g') = '3';
  IF v_g IS NULL THEN
    INSERT INTO public.competencies_general (code, title, sort_order) VALUES ('CG 3', 'Utilizează modelele pentru soluții funcționale și eficiente', 3) RETURNING id INTO v_g;
  END IF;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 3.1', 'Utilizează aceste modele pentru a rezolva probleme de gestionare a datelor', v_g, 10, 1031)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M236', 'Folosește mulțimi pentru valori distincte și comparări', 'Elimină dublurile, află elementele comune.', v_s, 'A', 10, 236),
    ('M237', 'Prelucrează caracterele și cuvintele unui text', 'Numărări, transformări, extrageri.', v_s, 'A', 10, 237),
    ('M238', 'Folosește dicționare pentru numărări și evidențe', 'Frecvențe, grupări, agende.', v_s, 'A', 10, 238),
    ('M239', 'Prelucrează date așezate în tabel', 'Sume, maxime și proprietăți pe linii, coloane și diagonale.', v_s, 'A', 10, 239)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 3.2', 'Aplică algoritmi specializați pentru prelucrarea listelor ordonate', v_g, 10, 1032)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M240', 'Aplică algoritmul de căutare binară', 'Află poziția unei valori sau absența ei.', v_s, 'A', 10, 240),
    ('M241', 'Află granițe și numărul de apariții', 'Prima poziție, ultima poziție, numărarea într-un interval.', v_s, 'A', 10, 241),
    ('M242', 'Aplică algoritmul de interclasare', 'Obține o listă ordonată din două liste ordonate.', v_s, 'A', 10, 242),
    ('M243', 'Adaptează parcurgerea simultană', 'Reuniune, intersecție, diferență, perechi cu o proprietate dată.', v_s, 'A', 10, 243)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 3.3', 'Aplică metodele Divide et Impera și Greedy', v_g, 10, 1033)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M244', 'Rezolvă prin Divide et Impera probleme pe liste și numere', 'Sumă, maxim, numărare, putere.', v_s, 'A', 10, 244),
    ('M245', 'Sortează o listă prin Divide et Impera', 'Aplică sortarea prin interclasare sau sortarea rapidă.', v_s, 'A', 10, 245),
    ('M246', 'Rezolvă probleme prin metoda Greedy', 'Selectări, planificări, repartizări.', v_s, 'A', 10, 246),
    ('M247', 'Ordonează datele după criteriul Greedy', 'Alege cheia de sortare potrivită problemei.', v_s, 'A', 10, 247)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 3.4', 'Utilizează elemente de limbaj pentru prelucrarea datelor', v_g, 10, 1034)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M248', 'Folosește operatorii și metodele clasei set', 'În programe complete.', v_s, 'A', 10, 248),
    ('M249', 'Folosește slicing și metodele clasei str', 'În programe complete.', v_s, 'A', 10, 249),
    ('M250', 'Convertește și formatează date', 'str, int, ord, chr, f-string.', v_s, 'A', 10, 250),
    ('M251', 'Folosește split și join', 'Citește mai multe valori de pe o linie și asamblează texte.', v_s, 'A', 10, 251),
    ('M252', 'Actualizează și parcurge un dicționar', 'Adaugă, modifică, șterge, parcurge perechi.', v_s, 'A', 10, 252),
    ('M253', 'Parcurge și modifică structuri mixte', 'Bucle imbricate, adăugare și ștergere de componente.', v_s, 'A', 10, 253)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 3.5', 'Utilizează subprograme recursive pentru implementarea algoritmilor', v_g, 10, 1035)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M254', 'Scrie subprograme recursive cu numere', 'Cifre, divizori, sume, puteri, șiruri recurente.', v_s, 'A', 10, 254),
    ('M255', 'Scrie subprograme recursive cu liste și șiruri', 'Parcurgere, inversare, verificare.', v_s, 'A', 10, 255)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;

  SELECT id INTO v_g FROM public.competencies_general WHERE regexp_replace(code, '\D', '', 'g') = '4';
  IF v_g IS NULL THEN
    INSERT INTO public.competencies_general (code, title, sort_order) VALUES ('CG 4', 'Analizează aplicabilitatea modelelor și alege soluția potrivită', 4) RETURNING id INTO v_g;
  END IF;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 4.1', 'Analizează avantajele și limitele modelelor de organizare a datelor', v_g, 10, 1041)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M256', 'Compară lista, mulțimea, șirul și dicționarul', 'După ordine, dubluri, acces și modificare.', v_s, 'A', 10, 256),
    ('M257', 'Alege modelul potrivit unei probleme', 'Pornind de la datele și operațiile din enunț.', v_s, 'A', 10, 257),
    ('M258', 'Analizează avantajele unui model mixt', 'Față de mai multe liste separate.', v_s, 'A', 10, 258)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 4.2', 'Analizează aplicabilitatea căutării binare și a interclasării', v_g, 10, 1042)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M259', 'Compară căutarea binară cu cea secvențială', 'După condiții și numărul de pași.', v_s, 'A', 10, 259),
    ('M260', 'Compară interclasarea cu alipirea urmată de sortare', 'După numărul de operații.', v_s, 'A', 10, 260),
    ('M261', 'Analizează cazurile-limită', 'Listă vidă, un singur element, valoare absentă, valori egale.', v_s, 'A', 10, 261)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 4.3', 'Analizează aplicabilitatea metodelor Divide et Impera și Greedy', v_g, 10, 1043)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M262', 'Găsește un contraexemplu pentru un criteriu Greedy', 'Arată că alegerea nu conduce mereu la soluția optimă.', v_s, 'A', 10, 262),
    ('M263', 'Compară o soluție Divide et Impera cu una iterativă', 'Avantaje și dezavantaje.', v_s, 'A', 10, 263),
    ('M264', 'Alege între metodele studiate', 'Justifică alegerea pentru o problemă dată.', v_s, 'A', 10, 264)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 4.4', 'Analizează elementele de limbaj pentru a alege soluția adecvată', v_g, 10, 1044)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M265', 'Compară o metodă predefinită cu o parcurgere scrisă de elev', 'Claritate, număr de pași, situații tratate.', v_s, 'A', 10, 265),
    ('M266', 'Deosebește copierea de referirea aceluiași obiect', 'Analizează efectul lui B = A față de o copie.', v_s, 'A', 10, 266),
    ('M267', 'Determină scopul unui program dat', 'Program care prelucrează șiruri, mulțimi sau dicționare.', v_s, 'A', 10, 267)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 4.5', 'Analizează aplicabilitatea subprogramelor recursive', v_g, 10, 1045)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M268', 'Compară varianta recursivă cu cea iterativă', 'Claritate, număr de pași, memorie.', v_s, 'A', 10, 268),
    ('M269', 'Identifică apelurile repetate inutil', 'De exemplu la calculul direct al termenilor Fibonacci.', v_s, 'A', 10, 269),
    ('M270', 'Analizează adâncimea recursivității', 'Leagă numărul de apeluri de limita din Python.', v_s, 'A', 10, 270)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;

  SELECT id INTO v_g FROM public.competencies_general WHERE regexp_replace(code, '\D', '', 'g') = '5';
  IF v_g IS NULL THEN
    INSERT INTO public.competencies_general (code, title, sort_order) VALUES ('CG 5', 'Evaluează corectitudinea și eficiența soluțiilor', 5) RETURNING id INTO v_g;
  END IF;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 5.1', 'Argumentează alegerea modelului de organizare a datelor', v_g, 10, 1051)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M271', 'Justifică alegerea structurii de date', 'Cu argumente legate de operațiile cerute.', v_s, 'A', 10, 271),
    ('M272', 'Verifică dacă modelul păstrează toate informațiile necesare', 'Ordine, dubluri, legături între date.', v_s, 'A', 10, 272)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 5.2', 'Evaluează soluțiile care folosesc căutarea binară și interclasarea', v_g, 10, 1052)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M273', 'Testează programul pe cazuri relevante', 'Inclusiv cazuri-limită.', v_s, 'A', 10, 273),
    ('M274', 'Estimează numărul de pași', 'O(log n) pentru căutare, O(n + m) pentru interclasare.', v_s, 'A', 10, 274),
    ('M275', 'Depistează și corectează greșeli tipice', 'Buclă infinită, elemente pierdute, condiție greșită.', v_s, 'A', 10, 275)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 5.3', 'Evaluează algoritmii Divide et Impera și Greedy', v_g, 10, 1053)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M276', 'Verifică dacă soluția Greedy este optimă', 'Compară cu toate variantele, pe exemple mici.', v_s, 'A', 10, 276),
    ('M277', 'Estimează complexitatea unui algoritm Divide et Impera', 'Din numărul de niveluri și costul combinării.', v_s, 'A', 10, 277),
    ('M278', 'Corectează un algoritm Divide et Impera sau Greedy', 'Caz de bază, împărțire, criteriu.', v_s, 'A', 10, 278)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 5.4', 'Evaluează programele care folosesc elementele de limbaj studiate', v_g, 10, 1054)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M279', 'Testează programe cu șiruri, mulțimi și dicționare', 'Alege date care verifică fiecare situație.', v_s, 'A', 10, 279),
    ('M280', 'Compară eficiența apartenenței la listă, mulțime și dicționar', 'Explică diferența pentru multe interogări.', v_s, 'A', 10, 280),
    ('M281', 'Corectează erori de execuție specifice', 'IndexError, KeyError, TypeError.', v_s, 'A', 10, 281)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 5.5', 'Evaluează programele care folosesc subprograme recursive', v_g, 10, 1055)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M282', 'Verifică dacă recursivitatea se încheie', 'Condiția de oprire se atinge pentru orice date valide.', v_s, 'A', 10, 282),
    ('M283', 'Evaluează eficiența unui subprogram recursiv', 'Numărul de apeluri și posibilitatea de îmbunătățire.', v_s, 'A', 10, 283),
    ('M284', 'Corectează un subprogram recursiv', 'Condiție de oprire lipsă, parametru neschimbat, return lipsă.', v_s, 'A', 10, 284)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;

  SELECT id INTO v_g FROM public.competencies_general WHERE regexp_replace(code, '\D', '', 'g') = '6';
  IF v_g IS NULL THEN
    INSERT INTO public.competencies_general (code, title, sort_order) VALUES ('CG 6', 'Elaborează algoritmi și programe adaptate cerințelor', 6) RETURNING id INTO v_g;
  END IF;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 6.1', 'Proiectează algoritmi pentru organizarea și prelucrarea datelor', v_g, 10, 1061)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M285', 'Proiectează modelul de date al unei aplicații', 'Stabilește structurile și legăturile dintre ele.', v_s, 'A', 10, 285),
    ('M286', 'Proiectează operațiile de gestionare a datelor', 'Adăugare, actualizare, ștergere, căutare.', v_s, 'A', 10, 286)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 6.2', 'Proiectează soluții bazate pe căutarea binară și interclasare', v_g, 10, 1062)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M287', 'Adaptează căutarea binară la o cerință nouă', 'De exemplu căutarea celei mai bune valori posibile.', v_s, 'A', 10, 287),
    ('M288', 'Proiectează o soluție prin interclasare', 'Combină sau compară mai multe surse de date ordonate.', v_s, 'A', 10, 288)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 6.3', 'Proiectează algoritmi Divide et Impera și Greedy', v_g, 10, 1063)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M289', 'Proiectează un algoritm Divide et Impera', 'Stabilește subproblemele, cazul de bază și combinarea.', v_s, 'A', 10, 289),
    ('M290', 'Formulează un criteriu Greedy propriu', 'Îl verifică pe exemple și pe contraexemple.', v_s, 'A', 10, 290)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 6.4', 'Implementează aplicații cu elementele de limbaj studiate', v_g, 10, 1064)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M291', 'Realizează o aplicație de prelucrare a textelor', 'Validare, criptare, statistici.', v_s, 'A', 10, 291),
    ('M292', 'Realizează o aplicație de evidență a datelor', 'Cu dicționare și structuri mixte.', v_s, 'A', 10, 292),
    ('M293', 'Realizează o aplicație cu date în tabel', 'Hărți, table de joc, orare, situații.', v_s, 'A', 10, 293)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
  INSERT INTO public.competencies_specific (code, title, general_id, grade, sort_order) VALUES ('X.CS 6.5', 'Implementează aplicații care integrează subprograme recursive', v_g, 10, 1065)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, grade = 10 RETURNING id INTO v_s;
  INSERT INTO public.microcompetencies (code, title, description, specific_id, category, grade, sort_order) VALUES
    ('M294', 'Proiectează subprograme recursive pentru o cerință proprie', 'Stabilește parametrii, oprirea și rezultatul.', v_s, 'A', 10, 294),
    ('M295', 'Organizează o aplicație în subprograme', 'Inclusiv recursive, cu roluri clare.', v_s, 'A', 10, 295)
    ON CONFLICT (code) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, specific_id = EXCLUDED.specific_id, grade = 10;
END $$;

-- Profilul și rapoartele arată numai competențele clasei în care este elevul.
CREATE OR REPLACE FUNCTION public.get_student_competency_profile(p_user_id uuid, p_mode text DEFAULT 'blended'::text)
 RETURNS TABLE(general_id uuid, general_code text, general_title text, specific_id uuid, specific_code text, specific_title text, attempts bigint, score_sum numeric, max_sum numeric, mastery numeric, has_micro boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_grade smallint;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  IF auth.uid() <> p_user_id
     AND NOT can_teacher_view_student(auth.uid(), p_user_id)
     AND NOT has_role(auth.uid(), 'admin'::app_role)
  THEN RAISE EXCEPTION 'Not authorized to view this profile'; END IF;

  IF p_mode NOT IN ('blended', 'tests_only', 'self_only') THEN
    p_mode := 'blended';
  END IF;

  -- Clasa elevului; dacă ea nu are încă o programă în aplicație, folosim cea mai apropiată clasă anterioară.
  SELECT max(cs.grade) INTO v_grade
  FROM public.competencies_specific cs
  WHERE cs.grade <= COALESCE((SELECT pr.study_grade FROM public.profiles pr WHERE pr.user_id = p_user_id), 9);

  RETURN QUERY
  SELECT g.id, g.code, g.title, s.id, s.code, s.title,
    COALESCE(SUM(sc.attempts), 0)::bigint,
    COALESCE(SUM(
      CASE p_mode
        WHEN 'tests_only' THEN sc.test_score_sum
        WHEN 'self_only'  THEN sc.self_score_sum
        ELSE sc.score_sum
      END
    ), 0)::numeric,
    COALESCE(SUM(
      CASE p_mode
        WHEN 'tests_only' THEN sc.test_max_sum
        WHEN 'self_only'  THEN sc.self_max_sum
        ELSE sc.max_sum
      END
    ), 0)::numeric,
    CASE WHEN COALESCE(SUM(
            CASE p_mode
              WHEN 'tests_only' THEN sc.test_max_sum
              WHEN 'self_only'  THEN sc.self_max_sum
              ELSE sc.max_sum
            END), 0) > 0
         THEN (SUM(
            CASE p_mode
              WHEN 'tests_only' THEN sc.test_score_sum
              WHEN 'self_only'  THEN sc.self_score_sum
              ELSE sc.score_sum
            END) /
           SUM(
            CASE p_mode
              WHEN 'tests_only' THEN sc.test_max_sum
              WHEN 'self_only'  THEN sc.self_max_sum
              ELSE sc.max_sum
            END))::numeric
         ELSE NULL END,
    BOOL_OR(m.id IS NOT NULL) AS has_micro
  FROM public.competencies_general g
  JOIN public.competencies_specific s ON s.general_id = g.id
  LEFT JOIN public.microcompetencies m ON m.specific_id = s.id
  LEFT JOIN public.student_competency_scores sc
    ON sc.microcompetency_id = m.id AND sc.user_id = p_user_id
  WHERE s.grade = v_grade
  GROUP BY g.id, g.code, g.title, g.sort_order, s.id, s.code, s.title, s.sort_order
  ORDER BY g.sort_order, s.sort_order;
END;
$function$;
