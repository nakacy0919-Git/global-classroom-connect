-- Use the existing granted, authenticated identity RPC, not its internal helper.
alter policy gcc_voice_teacher_submit on public.gcc_public_student_voices with check (submitted_by=(select auth.uid()) and status='pending' and consent and (select public.gcc_teacher_identity()) is not null);
