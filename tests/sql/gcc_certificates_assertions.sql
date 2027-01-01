-- Test only synthetic identities. No pre-existing production data.
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
do $$
declare s uuid; result jsonb; pos jsonb:='{"name":{"x":50,"y":47,"size":6,"color":"#173650","show":true},"title":{"x":50,"y":62,"size":3,"color":"#233e52","show":true},"held_on":{"x":50,"y":78,"size":2.5,"color":"#233e52","show":true},"certificate_id":{"x":50,"y":91,"size":1.65,"color":"#5b6570","show":true}}';
begin
 result:=public.gcc_cert_save(null,'CI certificate',current_date-1,now()+interval '1 day','GCTEST1234567890',null,pos,null,null);
 s:=(result->>'id')::uuid;perform set_config('test.s',s::text,true);
 result:=public.gcc_cert_add(s,'[{"name":"ALICE Smith","teacher_id":"00000000-0000-0000-0000-000000000012"},{"name":"Bob","teacher_id":"00000000-0000-0000-0000-000000000013"},{"name":"Charlie","teacher_id":"00000000-0000-0000-0000-000000000012"}]');
 if (result->>'added')::int<>3 then raise exception 'Roster insert failed';end if;
 if jsonb_array_length(public.gcc_cert_list())<>1 then raise exception 'Admin catalog failed';end if;
end $$;
set local role anon;
select set_config('request.jwt.claim.sub','',true);
do $$
declare r jsonb;again jsonb;
begin
 if has_schema_privilege('anon','gcc_cert','USAGE') or has_function_privilege('anon','public.gcc_cert_roster(uuid)','EXECUTE') then raise exception 'Private data exposed';end if;
 if (public.gcc_cert_claim('WRONG123456789','ALICE Smith')->>'ok')::boolean then raise exception 'Wrong code accepted';end if;
 if (public.gcc_cert_claim('GCTEST1234567890','No such person')->>'ok')::boolean then raise exception 'Unregistered person accepted';end if;
 r:=public.gcc_cert_claim('gctest1234567890','　ＡＬＩＣＥ  smith ');
 if not (r->>'ok')::boolean then raise exception 'Name normalization failed';end if;
 again:=public.gcc_cert_claim('GCTEST1234567890','Alice Smith');
 if (r->'certificate'->>'certificate_id') is distinct from (again->'certificate'->>'certificate_id') then raise exception 'Duplicate ID issued';end if;
 perform set_config('test.cert',r->'certificate'->>'certificate_id',true);
 if not (public.gcc_cert_verify(current_setting('test.cert'),'Alice Smith')->>'ok')::boolean then raise exception 'Verification failed';end if;
 if (public.gcc_cert_verify(current_setting('test.cert'),'Bob')->>'ok')::boolean then raise exception 'Wrong name verified';end if;
end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
do $$
declare s uuid:=current_setting('test.s')::uuid;ids uuid[];r jsonb;
begin
 r:=public.gcc_cert_roster(s);
 if jsonb_array_length(r)<>2 then raise exception 'Teacher scope failed';end if;
 select array_agg((x->>'id')::uuid) into ids from jsonb_array_elements(r)x;
 if jsonb_array_length(public.gcc_cert_batch(s,ids))<>2 then raise exception 'Teacher batch failed';end if;
 begin
  perform public.gcc_cert_add(s,'[{"name":"Unauthorized"}]');
  raise exception 'Teacher could add roster';
 exception when others then if sqlerrm<>'Host access required' then raise;end if;end;
end $$;
reset role;
update gcc_cert.sessions set expires_at=now()-interval '1 minute' where id=current_setting('test.s')::uuid;
set local role anon;
select set_config('request.jwt.claim.sub','',true);
do $$begin
 if (public.gcc_cert_claim('GCTEST1234567890','Bob')->>'ok')::boolean then raise exception 'Expired code accepted';end if;
 if not (public.gcc_cert_verify(current_setting('test.cert'),'Alice Smith')->>'ok')::boolean then raise exception 'Expiry invalidated previously issued certificate';end if;
end $$;
rollback;
