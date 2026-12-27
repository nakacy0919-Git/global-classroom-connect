-- Host-managed overlays for the existing published educator archive.
-- No private teacher identifiers, emails, login settings or consent flags are exposed.
create table if not exists public.gcc_public_teacher_edits (
 profile_key text primary key check (profile_key in (
  'Kohei Nakashima',
  'Fajarudin Akbar',
  'Ming-Yao Hsiung',
  'Alesa Durgaryan',
  'Taruna Kapoor',
  'Ninok Eyiz Sumianingrum',
  'Claire Wu',
  'Fur Yu',
  'Kiki Xynta',
  'Eko Nurcahyaningsih',
  'Zaila Tallada Armada',
  'Uri Fah',
  'Khaled Mahmound',
  'Nirmaladevi Kandasamy',
  'Thiri Wai',
  'Sujeet Karki',
  'Anuradha Gupta',
  'Larisa Tarasevich',
  'Tiffany Pan',
  'Noemi Parra Alarcon',
  'Bryant Atencia',
  'Zinzinthin',
  'Takeshi Sugimoto',
  'Laiza Tallada Armada',
  'Champika Dayani',
  'Judy Wu',
  'Manouri Wijekoon',
  'Yoko Fujisawa',
  'Hien Thu Nguyen',
  'Laura Stanciu',
  'Hatice Bal',
  'Jyoti Bisht',
  'Vy Oktaviani SB'
 )),
 display_name text not null check (length(btrim(display_name)) between 1 and 120),
 qualification text check (length(qualification) <= 500),
 bio text check (length(bio) <= 12000),
 translations jsonb not null default '{}'::jsonb check (jsonb_typeof(translations)='object' and octet_length(translations::text) <= 300000),
 website_url text check (length(website_url) <= 2048 and (website_url='' or website_url ~* '^https?://[^[:space:]]+$')),
 photo_data text check (length(photo_data) <= 240000 and (photo_data='' or photo_data ~ '^data:image/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$')),
 updated_at timestamptz not null default now()
);
alter table public.gcc_public_teacher_edits enable row level security;
revoke all on public.gcc_public_teacher_edits from public, anon, authenticated;
grant select on public.gcc_public_teacher_edits to anon, authenticated;
grant insert, update, delete on public.gcc_public_teacher_edits to authenticated;
create policy gcc_public_teacher_edits_read on public.gcc_public_teacher_edits for select to anon, authenticated using (true);
create policy gcc_public_teacher_edits_insert on public.gcc_public_teacher_edits for insert to authenticated with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='host'));
create policy gcc_public_teacher_edits_update on public.gcc_public_teacher_edits for update to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='host')) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='host'));
create policy gcc_public_teacher_edits_delete on public.gcc_public_teacher_edits for delete to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='host'));
comment on table public.gcc_public_teacher_edits is 'Public-only host-approved edits to existing archive profiles. Separate from account records; do not store confidential information.';
