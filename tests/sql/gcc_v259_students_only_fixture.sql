-- Disposable CI database only.
ALTER TABLE public.session_join_requests ADD COLUMN IF NOT EXISTS message text;
ALTER TABLE public.session_join_requests ADD COLUMN IF NOT EXISTS created_by uuid;
ALTER TABLE public.session_join_requests ADD COLUMN IF NOT EXISTS students_min_age integer;
ALTER TABLE public.session_join_requests ADD COLUMN IF NOT EXISTS students_max_age integer;
ALTER TABLE public.session_join_requests ALTER COLUMN id SET DEFAULT gen_random_uuid();
