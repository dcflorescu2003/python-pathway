import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ChallengeAssigner from './ChallengeAssigner';
import { groupChallenges } from '@/lib/challengeGroups';
const mocks = vi.hoisted(() => ({ create: vi.fn(), save: vi.fn(), from: vi.fn(), toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/hooks/useTeacher', () => ({ useCreateChallenge: () => ({ mutateAsync: mocks.create, isPending: false }), useSaveChallengeGroup: () => ({ mutateAsync: mocks.save, isPending: false }) }));
vi.mock('@/hooks/useChapters', () => ({ useChapters: () => ({ data: [] }) }));
vi.mock('@/hooks/useProblems', () => ({ useProblems: () => ({ data: { problems: [], problemChapters: [] } }) }));
vi.mock('@/hooks/useSubscription', () => ({ useSubscription: () => ({ isTeacherPremium: true }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: mocks.from } }));
vi.mock('sonner', () => ({ toast: mocks.toast }));
const group = (draft: boolean) => groupChallenges([{ id: 'row-1', group_id: 'group-1', group_title: 'Tema', item_type: 'problem', item_id: 'problem-1', created_at: '2026-12-10T08:00:00Z', due_date: null, is_draft: draft, publish_at: draft ? 'infinity' : '2026-12-10T08:00:00Z' }])[0];
afterEach(cleanup);
beforeEach(() => { vi.clearAllMocks(); mocks.create.mockResolvedValue(undefined); mocks.save.mockResolvedValue(undefined); });
describe('salvare și editare provocări', () => {
  it('salvează draftul fără notificări pentru elevi', async () => {
    const onClose = vi.fn();
    render(<ChallengeAssigner classId="class-1" existingChallengeIds={[]} editingGroup={group(true)} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Salvează draft' }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(mocks.save).toHaveBeenCalledWith(expect.objectContaining({ _is_draft: true, _ids: ['row-1'], _items: [{ item_type: 'problem', item_id: 'problem-1' }] }));
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it('păstrează ID-urile și nu retrimite notificări la editarea unei provocări publicate', async () => {
    render(<ChallengeAssigner classId="class-1" existingChallengeIds={[]} editingGroup={group(false)} onClose={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Nume provocare (opțional)'), { target: { value: 'Tema actualizată' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvează modificările' }));
    await waitFor(() => expect(mocks.save).toHaveBeenCalled());
    expect(mocks.save).toHaveBeenCalledWith(expect.objectContaining({ _is_draft: false, _title: 'Tema actualizată', _ids: ['row-1'] }));
    expect(mocks.from).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Salvează draft' })).not.toBeInTheDocument();
  });
  it('nu închide formularul când eliminarea unui item cu progres este refuzată', async () => {
    mocks.save.mockRejectedValue({ message: 'Nu poți elimina un item cu progres sau echipe tandem' });
    const onClose = vi.fn();
    render(<ChallengeAssigner classId="class-1" existingChallengeIds={[]} editingGroup={group(false)} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Salvează modificările' }));
    await waitFor(() => expect(mocks.toast.error).toHaveBeenCalledWith('Nu poți elimina un item cu progres sau echipe tandem'));
    expect(onClose).not.toHaveBeenCalled();
  });
  it('nu publică dacă termenul este înaintea datei de publicare', async () => {
    render(<ChallengeAssigner classId="class-1" existingChallengeIds={[]} editingGroup={group(true)} onClose={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Data și ora publicării (gol = acum)'), { target: { value: '2027-01-20T08:00' } });
    fireEvent.change(screen.getByLabelText('Termen limită (opțional)'), { target: { value: '2027-01-19' } });
    fireEvent.click(screen.getByRole('button', { name: 'Programează' }));
    expect(mocks.save).not.toHaveBeenCalled();
    expect(mocks.toast.error).toHaveBeenCalledWith('Termenul limită nu poate fi înaintea datei de publicare.');
  });
});
