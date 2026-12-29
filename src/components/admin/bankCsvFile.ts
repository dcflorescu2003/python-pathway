import { parseExercisesCSV, parseLessonCSV, type ParsedExercise } from "./csvParser";
import { parseProblemsCSV } from "./problemsCsvParser";

const titleFromName = (name: string) =>
  name.replace(/\.[^.]+$/, "").replace(/_+/g, " ").trim() || "Lecție nouă";

/** Primul rând cu date: fără linii goale, comentarii și BOM. */
const headerOf = (text: string) =>
  (text.replace(/^\uFEFF/, "").split(/\r?\n/).find((l) => l.trim() && !l.trim().startsWith("#")) ?? "")
    .toLowerCase()
    .split(/[,;]/)
    .map((c) => c.trim().replace(/^"|"$/g, ""));

/**
 * Un fișier pentru o lecție din banca de testare. Pe lângă formatul cu [META] și [EXERCISES],
 * acceptă un fișier numai cu exerciții sau numai cu probleme; titlul lecției vine din numele fișierului.
 */
export function parseBankFile(name: string, text: string): ReturnType<typeof parseLessonCSV> {
  if (/^\uFEFF?\s*\[META\]/im.test(text)) return parseLessonCSV(text);
  const header = headerOf(text);
  const meta = { title: titleFromName(name) };

  if (header.includes("title") && header.includes("test_cases")) {
    const { problems, errors } = parseProblemsCSV(text);
    const exercises = problems.map((p) => ({
      type: "problem",
      question: `**${p.title}**\n\n${p.description}`,
      explanation: "",
      solution: p.solution,
      // Aceeași formă ca la importul de probleme din interiorul unei lecții.
      test_cases: p.kind === "static"
        ? { kind: "static", testCases: [], staticChecks: p.static_checks }
        : p.test_cases.some((t) => Object.keys(t.inputFiles ?? {}).length || Object.keys(t.expectedFiles ?? {}).length)
          ? { kind: "execute", testCases: p.test_cases, staticChecks: [] }
          : p.test_cases,
      competencies: p.competencies,
      error: p.error,
    }) as unknown as ParsedExercise);
    return { meta, exercises, errors };
  }
  if (header.includes("type") && header.includes("question")) return { meta, ...parseExercisesCSV(text) };
  return parseLessonCSV(text);
}
