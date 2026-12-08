# HTML propriu pentru fiecare pagină publică (șanse mai bune la AdSense)

Da, se poate face fără risc pentru aplicație: tot ce adăugăm se întâmplă doar la publicare și produce fișiere HTML separate pentru paginile din sitemap. Aspectul, lecțiile, XP-ul, clasele, testele și plățile nu se ating. Când JavaScript pornește, pagina arată exact ca acum.

## Ce se schimbă pentru vizitatori și Google
- Fiecare pagină din sitemap (lecții, articole, pseudocod, simulatoare, tutoriale, huburi de clasă) primește titlu, descriere, adresă canonică și textul complet direct în HTML, vizibil la „View source”.
- Adresele inventate primesc o pagină marcată „nu indexa” direct în HTML.
- Articolele de clasa a X-a / a XI-a nu mai apar etichetate „clasa a IX-a”.
- Pagina principală descrie corect clasele IX–XI, simulatoarele și pseudocodul, cu linkuri.
- Primești o listă cu simulatoarele care au sub 300 de cuvinte de explicație; nu scriu conținut nou până nu o vezi.

## Ordinea lucrului
1. Generator la build: citește sitemapul unic, pornește de la HTML-ul construit (scripturi, CSS și eticheta AdSense neschimbate) și scrie un fișier pentru fiecare adresă, cu titlu/descriere/canonical/og și conținut semantic (h1, h2/h3, paragrafe, cod în pre/code, linkuri interne) luat direct din fișierele de date. O pagină care eșuează dă avertisment, nu oprește publicarea. Noscript rămâne doar pe pagina principală.
2. Pagina 404 cu noindex în HTML. Status HTTP 404 real depinde de găzduire; o aplicație statică nu îl poate garanta — verific și raportez sincer. Rutele aplicației (/auth, /lesson, /chapter, /admin) rămân neatinse.
3. Corectura etichetei de clasă în articole (titlu, descriere, text) din clasa reală a capitolului.
4. index.html: descriere cu diacritice, eliminarea dublurii mobile-web-app-capable, zoom permis pe web; blocarea zoomului adăugată din cod doar în aplicațiile native.
5. Secțiunea „Ce înveți în PyRo” actualizată.
6. Numărătoarea cuvintelor pe simulatoare și lista pentru tine.
7. Test automat: 3 adrese (articol /invata, /pseudocod, /simulatoare) au titluri diferite, canonical corect și peste 300 de cuvinte în conținutul brut.
8. Raport final: toate paginile generate, numărul de cuvinte pentru fiecare, avertismentele.

## Riscuri și cum le evit
- Textul din HTML trebuie să fie același cu cel afișat (altfel Google poate considera „cloaking”): îl iau din aceleași date pe care le folosește pagina.
- React înlocuiește conținutul la pornire (fără hidratare), deci nu pot apărea erori de nepotrivire.
- Dacă generatorul ar avea o problemă, rezultatul e cel de acum: publicarea continuă normal.
- Aplicațiile din magazine nu sunt afectate: ele nu folosesc aceste fișiere, iar zoomul rămâne blocat acolo.

## Detalii tehnice
- Plugin Vite cu hook closeBundle în vite.config.ts; titlurile/descrierile din aceleași surse ca useSeoHead; markdown convertit cu renderToStaticMarkup/conversie simplă, cu escapare HTML.
- Conținutul pentru /, /about, /contact, /support, /privacy-policy, /terms-of-use prin renderToStaticMarkup dacă merge fără erori, altfel rezumat scris manual.
- Reguli AGENTS.md respectate: un singur sitemap, WebOnly, AdSense în spatele verificărilor de nativ/hostname, consimțământul Google neocolit. Regula despre noscript se actualizează pentru a menționa noua prerandare.
- Test vitest pe ieșirea generatorului.
