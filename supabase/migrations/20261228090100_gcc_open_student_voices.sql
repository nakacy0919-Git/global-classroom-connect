-- Students can submit without a login, but never read pending submissions or set status.
alter table public.gcc_public_student_voices alter column submitted_by drop not null;
create index gcc_voice_created_idx on public.gcc_public_student_voices(created_at desc);
create function public.gcc_submit_student_voice(p_payload jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare v_name text; v_story text; v_title text;
begin
 if jsonb_typeof(p_payload) is distinct from 'object' or octet_length(p_payload::text)>290000 then raise exception 'Invalid submission'; end if;
 if p_payload->'consent' is distinct from 'true'::jsonb then raise exception 'Publication consent is required'; end if;
 v_name:=btrim(p_payload->>'display_name'); v_title:=btrim(p_payload->>'title'); v_story:=btrim(p_payload->>'story');
 -- Serialize the bounded public intake, without storing a student's IP address.
 perform pg_advisory_xact_lock(83741206);
 if (select count(*) from public.gcc_public_student_voices where created_at>now()-interval '10 minutes')>=300
 or (select count(*) from public.gcc_public_student_voices where created_at>now()-interval '1 day')>=2000
 then raise exception 'Too many submissions. Please try again later.'; end if;
 if exists(select 1 from public.gcc_public_student_voices where created_at>now()-interval '1 day' and display_name=v_name and title=v_title and story=v_story) then
  return; -- Idempotent retry, no information returned about the previous submission.
 end if;
 insert into public.gcc_public_student_voices(submitted_by,display_name,country,affiliation,title,story,language,photo_webp,consent,status)
 values(auth.uid(),v_name,btrim(coalesce(p_payload->>'country','')),btrim(coalesce(p_payload->>'affiliation','')),v_title,v_story,coalesce(p_payload->>'language','en'),p_payload->>'photo_webp',true,'pending');
end$$;
revoke all on function public.gcc_submit_student_voice(jsonb) from public,anon,authenticated;
grant execute on function public.gcc_submit_student_voice(jsonb) to anon,authenticated;
comment on table public.gcc_public_student_voices is 'Consented student stories may be submitted without an account via a bounded RPC; only host-approved records are readable publicly.';
