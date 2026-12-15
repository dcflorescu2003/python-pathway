ALTER TABLE public.challenges ADD COLUMN is_draft boolean NOT NULL DEFAULT false;
ALTER TABLE public.challenges ADD COLUMN draft_publish_at timestamptz;
CREATE OR REPLACE FUNCTION public.validate_challenge_publish_at() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF NEW.is_draft THEN
   IF TG_OP='UPDATE' AND NOT OLD.is_draft AND OLD.publish_at <= now() THEN RAISE EXCEPTION 'O provocare publicată nu poate redeveni draft'; END IF;
   NEW.publish_at := 'infinity'::timestamptz;
 ELSE
   IF NEW.publish_at='infinity'::timestamptz THEN NEW.publish_at:=coalesce(NEW.draft_publish_at,now()); END IF;
   NEW.draft_publish_at:=NULL;
   IF NEW.due_date IS NOT NULL AND NEW.due_date < (NEW.publish_at AT TIME ZONE 'Europe/Bucharest')::date THEN RAISE EXCEPTION 'Termenul limită nu poate fi înaintea datei de publicare'; END IF;
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER trg_validate_challenge_publish_at ON public.challenges;
CREATE TRIGGER trg_validate_challenge_publish_at BEFORE INSERT OR UPDATE ON public.challenges FOR EACH ROW EXECUTE FUNCTION public.validate_challenge_publish_at();
DROP POLICY "Students can see challenges" ON public.challenges;
CREATE POLICY "Students can see challenges" ON public.challenges FOR SELECT TO authenticated USING (NOT is_draft AND publish_at <= now() AND class_id IN (SELECT class_id FROM public.class_members WHERE student_id=(select auth.uid())));
CREATE FUNCTION public.save_challenge_group(_class_id uuid,_ids uuid[],_items jsonb,_title text,_due_date date,_publish_at timestamptz,_is_draft boolean,_tandem_enabled boolean,_tandem_mode text,_rotation smallint) RETURNS void LANGUAGE plpgsql SET search_path=public AS $$
DECLARE r record; v_group uuid; v_count int; v_published boolean;
BEGIN
 IF NOT public.is_class_teacher(_class_id,auth.uid()) THEN RAISE EXCEPTION 'Acces interzis'; END IF;
 IF jsonb_typeof(_items) <> 'array' OR jsonb_array_length(_items)=0 THEN RAISE EXCEPTION 'Selectează cel puțin un item'; END IF;
 IF length(coalesce(_title,''))>80 THEN RAISE EXCEPTION 'Numele poate avea maximum 80 de caractere'; END IF;
 IF _rotation IS NOT NULL AND _rotation NOT IN (5,10) THEN RAISE EXCEPTION 'Interval tandem invalid'; END IF;
 PERFORM id FROM public.challenges WHERE id=ANY(_ids) ORDER BY id FOR UPDATE;
 SELECT count(*),bool_or(NOT is_draft AND publish_at<=now()) INTO v_count,v_published FROM public.challenges WHERE class_id=_class_id AND id=ANY(_ids);
 IF v_count=0 OR v_count<>cardinality(_ids) THEN RAISE EXCEPTION 'Provocare inexistentă'; END IF;
 SELECT coalesce(group_id,id) INTO v_group FROM public.challenges WHERE id=_ids[1];
 IF EXISTS(SELECT 1 FROM public.challenges WHERE id=ANY(_ids) AND coalesce(group_id,id)<>v_group) OR EXISTS(SELECT 1 FROM public.challenges WHERE coalesce(group_id,id)=v_group AND NOT id=ANY(_ids)) THEN RAISE EXCEPTION 'Grup de provocare invalid'; END IF;
 IF v_published AND _is_draft THEN RAISE EXCEPTION 'O provocare publicată nu poate redeveni draft'; END IF;
 FOR r IN SELECT * FROM jsonb_to_recordset(_items) AS x(item_type text,item_id text) LOOP
  IF r.item_type IS NULL OR r.item_type NOT IN ('lesson','problem') OR r.item_id IS NULL THEN RAISE EXCEPTION 'Item invalid'; END IF;
  IF (r.item_type='lesson' AND NOT EXISTS(SELECT 1 FROM public.lessons WHERE id=r.item_id)) OR (r.item_type='problem' AND NOT EXISTS(SELECT 1 FROM public.problems WHERE id=r.item_id)) THEN RAISE EXCEPTION 'Item inexistent'; END IF;
 END LOOP;
 IF EXISTS(SELECT 1 FROM jsonb_to_recordset(_items) AS x(item_type text,item_id text) GROUP BY item_type,item_id HAVING count(*)>1) THEN RAISE EXCEPTION 'Item duplicat'; END IF;
 FOR r IN SELECT * FROM public.challenges WHERE id=ANY(_ids) LOOP
  IF NOT EXISTS(SELECT 1 FROM jsonb_to_recordset(_items) AS x(item_type text,item_id text) WHERE x.item_id=r.item_id AND x.item_type=r.item_type) THEN
   IF EXISTS(SELECT 1 FROM public.tandem_teams WHERE challenge_id=r.id) OR EXISTS(SELECT 1 FROM public.completed_lessons cl JOIN public.class_members cm ON cm.student_id=cl.user_id AND cm.class_id=_class_id WHERE cl.lesson_id=CASE WHEN r.item_type='problem' THEN 'problem-'||r.item_id ELSE r.item_id END) THEN RAISE EXCEPTION 'Nu poți elimina un item cu progres sau echipe tandem'; END IF;
   DELETE FROM public.challenges WHERE id=r.id;
  ELSE
   IF EXISTS(SELECT 1 FROM public.tandem_teams WHERE challenge_id=r.id) AND (r.tandem_enabled IS DISTINCT FROM (_tandem_enabled AND r.item_type='problem') OR r.tandem_mode IS DISTINCT FROM CASE WHEN _tandem_enabled AND r.item_type='problem' THEN _tandem_mode ELSE NULL END OR r.tandem_rotation_minutes IS DISTINCT FROM CASE WHEN _tandem_enabled AND r.item_type='problem' THEN _rotation ELSE NULL END) THEN RAISE EXCEPTION 'Nu poți schimba modul tandem după formarea echipelor'; END IF;
  END IF;
 END LOOP;
 FOR r IN SELECT value,ordinality FROM jsonb_array_elements(_items) WITH ORDINALITY LOOP
  UPDATE public.challenges SET group_id=v_group,group_title=nullif(trim(_title),''),due_date=_due_date,is_draft=_is_draft,publish_at=coalesce(_publish_at,now()),draft_publish_at=CASE WHEN _is_draft THEN _publish_at END,sort_order=r.ordinality-1,tandem_enabled=(_tandem_enabled AND item_type='problem'),tandem_mode=CASE WHEN _tandem_enabled AND item_type='problem' THEN _tandem_mode END,tandem_rotation_minutes=CASE WHEN _tandem_enabled AND item_type='problem' THEN _rotation END WHERE id=ANY(_ids) AND item_id=r.value->>'item_id' AND item_type=r.value->>'item_type';
  IF NOT FOUND THEN
   INSERT INTO public.challenges(class_id,group_id,group_title,item_type,item_id,due_date,is_draft,publish_at,draft_publish_at,sort_order,tandem_enabled,tandem_mode,tandem_rotation_minutes) VALUES (_class_id,v_group,nullif(trim(_title),''),r.value->>'item_type',r.value->>'item_id',_due_date,_is_draft,coalesce(_publish_at,now()),CASE WHEN _is_draft THEN _publish_at END,r.ordinality-1,_tandem_enabled AND r.value->>'item_type'='problem',CASE WHEN _tandem_enabled AND r.value->>'item_type'='problem' THEN _tandem_mode END,CASE WHEN _tandem_enabled AND r.value->>'item_type'='problem' THEN _rotation END);
  END IF;
 END LOOP;
END $$;
REVOKE ALL ON FUNCTION public.save_challenge_group(uuid,uuid[],jsonb,text,date,timestamptz,boolean,boolean,text,smallint) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.save_challenge_group(uuid,uuid[],jsonb,text,date,timestamptz,boolean,boolean,text,smallint) TO authenticated,service_role;