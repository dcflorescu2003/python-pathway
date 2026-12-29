import { beforeEach, expect, it, vi } from 'vitest';
const maybeSingle = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle }) }) }) } }));
import { withCatalogCache } from './catalogCache';
beforeEach(() => { localStorage.clear(); maybeSingle.mockResolvedValue({ data: { version: 7 }, error: null }); });
it('ignoră datele v1 și reîncarcă clasele din Cloud', async () => {
  localStorage.setItem('pyro-catalog-v1-chapters', JSON.stringify({ version: 7, data: [{ id: 'old' }] }));
  const fetcher = vi.fn().mockResolvedValue([{ id: 'cloud', grade: 10 }]);
  expect(await withCatalogCache('chapters', fetcher)).toEqual([{ id: 'cloud', grade: 10 }]);
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(await withCatalogCache('chapters', fetcher)).toEqual([{ id: 'cloud', grade: 10 }]);
  expect(fetcher).toHaveBeenCalledTimes(1);
});
