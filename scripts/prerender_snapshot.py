"""Captures the rendered text of every public page in public/sitemap-pages.xml.

Run from the project root with the dev server on :8080:
    python3 scripts/prerender_snapshot.py
Writes prerender/pages.json, which the Vite plugin (scripts/prerender-plugin.ts)
turns into one static HTML file per page at build time.
"""
import asyncio, json, re, sys
from playwright.async_api import async_playwright, expect

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8080"
SITE = "https://pyroskill.info"
locs = re.findall(r"<loc>(.*?)</loc>", open("public/sitemap-pages.xml", encoding="utf-8").read())
paths = [l.replace(SITE, "") or "/" for l in locs]

EXTRACT = r"""
() => {
  const root = document.querySelector('#root');
  const KEEP = new Set(['H1','H2','H3','H4','P','PRE','CODE','UL','OL','LI','A','STRONG','EM','TABLE','THEAD','TBODY','TR','TH','TD','SECTION','ARTICLE','BLOCKQUOTE']);
  const DROP = new Set(['SCRIPT','STYLE','IFRAME','SVG','BUTTON','NOSCRIPT','INPUT','TEXTAREA','SELECT','HEADER','FOOTER','NAV','CANVAS','IMG','DIALOG']);
  const esc = (s) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const walk = (n, inPre) => {
    if (n.nodeType === 3) { const t = inPre ? n.textContent : n.textContent.replace(/\s+/g,' '); return esc(t); }
    if (n.nodeType !== 1) return '';
    const tag = n.tagName;
    // Figurile din articole (img în <figure>) rămân în HTML, cu alt și dimensiuni.
    if (tag === 'IMG' && n.closest('figure')) {
      const at = (k) => esc(n.getAttribute(k) || '').replace(/"/g,'&quot;');
      if (!at('src').startsWith('/images/')) return '';
      return `<img src="${at('src')}" alt="${at('alt')}" width="${at('width')}" height="${at('height')}" loading="lazy">`;
    }
    if (DROP.has(tag) || n.getAttribute('aria-hidden') === 'true' || n.hidden) return '';
    const pre = inPre || tag === 'PRE';
    let inner = '';
    for (const c of n.childNodes) inner += walk(c, pre);
    if (!KEEP.has(tag)) return (/^(DIV|DD|DT|DL|DETAILS|SUMMARY|MAIN|ASIDE|FIGURE|FIGCAPTION|LABEL)$/.test(tag) && inner.trim()) ? ' ' + inner + ' ' : inner;
    if (!inner.trim()) return '';
    const t = tag.toLowerCase();
    if (t === 'a') {
      const h = n.getAttribute('href') || '';
      if (!h.startsWith('/') || h.startsWith('//')) return inner;
      return `<a href="${esc(h).replace(/"/g,'&quot;')}">${inner.trim()}</a>`;
    }
    return `<${t}>${pre ? inner : inner.trim()}</${t}>`;
  };
  const main = root.querySelector('main') || root;
  const DEFAULT = 'Învață Python pas cu pas, exersând. Aplicație educațională';
  const html = walk(main, false).replace(/[ \t]{2,}(?![^<]*<\/code>)/g,' ').trim();
  // Helmet adaugă propriul meta la final; primul este cel implicit din index.html.
  const metas = [...document.querySelectorAll('meta[name="description"]')].map(m => m.content || '');
  let description = [...metas].reverse().find(c => c && !c.startsWith(DEFAULT)) || '';
  if (!description) {
    const text = (main.querySelector('h1') ? [...main.querySelectorAll('p')].map(p => p.textContent).join(' ') : main.textContent).replace(/\s+/g,' ').trim();
    description = text.length <= 155 ? text : text.slice(0, 155).replace(/\s+\S*$/, '') + '…';
  }
  return { title: document.title, description, html };
}
"""

async def grab(ctx, path, out, warn):
    page = await ctx.new_page()
    try:
        await page.goto(BASE + path + ("&" if "?" in path else "?") + "sw=off")
        await expect(page.locator("#root h1").first).to_be_visible(timeout=20000)
        try:
            await page.wait_for_function("document.title !== 'PyRo - Învață Python'", timeout=4000)
        except Exception:
            pass  # pagina folosește titlul implicit
        # Deschide acordeoanele (răspunsuri, întrebări frecvente) ca textul lor să fie în HTML.
        await page.evaluate("""() => document.querySelectorAll('#root main [aria-expanded="false"]:not([role="combobox"])').forEach(b => b.click())""")
        try:
            await expect(page.locator('#root main [aria-expanded="false"]:not([role="combobox"])')).to_have_count(0, timeout=3000)
        except AssertionError:
            pass  # acordeon cu un singur panou deschis: rămâne doar ultimul
        data = await page.evaluate(EXTRACT)
        if "negăsit" in data["html"][:300].lower() or "404" in data["title"]:
            raise RuntimeError("pagina arată mesajul de negăsit")
        out[path] = data
    except Exception as e:
        warn.append(f"{path}: {str(e).splitlines()[0]}")
    finally:
        await page.close()

async def main():
    out, warn = {}, []
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        ctx = await b.new_context(viewport={"width": 1280, "height": 1800})
        sem = asyncio.Semaphore(4)
        async def run(path):
            async with sem:
                await grab(ctx, path, out, warn)
        await asyncio.gather(*(run(x) for x in paths))
        await b.close()
    ordered = {k: out[k] for k in paths if k in out}
    json.dump(ordered, open("prerender/pages.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    for k, v in ordered.items():
        words = len(re.sub(r"<[^>]+>", " ", v["html"]).split())
        print(f"{words:6d}  {k}")
    print(f"{len(ordered)}/{len(paths)} pagini capturate")
    for w in warn: print("AVERTISMENT", w)

asyncio.run(main())
