ALTER TABLE public.challenges ADD COLUMN IF NOT EXISTS tandem_rotation_minutes smallint
  CHECK (tandem_rotation_minutes IS NULL OR tandem_rotation_minutes IN (5, 10));

CREATE OR REPLACE FUNCTION public.tandem_get_state(_challenge_id uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid(); c record; v_team record; v_res jsonb;
BEGIN
  SELECT * INTO c FROM public.challenges WHERE id = _challenge_id;
  IF c.id IS NULL OR NOT c.tandem_enabled THEN RAISE EXCEPTION 'Provocare tandem inexistentă'; END IF;
  IF NOT public.is_class_member(c.class_id, v_uid) THEN RAISE EXCEPTION 'Acces interzis'; END IF;
  IF c.publish_at > now() THEN RAISE EXCEPTION 'Provocarea nu este încă publicată'; END IF;

  IF c.tandem_mode = 'random' AND NOT EXISTS (SELECT 1 FROM public.tandem_teams WHERE challenge_id = c.id) THEN
    PERFORM pg_advisory_xact_lock(hashtext(c.id::text));
    IF NOT EXISTS (SELECT 1 FROM public.tandem_teams WHERE challenge_id = c.id) THEN
      PERFORM public._tandem_build_random(c.id);
    END IF;
  END IF;

  SELECT t.* INTO v_team FROM public.tandem_teams t
    JOIN public.tandem_team_members m ON m.team_id = t.id
    WHERE t.challenge_id = c.id AND m.student_id = v_uid;

  v_res := jsonb_build_object(
    'challenge_id', c.id, 'problem_id', c.item_id, 'mode', c.tandem_mode, 'me', v_uid,
    'rotation_minutes', c.tandem_rotation_minutes, 'server_now', now(),
    'team', CASE WHEN v_team.id IS NULL THEN NULL ELSE jsonb_build_object(
      'id', v_team.id, 'ydoc_state', v_team.ydoc_state, 'code_text', v_team.code_text, 'solved_at', v_team.solved_at,
      'created_at', v_team.created_at,
      'members', (SELECT jsonb_agg(jsonb_build_object('id', m.student_id, 'name', public._tandem_alias(m.student_id)) ORDER BY m.student_id)
                  FROM public.tandem_team_members m WHERE m.team_id = v_team.id)) END
  );

  IF v_team.id IS NULL AND c.tandem_mode = 'student_choice' THEN
    v_res := v_res || jsonb_build_object(
      'available', coalesce((SELECT jsonb_agg(jsonb_build_object('id', cm.student_id, 'name', public._tandem_alias(cm.student_id)))
        FROM public.class_members cm WHERE cm.class_id = c.class_id AND cm.student_id <> v_uid
          AND NOT EXISTS (SELECT 1 FROM public.tandem_team_members m WHERE m.challenge_id = c.id AND m.student_id = cm.student_id)), '[]'::jsonb),
      'incoming', coalesce((SELECT jsonb_agg(jsonb_build_object('id', i.id, 'from', i.from_student, 'name', public._tandem_alias(i.from_student)))
        FROM public.tandem_invites i WHERE i.challenge_id = c.id AND i.to_student = v_uid AND i.status = 'pending'), '[]'::jsonb),
      'outgoing', coalesce((SELECT jsonb_agg(i.to_student)
        FROM public.tandem_invites i WHERE i.challenge_id = c.id AND i.from_student = v_uid AND i.status = 'pending'), '[]'::jsonb)
    );
  END IF;
  RETURN v_res;
END $function$;