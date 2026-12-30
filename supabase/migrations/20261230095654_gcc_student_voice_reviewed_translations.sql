alter table public.gcc_public_student_voices
  add column if not exists translations jsonb not null default '{}'::jsonb;
comment on column public.gcc_public_student_voices.translations is 'Reviewed translations keyed by supported locale; source title/story/language identify the exact version being translated.';
