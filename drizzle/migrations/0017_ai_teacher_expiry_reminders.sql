CREATE OR REPLACE FUNCTION public.notify_ai_teacher_expiry()
RETURNS TABLE(user_id uuid, title text, body text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(610227);
  RETURN QUERY
  WITH access_dates AS (
    SELECT p.user_id, greatest(p.premium_manual_until,
      (SELECT max(c.premium_until) FROM public.coupon_redemptions c WHERE c.user_id=p.user_id AND c.coupon_type='teacher'),
      (SELECT max(b.expiry_time) FROM public.play_billing_subscriptions b WHERE b.user_id=p.user_id AND b.is_active AND (b.product_id ILIKE '%teacher%' OR b.product_id IN ('prod_UJyuT97MzPvyj8','prod_UJyudq2JiikIbg'))),
      (SELECT max(e.valid_until) FROM public.ai_teacher_entitlements e WHERE e.user_id=p.user_id)) AS ends_at
    FROM public.profiles p WHERE p.teacher_status='verified'
      AND NOT (p.premium_manual AND p.premium_manual_until IS NULL)
      AND NOT public.has_role(p.user_id,'admin'::public.app_role)
  ), stages AS (
    SELECT a.*, CASE WHEN ends_at <= now() THEN 0
      WHEN (ends_at AT TIME ZONE 'Europe/Bucharest')::date - (now() AT TIME ZONE 'Europe/Bucharest')::date <= 2 THEN 2
      ELSE 7 END AS stage
    FROM access_dates a WHERE a.ends_at <= now() + interval '8 days'
      AND NOT EXISTS (SELECT 1 FROM public.play_billing_subscriptions b WHERE b.user_id=a.user_id AND b.is_active AND b.expiry_time>now() AND b.product_id NOT ILIKE '%teacher%' AND b.product_id NOT IN ('prod_UJyuT97MzPvyj8','prod_UJyudq2JiikIbg'))
  ), messages AS (
    SELECT s.user_id,
      CASE WHEN stage=0 THEN 'Accesul Profesor AI a expirat' ELSE 'Accesul Profesor AI expiră în ' || stage || ' zile' END AS title,
      'Perioada Profesor AI: până la ' || to_char(ends_at AT TIME ZONE 'Europe/Bucharest','DD.MM.YYYY HH24:MI:SS') || ' (ora României). ' ||
      CASE WHEN stage=0 THEN 'Accesul s-a încheiat. ' ELSE 'Alege un abonament pentru a continua după această dată. ' END ||
      'Clasele, datele și statutul de Profesor Verificat rămân. Abonamentul păstrează funcțiile AI și codarea în tandem.' AS body
    FROM stages s WHERE ends_at <= now() OR
      (ends_at AT TIME ZONE 'Europe/Bucharest')::date - (now() AT TIME ZONE 'Europe/Bucharest')::date <= 7
  )
  INSERT INTO public.notifications AS n (user_id,title,body,link)
  SELECT m.user_id,m.title,m.body,'/cont' FROM messages m
  WHERE NOT EXISTS (SELECT 1 FROM public.notifications old WHERE old.user_id=m.user_id AND old.title=m.title AND old.body=m.body)
  RETURNING n.user_id,n.title,n.body;
END $$;
REVOKE ALL ON FUNCTION public.notify_ai_teacher_expiry() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notify_ai_teacher_expiry() TO service_role;

CREATE OR REPLACE FUNCTION public.expire_manual_premium()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_count integer; v_previous text;
BEGIN
  v_previous := current_setting('app.bypass_profile_protection',true);
  PERFORM set_config('app.bypass_profile_protection','true',true);
  WITH updated AS (
    UPDATE public.profiles p SET premium_manual=false,
      is_premium = EXISTS (SELECT 1 FROM public.coupon_redemptions c WHERE c.user_id=p.user_id AND c.premium_until>now())
        OR EXISTS (SELECT 1 FROM public.play_billing_subscriptions b WHERE b.user_id=p.user_id AND b.is_active AND b.expiry_time>now())
        OR EXISTS (SELECT 1 FROM public.ai_teacher_entitlements e WHERE e.user_id=p.user_id AND e.valid_until>now())
    WHERE p.premium_manual AND p.premium_manual_until IS NOT NULL AND p.premium_manual_until<=now() RETURNING 1
  ) SELECT count(*) INTO v_count FROM updated;
  PERFORM set_config('app.bypass_profile_protection',coalesce(v_previous,'false'),true);
  RETURN v_count;
END $$;
REVOKE ALL ON FUNCTION public.expire_manual_premium() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.expire_manual_premium() TO service_role;

DO $$ DECLARE v_command text; BEGIN
  SELECT replace(command,'send-teacher-reminder','send-ai-teacher-expiry') INTO v_command
    FROM cron.job WHERE jobname='send-teacher-reminder';
  IF v_command IS NULL THEN RAISE EXCEPTION 'Existing teacher scheduler missing'; END IF;
  PERFORM cron.schedule('expire-manual-premium-daily','10 0 * * *',v_command);
END $$;