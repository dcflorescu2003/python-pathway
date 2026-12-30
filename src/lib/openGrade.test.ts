import { describe, expect, it } from 'vitest';
import { gradeToOpen } from './openGrade';

const open = (o: Partial<Parameters<typeof gradeToOpen>[0]>) =>
  gradeToOpen({ available: [9, 10], recentGrades: [], doneGrades: new Set(), startGrade: 9, isTeacher: true, ...o });

describe('clasa deschisă la intrare', () => {
  it('este cea a ultimei lecții', () => {
    expect(open({ recentGrades: [10, 9, 9], doneGrades: new Set([9, 10]) })).toBe(10);
    expect(open({ recentGrades: [9, 10], doneGrades: new Set([9, 10]) })).toBe(9);
    expect(open({ recentGrades: [undefined, 9, 10], doneGrades: new Set([9, 10]) })).toBe(9);
  });
  it('fără date recente, este cea mai mare clasă începută', () =>
    expect(open({ doneGrades: new Set([9, 10]) })).toBe(10));
  it('la un cont nou, este clasa de început', () => {
    expect(open({})).toBe(9);
    expect(open({ isTeacher: false, startGrade: 10 })).toBe(10);
  });
  it('urmează elevul care a trecut la o clasă nouă', () => {
    const done = { recentGrades: [9], doneGrades: new Set([9]), isTeacher: false, startGrade: 10 };
    expect(open(done)).toBe(10);
    expect(open({ ...done, doneGrades: new Set([9, 10]) })).toBe(9);
  });
  it('sare peste clasele blocate sau fără conținut', () => {
    expect(open({ recentGrades: [10, 9], isTeacher: false, startGrade: 9, doneGrades: new Set([9, 10]) })).toBe(9);
    expect(open({ available: [], recentGrades: [9] })).toBeNull();
  });
});
