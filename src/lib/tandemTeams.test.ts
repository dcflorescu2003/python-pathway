import { describe, it, expect } from "vitest";
import { splitIntoTeams, validateManualTeams, groupByTeamNumber } from "./tandemTeams";

describe("splitIntoTeams", () => {
  it("formează perechi fără dubluri la număr par", () => {
    const ids = ["a", "b", "c", "d", "e", "f"];
    const teams = splitIntoTeams(ids);
    expect(teams.map((t) => t.length)).toEqual([2, 2, 2]);
    expect(teams.flat().sort()).toEqual(ids);
  });
  it("la număr impar ultima echipă are 3 elevi", () => {
    const teams = splitIntoTeams(["a", "b", "c", "d", "e"]);
    expect(teams.map((t) => t.length)).toEqual([2, 3]);
    expect(new Set(teams.flat()).size).toBe(5);
  });
  it("un singur elev nu formează echipă", () => {
    expect(splitIntoTeams(["a"])).toEqual([]);
  });
});

describe("validateManualTeams", () => {
  const cls = ["a", "b", "c", "d"];
  it("acceptă perechi valide", () => {
    expect(validateManualTeams([["a", "b"], ["c", "d"]], cls)).toBeNull();
  });
  it("respinge un elev singur în echipă", () => {
    expect(validateManualTeams([["a"]], cls)).not.toBeNull();
  });
  it("respinge un elev în două echipe", () => {
    expect(validateManualTeams([["a", "b"], ["a", "c"]], cls)).not.toBeNull();
  });
  it("respinge un elev din afara clasei", () => {
    expect(validateManualTeams([["a", "x"]], cls)).not.toBeNull();
  });
});

describe("groupByTeamNumber", () => {
  it("grupează elevii după numărul echipei și ignoră neatribuiții", () => {
    expect(groupByTeamNumber({ a: 1, b: 2, c: 1, d: null, e: 2 })).toEqual([["a", "c"], ["b", "e"]]);
  });
});

import { rotationTurn } from "./tandemTeams";
describe("rotationTurn", () => {
  it("primul membru scrie în primele 5 minute", () => {
    expect(rotationTurn(0, 4 * 60_000, 5, 2)).toEqual({ driverIndex: 0, remainingMs: 60_000 });
  });
  it("rândul trece la partener după 5 minute și revine după 10", () => {
    expect(rotationTurn(0, 5 * 60_000, 5, 2).driverIndex).toBe(1);
    expect(rotationTurn(0, 10 * 60_000, 5, 2).driverIndex).toBe(0);
  });
  it("la echipa de 3, fiecare are rând la 10 minute", () => {
    expect(rotationTurn(0, 25 * 60_000, 10, 3).driverIndex).toBe(2);
  });
});
