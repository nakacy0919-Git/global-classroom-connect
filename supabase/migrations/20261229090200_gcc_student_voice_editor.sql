-- Host-only editing of public student testimonials. Existing submitted rows and their review status are unchanged.
grant update (display_name,country,affiliation,title,story,language,photo_webp)
 on public.gcc_public_student_voices to authenticated;

create table public.gcc_public_student_voice_edits (
 archive_key text primary key check (archive_key in ('voice1','voice2','voice3','voice4','voice5','voice6')),
 display_name text check (char_length(btrim(display_name)) between 1 and 80),
 country text check (char_length(btrim(country)) between 1 and 80),
 affiliation text check (char_length(affiliation)<=120),
 title text check (char_length(btrim(title)) between 1 and 160),
 summary text check (char_length(btrim(summary)) between 1 and 500),
 story text check (char_length(btrim(story)) between 20 and 5000),
 language text check (language ~ '^[a-z]{2,3}(-[A-Za-z]{2,8})?$'),
 photo_webp text check (photo_webp is null or photo_webp='' or (char_length(photo_webp)<=262168 and photo_webp ~ '^data:image/webp;base64,[A-Za-z0-9+/]+={0,2}$'))
);
alter table public.gcc_public_student_voice_edits enable row level security;
revoke all on public.gcc_public_student_voice_edits from public,anon,authenticated;
grant select on public.gcc_public_student_voice_edits to anon,authenticated;
grant insert,update,delete on public.gcc_public_student_voice_edits to authenticated;
create policy gcc_archive_voice_public_read on public.gcc_public_student_voice_edits for select to anon,authenticated using (true);
create policy gcc_archive_voice_host_insert on public.gcc_public_student_voice_edits for insert to authenticated with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='host'));
create policy gcc_archive_voice_host_update on public.gcc_public_student_voice_edits for update to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='host')) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='host'));
create policy gcc_archive_voice_host_delete on public.gcc_public_student_voice_edits for delete to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='host'));
comment on table public.gcc_public_student_voice_edits is 'Public, consented archive overrides only. Null preserves original; empty photo hides it. Writes restricted to hosts.';
