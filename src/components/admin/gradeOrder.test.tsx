import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { GradeHeading, sameGrade, sortByGrade } from "./gradeOrder";
const list = [{ id: "x1", grade: 10 }, { id: "a1", grade: 9 }, { id: "x2", grade: 10 }, { id: "vechi" }, { id: "y1", grade: 11 }];
describe("capitolele din admin, pe clase", () => {
  it("ordonează după clasă și păstrează ordinea din interiorul ei", () => {
    expect(sortByGrade(list).map((c) => c.id)).toEqual(["a1", "vechi", "x1", "x2", "y1"]);
  });
  it("afișează titlul o singură dată pentru fiecare clasă", () => {
    const s = sortByGrade(list);
    const { container } = render(<>{s.map((c, i) => <GradeHeading key={c.id} chapters={s} index={i} />)}</>);
    expect([...container.querySelectorAll("h2")].map((h) => h.textContent)).toEqual(["Clasa a IX-a", "Clasa a X-a", "Clasa a XI-a"]);
    expect(container.textContent).toContain("un capitol");
  });
  it("mutarea e permisă numai în aceeași clasă", () => {
    expect(sameGrade(list[0], list[2])).toBe(true);
    expect(sameGrade(list[0], list[1])).toBe(false);
  });
});
