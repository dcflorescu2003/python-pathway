import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { normalizeGrade, validGradePath } from '@/lib/gradePath';

export function useStudentGrade() {
  const { user, loading } = useAuth();
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ['student-grade', user?.id],
    enabled: !!user && !loading,
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles')
        .select('study_grade, start_grade, is_teacher, teacher_status').eq('user_id', user!.id).single();
      if (error) throw error;
      return data;
    },
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
  const save = useMutation({
    mutationFn: async ({ study, start }: { study: number; start: number }) => {
      if (!user || !validGradePath(study, start)) throw new Error('Alege o clasă și un punct de start valid.');
      const { data, error } = await supabase.from('profiles')
        .update({ study_grade: study, start_grade: start }).eq('user_id', user.id)
        .select('study_grade, start_grade, is_teacher, teacher_status').single();
      if (error) throw error;
      return data;
    },
    onSuccess: data => {
      client.setQueryData(['student-grade', user?.id], data);
      client.invalidateQueries({ queryKey: ['profile'] });
    },
  });
  return {
    ...query, save,
    // O reîmprospătare eșuată nu ascunde lecția dacă profilul a fost deja încărcat.
    isError: query.isError && !query.data,
    studyGrade: normalizeGrade(query.data?.study_grade),
    startGrade: normalizeGrade(query.data?.start_grade),
    isTeacher: !!query.data && (query.data.is_teacher || !!query.data.teacher_status),
    needsSelection: !!query.data && query.data.study_grade === null && !query.data.is_teacher && !query.data.teacher_status,
  };
}
