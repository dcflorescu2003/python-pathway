import { describe, it, expect } from "vitest";
import { interpretPseudocode } from "./interpreter";

const cases: [string, string][] = [
  ["n<-4725\nscrie n mod 100 div 10", "2"],
  ["n<-4725\nscrie n div 10 div 10", "47"],
  ["n<-4725\nscrie n div 10 mod 10", "2"],
  ["a<-7\nb<-3\nscrie a * b div 2", "10"],
  ["a<-7\nscrie (a+1)div 2", "4"],
  ["a<-7\nscrie (a + 4) div (1 + 1)", "5"],
  ["a<-7\nscrie 2+a div 2", "5"],
  ["a<-20\nscrie a / 2 div 3", "3"],
  ["a<-12\nb<-8\nscrie a * b div (a div 3)", "24"],
  ["n<-10\nscrie n div 2=5", "true"],
  ["n<-10\nscrie n mod 3=1 si n div 3=3", "true"],
  ["b<- -3\nscrie 5-b", "8"],
  ["b<- -3\nscrie -b", "3"],
  ['scrie "Da, este", 5', "Da, este 5"],
  ["n<-9\nscrie [n/2]", "4"],
];
describe("expresii: prioritate, div și valori negative", () => {
  it.each(cases)("%s", (code, expected) => {
    expect(interpretPseudocode(code, "")).toEqual({ output: expected });
  });
});
