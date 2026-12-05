import { beforeEach, describe, expect, it, vi } from "vitest";
import { Capacitor } from "@capacitor/core";
import { loadAdSenseIfConsented, setCookieConsent } from "./cookieConsent";

vi.mock("@capacitor/core", () => ({
  Capacitor: { isNativePlatform: vi.fn(() => false) },
}));

describe("AdSense consent and platform protection", () => {
  beforeEach(() => {
    localStorage.clear();
    document.getElementById("pyro-adsense-script")?.remove();
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(false);
  });

  it("does not load AdSense before a consent choice", () => {
    loadAdSenseIfConsented();
    expect(document.querySelector('script[src*="adsbygoogle.js"]')).toBeNull();
  });

  it("does not load AdSense when only essential storage is accepted", () => {
    setCookieConsent("essential");
    loadAdSenseIfConsented();
    expect(document.querySelector('script[src*="adsbygoogle.js"]')).toBeNull();
  });

  it("never loads web ads on native platforms even with accepted consent", () => {
    setCookieConsent("accepted");
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true);
    loadAdSenseIfConsented();
    expect(document.querySelector('script[src*="adsbygoogle.js"]')).toBeNull();
  });

  it("loads the correct publisher only once on consenting web browsers", () => {
    setCookieConsent("accepted");
    loadAdSenseIfConsented();
    loadAdSenseIfConsented();
    const scripts = document.head.querySelectorAll<HTMLScriptElement>('script[src*="adsbygoogle.js"]');
    expect(scripts).toHaveLength(1);
    expect(scripts[0]?.src).toBe("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8441862030200888");
    expect(scripts[0]?.async).toBe(true);
    expect(scripts[0]?.crossOrigin).toBe("anonymous");
  });
});