import { describe, expect, it } from 'vitest';
import { skipChallengePath } from './skipChallenge';
const ch = (id: string, grade: number, number: number, ...ids: string[]) =>
  ({ id, grade, number, lessons: ids.map(i => ({ id: i, isOptional: i.startsWith('opt') })) });
const all = [ch('a1', 9, 1, 'a', 'b'), ch('x1', 10, 1, 'p', 'q', 'opt1', 'r'), ch('a2', 9, 2, 'c'), ch('x2', 10, 2, 's', 't')];
describe('provocarea de skip', () => {
  it('rămâne în clasa lecției, chiar dacă numerele capitolelor se repetă', () => {
    expect(skipChallengePath(all, 'c', {})?.toUnlock).toEqual(['a', 'b', 'c']);
    const x = skipChallengePath(all, 's', {});
    expect(x?.toUnlock).toEqual(['p', 'q', 'r', 's']);
    expect(x?.previous.map(l => l.id)).toEqual(['p', 'q', 'r']);
    expect(x?.chapterId).toBe('x2');
  });
  it('nu deblochează din nou lecțiile terminate', () => {
    expect(skipChallengePath(all, 'r', { p: { completed: true } })?.toUnlock).toEqual(['q', 'r']);
  });
  it('lecție necunoscută', () => { expect(skipChallengePath(all, 'zz', {})).toBeNull(); });
});
