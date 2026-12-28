-- Private teacher directory link; published records contain only reviewed public fields.
alter table public.teachers add column if not exists gcc_public_profile_key text unique;
alter table public.gcc_public_teacher_edits add column if not exists country_code text check(country_code is null or country_code ~ '^[A-Z]{2}$');
alter table public.gcc_public_teacher_edits drop constraint gcc_public_teacher_edits_profile_key_check;
alter table public.gcc_public_teacher_edits add constraint gcc_public_teacher_edits_profile_key_check check(profile_key ~ '^registered:[0-9a-f-]{36}$' or profile_key in (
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
  ));
create table public.gcc_public_teacher_visibility (
 profile_key text primary key,
 published boolean not null
);
alter table public.gcc_public_teacher_visibility enable row level security;
revoke all on public.gcc_public_teacher_visibility from public,anon,authenticated;
grant select on public.gcc_public_teacher_visibility to anon,authenticated;
grant insert,update on public.gcc_public_teacher_visibility to authenticated;
create policy gcc_visibility_read on public.gcc_public_teacher_visibility for select to anon,authenticated using(true);
create policy gcc_visibility_host on public.gcc_public_teacher_visibility for all to authenticated
 using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='host'))
 with check(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='host'));
drop policy gcc_public_teacher_edits_read on public.gcc_public_teacher_edits;
create policy gcc_public_teacher_edits_read on public.gcc_public_teacher_edits for select to anon,authenticated using (
 (profile_key not like 'registered:%' and not exists(select 1 from public.gcc_public_teacher_visibility v where v.profile_key=gcc_public_teacher_edits.profile_key and not v.published))
 or exists(select 1 from public.gcc_public_teacher_visibility v where v.profile_key=gcc_public_teacher_edits.profile_key and v.published)
);
create policy gcc_public_teacher_edits_host_read on public.gcc_public_teacher_edits for select to authenticated using(exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='host'));
create function public.gcc_admin_teacher_publish(p_teacher_id uuid,p_archive_key text,p_payload jsonb,p_consent boolean)
returns text language plpgsql security invoker set search_path='' as $$
declare key text; active boolean; old_bio text; old_qual text;
begin
 if not exists(select 1 from public.profiles where id=(select auth.uid()) and role='host') then raise exception 'Host access required'; end if;
 if p_consent is distinct from true then raise exception 'Publishing consent required'; end if;
 select gcc_public_profile_key,is_active into key,active from public.teachers where id=p_teacher_id for update;
 if not found or active is distinct from true then raise exception 'Active teacher required'; end if;
 if key is null then
   if p_archive_key like 'registered:%' then raise exception 'Invalid archive profile'; end if;
   key:=coalesce(nullif(p_archive_key,''),'registered:'||gen_random_uuid()::text);
   update public.teachers set gcc_public_profile_key=key where id=p_teacher_id;
 elsif nullif(p_archive_key,'') is not null and key<>p_archive_key then raise exception 'Profile already linked'; end if;
 insert into public.gcc_public_teacher_edits as old(profile_key,display_name,qualification,bio,website_url,photo_data,country_code)
 values(key,p_payload->>'display_name',p_payload->>'qualification',p_payload->>'bio',p_payload->>'website_url',p_payload->>'photo_data',p_payload->>'country_code')
 on conflict(profile_key) do update set display_name=excluded.display_name,qualification=excluded.qualification,bio=excluded.bio,
  website_url=excluded.website_url,photo_data=coalesce(excluded.photo_data,old.photo_data),country_code=excluded.country_code,
  translations=case when old.bio is distinct from excluded.bio or old.qualification is distinct from excluded.qualification then '{}'::jsonb else old.translations end,updated_at=now();
 insert into public.gcc_public_teacher_visibility values(key,true) on conflict(profile_key) do update set published=true;
 return key;
end$$;
create function public.gcc_admin_teacher_unpublish(p_teacher_id uuid)
returns void language plpgsql security invoker set search_path='' as $$
declare key text;
begin
 if not exists(select 1 from public.profiles where id=(select auth.uid()) and role='host') then raise exception 'Host access required'; end if;
 select gcc_public_profile_key into key from public.teachers where id=p_teacher_id for update;
 if not found or key is null then raise exception 'No linked public profile'; end if;
 insert into public.gcc_public_teacher_visibility values(key,false) on conflict(profile_key) do update set published=false;
end$$;
create function public.gcc_admin_teacher_set_active(p_teacher_id uuid,p_active boolean)
returns void language plpgsql security invoker set search_path='' as $$
declare key text;
begin
 if not exists(select 1 from public.profiles where id=(select auth.uid()) and role='host') then raise exception 'Host access required'; end if;
 update public.teachers set is_active=p_active,updated_at=now() where id=p_teacher_id returning gcc_public_profile_key into key;
 if not found then raise exception 'Teacher not found'; end if;
 if not p_active and key is not null then
  insert into public.gcc_public_teacher_visibility values(key,false) on conflict(profile_key) do update set published=false;
 end if;
end$$;
revoke all on function public.gcc_admin_teacher_publish(uuid,text,jsonb,boolean),public.gcc_admin_teacher_unpublish(uuid),public.gcc_admin_teacher_set_active(uuid,boolean) from public,anon,authenticated;
grant execute on function public.gcc_admin_teacher_publish(uuid,text,jsonb,boolean),public.gcc_admin_teacher_unpublish(uuid),public.gcc_admin_teacher_set_active(uuid,boolean) to authenticated;
