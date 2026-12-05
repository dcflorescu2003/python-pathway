import { describe, expect, it } from "vitest";
import { interpretPseudocode } from "./interpreter";
import { simulatePseudocode } from "./stepInterpreter";

describe("închideri de bloc cu diacritice", () => {
  it.each([
    ['i <- 0\nrepetă\n  i <- i + 1\npână când i = 3\nscrie i', '3'],
    ['dacă 1 = 1 atunci\n  scrie "DA"\nsfârșit dacă', 'DA'],
    ['i <- 0\ncât timp i < 2 execută\n  i <- i + 1\nsfârșit cât timp\nscrie i', '2'],
    ['pentru i <- 3, 1, -1 execută\n  scrie i\nsfârșit pentru', '3\n2\n1'],
  ])("execuția și simularea au același rezultat", (code, output) => {
    const result = interpretPseudocode(code, "");
    expect(result.error).toBeUndefined();
    expect(result.output).toBe(output);
    const trace = simulatePseudocode(code, "");
    expect(trace.error).toBeUndefined();
    expect(trace.frames.at(-1)?.output).toBe(output);
  });
  it("nu schimbă textul afișat și păstrează numărul liniei", () => {
    const code = 'repetă\n  scrie "până când sfârșit dacă"\npână când 1 = 1';
    const trace = simulatePseudocode(code, "");
    expect(interpretPseudocode(code, "").output).toBe("până când sfârșit dacă");
    expect(trace.frames.find(f => f.output)?.line).toBe(2);
  });
});