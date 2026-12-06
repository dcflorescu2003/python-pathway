# Provocări programate (dată și oră de publicare)

## Ce se schimbă pentru profesor
- La atribuirea unei provocări apare opțiunea „Publică acum” (implicit) sau „Programează”, cu dată și oră.
- Provocările programate apar în lista clasei cu eticheta „Programată · se publică pe 12 dec, 08:00”, vizibile pentru profesorul titular și pentru co-profesori.
- Data/ora publicării se poate modifica sau se poate apăsa „Publică acum”, la fel ca termenul limită.
- Termenul limită nu poate fi înaintea datei de publicare.

## Ce se schimbă pentru elev
- Elevii nu văd provocarea (nici în listă, nici în rapoarte/fișa de lucru) până la ora publicării.
- La ora publicării devine vizibilă automat, fără nicio acțiune a profesorului.
- Rapoartele pentru părinți și statisticile elevului ignoră provocările încă nepublicate.

## Detalii tehnice
- Migrare: coloană `challenges.publish_at timestamptz not null default now()` (provocările existente rămân publicate).
- Politica RLS „Students can see challenges” primește condiția suplimentară `publish_at <= now()`; astfel ascunderea e garantată de server, nu de client. Profesorii și co-profesorii văd deja totul prin `is_class_teacher`.
- Trigger de validare: `due_date` (dacă există) ≥ data din `publish_at`.
- `useCreateChallenge` / `useUpdateChallengeGroup` acceptă `publish_at`; UI în dialogul de atribuire și în `ClassDetail.tsx` (badge „Programată”, editare, „Publică acum”).
- `useChallenges.ts` (elev): React Query cu refetch la focus și un timer până la cel mai apropiat `publish_at` cunoscut nu e posibil (elevul nu vede rândul), deci se bazează pe refetch la focus/interval existent.
- Analytics profesor: provocările programate excluse din procentele de completare până la publicare.
- Test unitar pentru regula „termen ≥ publicare” și pentru filtrarea provocărilor nepublicate în calcule.

## Idei opționale
- Notificare push către elevi la momentul publicării (ar necesita job programat).
