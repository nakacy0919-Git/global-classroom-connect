create schema auth;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
grant usage on schema auth to anon,authenticated;
grant execute on function auth.uid() to anon,authenticated;
create table public.profiles(id uuid primary key,role text not null);
grant select on public.profiles to authenticated;
insert into public.profiles values ('11111111-1111-4111-8111-111111111111','host'),('22222222-2222-4222-8222-222222222222','teacher');
create function public.gcc_current_teacher_id() returns uuid language sql stable as $$select auth.uid()$$;
