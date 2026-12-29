import { describe, expect, it } from 'vitest';
import { lessonCount, lessonToContinue, nextLessonInChapter } from './nextLesson';

const ch = (id: string, n: number, grade = 9) => ({
  id, grade, lessons: Array.from({ length: n }, (_, i) => ({ id: `${id}-${i + 1}`, title: `L${i + 1}`, isOptional: false })),
});
const done = (...ids: string[]) => Object.fromEntries(ids.map(i => [i, { completed: true }]));
const A = ch('a', 4), B = ch('b', 4), X = ch('x', 2, 10);
const all = [A, B, X];

describe('lessonToContinue', () => {
  it('începe cu prima lecție', () => expect(lessonToContinue(all, 9, {})?.lesson.id).toBe('a-1'));
  it('merge la capitolul mai avansat, dacă a fost început', () =>
    expect(lessonToContinue(all, 9, done('a-1', 'a-2', 'b-1'))?.lesson.id).toBe('b-2'));
  it('rămâne în capitolul curent cât timp următorul nu e început', () =>
    expect(lessonToContinue(all, 9, done('a-1', 'a-2'))?.lesson.id).toBe('a-3'));
  it('trece la capitolul următor când primul e gata', () =>
    expect(lessonToContinue(all, 9, done('a-1', 'a-2', 'a-3', 'a-4'))?.lesson.id).toBe('b-1'));
  it('respectă clasa de start', () => expect(lessonToContinue(all, 10, {})?.lesson.id).toBe('x-1'));
  it('nu propune nimic când totul e gata sau clasa e goală', () => {
    expect(lessonToContinue(all, 10, done('x-1', 'x-2'))).toBeNull();
    expect(lessonToContinue(all, 11, {})).toBeNull();
  });
  it('ține cont de lecțiile deblocate prin provocare', () =>
    expect(lessonToContinue(all, 9, {}, {}, { 'b-1': true })?.lesson.id).toBe('b-1'));
});

describe('nextLessonInChapter', () => {
  it('deschide lecția următoare', () => expect(nextLessonInChapter(A, 'a-1', {}, 9, false)?.id).toBe('a-2'));
  it('nu sare peste lecții neterminate', () => expect(nextLessonInChapter(A, 'a-3', done('a-1'), 9, false)).toBeNull());
  it('profesorul și recapitularea nu sunt blocate', () => {
    expect(nextLessonInChapter(A, 'a-3', {}, 9, true)?.id).toBe('a-4');
    expect(nextLessonInChapter(A, 'a-3', {}, 10, false)?.id).toBe('a-4');
  });
  it('la finalul capitolului nu mai e nimic', () => expect(nextLessonInChapter(A, 'a-4', {}, 9, true)).toBeNull());
  it('lecție necunoscută', () => expect(nextLessonInChapter(A, 'zz', {}, 9, true)).toBeNull());
});

it('lessonCount', () => expect([1, 2, 19, 20, 101, 120].map(lessonCount)).toEqual(
  ['o lecție', '2 lecții', '19 lecții', '20 de lecții', '101 lecții', '120 de lecții']));
