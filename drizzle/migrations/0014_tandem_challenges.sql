
ALTER TABLE public.challenges ADD COLUMN tandem_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE public.challenges ADD COLUMN tandem_mode text;

CREATE TABLE public.ai_teacher_entitlements (
  user_id uuid PRIMARY KEY,
  valid_until timestamptz NOT NULL,
  source text NOT NULL DEFAULT 'stripe',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.ai_teacher_entitlements TO service_role;
ALTER TABLE public.ai_teacher_entitlements ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.tandem_teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id uuid NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  class_id uuid NOT NULL,
  ydoc_state text,
  code_text text NOT NULL DEFAULT '',
  solved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tandem_teams_challenge_idx ON public.tandem_teams(challenge_id);
CREATE INDEX tandem_teams_class_idx ON public.tandem_teams(class_id);

CREATE TABLE public.tandem_team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES public.tandem_teams(id) ON DELETE CASCADE,
  challenge_id uuid NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  student_id uuid NOT NULL,
  UNIQUE (challenge_id, student_id)
);
CREATE INDEX tandem_members_team_idx ON public.tandem_team_members(team_id);
CREATE INDEX tandem_members_student_idx ON public.tandem_team_members(student_id);

CREATE TABLE public.tandem_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id uuid NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  from_student uuid NOT NULL,
  to_student uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tandem_invites_challenge_idx ON public.tandem_invites(challenge_id);
CREATE INDEX tandem_invites_to_idx ON public.tandem_invites(to_student);
CREATE INDEX tandem_invites_from_idx ON public.tandem_invites(from_student);

GRANT SELECT ON public.tandem_teams, public.tandem_team_members, public.tandem_invites TO authenticated;
GRANT ALL ON public.tandem_teams, public.tandem_team_members, public.tandem_invites TO service_role;
ALTER TABLE public.tandem_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tandem_team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tandem_invites ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_tandem_member(_team_id uuid, _user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.tandem_team_members WHERE team_id = _team_id AND student_id = _user_id)
$$;

CREATE POLICY "Members and teachers read teams" ON public.tandem_teams FOR SELECT TO authenticated
  USING (public.is_tandem_member(id, auth.uid()) OR public.is_class_teacher(class_id, auth.uid()));
CREATE POLICY "Members and teachers read team members" ON public.tandem_team_members FOR SELECT TO authenticated
  USING (public.is_tandem_member(team_id, auth.uid()) OR EXISTS (SELECT 1 FROM public.tandem_teams t WHERE t.id = team_id AND public.is_class_teacher(t.class_id, auth.uid())));
CREATE POLICY "Students read own invites" ON public.tandem_invites FOR SELECT TO authenticated
  USING (from_student = auth.uid() OR to_student = auth.uid());

