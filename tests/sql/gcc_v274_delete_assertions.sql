do $$ begin
 if has_function_privilege('anon','public.gcc_v274_delete_teacher_application(uuid)','execute') then raise exception 'anonymous delete privilege';end if;
end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000002',false);
do $$ begin
 begin perform public.gcc_v274_delete_teacher_application('30000000-0000-0000-0000-000000000003');raise exception 'unexpected non-host deletion';exception when others then if sqlerrm<>'Host access required' then raise;end if;end;
end $$;
select set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',false);
do $$ begin
 begin perform public.gcc_v274_delete_teacher_application('30000000-0000-0000-0000-000000000005');raise exception 'unexpected approved deletion';exception when others then if sqlerrm<>'Only unapproved teacher applications can be deleted' then raise;end if;end;
 begin perform public.gcc_v274_delete_teacher_application('30000000-0000-0000-0000-000000000006');raise exception 'unexpected linked deletion';exception when others then if sqlerrm<>'An existing teacher is linked to this application' then raise;end if;end;
 perform public.gcc_v274_delete_teacher_application('30000000-0000-0000-0000-000000000003');
 perform public.gcc_v274_delete_teacher_application('30000000-0000-0000-0000-000000000004');
end $$;
reset role;
do $$ begin
 if (select count(*) from public.gcc_v120_applications)<>2 or exists(select 1 from public.gcc_v120_applications where id in ('30000000-0000-0000-0000-000000000003','30000000-0000-0000-0000-000000000004')) then raise exception 'application delete or protected-row regression';end if;
 if (select count(*) from auth.users)<>6 or (select count(*) from public.teachers)<>1 or (select count(*) from public.profiles)<>2 or exists(select 1 from public.gcc_v220_teacher_mail_jobs) then raise exception 'account/teacher preservation or application mail cleanup failed';end if;
end $$;
select 'PASS: host-only permanent application deletion; approved/linked records protected' as result;
