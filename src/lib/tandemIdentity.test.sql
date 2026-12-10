-- Run on a disposable test account only:
-- BEGIN; SELECT set_config('test.tandem_user_id', '<test-user-uuid>', true);
-- Execute this file, then ROLLBACK to restore all profile changes.
DO $$
DECLARE
  u uuid := current_setting('test.tandem_user_id')::uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE user_id = u) THEN
    RAISE EXCEPTION 'Disposable test profile required';
  END IF;

  UPDATE public.profiles SET last_name = ' Popescu ', first_name = ' Ana ',
    display_name = 'Alt nume', nickname = 'coder123' WHERE user_id = u;
  IF public._tandem_alias(u) IS DISTINCT FROM 'Popescu Ana' THEN
    RAISE EXCEPTION 'Tandem must prefer the real roster name over nickname';
  END IF;

  UPDATE public.profiles SET last_name = ' ', first_name = NULL,
    display_name = ' Ionescu Maria ' WHERE user_id = u;
  IF public._tandem_alias(u) IS DISTINCT FROM 'Ionescu Maria' THEN
    RAISE EXCEPTION 'Tandem must use display_name when name fields are empty';
  END IF;

  UPDATE public.profiles SET display_name = ' ' WHERE user_id = u;
  IF public._tandem_alias(u) IS DISTINCT FROM 'coder123' THEN
    RAISE EXCEPTION 'Missing real names must retain nickname fallback';
  END IF;

  IF has_function_privilege('authenticated', 'public._tandem_alias(uuid)', 'EXECUTE')
    OR has_function_privilege('anon', 'public._tandem_alias(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'Clients must not query roster names directly';
  END IF;
END $$;