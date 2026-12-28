-- Standalone disposable database for unapproved application deletion.
create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to anon,authenticated;
create table auth.users(id uuid primary key);
create table public.profiles(id uuid primary key,role text);
create table public.teachers(id uuid primary key,auth_user_id uuid,user_id uuid);
create table public.gcc_v120_applications(id uuid primary key,user_id uuid references auth.users(id),teacher_id uuid,status text,approved_teacher_id uuid,approved_school_id uuid);
create table public.gcc_v220_teacher_mail_jobs(id uuid primary key,application_id uuid references public.gcc_v120_applications(id) on delete cascade);
create function public.gcc_v6_require_host() returns void language plpgsql security definer set search_path='' as $$
begin if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and role='host') then raise exception 'Host access required';end if;end $$;
insert into auth.users select ('10000000-0000-0000-0000-00000000000'||i)::uuid from generate_series(1,6) i;
insert into public.profiles values('10000000-0000-0000-0000-000000000001','host'),('10000000-0000-0000-0000-000000000002','teacher');
insert into public.teachers values('20000000-0000-0000-0000-000000000006','10000000-0000-0000-0000-000000000006',null);
insert into public.gcc_v120_applications(id,user_id,teacher_id,status)
select ('30000000-0000-0000-0000-00000000000'||i)::uuid,('10000000-0000-0000-0000-00000000000'||i)::uuid,('20000000-0000-0000-0000-00000000000'||i)::uuid,
case i when 3 then 'pending' when 4 then 'rejected' when 5 then 'approved' else 'pending' end from generate_series(3,6) i;
insert into public.gcc_v220_teacher_mail_jobs values('40000000-0000-0000-0000-000000000003','30000000-0000-0000-0000-000000000003');
