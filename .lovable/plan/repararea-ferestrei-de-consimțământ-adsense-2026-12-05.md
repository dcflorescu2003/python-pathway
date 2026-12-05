# Repararea ferestrei de consimțământ AdSense

## Ce am găsit
Pe site-ul publicat (pyroskill.info/invata), scriptul AdSense se încarcă, dar Google raportează explicit `adsense_fc_has_namespace_but_no_iframes`: site-ul creează din start obiectul `window.googlefc`, iar AdSense crede că fereastra de consimțământ e deja gestionată de altcineva, așa că nu o mai afișează. Cauza e în codul nostru, nu în setările AdSense.

## Ce schimb
1. Încarc fereastra oficială Google (Funding Choices) direct, cu snippetul recomandat de Google pentru `pub-8441862030200888`: scriptul de mesaje + semnalul `googlefcPresent`, înainte de AdSense.
2. Nu mai creez `window.googlefc` înainte ca Google să-l inițializeze; butonul „Setări cookie” pune cererea în coada Google doar după încărcare.
3. Păstrez regulile actuale: doar pe paginile educaționale publice, niciodată în aplicațiile native sau în iframe-uri.
4. Actualizez testele existente din `cookieConsent.test.ts`.

## Verificare
- Pe preview: confirm că se încarcă `fundingchoicesmessages.google.com` și că dispare semnalul `has_namespace_but_no_iframes`.
- Fereastra apare efectiv doar vizitatorilor din UE și după publicare; verificarea finală o faci tu din România, în incognito, fără adblocker.

## Detalii tehnice
- `src/lib/cookieConsent.ts`: `loadAdSense()` adaugă `<script async src="https://fundingchoicesmessages.google.com/i/pub-8441862030200888?ers=1">` și iframe-ul ascuns `googlefcPresent`, apoi `adsbygoogle.js`; elimin `getPrivacyMessaging()` din încărcare.
- `openCookieSettings()` folosește `window.googlefc = window.googlefc || {}; callbackQueue` doar după ce scriptul FC e în pagină.
