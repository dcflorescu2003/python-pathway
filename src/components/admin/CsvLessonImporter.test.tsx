import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const calls = vi.hoisted(() => ({ inserts: [] as { table: string; rows: any }[], deletes: [] as string[], failOn: "" }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => ({
      insert: (rows: any) => {
        calls.inserts.push({ table, rows });
        const bad = Array.isArray(rows) && rows.some((r) => r.question === calls.failOn);
        const res = { data: Array.isArray(rows) ? rows : null, error: bad ? { message: "refuzat" } : null };
        return Object.assign(Promise.resolve(res), { select: () => Promise.resolve(res) });
      },
      delete: () => ({ eq: (_: string, id: string) => { calls.deletes.push(id); return Promise.resolve({ error: null }); } }),
      select: () => ({ in: () => Promise.resolve({ data: [{ id: "u", code: "M205", title: "t" }], error: null }) }),
    }),
  },
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() } }));
import CsvLessonImporter from "./CsvLessonImporter";

const csv = (title: string, q: string) => `[META]\ntitle,${title}\nxp_reward,20\n\n[EXERCISES]\ntype,question,option_a,option_b,correct,competencies\nquiz,${q},da,nu,a,M205`;
const file = (name: string, text: string) => Object.assign(new File([text], name), { text: () => Promise.resolve(text) });

const start = async (mode: "content" | "eval", onSuccess = vi.fn()) => {
  render(<CsvLessonImporter mode={mode} chapterId="ch" existingLessonCount={3} onSuccess={onSuccess} />);
  fireEvent.click(screen.getByRole("button", { name: /Import lecție CSV/ }));
  fireEvent.change(document.querySelector("input[type=file]")!, {
    target: { files: [file("Lectia_10.csv", csv("Zece", "q10")), file("Lectia_02.csv", csv("Doi", "q2"))] },
  });
  fireEvent.click(await screen.findByRole("button", { name: "Creează 2 lecții" }));
  return onSuccess;
};

describe("CsvLessonImporter, mai multe fișiere", () => {
  beforeEach(() => { calls.inserts = []; calls.deletes = []; calls.failOn = ""; });
  it("creează lecțiile în ordinea numelor de fișiere", async () => {
    const ok = await start("content");
    await waitFor(() => expect(ok).toHaveBeenCalled());
    const lessons = calls.inserts.filter((c) => c.table === "lessons").map((c) => [c.rows.title, c.rows.sort_order]);
    expect(lessons).toEqual([["Doi", 3], ["Zece", 4]]);
    expect(new Set(calls.inserts.filter((c) => c.table === "lessons").map((c) => c.rows.id)).size).toBe(2);
    expect(calls.inserts.find((c) => c.table === "item_competencies")!.rows[0].item_type).toBe("exercise");
  });
  it("în banca de teste nu trimite xp și etichetează corect", async () => {
    const ok = await start("eval");
    await waitFor(() => expect(ok).toHaveBeenCalled());
    expect(calls.inserts.find((c) => c.table === "eval_exercises")!.rows[0]).not.toHaveProperty("xp");
    expect(calls.inserts.find((c) => c.table === "item_competencies")!.rows[0].item_type).toBe("eval_exercise");
  });
  it("la eroare șterge lecția goală și păstrează restul în listă", async () => {
    calls.failOn = "q10";
    await start("content");
    await waitFor(() => expect(calls.deletes).toHaveLength(1));
    expect(await screen.findByRole("button", { name: "Creează o lecție" })).toBeTruthy();
  });
});
