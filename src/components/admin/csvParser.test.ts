import { describe, it, expect } from "vitest";
import { convertSinglePipes, parseExercisesCSV, parseLessonCSV, splitCompetencyCodes, getContentLessonTemplateCSV, getExercisesTemplateCSV, getLessonTemplateCSV } from "./csvParser";

describe("splitCompetencyCodes", () => {
  it("splits a single string on any of ; , | or whitespace", () => {
    expect(splitCompetencyCodes("M61,M62")).toEqual(["M61", "M62"]);
    expect(splitCompetencyCodes("M61|M62;M63")).toEqual(["M61", "M62", "M63"]);
    expect(splitCompetencyCodes("M61 M62\tM63")).toEqual(["M61", "M62", "M63"]);
  });
  it("re-splits string[] elements that still contain separators", () => {
    expect(splitCompetencyCodes(["M61,M62", "M63"])).toEqual(["M61", "M62", "M63"]);
    expect(splitCompetencyCodes(["M61", "M62,M63"])).toEqual(["M61", "M62", "M63"]);
  });
  it("returns [] for null/undefined/empty", () => {
    expect(splitCompetencyCodes(null)).toEqual([]);
    expect(splitCompetencyCodes(undefined)).toEqual([]);
    expect(splitCompetencyCodes("")).toEqual([]);
    expect(splitCompetencyCodes([])).toEqual([]);
  });
});

describe("convertSinglePipes", () => {
  it("converts single pipe to comma", () => {
    expect(convertSinglePipes(">|>=")).toBe(">,>=");
    expect(convertSinglePipes("ana|mimi")).toBe("ana,mimi");
  });
  it("preserves double pipe (OR operator)", () => {
    expect(convertSinglePipes("x>0 || y>0")).toBe("x>0 || y>0");
  });
  it("handles mixed cases", () => {
    expect(convertSinglePipes("a||b|c")).toBe("a||b,c");
    expect(convertSinglePipes("a|b||c|d")).toBe("a,b||c,d");
  });
  it("returns input unchanged when no pipes", () => {
    expect(convertSinglePipes("hello")).toBe("hello");
  });
});

describe("parseExercisesCSV — pipe handling per column", () => {
  it("converts single pipes in option_* but preserves || in question", () => {
    const csv = [
      "type,question,option_a,option_b,option_c,option_d,correct,explanation",
      'quiz,"Care e corect: x>0 || y>0?",">|>=","<|<=",and,or,a,"ana|mimi"',
    ].join("\n");
    const { exercises, errors } = parseExercisesCSV(csv);
    expect(errors).toEqual([]);
    expect(exercises[0].question).toBe("Care e corect: x>0 || y>0?");
    expect(exercises[0].options?.[0].text).toBe(">,>=");
    expect(exercises[0].options?.[1].text).toBe("<,<=");
    expect(exercises[0].explanation).toBe("ana,mimi");
  });

  it("preserves | as separator in lines (order exercise)", () => {
    const csv = [
      "type,question,lines",
      'order,"Ordonează:","a|b|c"',
    ].join("\n");
    const { exercises } = parseExercisesCSV(csv);
    expect(exercises[0].lines?.length).toBe(3);
    expect(exercises[0].lines?.map(l => l.text)).toEqual(["a", "b", "c"]);
  });

  it("preserves | as separator in test_cases (problem exercise)", () => {
    const csv = [
      "type,question,solution,test_cases",
      'problem,"x","def f(): pass","1:2|3:4"',
    ].join("\n");
    const { exercises } = parseExercisesCSV(csv);
    expect(exercises[0].test_cases?.length).toBe(2);
  });
});

describe("parseExercisesCSV — competencies separators", () => {
  it("accepts ; , and | as competency separators without mangling codes", () => {
    const cases = [
      'quiz,"q","a","b",,,a,"e",,,,,,,,,"M91|M92|M93"',
      'quiz,"q","a","b",,,a,"e",,,,,,,,,"M91;M92;M93"',
      'quiz,"q","a","b",,,a,"e",,,,,,,,,"M91,M92,M93"',
    ];
    for (const row of cases) {
      const csv = [
        "type,question,option_a,option_b,option_c,option_d,correct,explanation,code_template,blanks,lines,statement,is_true,groups,solution,test_cases,competencies",
        row,
      ].join("\n");
      const { exercises } = parseExercisesCSV(csv);
      expect(exercises[0].competencies).toEqual(["M91", "M92", "M93"]);
    }
  });
});

describe("cod Python în CSV", () => {
  const one = (head: string, row: string) => parseExercisesCSV(`${head}\n${row}`).exercises[0];
  it("păstrează operatorul | la mulțimi", () => {
    const ex = one("type,question,option_a,option_b,correct,code_template,explanation",
      'quiz,"Ce face `A | B`?",A | B,A & B,a,"print({1}|{2})","A |= B modifică A"');
    expect(ex.question).toBe("Ce face `A | B`?");
    expect(ex.options?.[0].text).toBe("A | B");
    expect(ex.code_template).toBe("print({1}|{2})");
    expect(ex.explanation).toBe("A |= B modifică A");
  });
  it("păstrează | citat și răspunsul format numai din |", () => {
    expect(one("type,question,option_a,option_b,correct", "quiz,Ce rol are `|` în `case 1 | 2:`?,sau,și,a").question)
      .toBe("Ce rol are `|` în `case 1 | 2:`?");
    expect(one("type,question,code_template,blanks", "fill,q,case 1 ___ 2:,|").blanks).toEqual([{ id: "b1", answer: "|" }]);
    expect(one("type,question,code_template,blanks", "fill,q,l.___(5),append|adauga").blanks?.[0].answer).toBe("append,adauga");
  });
  it("păstrează indentarea la ordonare", () => {
    expect(one("type,question,lines", 'order,"q","for x in l:|    if x:|        print(x)"').lines?.map((l) => l.text))
      .toEqual(["for x in l:", "    if x:", "        print(x)"]);
    expect(one("type,question,lines", 'order,"q","a | b"').lines?.map((l) => l.text)).toEqual(["a", "b"]);
  });
  it("modelele descărcabile se importă fără erori", () => {
    expect(parseExercisesCSV(getExercisesTemplateCSV()).errors).toEqual([]);
    expect(parseLessonCSV(getContentLessonTemplateCSV()).errors).toEqual([]);
    const evalTpl = parseLessonCSV(getLessonTemplateCSV());
    expect(evalTpl.errors).toEqual([]);
    expect(evalTpl.exercises.at(-1)?.test_cases?.length).toBe(3);
  });
});
