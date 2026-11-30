// Wrapper protejat de înregistrare a Service Worker-ului (PWA).
//
// Service Worker-ul este singurul mod de a servi un fallback SPA la
// navigări; dacă rulează în preview (care folosește același origin ca
// aplicația publicată) poate bloca pagini reale sau poate servi conținut
// vechi. De aceea înregistrarea este refuzată în orice context de preview,
// în dev, în iframe și la cererea explicită `?sw=off`.
//
// Condiții de refuz (oricare este adevărat):
// - dev build (`!import.meta.env.PROD`)
// - rulaj în iframe
// - hostname de preview Lovable (id-preview--..., preview--...,
//   project--...-dev.lovable.app, lovableproject.com, beta.lovable.dev etc.)
// - hostname exact al delegated_preview_url (nu există la acest proiect)
// - URL curent conține `?sw=off` (kill switch)
//
// În orice context refuzat, dezînregistrăm service worker-urile existente
// care controlează `/sw.js`, pentru a nu lăsa un worker vechi activ.

const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const PREVIEW_SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];
const EXACT_PREVIEW_HOSTS = new Set([
  "lovableproject.com",
  "lovableproject-dev.com",
  "beta.lovable.dev",
]);

function isPreviewHost(hostname: string): boolean {
  if (EXACT_PREVIEW_HOSTS.has(hostname)) return true;
  if (
    PREVIEW_SUFFIXES.some(
      (suffix) => hostname === suffix.slice(1) || hostname.endsWith(suffix),
    )
  ) {
    const firstLabel = hostname.split(".")[0];
    if (PREVIEW_LABEL.test(firstLabel)) return true;
    // project--<project-id>-dev.lovable.app
    if (/^project--[\w-]+-dev$/.test(firstLabel)) return true;
  }
  if (hostname.endsWith(".lovableproject.com")) return true;
  if (hostname.endsWith(".lovableproject-dev.com")) return true;
  if (hostname.endsWith(".beta.lovable.dev")) return true;
  return false;
}

function shouldRefuse(): boolean {
  if (!import.meta.env.PROD) return true;
  if (window.self !== window.top) return true;
  const params = new URLSearchParams(window.location.search);
  if (params.get("sw") === "off") return true;
  return isPreviewHost(window.location.hostname.toLowerCase());
}

async function unregisterAppWorkers(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      registrations
        .filter((registration) =>
          registration.active?.scriptURL?.endsWith("/sw.js"),
        )
        .map((registration) => registration.unregister()),
    );
  } catch {
    // Dezînregistrarea nu este critică: dacă eșuează, următoarea vizită reîncearcă.
  }
}

export async function registerPwaServiceWorker(): Promise<void> {
  if (shouldRefuse()) {
    await unregisterAppWorkers();
    return;
  }
  if (!("serviceWorker" in navigator)) return;
  try {
    await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  } catch {
    // Fără worker, aplicația rămâne perfect funcțională online.
  }
}
