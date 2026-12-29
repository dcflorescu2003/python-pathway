import { describe, expect, it } from "vitest";
import { generateProblemsExportCSV, getProblemsTemplateCSV, parseProblemsCSV } from "./problemsCsvParser";

describe("parseProblemsCSV", () => {
  it("lasă neatins \\n din codul scris pe mai multe rânduri", () => {
    const { problems } = parseProblemsCSV('title,solution\nA,"print(\'a\\n\')\nprint(2)"');
    expect(problems[0].solution).toBe("print('a\\n')\nprint(2)");
  });
  it("transformă \\n în rând nou când codul e pe un singur rând", () => {
    const { problems } = parseProblemsCSV("title,solution\nA,a = 1\\nprint(a)");
    expect(problems[0].solution).toBe("a = 1\nprint(a)");
  });
  it("exportul se reimportă identic, inclusiv virgule și \\n", () => {
    const p = {
      title: "Sume, medii", description: "Citește `a`, apoi `b`.\nAfișează \"suma\".", difficulty: "mediu", xpReward: 15,
      hint: "Folosește +, nu *", solution: "a = 1\nprint(a, end='\\n')\nprint('\\t', a)", isPremium: false,
      testCases: [{ input: "1\n2", expectedOutput: "3, 4", hidden: true }],
    };
    const { problems, errors } = parseProblemsCSV(generateProblemsExportCSV([p]));
    expect(errors).toEqual([]);
    expect(problems[0]).toMatchObject({
      title: p.title, description: p.description, difficulty: "mediu", xp_reward: 15, hint: p.hint, solution: p.solution, test_cases: p.testCases,
    });
  });
  it("modelul descărcabil se importă fără erori", () => {
    expect(parseProblemsCSV(getProblemsTemplateCSV()).problems.map((p) => p.error)).toEqual([undefined, undefined, undefined]);
  });
});
