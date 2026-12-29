import { describe, expect, it } from "vitest";
import { phoneDesktopZoom } from "./phoneDesktopMode";

const win = (innerWidth: number, innerHeight: number, width: number, height: number, coarse: boolean) =>
  ({ innerWidth, innerHeight, screen: { width, height }, matchMedia: () => ({ matches: coarse }) }) as any;

describe("telefon în modul desktop", () => {
  it("mărește pagina desenată pe 980 px", () => expect(phoneDesktopZoom(win(980, 2100, 392, 850, true))).toBe(2.5));
  it("nu schimbă nimic pe telefonul obișnuit", () => expect(phoneDesktopZoom(win(392, 800, 392, 850, true))).toBe(1));
  it("nu schimbă nimic pe telefonul rotit", () => expect(phoneDesktopZoom(win(850, 392, 392, 850, true))).toBe(1));
  it("nu schimbă nimic pe tabletă și calculator", () => {
    expect(phoneDesktopZoom(win(980, 1300, 768, 1024, true))).toBe(1);
    expect(phoneDesktopZoom(win(1280, 800, 1280, 800, false))).toBe(1);
  });
});
