insert into public.gcc_public_student_voices(submitted_by,display_name,country,title,story,consent,status) values
 ('11111111-1111-4111-8111-111111111111','Fixture Approved','JP','Fixture approved','This is approved synthetic test content.',true,'approved'),
 ('11111111-1111-4111-8111-111111111111','Fixture Pending','JP','Fixture pending','This is pending synthetic test content.',true,'pending');
set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
do $$begin
 if (select count(id) from public.gcc_public_student_voices)<>1 then raise exception 'Nonhost visibility failure'; end if;
 update public.gcc_public_student_voices set title='Forbidden edit' where display_name='Fixture Approved';
 if found then raise exception 'Nonhost updated public submission'; end if;
 begin
  insert into public.gcc_public_student_voice_edits(archive_key,title) values ('voice1','Forbidden');
  raise exception 'Nonhost archive insert succeeded';
 exception when insufficient_privilege then null; end;
end$$;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
update public.gcc_public_student_voices set title='Edited pending',photo_webp=null where display_name='Fixture Pending';
insert into public.gcc_public_student_voice_edits(archive_key,title,photo_webp) values ('voice1','Edited archive','');
insert into public.gcc_public_student_voice_edits(archive_key,title) values ('voice1','Updated archive') on conflict(archive_key) do update set title=excluded.title;
do $$begin
 if not exists (select id from public.gcc_public_student_voices where title='Edited pending' and status='pending') then raise exception 'Host edit failed or approval changed'; end if;
 if not exists (select archive_key from public.gcc_public_student_voice_edits where title='Updated archive' and photo_webp='') then raise exception 'Archive edit failed'; end if;
end$$;
reset role;
set role anon;
do $$begin
 if (select count(id) from public.gcc_public_student_voices)<>1 then raise exception 'Public can see pending'; end if;
 if not exists(select archive_key from public.gcc_public_student_voice_edits where archive_key='voice1' and title='Updated archive') then raise exception 'Public override absent'; end if;
 begin
  update public.gcc_public_student_voice_edits set title='Forbidden';
  raise exception 'Anonymous archive update succeeded';
 exception when insufficient_privilege then null; end;
end$$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
do $$begin
 update public.gcc_public_student_voice_edits set title='Forbidden';
 if found then raise exception 'Nonhost archive update succeeded'; end if;
 delete from public.gcc_public_student_voice_edits;
 if found then raise exception 'Nonhost archive delete succeeded'; end if;
end$$;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
delete from public.gcc_public_student_voice_edits where archive_key='voice1';
do $$begin
 if exists(select archive_key from public.gcc_public_student_voice_edits) then raise exception 'Archive reset failed'; end if;
end$$;
reset role;
