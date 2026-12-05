import { afterEach, describe, expect, it, vi } from "vitest";
import { spawnSync } from "node:child_process";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { chapters, type Exercise } from "./courses";
import { chapterExercises, pseudoLessonExercises } from "./chapterExercises";
import { interpretPseudocode } from "@/lib/pseudocode/interpreter";
import FillExercise from "@/components/exercises/FillExercise";
import OrderExercise from "@/components/exercises/OrderExercise";

const exercise = (id: string): Exercise => {
  const found = chapters.flatMap(c => c.lessons).flatMap(l => l.exercises).find(e => e.id === id);
  if (!found) throw new Error(`Missing exercise ${id}`);
  return found;
};
const python = (code: string, input = "") => {
  const result = spawnSync("python3", ["-c", code], { input, encoding: "utf8", timeout: 5000 });
  expect(result.status, result.stderr).toBe(0);
  return result.stdout.trim();
};
const questionCode = (slug: string, index: number) => chapterExercises[slug][index].q.split("\n").slice(1).join("\n");
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("corecturi de execuție din raport", () => {
  it("bucla de sumare afișează numai 10", () => {
    expect(python(questionCode("recapitulare-fundamente", 4))).toBe("10");
  });
  it("funcția cu parametru implicit afișează 6", () => {
    expect(python(questionCode("subprograme", 1))).toBe("6");
  });
  it("recursivitatea afișează 1, 2, 3 fără zero", () => {
    expect(python(questionCode("recursivitate", 1))).toBe("1\n2\n3");
  });
  it("vocalele românești din mâine și înainte sunt 8", () => {
    expect(python(`s = 'mâine și înainte'\nprint(${chapterExercises["siruri-de-caractere"][1].a})`)).toBe("8");
  });
  it("docstring-ul completat este valid și aria pentru raza 2 este 12.56", () => {
    const e = exercise("c5-l9-e2");
    expect(python(`${e.codeTemplate?.replace("___", e.blanks?.[0].answer ?? "")}\nprint(aria_cerc(2))`)).toBe("12.56");
  });
  it("metoda __len__ completată permite len(Grup()) = 0", () => {
    const e = exercise("c6-l9-e2");
    expect(python(`${e.codeTemplate?.replace("___", "__len__")}\nprint(len(Grup()))`)).toBe("0");
  });
  it("ieșirea parametrului implicit mutabil coincide cu răspunsul marcat", () => {
    const e = exercise("c5-l10-e1");
    expect(python(e.question.split("\n").slice(1).join("\n"))).toBe(e.options?.find(o => o.id === e.correctOptionId)?.text);
  });
  it.each(["!=", ">"])("%s produce suma 100 a numerelor impare", answer => {
    const e = exercise("c1-l10-e6");
    expect(python(`${e.codeTemplate?.replace("___", answer)}\nprint(s)`)).toBe("100");
  });
});

describe("răspunsuri de pseudocod copiate din lecții", () => {
  const run = (slug: string, index: number, input = "", prefix = "") => {
    const result = interpretPseudocode(prefix + pseudoLessonExercises[slug][index].a, input);
    expect(result.error).toBeUndefined();
    return result.output;
  };
  it("citirea a două numere produce suma 13", () => {
    expect(run("algoritmi-variabile-citire-scriere", 2, "6\n7")).toBe("13");
  });
  it.each([["1900", "nu este bisect"], ["2000", "bisect"]])("anul %s are ramura corectă", (input, output) => {
    expect(run("structura-alternativa-daca", 2, input)).toBe(output);
  });
  it("maximul a trei numere este 9", () => {
    expect(run("structura-alternativa-daca", 3, "2\n9\n5")).toBe("9");
  });
  it("numărătoarea descrescătoare afișează 5 până la 1", () => {
    expect(run("structura-repetitiva-cat-timp", 0)).toBe("5\n4\n3\n2\n1");
  });
  it("suma cu pentru pentru n=5 este 15", () => {
    expect(run("structura-repetitiva-pentru", 1, "5")).toBe("15");
  });
  it("factorialul lui 5 este 120", () => {
    expect(run("structura-repetitiva-pentru", 3)).toBe("120");
  });
  it("bucla cu santinelă produce suma 13", () => {
    expect(run("structura-repetitiva-repeta-pana-cand", 3, "6\n7\n0")).toBe("13");
  });
  it.each([["i <- 6\n", ""], ["i <- 3\n", "3\n4\n5"]])("conversia buclei păstrează și cazul fără iterații", (prefix, output) => {
    expect(run("structura-repetitiva-repeta-pana-cand", 2, "", prefix)).toBe(output);
  });
  it("oglinditul lui 2300 este 32", () => {
    expect(run("oglinditul-unui-numar-si-palindrom", 3, "2300")).toBe("32");
  });
});

describe("validarea interactivă a completărilor și ordonării", () => {
  it.each([["c5-l9-e2", '"""'], ["c6-l9-e2", "__len__"], ["c1-l10-e6", "!="], ["c1-l10-e6", ">"]])("%s acceptă completarea %s", (id, answer) => {
    const onAnswer = vi.fn();
    render(<FillExercise exercise={exercise(id)} onAnswer={onAnswer} feedback={null} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: answer } });
    fireEvent.click(screen.getByRole("button", { name: "Verifică" }));
    expect(onAnswer).toHaveBeenCalledWith(true);
  });
  it("o comparație pentru numere pare este respinsă", () => {
    const onAnswer = vi.fn();
    render(<FillExercise exercise={exercise("c1-l10-e6")} onAnswer={onAnswer} feedback={null} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "==" } });
    fireEvent.click(screen.getByRole("button", { name: "Verifică" }));
    expect(onAnswer).toHaveBeenCalledWith(false);
  });
  it.each(["c1-l8-e2", "c2-l2-e4", "c2-l4-e3", "c3-l6-e5", "c4-l7-e5", "c5-l9-e4"])("%s acceptă interschimbarea liniilor independente", id => {
    vi.spyOn(Math, "random").mockReturnValue(0.9);
    const e = exercise(id);
    const onAnswer = vi.fn();
    render(<OrderExercise exercise={e} onAnswer={onAnswer} feedback={null} />);
    const lines = e.lines ?? [];
    const groupedIndex = lines.findIndex((l, i) => i > 0 && l.group !== undefined && l.group === lines[i - 1].group);
    expect(groupedIndex).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByRole("button", { name: "▲" })[groupedIndex]);
    fireEvent.click(screen.getByRole("button", { name: "Verifică" }));
    expect(onAnswer).toHaveBeenCalledWith(true);
    fireEvent.click(screen.getAllByRole("button", { name: "▲" })[lines.length - 1]);
    fireEvent.click(screen.getByRole("button", { name: "Verifică" }));
    expect(onAnswer).toHaveBeenLastCalledWith(false);
  });
});