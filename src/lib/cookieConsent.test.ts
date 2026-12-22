import { beforeEach, describe, expect, it, vi } from "vitest";
import { Capacitor } from "@capacitor/core";
import { isAdSenseContentPath, loadAdSense, openCookieSettings, setCookieConsent } from "./cookieConsent";

vi.mock("@capacitor/core", () => ({
  Capacitor: { isNativePlatform: vi.fn(() => false) },
}));

type PrivacyWindow = Window & {
  googlefc?: { callbackQueue: Array<{ CONSENT_API_READY: () => void }>; showRevocationMessage?: () => void };
};

describe("AdSense Google CMP and platform protection", () => {
  beforeEach(() => {
    localStorage.clear();
    document.getElementById("pyro-adsense-script")?.remove();
    document.getElementById("pyro-google-fc-script")?.remove();
    delete (window as PrivacyWindow).googlefc;
    window.history.replaceState({}, "", "/invata/clasa-9");
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(false);
  });

  it("bootstraps the published Google CMP before a local consent choice", () => {
    loadAdSense();
    expect(document.querySelector('script[src*="adsbygoogle.js"]')).not.toBeNull();
    expect(localStorage.getItem("cookie_consent")).toBeNull();
  });

  it("loads Google's consent message tag and does not pre-create its namespace", () => {
    loadAdSense();
    expect(document.querySelector('script[src^="https://fundingchoicesmessages.google.com/i/pub-8441862030200888"]')).not.toBeNull();
    expect((window as PrivacyWindow).googlefc).toBeUndefined();
  });

  it("does not treat a legacy refusal as a reason to hide Google's consent settings", () => {
    setCookieConsent("essential");
    loadAdSense();
    expect(document.querySelector('script[src*="adsbygoogle.js"]')).not.toBeNull();
    expect(localStorage.getItem("cookie_consent")).toBe("essential");
  });

  it("never loads web ads or privacy messaging on native platforms", () => {
    setCookieConsent("accepted");
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true);
    loadAdSense();
    openCookieSettings();
    expect(document.querySelector('script[src*="adsbygoogle.js"]')).toBeNull();
    expect((window as PrivacyWindow).googlefc).toBeUndefined();
  });

  it("loads the correct publisher only once on public content pages", () => {
    loadAdSense();
    loadAdSense();
    const scripts = document.head.querySelectorAll<HTMLScriptElement>('script[src*="adsbygoogle.js"]');
    expect(scripts).toHaveLength(1);
    expect(scripts[0]?.src).toBe("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8441862030200888");
    expect(scripts[0]?.async).toBe(true);
    expect(scripts[0]?.crossOrigin).toBe("anonymous");
  });

  it("never bootstraps Google messaging inside an iframe", () => {
    const frame = document.createElement("iframe");
    document.body.appendChild(frame);
    const framedWindow = frame.contentWindow;
    if (!framedWindow) throw new Error("Frame window missing");
    const self = vi.spyOn(window, "self", "get").mockReturnValue(framedWindow as typeof window);
    try {
      loadAdSense();
      openCookieSettings();
      expect(document.querySelector('script[src*="adsbygoogle.js"]')).toBeNull();
      expect((window as PrivacyWindow).googlefc).toBeUndefined();
    } finally {
      self.mockRestore();
      frame.remove();
    }
  });

  it.each(["/auth", "/account", "/teacher", "/test/123", "/privacy-policy", "/algolab/index.html", "/invata-fake"])("does not bootstrap on interface or unrelated page %s", (path) => {
    window.history.replaceState({}, "", path);
    loadAdSense();
    expect(document.querySelector('script[src*="adsbygoogle.js"]')).toBeNull();
    expect(isAdSenseContentPath(path)).toBe(false);
  });

  it.each(["/", "/invata/clasa-9", "/pseudocod/simulator", "/simulatoare/factorial"])("allows public educational content %s", (path) => {
    expect(isAdSenseContentPath(path)).toBe(true);
  });

  it("does not load either script on tutorials, but still loads both on public lessons", () => {
    for (const path of ["/tutoriale/elevi", "/tutoriale/profesori/notare-ai"]) {
      window.history.replaceState({}, "", path);
      loadAdSense();
      expect(document.getElementById("pyro-google-fc-script")).toBeNull();
      expect(document.getElementById("pyro-adsense-script")).toBeNull();
      expect(isAdSenseContentPath(path)).toBe(false);
    }

    window.history.replaceState({}, "", "/invata/clasa-9");
    loadAdSense();
    expect(document.getElementById("pyro-google-fc-script")).not.toBeNull();
    expect(document.getElementById("pyro-adsense-script")).not.toBeNull();
  });

  it("queues the official Google revocation entrypoint without changing a local choice", () => {
    setCookieConsent("essential");
    openCookieSettings();
    const messaging = (window as PrivacyWindow).googlefc;
    const reopen = vi.fn();
    if (!messaging) throw new Error("Google privacy queue missing");
    messaging.showRevocationMessage = reopen;
    expect(reopen).not.toHaveBeenCalled();
    messaging.callbackQueue[0]?.CONSENT_API_READY();
    expect(reopen).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("cookie_consent")).toBe("essential");
  });
});
