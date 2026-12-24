import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { studentGuide } from "./students";
import { teacherGuide } from "./teachers";
import { TEACHER_TEST_LIMITS } from "@/lib/teacherLimits";

const sitemap = readFileSync("public/sitemap-pages.xml", "utf8");
const oldStudent = ["creeaza-cont", "lectii-xp-nivele", "vieti-streak", "rezolva-problema", "alatura-te-clasei", "test-sau-provocare", "premium-elev"];
const oldTeacher = ["profesor-verificat", "creeaza-clasa", "construieste-test", "cum-functioneaza-testele", "trimite-provocare", "notare-ai", "analitice-rapoarte", "profil-competente", "premium-profesor"];

describe("ghidurile pentru elevi și profesori", () => {
  it("păstrează câte o secțiune pentru fiecare adresă veche de tutorial", () => {
    expect(studentGuide.sections.map((s) => s.id)).toEqual(expect.arrayContaining(oldStudent));
    expect(teacherGuide.sections.map((s) => s.id)).toEqual(expect.arrayContaining(oldTeacher));
  });
  it.each([studentGuide, teacherGuide].map((g) => [g.path, g] as const))("%s are ancore unice, tabele complete și legături valide", (path, g) => {
    expect(new Set(g.sections.map((s) => s.id)).size).toBe(g.sections.length);
    for (const s of g.sections) {
      for (const r of s.table?.rows ?? []) expect(r.length, s.id).toBe(s.table!.head.length);
      if (s.image?.src.startsWith("/images/")) expect(existsSync(`public${s.image.src}`), s.image.src).toBe(true);
    }
    for (const l of g.links) expect(sitemap).toContain(`https://pyroskill.info${l.to}</loc>`);
    expect(sitemap).toContain(`https://pyroskill.info${path}</loc>`);
    expect(sitemap).not.toContain(`https://pyroskill.info${path}/`);
  });
  it("limitele de teste din ghid sunt cele din aplicație", () => {
    const row = teacherGuide.sections.find((s) => s.id === "premium-profesor")!.table!.rows[0];
    expect(row.slice(1)).toEqual([TEACHER_TEST_LIMITS.unverified, TEACHER_TEST_LIMITS.verified, TEACHER_TEST_LIMITS.ai].map(String));
  });
  it("nu folosește capturi cu date personale", () => {
    const used = JSON.stringify([studentGuide, teacherGuide]);
    for (const x of ["tutorial-creeaza-cont-auth", "class-analytics", "student-competency-view"]) expect(used).not.toContain(x);
  });
});
