ALTER TABLE public.challenges ADD COLUMN publish_at timestamptz NOT NULL DEFAULT now();
UPDATE public.challenges SET publish_at = created_at;
DROP POLICY "Students can see challenges" ON public.challenges;
CREATE POLICY "Students can see challenges" ON public.challenges FOR SELECT TO authenticated
USING (publish_at <= now() AND EXISTS (SELECT 1 FROM public.class_members cm WHERE cm.class_id = challenges.class_id AND cm.student_id = auth.uid()));
CREATE OR REPLACE FUNCTION public.validate_challenge_publish_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.due_date IS NOT NULL AND NEW.due_date < (NEW.publish_at AT TIME ZONE 'Europe/Bucharest')::date THEN
    RAISE EXCEPTION 'Termenul limită nu poate fi înaintea datei de publicare';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_validate_challenge_publish_at BEFORE INSERT OR UPDATE OF publish_at, due_date ON public.challenges
FOR EACH ROW EXECUTE FUNCTION public.validate_challenge_publish_at();