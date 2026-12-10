CREATE OR REPLACE FUNCTION public._tandem_alias(_uid uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(
    nullif(trim(concat_ws(' ', nullif(trim(p.last_name), ''), nullif(trim(p.first_name), ''))), ''),
    nullif(trim(p.display_name), ''),
    nullif(trim(p.nickname), ''),
    'Coleg ' || upper(left(replace(_uid::text, '-', ''), 4))
  )
  FROM (SELECT 1) d LEFT JOIN public.profiles p ON p.user_id = _uid
$$;
REVOKE ALL ON FUNCTION public._tandem_alias(uuid) FROM public, anon, authenticated;
COMMENT ON FUNCTION public._tandem_alias(uuid) IS 'Roster identity for class-scoped tandem RPCs only; never use for public leaderboards.';