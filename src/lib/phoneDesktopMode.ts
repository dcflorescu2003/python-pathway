/**
 * Telefon cu „Site pentru computer” pornit: browserul ignoră meta viewport și desenează pagina
 * pe ~980 px, micșorată, deci textul nu se poate citi. Întoarce factorul cu care trebuie mărită
 * pagina ca să arate ca pe telefon sau 1, dacă nu e cazul.
 */
export function phoneDesktopZoom(
  win: Pick<Window, "innerWidth" | "innerHeight" | "matchMedia"> & { screen: { width: number; height: number } } = window
): number {
  const { width, height } = win.screen;
  const phone = Math.min(width, height) > 0 && Math.min(width, height) <= 500 && !!win.matchMedia?.("(pointer: coarse)").matches;
  if (!phone) return 1;
  const landscape = win.innerWidth > win.innerHeight;
  const real = landscape ? Math.max(width, height) : Math.min(width, height);
  const zoom = win.innerWidth / real;
  return zoom >= 1.5 ? Math.round(zoom * 100) / 100 : 1;
}

/** Aplică mărirea și o recalculează la rotirea telefonului. Întoarce funcția de oprire. */
export function watchPhoneDesktopMode(): () => void {
  const root = document.documentElement;
  const apply = () => {
    const zoom = phoneDesktopZoom();
    root.toggleAttribute("data-phone-desktop", zoom > 1);
    if (zoom > 1) root.style.setProperty("--phone-zoom", String(zoom));
    else root.style.removeProperty("--phone-zoom");
  };
  apply();
  window.addEventListener("resize", apply);
  return () => {
    window.removeEventListener("resize", apply);
    root.removeAttribute("data-phone-desktop");
    root.style.removeProperty("--phone-zoom");
  };
}
