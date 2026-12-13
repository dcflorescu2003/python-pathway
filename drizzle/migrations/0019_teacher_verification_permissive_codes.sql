CREATE OR REPLACE FUNCTION public.submit_teacher_verification(p_method text, p_data jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_code_record record;
  v_referral_record record;
  v_contact_email text;
  v_current_status text;
  v_code text := upper(btrim(coalesce(p_data->>'code', '')));
  v_method text := p_method;
  v_free_until timestamptz := '2027-02-28 23:59:59+02'::timestamptz;
  v_body text := 'Contul tău de profesor a fost verificat. Ai primit gratuit abonamentul Profesor AI până la 28 februarie 2027, după care se anulează automat. Nu se face nicio plată.';
BEGIN
  v_contact_email := p_data->>'contact_email';
  SELECT teacher_status INTO v_current_status FROM profiles WHERE user_id = auth.uid();
  IF v_current_status = 'verified' THEN RETURN jsonb_build_object('error', 'Contul este deja verificat.'); END IF;
  IF v_current_status IS NULL THEN RETURN jsonb_build_object('error', 'Activează mai întâi modul profesor.'); END IF;
  IF EXISTS (SELECT 1 FROM teacher_verification_requests WHERE user_id = auth.uid() AND status = 'pending') THEN
    RETURN jsonb_build_object('error', 'Ai deja o cerere în așteptare.');
  END IF;

  IF v_method IN ('invite_code', 'referral') THEN
    SELECT * INTO v_referral_record FROM teacher_referral_codes
      WHERE upper(code) = v_code AND used_by IS NULL FOR UPDATE;
    IF FOUND THEN
      v_method := 'referral';
    ELSE
      SELECT * INTO v_code_record FROM teacher_invite_codes
        WHERE upper(code) = v_code AND is_active = true AND used_count < max_uses FOR UPDATE;
      IF FOUND THEN
        v_method := 'invite_code';
      ELSIF EXISTS (SELECT 1 FROM teacher_referral_codes WHERE upper(code) = v_code) THEN
        RETURN jsonb_build_object('error', 'Acest cod de la un profesor a fost deja folosit. Cere colegului celălalt cod.');
      ELSIF EXISTS (SELECT 1 FROM teacher_invite_codes WHERE upper(code) = v_code) THEN
        RETURN jsonb_build_object('error', 'Acest cod de invitație nu mai este activ sau a atins numărul maxim de utilizări.');
      ELSE
        RETURN jsonb_build_object('error', 'Codul nu există. Verifică dacă l-ai scris corect.');
      END IF;
    END IF;

    INSERT INTO teacher_verification_requests (user_id, method, status, data, reviewed_at, contact_email)
      VALUES (auth.uid(), v_method, 'approved', p_data, now(), v_contact_email);

    IF v_method = 'referral' THEN
      UPDATE teacher_referral_codes SET used_by = auth.uid(), used_at = now() WHERE id = v_referral_record.id;
    ELSE
      UPDATE teacher_invite_codes SET used_count = used_count + 1 WHERE id = v_code_record.id;
    END IF;

    PERFORM set_config('app.bypass_profile_protection', 'true', true);
    UPDATE profiles SET teacher_status = 'verified', is_teacher = true, verification_method = v_method,
        is_premium = true, premium_manual = true,
        premium_manual_until = GREATEST(COALESCE(premium_manual_until, v_free_until), v_free_until)
      WHERE user_id = auth.uid();

    INSERT INTO teacher_referral_codes (teacher_id, code) VALUES
      (auth.uid(), 'REF-' || substr(md5(random()::text), 1, 8)),
      (auth.uid(), 'REF-' || substr(md5(random()::text || '2'), 1, 8));

    INSERT INTO notifications (user_id, title, body, link)
      VALUES (auth.uid(), 'Abonament Profesor AI gratuit', v_body, '/cont');

    RETURN jsonb_build_object('status', 'approved', 'message', 'Verified via ' || v_method);

  ELSIF p_method IN ('public_link', 'document') THEN
    INSERT INTO teacher_verification_requests (user_id, method, status, data, contact_email)
      VALUES (auth.uid(), p_method, 'pending', p_data, v_contact_email);
    PERFORM set_config('app.bypass_profile_protection', 'true', true);
    UPDATE profiles SET teacher_status = 'pending', is_teacher = true WHERE user_id = auth.uid();
    RETURN jsonb_build_object('status', 'pending', 'message', 'Request submitted for review');
  ELSE
    RETURN jsonb_build_object('error', 'Metodă invalidă.');
  END IF;
END;
$function$;