ALTER TABLE public.chapters ADD COLUMN grade smallint NOT NULL DEFAULT 9 CONSTRAINT chapters_grade_valid CHECK (grade BETWEEN 9 AND 12);
ALTER TABLE public.problem_chapters ADD COLUMN grade smallint NOT NULL DEFAULT 9 CONSTRAINT problem_chapters_grade_valid CHECK (grade BETWEEN 9 AND 12);
ALTER TABLE public.profiles ADD COLUMN study_grade smallint, ADD COLUMN start_grade smallint;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_grade_path_valid CHECK ((study_grade IS NULL AND start_grade IS NULL) OR (study_grade IS NOT NULL AND start_grade IS NOT NULL AND study_grade BETWEEN 9 AND 12 AND start_grade BETWEEN 9 AND study_grade));
UPDATE public.profiles SET study_grade = 9, start_grade = 9 WHERE NOT is_teacher AND teacher_status IS NULL;
CREATE INDEX chapters_grade_number_idx ON public.chapters(grade, number);
CREATE INDEX problem_chapters_grade_sort_order_idx ON public.problem_chapters(grade, sort_order);
UPDATE public.catalog_version SET version = version + 1, updated_at = now() WHERE id = 1;