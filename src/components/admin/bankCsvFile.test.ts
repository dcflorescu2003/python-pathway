import { describe, expect, it } from "vitest";
import { parseBankFile } from "./bankCsvFile";
import { exerciseToDbRow, getLessonTemplateCSV, parseLessonCSV } from "./csvParser";

describe("fișiere pentru banca de testare", () => {
  it("citește ca înainte fișierul cu [META]", () => {
    expect(parseBankFile("x.csv", getLessonTemplateCSV())).toEqual(parseLessonCSV(getLessonTemplateCSV()));
  });

  it("ia titlul din numele fișierului dacă sunt numai exerciții", () => {
    const r = parseBankFile("Grile_Liste_2_puncte.csv", 'type,question,option_a,option_b,option_c,option_d,correct\nquiz,"Cât este 1 + 1?",1,2,3,4,b');
    expect(r.errors).toEqual([]);
    expect(r.meta?.title).toBe("Grile Liste 2 puncte");
    expect(r.exercises).toHaveLength(1);
  });

  it("transformă problemele în exerciții și păstrează testele ascunse", () => {
    const r = parseBankFile("Probleme_Liste.csv", 'title,description,solution,test_cases,competencies\nSuma,Enunț,"print(int(input())+int(input()))","1\\n2>>3>>0;4\\n5>>9>>1",M205');
    expect(r.errors).toEqual([]);
    const row = exerciseToDbRow(r.exercises[0], "l", 0);
    expect(row).toMatchObject({ type: "problem", question: "**Suma**\n\nEnunț" });
    expect(row.test_cases).toMatchObject([
      { input: "1\n2", expectedOutput: "3", hidden: false },
      { input: "4\n5", expectedOutput: "9", hidden: true },
    ]);
    expect(r.exercises[0].competencies).toEqual(["M205"]);
  });

  it("semnalează un fișier necunoscut", () => {
    expect(parseBankFile("x.csv", "a,b\n1,2").errors).not.toEqual([]);
  });
});
