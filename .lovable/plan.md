# Rezolvare în tandem pentru provocări (doar Profesor AI)

## Ce vede profesorul
- La atribuirea unei provocări de tip problemă apare comutatorul „Rezolvare în tandem” (implicit oprit).
- Profesorii fără plan Profesor AI văd opțiunea blocată, cu eticheta „Profesor AI” și o explicație scurtă.
- Când e activ, profesorul alege modul de formare a echipelor:
  1. **Elevii își aleg partenerul** – fiecare elev trimite o invitație unui coleg din clasă; acesta acceptă sau refuză.
  2. **Aleator** – PyRo formează perechile automat la publicarea provocării (sau imediat, dacă e publicată acum).
  3. **Manual** – profesorul trage elevii în perechi dintr-o listă cu numele din catalog.
- Număr impar de elevi: ultima echipă devine de 3 (la aleator și manual).
- În cardul provocării profesorul vede echipele formate și poate muta un elev între echipe sau poate reface distribuirea cât timp nu s-a predat nimic.
- Profesorul (și co-profesorul) poate deschide în mod citire codul comun al oricărei echipe.

## Ce vede elevul
- Pe provocare apare insigna „În tandem” și numele partenerului (nickname-ul, nu numele din catalog, pentru ceilalți elevi).
- În modul „își aleg partenerul”: buton „Alege partener”, listă cu colegii fără echipă, invitații primite.
- Editorul comun: ambii scriu în același cod în timp real, cu cursorul colorat al partenerului și indicator „online / offline”.
- Oricine din echipă poate rula codul; când testele trec, problema se marchează rezolvată și XP-ul se acordă **ambilor**.
- Dacă partenerul lipsește, elevul poate lucra singur în același cod; munca se salvează și partenerul o găsește la revenire.

## Ce rămâne neatins
- Provocările fără tandem, problemele din catalog, lecțiile și testele funcționează exact ca acum.
- Editorul existent nu se modifică; tandemul folosește un editor separat, deschis doar dintr-o provocare cu tandem activ.

## Etape de construcție
1. Date și reguli: tabel pentru echipe și invitații, verificare server-side a planului Profesor AI.
2. Opțiunea în atribuirea provocării + cele 3 moduri de formare a echipelor + vizualizare/editare echipe.
3. Ecranul elevului: alegere partener, invitații, insigna „În tandem”.
4. Editorul comun în timp real, salvare automată, rulare teste, XP pentru ambii.
5. Vizualizarea codului echipei de către profesor.
6. Bump de versiune la 1.253 (code 253) pe web, Android și iOS.

## Detalii tehnice
- Tabele noi: `tandem_teams` (challenge_id, class_id, code_snapshot, updated_at, solved_at), `tandem_team_members` (team_id, student_id, unique per challenge), `tandem_invites` (challenge_id, from, to, status). Coloane noi pe `challenges`: `tandem_enabled boolean default false`, `tandem_mode text` ('student_choice' | 'random' | 'manual'). RLS: membrii echipei și profesorii clasei (`is_class_teacher`) văd/editează; elevii nu pot scrie direct în membri – doar prin RPC-uri.
- RPC-uri SECURITY DEFINER: `tandem_assign_random`, `tandem_set_teams` (manual), `tandem_invite` / `tandem_respond_invite`, `tandem_save_code`, `tandem_complete` (acordă XP ambilor prin logica existentă `award_progress`, idempotent). Fiecare RPC de profesor verifică planul Profesor AI pe server; un trigger blochează `tandem_enabled = true` pentru profesorii fără plan.
- Distribuirea aleatoare la publicare programată: se face leneș la prima deschidere după `publish_at` (fără cron).
- Sincronizare: Yjs + `y-codemirror.next` peste CodeMirror 6 (deja în proiect), transport prin canalele Realtime ale Lovable Cloud (broadcast + presence), cu snapshot salvat periodic (debounce ~3 s) în `tandem_teams.code_snapshot`. Fără server suplimentar, fără credite AI.
- Componentă nouă `TandemCodeEditor` + pagină/mod separat; rularea folosește `usePyodide` existent (inclusiv oprirea la bucla infinită).
- Teste: formarea perechilor aleatoare (fără dubluri, impar → trio), validarea perechilor manuale, blocarea pentru non-Profesor AI.
- Regula în AGENTS.md: tandemul e izolat în module proprii și nu atinge editorul/fluxul individual.

## Optional ideas
- Roluri alternative (unul scrie, celălalt ghidează) cu schimb la fiecare 10 minute.
- Notă individuală per membru, pe baza contribuției în cod.
