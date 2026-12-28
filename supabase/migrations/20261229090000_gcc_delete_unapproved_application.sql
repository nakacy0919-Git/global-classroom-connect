-- Host-only hard deletion of an unapproved teacher application. Account, teacher and student records are retained.
create or replace function public.gcc_v274_delete_teacher_application(p_id uuid)
returns void language plpgsql security definer set search_path='' as $$
declare a public.gcc_v120_applications%rowtype;
begin
 perform public.gcc_v6_require_host();
 select * into a from public.gcc_v120_applications where id=p_id for update;
 if not found or a.status not in ('pending','rejected') or a.approved_teacher_id is not null or a.approved_school_id is not null then
  raise exception 'Only unapproved teacher applications can be deleted';
 end if;
 if exists(select 1 from public.teachers t where t.id=a.teacher_id or t.auth_user_id=a.user_id or t.user_id=a.user_id) then
  raise exception 'An existing teacher is linked to this application';
 end if;
 delete from public.gcc_v120_applications where id=a.id;
end $$;
revoke all on function public.gcc_v274_delete_teacher_application(uuid) from public,anon,authenticated;
grant execute on function public.gcc_v274_delete_teacher_application(uuid) to authenticated;
