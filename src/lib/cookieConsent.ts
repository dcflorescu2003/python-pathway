// Gestionarea consimțământului pentru cookie-uri / reclame (GDPR, web only).
// Alegerea utilizatorului se păstrează în localStorage sub cheia de mai jos.
// Notă: această cheie e intenționat globală (nu namespaced pe user.id) —
// consimțământul ține de browser/dispozitiv, nu de contul autentificat.

import { Capacitor } from "@capacitor/core";

export type CookieConsent = "accepted" | "essential";

const CONSENT_KEY = "cookie_consent";
type GooglePrivacyMessaging = {
  callbackQueue: Array<{ CONSENT_API_READY: () => void }>;
  showRevocationMessage?: () => void;
};

type PrivacyWindow = Window & { googlefc?: GooglePrivacyMessaging };

const ADSENSE_CLIENT = "ca-pub-8441862030200888";
const ADSENSE_SCRIPT_ID = "pyro-adsense-script";

export const getCookieConsent = (): CookieConsent | null => {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "accepted" || value === "essential" ? value : null;
  } catch {
    return null;
  }
};

export const setCookieConsent = (consent: CookieConsent) => {
  try {
    localStorage.setItem(CONSENT_KEY, consent);
  } catch {
    // localStorage poate fi indisponibil în mod privat; bannerul va reapărea.
  }
};

// Google CMP owns advertising consent; legacy cookie_consent is not a TCF grant.
// Load its tag only on public content pages, never in native apps or lab iframes.
export const isAdSenseContentPath = (pathname: string): boolean =>
  pathname === "/" || /^\/(invata|pseudocod|simulatoare|tutoriale)(?:\/|$)/.test(pathname);

const getPrivacyMessaging = (): GooglePrivacyMessaging => {
  const privacyWindow = window as PrivacyWindow;
  if (!privacyWindow.googlefc) privacyWindow.googlefc = { callbackQueue: [] };
  return privacyWindow.googlefc;
};

export const loadAdSense = () => {
  // Keep the guard inside the loader, regardless of its caller.
  if (Capacitor.isNativePlatform()) return;
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.self !== window.top) return;
  if (!isAdSenseContentPath(window.location.pathname)) return;
  if (document.getElementById(ADSENSE_SCRIPT_ID)) return;

  getPrivacyMessaging();
  const script = document.createElement("script");
  script.id = ADSENSE_SCRIPT_ID;
  script.async = true;
  script.crossOrigin = "anonymous";
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
  document.head.appendChild(script);
};

// Use Google's supported queue so settings also work while the CMP is loading.
export const openCookieSettings = () => {
  if (Capacitor.isNativePlatform() || typeof window === "undefined") return;
  if (window.self !== window.top) return;
  loadAdSense();
  if (!document.getElementById(ADSENSE_SCRIPT_ID)) return;
  const messaging = getPrivacyMessaging();
  messaging.callbackQueue.push({
    CONSENT_API_READY: () => messaging.showRevocationMessage?.(),
  });
};
