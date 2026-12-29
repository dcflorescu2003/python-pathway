import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
const mocks = vi.hoisted(() => ({ single: vi.fn(), update: vi.fn(), eq: vi.fn() }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'student-1' }, loading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => {
  const builder = { select: () => builder, eq: mocks.eq, single: mocks.single, update: mocks.update };
  mocks.eq.mockReturnValue(builder); mocks.update.mockReturnValue(builder); return builder;
} } }));
import { useStudentGrade } from './useStudentGrade';
function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>;
}
beforeEach(() => { vi.clearAllMocks(); mocks.single.mockResolvedValue({ data: { study_grade: 9, start_grade: 9, is_teacher: false, teacher_status: null }, error: null }); });
describe('preferința elevului în Cloud', () => {
  it('salvează clasa și punctul de start numai pe profilul contului conectat', async () => {
    const { result } = renderHook(useStudentGrade, { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    mocks.single.mockResolvedValue({ data: { study_grade: 10, start_grade: 9, is_teacher: false, teacher_status: null }, error: null });
    await act(async () => { await result.current.save.mutateAsync({ study: 10, start: 9 }); });
    expect(mocks.update).toHaveBeenCalledWith({ study_grade: 10, start_grade: 9 });
    expect(mocks.eq).toHaveBeenCalledWith('user_id', 'student-1');
    await waitFor(() => expect(result.current.studyGrade).toBe(10));
    expect(result.current.startGrade).toBe(9);
  });
  it('nu trimite o alegere invalidă și nu confirmă o salvare eșuată', async () => {
    const { result } = renderHook(useStudentGrade, { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    await act(async () => { await expect(result.current.save.mutateAsync({ study: 9, start: 10 })).rejects.toThrow(); });
    expect(mocks.update).not.toHaveBeenCalled();
    mocks.single.mockResolvedValue({ data: null, error: new Error('save failed') });
    await act(async () => { await expect(result.current.save.mutateAsync({ study: 10, start: 10 })).rejects.toThrow('save failed'); });
    expect(result.current.studyGrade).toBe(9);
  });
  it('o reîmprospătare eșuată păstrează clasa și nu afișează eroare', async () => {
    const { result } = renderHook(useStudentGrade, { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    mocks.single.mockResolvedValue({ data: null, error: new Error('rețea') });
    await act(async () => { await result.current.refetch(); });
    expect(result.current.isError).toBe(false);
    expect(result.current.startGrade).toBe(9);
  });
  it('profesorul fără clasă nu primește alegerea obligatorie', async () => {
    mocks.single.mockResolvedValue({ data: { study_grade: null, start_grade: null, is_teacher: true, teacher_status: 'unverified' }, error: null });
    const { result } = renderHook(useStudentGrade, { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.isTeacher).toBe(true);
    expect(result.current.needsSelection).toBe(false);
  });
  it('elevul nou fără clasă primește alegerea obligatorie', async () => {
    mocks.single.mockResolvedValue({ data: { study_grade: null, start_grade: null, is_teacher: false, teacher_status: null }, error: null });
    const { result } = renderHook(useStudentGrade, { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.needsSelection).toBe(true);
  });
});
