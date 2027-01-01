import { describe, expect, it } from 'vitest';
import { defaultStartGrade, chapterProgressLock, chaptersForGrade, isGradeLocked, isGradeMinimized, isGradeOpen, normalizeGrade, validGradePath, learningTracks } from './gradePath';
describe('parcurs pe clase', () => {
  it('elevul de X are X deschisă, IX minimizată și XI blocată', () => {
    expect(isGradeOpen(10, 10, false)).toBe(true);
    expect(isGradeMinimized(9, 10, false)).toBe(true);
    expect(isGradeLocked(11, 10, false)).toBe(true);
    expect(isGradeLocked(9, 10, false)).toBe(false);
  });
  it('pornirea de la IX deschide IX înainte de X', () => {
    expect(isGradeOpen(9, 9, false)).toBe(true);
    expect(isGradeOpen(10, 9, false)).toBe(false);
    expect(validGradePath(10, 9)).toBe(true);
    expect(validGradePath(10, 10)).toBe(true);
  });
  it('profesorii văd toate clasele deschise, fără blocare', () => {
    for (const grade of [9, 10, 11, 12]) {
      expect(isGradeOpen(grade, 9, true)).toBe(true);
      expect(isGradeLocked(grade, 9, true)).toBe(false);
      expect(isGradeMinimized(grade, 12, true)).toBe(false);
    }
  });
  it('punctul de start implicit este o clasă care are lecții', () => {
    expect(defaultStartGrade(10, [9])).toBe(9);
    expect(defaultStartGrade(10, [9, 10])).toBe(10);
    expect(defaultStartGrade(12, [9, 10])).toBe(10);
    expect(defaultStartGrade(9, [])).toBe(9);
  });
  it('catalogul nativ vechi rămâne la IX', () => {
    expect(normalizeGrade(undefined)).toBe(9);
    expect(chaptersForGrade([{ id: 'old' }, { id: 'new', grade: 10 }], 9)).toEqual([{ id: 'old' }]);
  });
  it('nu permite punct de start după clasa studiată sau în afara IX–XII', () => {
    expect(validGradePath(9, 10)).toBe(false);
    expect(validGradePath(8, 8)).toBe(false);
    expect(validGradePath(13, 9)).toBe(false);
  });
  const ninth = { grade: 9, lessons: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }] };
  const tenth = { grade: 10, lessons: [{ id: 'c', title: 'C' }] };
  const next = { grade: 10, lessons: [{ id: 'd', title: 'D' }] };
  it('prima lecție din X nu depinde de progresul în IX', () => {
    expect(chapterProgressLock([ninth, tenth], tenth, {}, 10, false)).toBeNull();
  });
  it('deblocarea la 50% se aplică numai în interiorul clasei curente', () => {
    expect(chapterProgressLock([ninth, tenth, next], next, {}, 10, false)?.required).toBe(1);
    expect(chapterProgressLock([ninth, tenth, next], next, { c: { completed: true } }, 10, false)).toBeNull();
  });
  it('provocarea de skip trecută deschide capitolul', () => {
    expect(chapterProgressLock([ninth, tenth, next], next, {}, 10, false, { d: true })).toBeNull();
    expect(chapterProgressLock([ninth, tenth, next], next, {}, 10, false, { c: true })).not.toBeNull();
  });
  it('profesorul și recapitularea claselor anterioare nu au blocări de progres', () => {
    const nextNinth = { grade: 9, lessons: [] };
    expect(chapterProgressLock([ninth, nextNinth], nextNinth, {}, 10, false)).toBeNull();
    expect(chapterProgressLock([tenth, next], next, {}, 9, true)).toBeNull();
  });
  it('traseele viitoare au identificatori unici', () => {
    expect(new Set(learningTracks.map(t => t.id)).size).toBe(6);
    expect(learningTracks.map(t => t.id)).toContain('admitere');
  });
});
