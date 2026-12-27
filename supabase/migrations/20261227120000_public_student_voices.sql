-- Student Voices: authenticated, approved teachers submit on a student's behalf.
-- No public data is exposed until a host explicitly approves the submission.
create table public.gcc_public_student_voices (
 id uuid primary key default gen_random_uuid(),
 submitted_by uuid not null default auth.uid(),
 display_name text not null check (char_length(btrim(display_name)) between 1 and 80),
 country text not null check (char_length(btrim(country)) between 1 and 80),
 affiliation text not null default '' check (char_length(affiliation) <= 120),
 title text not null check (char_length(btrim(title)) between 1 and 160),
 story text not null check (char_length(btrim(story)) between 20 and 5000),
 language text not null default 'en' check (language ~ '^[a-z]{2,3}(-[A-Za-z]{2,8})?$'),
 photo_webp text check (photo_webp is null or (char_length(photo_webp) <= 262168 and photo_webp ~ '^data:image/webp;base64,[A-Za-z0-9+/]+={0,2}$')),
 consent boolean not null check (consent is true),
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
alter table public.gcc_public_student_voices enable row level security;
revoke all on public.gcc_public_student_voices from anon,authenticated;
grant select (id,display_name,country,affiliation,title,story,language,photo_webp,status,created_at) on public.gcc_public_student_voices to anon,authenticated;
grant insert (display_name,country,affiliation,title,story,language,photo_webp,consent) on public.gcc_public_student_voices to authenticated;
grant update (status) on public.gcc_public_student_voices to authenticated;
create policy gcc_voice_public_read on public.gcc_public_student_voices for select to anon,authenticated using (status='approved');
create policy gcc_voice_host_read on public.gcc_public_student_voices for select to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='host'));
create policy gcc_voice_teacher_submit on public.gcc_public_student_voices for insert to authenticated with check (submitted_by=(select auth.uid()) and status='pending' and consent and (select public.gcc_current_teacher_id()) is not null);
create policy gcc_voice_host_moderate on public.gcc_public_student_voices for update to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='host')) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='host'));
create index gcc_voice_status_created_idx on public.gcc_public_student_voices(status,created_at desc);
comment on table public.gcc_public_student_voices is 'Only consented student stories submitted by approved teachers; pending or rejected rows visible to host only. Photo encoded as size-limited WebP. No student contact data.';
