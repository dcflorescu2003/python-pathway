-- XP-ul câștigat la clasele de după a IX-a, pentru treptele 26+ din clasament.
-- Numai citește date: nu modifică tabele, politici sau funcții existente.
-- Aceeași regulă ca în src/hooks/useXPThresholds.ts (computeUpperGradeXP):
-- elementul rezolvat valorează xp_reward, iar soluția văzută (scor 0) valorează 1.
CREATE OR REPLACE FUNCTION public.get_upper_grade_xp(p_user_ids uuid[])
RETURNS TABLE (user_id uuid, grade smallint, xp integer)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  IF coalesce(cardinality(p_user_ids), 0) > 200 THEN
    RAISE EXCEPTION 'Prea multi utilizatori';
  END IF;

  RETURN QUERY
  SELECT t.uid, t.item_grade, sum(t.item_xp)::integer
  FROM (
    SELECT cl.user_id AS uid, c.grade AS item_grade,
           CASE WHEN cl.score > 0 THEN l.xp_reward ELSE 1 END AS item_xp
    FROM public.completed_lessons cl
    JOIN public.lessons l ON l.id = cl.lesson_id
    JOIN public.chapters c ON c.id = l.chapter_id
    WHERE cl.user_id = ANY (p_user_ids) AND c.grade > 9
    UNION ALL
    SELECT cl.user_id, pc.grade,
           CASE WHEN cl.score > 0 THEN p.xp_reward ELSE 1 END
    FROM public.completed_lessons cl
    JOIN public.problems p ON 'problem-' || p.id = cl.lesson_id
    JOIN public.problem_chapters pc ON pc.id = p.chapter_id
    WHERE cl.user_id = ANY (p_user_ids) AND pc.grade > 9
  ) t
  GROUP BY t.uid, t.item_grade;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_upper_grade_xp(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_upper_grade_xp(uuid[]) TO authenticated;