-- Profesor AI entitlement (coupon, native billing, manual verified premium, or Stripe mirror)
CREATE OR REPLACE FUNCTION public.is_ai_teacher(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _user_id IS NOT NULL AND (
    EXISTS (SELECT 1 FROM public.coupon_redemptions WHERE user_id = _user_id AND coupon_type = 'teacher' AND premium_until > now())
    OR EXISTS (SELECT 1 FROM public.play_billing_subscriptions WHERE user_id = _user_id AND is_active AND expiry_time > now()
               AND product_id IN ('prod_UJyuT97MzPvyj8','prod_UJyudq2JiikIbg') )
    OR EXISTS (SELECT 1 FROM public.play_billing_subscriptions WHERE user_id = _user_id AND is_active AND expiry_time > now()
               AND product_id ILIKE '%teacher%')
    OR EXISTS (SELECT 1 FROM public.profiles WHERE user_id = _user_id AND premium_manual AND teacher_status = 'verified'
               AND (premium_manual_until IS NULL OR premium_manual_until > now()))
    OR EXISTS (SELECT 1 FROM public.ai_teacher_entitlements WHERE user_id = _user_id AND valid_until > now())
    OR public.has_role(_user_id, 'admin'::app_role)
  )
$$;
GRANT EXECUTE ON FUNCTION public.is_ai_teacher(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.validate_challenge_tandem()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.tandem_enabled THEN
    IF NEW.item_type <> 'problem' THEN
      RAISE EXCEPTION 'Rezolvarea în tandem este disponibilă doar pentru probleme';
    END IF;
    IF NEW.tandem_mode IS NULL OR NEW.tandem_mode NOT IN ('student_choice','random','manual') THEN
      RAISE EXCEPTION 'Mod tandem invalid';
    END IF;
    IF (TG_OP = 'INSERT' OR NOT OLD.tandem_enabled) AND auth.uid() IS NOT NULL
       AND NOT public.is_ai_teacher(auth.uid()) THEN
      RAISE EXCEPTION 'Rezolvarea în tandem este disponibilă doar cu planul Profesor AI';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER challenges_validate_tandem BEFORE INSERT OR UPDATE ON public.challenges
  FOR EACH ROW EXECUTE FUNCTION public.validate_challenge_tandem();

-- Internal: build random teams (pairs, last team of 3 when odd)
CREATE OR REPLACE FUNCTION public._tandem_build_random(_challenge_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_class uuid; v_ids uuid[]; v_n int; v_i int := 1; v_team uuid; v_size int;
BEGIN
  SELECT class_id INTO v_class FROM public.challenges WHERE id = _challenge_id;
  DELETE FROM public.tandem_teams WHERE challenge_id = _challenge_id;
  DELETE FROM public.tandem_invites WHERE challenge_id = _challenge_id;
  SELECT array_agg(student_id ORDER BY random()) INTO v_ids FROM public.class_members WHERE class_id = v_class;
  v_n := coalesce(array_length(v_ids, 1), 0);
  IF v_n < 2 THEN RETURN; END IF;
  WHILE v_i <= v_n LOOP
    v_size := CASE WHEN v_n - v_i + 1 = 3 THEN 3 ELSE 2 END;
    INSERT INTO public.tandem_teams(challenge_id, class_id) VALUES (_challenge_id, v_class) RETURNING id INTO v_team;
    INSERT INTO public.tandem_team_members(team_id, challenge_id, student_id)
      SELECT v_team, _challenge_id, v_ids[k] FROM generate_series(v_i, v_i + v_size - 1) k;
    v_i := v_i + v_size;
  END LOOP;
END $$;
REVOKE ALL ON FUNCTION public._tandem_build_random(uuid) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public._tandem_teacher_check(_challenge_id uuid)
RETURNS uuid LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_class uuid; v_owner uuid;
BEGIN
  SELECT c.class_id, tc.teacher_id INTO v_class, v_owner FROM public.challenges c
    JOIN public.teacher_classes tc ON tc.id = c.class_id WHERE c.id = _challenge_id AND c.tandem_enabled;
  IF v_class IS NULL THEN RAISE EXCEPTION 'Provocare tandem inexistentă'; END IF;
  IF NOT public.is_class_teacher(v_class, auth.uid()) THEN RAISE EXCEPTION 'Acces interzis'; END IF;
  IF NOT (public.is_ai_teacher(auth.uid()) OR public.is_ai_teacher(v_owner)) THEN
    RAISE EXCEPTION 'Rezolvarea în tandem este disponibilă doar cu planul Profesor AI';
  END IF;
  RETURN v_class;
END $$;
REVOKE ALL ON FUNCTION public._tandem_teacher_check(uuid) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.tandem_assign_random(_challenge_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public._tandem_teacher_check(_challenge_id);
  IF EXISTS (SELECT 1 FROM public.tandem_teams WHERE challenge_id = _challenge_id AND solved_at IS NOT NULL) THEN
    RAISE EXCEPTION 'O echipă a rezolvat deja problema; echipele nu mai pot fi refăcute';
  END IF;
  PERFORM public._tandem_build_random(_challenge_id);
END $$;
GRANT EXECUTE ON FUNCTION public.tandem_assign_random(uuid) TO authenticated;

-- _teams: json array of arrays of student uuids
CREATE OR REPLACE FUNCTION public.tandem_set_teams(_challenge_id uuid, _teams jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_class uuid; v_team jsonb; v_id uuid; v_all uuid[] := '{}'; v_tid uuid;
BEGIN
  v_class := public._tandem_teacher_check(_challenge_id);
  IF EXISTS (SELECT 1 FROM public.tandem_teams WHERE challenge_id = _challenge_id AND solved_at IS NOT NULL) THEN
    RAISE EXCEPTION 'O echipă a rezolvat deja problema; echipele nu mai pot fi refăcute';
  END IF;
  FOR v_team IN SELECT * FROM jsonb_array_elements(coalesce(_teams, '[]'::jsonb)) LOOP
    IF jsonb_array_length(v_team) < 2 OR jsonb_array_length(v_team) > 4 THEN
      RAISE EXCEPTION 'Fiecare echipă trebuie să aibă 2–4 elevi';
    END IF;
    FOR v_id IN SELECT (x)::uuid FROM jsonb_array_elements_text(v_team) x LOOP
      IF v_id = ANY(v_all) THEN RAISE EXCEPTION 'Un elev apare în două echipe'; END IF;
      IF NOT public.is_class_member(v_class, v_id) THEN RAISE EXCEPTION 'Elev care nu este în clasă'; END IF;
      v_all := v_all || v_id;
    END LOOP;
  END LOOP;
  DELETE FROM public.tandem_teams WHERE challenge_id = _challenge_id;
  DELETE FROM public.tandem_invites WHERE challenge_id = _challenge_id;
  FOR v_team IN SELECT * FROM jsonb_array_elements(coalesce(_teams, '[]'::jsonb)) LOOP
    INSERT INTO public.tandem_teams(challenge_id, class_id) VALUES (_challenge_id, v_class) RETURNING id INTO v_tid;
    INSERT INTO public.tandem_team_members(team_id, challenge_id, student_id)
      SELECT v_tid, _challenge_id, (x)::uuid FROM jsonb_array_elements_text(v_team) x;
  END LOOP;
END $$;
GRANT EXECUTE ON FUNCTION public.tandem_set_teams(uuid, jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public._tandem_alias(_uid uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(nullif(trim(p.nickname), ''), 'Coleg ' || upper(left(replace(_uid::text, '-', ''), 4)))
  FROM (SELECT 1) d LEFT JOIN public.profiles p ON p.user_id = _uid
$$;
REVOKE ALL ON FUNCTION public._tandem_alias(uuid) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.tandem_get_state(_challenge_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
    'team', CASE WHEN v_team.id IS NULL THEN NULL ELSE jsonb_build_object(
      'id', v_team.id, 'ydoc_state', v_team.ydoc_state, 'code_text', v_team.code_text, 'solved_at', v_team.solved_at,
      'members', (SELECT jsonb_agg(jsonb_build_object('id', m.student_id, 'name', public._tandem_alias(m.student_id)))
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
END $$;
GRANT EXECUTE ON FUNCTION public.tandem_get_state(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.tandem_invite(_challenge_id uuid, _to uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid(); c record;
BEGIN
  SELECT * INTO c FROM public.challenges WHERE id = _challenge_id;
  IF c.id IS NULL OR NOT c.tandem_enabled OR c.tandem_mode <> 'student_choice' OR c.publish_at > now() THEN
    RAISE EXCEPTION 'Invitațiile nu sunt disponibile';
  END IF;
  IF _to = v_uid OR NOT public.is_class_member(c.class_id, v_uid) OR NOT public.is_class_member(c.class_id, _to) THEN
    RAISE EXCEPTION 'Acces interzis';
  END IF;
  IF EXISTS (SELECT 1 FROM public.tandem_team_members WHERE challenge_id = c.id AND student_id IN (v_uid, _to)) THEN
    RAISE EXCEPTION 'Unul dintre voi are deja echipă';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.tandem_invites WHERE challenge_id = c.id AND from_student = v_uid AND to_student = _to AND status = 'pending') THEN
    INSERT INTO public.tandem_invites(challenge_id, from_student, to_student) VALUES (c.id, v_uid, _to);
    INSERT INTO public.notifications(user_id, title, body, link)
      VALUES (_to, '🤝 Invitație în tandem', public._tandem_alias(v_uid) || ' te invită să rezolvați împreună o provocare.', '/tandem/' || c.id);
  END IF;
END $$;
GRANT EXECUTE ON FUNCTION public.tandem_invite(uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.tandem_respond_invite(_invite_id uuid, _accept boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid uuid := auth.uid(); i record; v_class uuid; v_tid uuid;
BEGIN
  SELECT * INTO i FROM public.tandem_invites WHERE id = _invite_id AND to_student = v_uid AND status = 'pending';
  IF i.id IS NULL THEN RAISE EXCEPTION 'Invitație inexistentă'; END IF;
  IF NOT _accept THEN
    UPDATE public.tandem_invites SET status = 'declined' WHERE id = i.id; RETURN;
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext(i.challenge_id::text));
  IF EXISTS (SELECT 1 FROM public.tandem_team_members WHERE challenge_id = i.challenge_id AND student_id IN (i.from_student, i.to_student)) THEN
    UPDATE public.tandem_invites SET status = 'declined' WHERE id = i.id;
    RAISE EXCEPTION 'Colegul are deja echipă';
  END IF;
  SELECT class_id INTO v_class FROM public.challenges WHERE id = i.challenge_id;
  INSERT INTO public.tandem_teams(challenge_id, class_id) VALUES (i.challenge_id, v_class) RETURNING id INTO v_tid;
  INSERT INTO public.tandem_team_members(team_id, challenge_id, student_id) VALUES (v_tid, i.challenge_id, i.from_student), (v_tid, i.challenge_id, i.to_student);
  UPDATE public.tandem_invites SET status = 'accepted' WHERE id = i.id;
  UPDATE public.tandem_invites SET status = 'declined'
    WHERE challenge_id = i.challenge_id AND status = 'pending'
      AND (from_student IN (i.from_student, i.to_student) OR to_student IN (i.from_student, i.to_student));
END $$;
GRANT EXECUTE ON FUNCTION public.tandem_respond_invite(uuid, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.tandem_save(_team_id uuid, _ydoc_state text, _code_text text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_tandem_member(_team_id, auth.uid()) THEN RAISE EXCEPTION 'Acces interzis'; END IF;
  IF length(coalesce(_ydoc_state, '')) > 2000000 OR length(coalesce(_code_text, '')) > 200000 THEN
    RAISE EXCEPTION 'Codul este prea mare';
  END IF;
  UPDATE public.tandem_teams SET ydoc_state = _ydoc_state, code_text = coalesce(_code_text, ''), updated_at = now() WHERE id = _team_id;
END $$;
GRANT EXECUTE ON FUNCTION public.tandem_save(uuid, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.tandem_mark_solved(_team_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_tandem_member(_team_id, auth.uid()) THEN RAISE EXCEPTION 'Acces interzis'; END IF;
  UPDATE public.tandem_teams SET solved_at = coalesce(solved_at, now()) WHERE id = _team_id;
END $$;
GRANT EXECUTE ON FUNCTION public.tandem_mark_solved(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.tandem_teacher_overview(_challenge_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_class uuid; c record;
BEGIN
  SELECT * INTO c FROM public.challenges WHERE id = _challenge_id;
  IF c.id IS NULL OR NOT c.tandem_enabled OR NOT public.is_class_teacher(c.class_id, auth.uid()) THEN
    RAISE EXCEPTION 'Acces interzis';
  END IF;
  v_class := c.class_id;
  RETURN jsonb_build_object(
    'mode', c.tandem_mode,
    'students', coalesce((SELECT jsonb_agg(jsonb_build_object('id', cm.student_id,
        'name', coalesce(nullif(trim(concat_ws(' ', p.last_name, p.first_name)), ''), nullif(trim(p.display_name), ''), p.nickname, 'Elev'))
        ORDER BY coalesce(p.last_name, p.display_name, p.nickname))
      FROM public.class_members cm LEFT JOIN public.profiles p ON p.user_id = cm.student_id WHERE cm.class_id = v_class), '[]'::jsonb),
    'teams', coalesce((SELECT jsonb_agg(jsonb_build_object('id', t.id, 'code_text', t.code_text, 'solved_at', t.solved_at, 'updated_at', t.updated_at,
        'members', (SELECT jsonb_agg(m.student_id) FROM public.tandem_team_members m WHERE m.team_id = t.id)) ORDER BY t.created_at)
      FROM public.tandem_teams t WHERE t.challenge_id = c.id), '[]'::jsonb)
  );
END $$;
GRANT EXECUTE ON FUNCTION public.tandem_teacher_overview(uuid) TO authenticated;

-- Realtime: private broadcast topic "tandem:<team_id>" only for team members
CREATE OR REPLACE FUNCTION public.tandem_can_use_topic(_topic text)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid;
BEGIN
  IF _topic IS NULL OR _topic NOT LIKE 'tandem:%' THEN RETURN false; END IF;
  BEGIN v_id := substring(_topic from 8)::uuid; EXCEPTION WHEN others THEN RETURN false; END;
  RETURN public.is_tandem_member(v_id, auth.uid());
END $$;
GRANT EXECUTE ON FUNCTION public.tandem_can_use_topic(text) TO authenticated;

CREATE POLICY "Tandem members receive team broadcasts" ON realtime.messages FOR SELECT TO authenticated
  USING (public.tandem_can_use_topic(realtime.topic()));
CREATE POLICY "Tandem members send team broadcasts" ON realtime.messages FOR INSERT TO authenticated
  WITH CHECK (public.tandem_can_use_topic(realtime.topic()));
