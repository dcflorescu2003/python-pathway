# Fereastra de consimțământ Google și reaprobarea AdSense

## Ce știm
- Pe site-ul publicat, scriptul Google de consimțământ se încarcă și primește setările pentru pyroskill.info, iar consola nu arată nicio eroare.
- Google răspunde că nu are niciun mesaj de afișat, chiar și cu parametrul de test `?fc=alwaysshow`. Același lucru s-a întâmplat și la testul tău în incognito.
- În AdSense, site-ul are starea „Necesită atenție”, adică este respins.
- Cel mai probabil, Google nu afișează mesajul pe un site respins. Încă nu am confirmat asta în documentația Google, așa că o verificăm la pasul 1.

## Pași
1. Verificare în AdSense, fără modificări în site:
   - Deschide Privacy & messaging și confirmă că mesajul European regulations este „Publicat” pentru pyroskill.info.
   - Deschide Site-uri → pyroskill.info și notează motivul exact al respingerii.
   - Deschide Policy Center și caută avertismente despre consimțământ, de tipul „No CMP”.
2. Codul de reclame devine vizibil imediat, pentru recenzentul AdSense:
   - Codul AdSense și eticheta de consimțământ Google se adaugă direct la începutul paginii. Acum se încarcă abia după ecranul de pornire, adică după aproximativ 1,5 secunde.
   - Reclamele rămân în afara aplicațiilor de telefon, a ferestrelor încorporate și a paginilor private (cont, autentificare, editor, profesor). Asta se păstrează printr-o verificare scurtă înainte de încărcare.
   - Încărcarea actuală din aplicație rămâne ca rezervă și nu dublează scripturile.
3. După publicare, verific pe pyroskill.info că scriptul apare din prima încărcare a paginii, doar pe paginile publice de lecții.
4. Ceri o nouă verificare în AdSense abia după ce îmbunătățim conținutul. Fereastra de consimțământ ar trebui să apară automat după aprobare.

## Detalii tehnice
- În `index.html` se adaugă, în `<head>`, un script inline care:
  - nu face nimic dacă `window.Capacitor?.isNativePlatform?.()` este adevărat sau dacă `window.self !== window.top`;
  - nu face nimic dacă pagina nu se potrivește cu `isAdSenseContentPath` (`/`, `/invata`, `/pseudocod`, `/simulatoare`, `/tutoriale`);
  - altfel, injectează `fundingchoicesmessages.google.com/i/pub-8441862030200888?ers=1`, iframe-ul `googlefcPresent` și `adsbygoogle.js?client=ca-pub-8441862030200888`, cu aceleași id-uri ca în `src/lib/cookieConsent.ts`.
- Cum id-urile sunt aceleași, `loadAdSense()` nu mai injectează nimic a doua oară. La navigarea în aplicație spre o pagină publică, loader-ul existent rămâne responsabil.
- Testele existente din `cookieConsent` se actualizează, iar regula din AGENTS.md despre bootstrap-ul CMP se completează cu încărcarea statică protejată.
- `window.googlefc` nu se creează în prealabil, pentru că asta a blocat mesajul înainte.
