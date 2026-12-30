grant select (translations) on public.gcc_public_student_voices to anon, authenticated;
grant update (translations) on public.gcc_public_student_voices to authenticated;
-- Existing RLS allows public access only to approved stories and updates only to hosts.
