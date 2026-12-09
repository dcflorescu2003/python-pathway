# Rezolvarea în tandem ca beneficiu Profesor AI + versiunea 1.254

## Ce se schimbă

**În aplicație (cardurile care invită la abonament)**
- Fereastra „Profesor AI” (cea cu beneficiile și prețul): un rând nou „Rezolvare în tandem — elevii scriu împreună același cod, în timp real, la provocări”.
- Fereastra „Ai atins limita de teste”: textul care invită la upgrade amintește și de rezolvarea în tandem.
- Fereastra „Perioada gratuită de Profesor AI s-a încheiat”: menționează că rezolvarea în tandem face parte din beneficiile pe care le păstrezi prelungind.

**Partea publică**
- Tutorialul „Premium Profesor: ce primești în plus”: rezumatul și secțiunea Planuri includ tandemul la Profesor AI.
- Tutorialul „Cum trimiți o provocare”: o secțiune nouă „Rezolvare în tandem (Profesor AI)” — cum se activează la atribuire și cele trei moduri: elevii își aleg partenerul, distribuire aleatorie, alocare manuală; echipe de câte doi (trei dacă numărul e impar).
- Termeni de utilizare: lista de beneficii Profesor AI include rezolvarea în tandem.
- Paginile publice modificate se recapturează pentru versiunea citită de Google.

**Versiune**: 1.253 → 1.254 (code 254) pe web, Android și iOS.

## Detalii tehnice
- Fișiere: `src/components/TeacherPremiumDialog.tsx` (rând nou, icon `Users`), `src/components/teacher/TestLimitReachedDialog.tsx`, `src/components/CouponExpiredDialog.tsx`, `src/data/tutorials/teachers.ts`, `src/pages/TermsOfUsePage.tsx`.
- Rulare `python3 scripts/prerender_snapshot.py` pentru tutoriale/termeni.
- Bump în `src/lib/appVersion.ts`, `android/app/build.gradle`, `ios/App/App.xcodeproj/project.pbxproj`; actualizare memorie versiune.
- Fără schimbări de logică sau bază de date.
