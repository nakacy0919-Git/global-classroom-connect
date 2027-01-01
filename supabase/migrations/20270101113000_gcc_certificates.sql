-- Additive Certificate Generator migration. Does not modify existing sessions or registrations.
begin;
create schema gcc_cert;
revoke all on schema gcc_cert from public,anon,authenticated;
create table gcc_cert.secret (id boolean primary key default true check(id),secret bytea not null);
insert into gcc_cert.secret(secret) values(extensions.gen_random_bytes(32));
create table gcc_cert.sessions (
 id uuid primary key default gen_random_uuid(),title text not null check(length(title) between 1 and 200),
 held_on date not null,expires_at timestamptz not null,code_hash bytea not null unique,
 template_path text,positions jsonb not null,source_kind text check(source_kind in ('event','offer')),source_id uuid,
 created_by uuid not null,created_at timestamptz not null default now()
);
create table gcc_cert.roster (
 id uuid primary key default gen_random_uuid(),session_id uuid not null references gcc_cert.sessions(id),
 name text not null check(length(name) between 1 and 160),normalized text not null,teacher_id uuid,
 certificate_id text unique,issued_at timestamptz,unique(session_id,normalized),
 check((certificate_id is null)=(issued_at is null))
);
create index gcc_cert_teacher on gcc_cert.roster(teacher_id,session_id);
create table gcc_cert.throttle(key bytea primary key,bucket bigint not null,hits integer not null);
alter table gcc_cert.secret enable row level security;
alter table gcc_cert.sessions enable row level security;
alter table gcc_cert.roster enable row level security;
alter table gcc_cert.throttle enable row level security;
revoke all on all tables in schema gcc_cert from public,anon,authenticated;
create function gcc_cert.norm(p text) returns text language sql immutable strict set search_path='' as $$
 select lower(btrim(regexp_replace(normalize(p,NFKC),'[[:space:]]+',' ','g')))
$$;
create function gcc_cert.hash(p text) returns bytea language sql stable set search_path='' as $$
 select extensions.hmac(convert_to(p,'UTF8'),secret,'sha256') from gcc_cert.secret where id
$$;
create function gcc_cert.host() returns boolean language sql stable set search_path='' as $$
 select auth.uid() is not null and exists(select 1 from public.profiles where id=auth.uid() and role='host')
$$;
create function gcc_cert.teacher() returns uuid language sql stable set search_path='' as $$
 select case when auth.uid() is not null then public.gcc_current_teacher_id() end
$$;
create function gcc_cert.address() returns text language sql stable set search_path='' as $$
 select left(coalesce(nullif(current_setting('request.headers',true),'')::jsonb->>'cf-connecting-ip',
 nullif(current_setting('request.headers',true),'')::jsonb->>'x-real-ip',
 nullif(current_setting('request.headers',true),'')::jsonb->>'x-forwarded-for','unknown'),192)
$$;
create function gcc_cert.rate(p text,cap int) returns boolean language plpgsql set search_path='' as $$
declare b bigint:=floor(extract(epoch from clock_timestamp())/600); n int;
begin
 insert into gcc_cert.throttle as t(key,bucket,hits) values(gcc_cert.hash(p),b,1)
 on conflict(key) do update set bucket=b,hits=case when t.bucket=b then least(t.hits+1,cap+1) else 1 end returning hits into n;
 if random()<0.01 then delete from gcc_cert.throttle where bucket<b-6;end if;
 return n<=cap;
end $$;
create function gcc_cert.blocked(p text,cap int) returns boolean language sql stable set search_path='' as $$
 select exists(select 1 from gcc_cert.throttle where key=gcc_cert.hash(p) and bucket=floor(extract(epoch from now())/600) and hits>=cap)
$$;
create function gcc_cert.payload(s gcc_cert.sessions,r gcc_cert.roster) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('id',r.id,'name',r.name,'certificate_id',r.certificate_id,'issued_at',r.issued_at,'title',s.title,'held_on',s.held_on,'template_path',s.template_path,'positions',s.positions)
$$;
create function public.gcc_cert_claim(p_code text,p_name text) returns jsonb language plpgsql security definer set search_path='' as $$
declare s gcc_cert.sessions;r gcc_cert.roster;c text:=upper(btrim(coalesce(p_code,'')));
begin
 if not gcc_cert.rate('claim-ip:'||gcc_cert.address(),300) then return '{"ok":false}'::jsonb;end if;
 if length(c) not between 12 and 64 or length(coalesce(p_name,'')) not between 1 and 160 then return '{"ok":false}'::jsonb;end if;
 select * into s from gcc_cert.sessions where code_hash=gcc_cert.hash('code:'||c) and expires_at>now() and held_on<=(now() at time zone 'Asia/Tokyo')::date for share;
 if not found then return '{"ok":false}'::jsonb;end if;
 if gcc_cert.blocked('fail:'||s.id,200) or gcc_cert.blocked('fail-ip:'||s.id||':'||gcc_cert.address(),30) or not gcc_cert.rate('claim-session:'||s.id,2500) then return '{"ok":false}'::jsonb;end if;
 select * into r from gcc_cert.roster where session_id=s.id and normalized=gcc_cert.norm(p_name);
 if not found then
  perform gcc_cert.rate('fail:'||s.id,200);perform gcc_cert.rate('fail-ip:'||s.id||':'||gcc_cert.address(),30);
  return '{"ok":false}'::jsonb;
 end if;
 update gcc_cert.roster set certificate_id=coalesce(certificate_id,'GC-'||extract(year from s.held_on)::int||'-'||upper(encode(extensions.gen_random_bytes(12),'hex'))),issued_at=coalesce(issued_at,now()) where id=r.id returning * into r;
 if not found then return '{"ok":false}'::jsonb;end if;
 return jsonb_build_object('ok',true,'certificate',gcc_cert.payload(s,r));
end $$;
create function public.gcc_cert_verify(p_id text,p_name text) returns jsonb language plpgsql security definer set search_path='' as $$
declare s gcc_cert.sessions;r gcc_cert.roster;
begin
 if not gcc_cert.rate('verify-ip:'||gcc_cert.address(),150) or length(coalesce(p_id,''))>64 or length(coalesce(p_name,'')) not between 1 and 160 then return '{"ok":false}'::jsonb;end if;
 select * into r from gcc_cert.roster where certificate_id=upper(btrim(p_id)) and normalized=gcc_cert.norm(p_name);
 if not found then return '{"ok":false}'::jsonb;end if;
 select * into s from gcc_cert.sessions where id=r.session_id;
 return jsonb_build_object('ok',true,'title',s.title,'held_on',s.held_on);
end $$;
create function public.gcc_cert_catalog() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not gcc_cert.host() then raise exception 'Host access required';end if;
 return jsonb_build_object('sources',coalesce((select jsonb_agg(to_jsonb(q) order by q.held_on desc) from (
 select 'event' kind,id,title,(starts_at at time zone 'Asia/Tokyo')::date held_on from public.events where starts_at is not null
 union all select 'offer',id,coalesce(session_details->>'session_name',topic),(starts_at at time zone 'Asia/Tokyo')::date from public.exchange_availability where starts_at is not null
 )q),'[]'::jsonb),'teachers',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',display_name) order by display_name) from public.teachers where is_active and auth_user_id is not null),'[]'::jsonb));
end $$;
create function public.gcc_cert_candidates(p_kind text,p_source uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if not gcc_cert.host() then raise exception 'Host access required';end if;
 if p_kind='event' then
 select coalesce(jsonb_agg(to_jsonb(q) order by q.name),'[]'::jsonb) into result from (
 select st.display_name name,null::uuid teacher_id from public.gcc_session_signup_students st join public.gcc_session_signups su on su.id=st.signup_id where su.event_id=p_source and su.status='approved'
 union select su.teacher_name,null::uuid from public.gcc_session_signups su where su.event_id=p_source and su.status='approved'
 union select t.display_name,t.id from public.gcc_event_facilitators f join public.teachers t on t.id=f.teacher_id where f.event_id=p_source
 )q where nullif(btrim(q.name),'') is not null;
 elsif p_kind='offer' then
 select coalesce(jsonb_agg(to_jsonb(q) order by q.name),'[]'::jsonb) into result from (
 select p.student_name name,p.teacher_id from gcc_ops_v248.people_v249(p_source)p
 union select f.facilitator_name,f.teacher_id from gcc_ops_v248.facilitator_pool_v249(p_source)f
 union select m.teacher_name,m.teacher_id from gcc_ops_v248.members(p_source)m
 )q where nullif(btrim(q.name),'') is not null;
 else raise exception 'Unknown source';end if;
 return result;
end $$;
create function public.gcc_cert_save(p_id uuid,p_title text,p_held_on date,p_expires_at timestamptz,p_code text,p_template text,p_positions jsonb,p_kind text,p_source uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare s gcc_cert.sessions;code text:=upper(btrim(coalesce(p_code,'')));k text;v jsonb;
begin
 if not gcc_cert.host() then raise exception 'Host access required';end if;
 if length(btrim(coalesce(p_title,''))) not between 1 and 200 or p_held_on is null or p_expires_at is null or p_expires_at<=now() or p_expires_at<(p_held_on::timestamp at time zone 'Asia/Tokyo') then raise exception 'Invalid session dates or title';end if;
 if p_template is not null and (p_template !~ '^templates/[0-9a-f-]{36}\.jpg$' or not exists(select 1 from storage.objects where bucket_id='gcc-certificate-templates' and name=p_template)) then raise exception 'Invalid template';end if;
 if (p_kind is null)<>(p_source is null) or (p_kind is not null and p_kind not in ('event','offer')) or (p_kind='event' and not exists(select 1 from public.events where id=p_source)) or (p_kind='offer' and not exists(select 1 from public.exchange_availability where id=p_source)) then raise exception 'Invalid session source';end if;
 if p_positions is null or jsonb_typeof(p_positions)<>'object' then raise exception 'Invalid layout';end if;
 foreach k in array array['name','certificate_id','held_on','title'] loop
  v:=p_positions->k;
  if v is null or jsonb_typeof(v)<>'object' or not(v ?& array['x','y','size','color','show']) or jsonb_typeof(v->'x')<>'number' or jsonb_typeof(v->'y')<>'number' or jsonb_typeof(v->'size')<>'number' or jsonb_typeof(v->'color')<>'string' or
    (v->>'x')::numeric not between 5 and 95 or (v->>'y')::numeric not between 4 and 96 or (v->>'size')::numeric not between 1 and 10 or (v->>'color') !~ '^#[0-9a-fA-F]{6}$' or jsonb_typeof(v->'show')<>'boolean' then raise exception 'Invalid field position';end if;
 end loop;
 if (p_positions->'name'->>'show')::boolean is not true or (p_positions->'certificate_id'->>'show')::boolean is not true then raise exception 'Name and ID must be visible';end if;
 if code<>'' and (code !~ '^[A-Z0-9-]{12,64}$' or code !~ '[A-Z]' or code !~ '[0-9]') then raise exception 'Use at least 12 characters with letters and digits';end if;
 if p_id is null then
  if code='' then code:='GC'||upper(encode(extensions.gen_random_bytes(10),'hex'));end if;
  insert into gcc_cert.sessions(title,held_on,expires_at,code_hash,template_path,positions,source_kind,source_id,created_by)
  values(btrim(p_title),p_held_on,p_expires_at,gcc_cert.hash('code:'||code),p_template,p_positions,p_kind,p_source,auth.uid()) returning * into s;
 else
  select * into s from gcc_cert.sessions where id=p_id for update;
  if not found then raise exception 'Session not found';end if;
  if exists(select 1 from gcc_cert.roster where session_id=s.id and issued_at is not null) and
   (s.title,s.held_on,s.template_path,s.positions,s.source_kind,s.source_id) is distinct from(btrim(p_title),p_held_on,p_template,p_positions,p_kind,p_source) then raise exception 'Issued certificate design is locked';end if;
  update gcc_cert.sessions set title=btrim(p_title),held_on=p_held_on,expires_at=p_expires_at,code_hash=case when code='' then code_hash else gcc_cert.hash('code:'||code) end,template_path=p_template,positions=p_positions,source_kind=p_kind,source_id=p_source where id=p_id returning * into s;
 end if;
 return jsonb_build_object('id',s.id,'code',nullif(code,''));
end $$;
create function public.gcc_cert_list() returns jsonb language plpgsql security definer set search_path='' as $$
declare h boolean:=gcc_cert.host();t uuid;
begin
 if not h then t:=gcc_cert.teacher();if t is null then raise exception 'Sign in required';end if;end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'title',s.title,'held_on',s.held_on,'expires_at',s.expires_at,'template_path',s.template_path,'positions',s.positions,'source_kind',s.source_kind,'source_id',s.source_id,
 'total',(select count(*) from gcc_cert.roster r where r.session_id=s.id and(h or r.teacher_id=t)),
 'issued',(select count(*) from gcc_cert.roster r where r.session_id=s.id and(h or r.teacher_id=t) and r.issued_at is not null)) order by s.held_on desc)
 from gcc_cert.sessions s where h or exists(select 1 from gcc_cert.roster r where r.session_id=s.id and r.teacher_id=t)),'[]'::jsonb);
end $$;
create function public.gcc_cert_roster(p_id uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare h boolean:=gcc_cert.host();t uuid;
begin
 if not h then t:=gcc_cert.teacher();if t is null then raise exception 'Sign in required';end if;end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'name',r.name,'teacher_id',r.teacher_id,'certificate_id',r.certificate_id,'issued_at',r.issued_at) order by r.name) from gcc_cert.roster r where r.session_id=p_id and(h or r.teacher_id=t)),'[]'::jsonb);
end $$;
create function public.gcc_cert_add(p_id uuid,p_people jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare v jsonb;n text;t uuid;added int:=0;skipped int:=0;
begin
 if not gcc_cert.host() then raise exception 'Host access required';end if;
 if p_people is null or jsonb_typeof(p_people)<>'array' or jsonb_array_length(p_people)>1000 or not exists(select 1 from gcc_cert.sessions where id=p_id) then raise exception 'Invalid roster';end if;
 for v in select value from jsonb_array_elements(p_people) loop
  n:=btrim(v->>'name');t:=nullif(v->>'teacher_id','')::uuid;
  if coalesce(length(n),0) not between 1 and 160 or length(gcc_cert.norm(n))=0 then raise exception 'Invalid name';end if;
  if t is not null and not exists(select 1 from public.teachers where id=t and is_active) then raise exception 'Invalid teacher';end if;
  insert into gcc_cert.roster(session_id,name,normalized,teacher_id) values(p_id,n,gcc_cert.norm(n),t) on conflict(session_id,normalized) do nothing;
  if found then added:=added+1;else skipped:=skipped+1;end if;
 end loop;
 return jsonb_build_object('added',added,'skipped',skipped);
end $$;
create function public.gcc_cert_remove(p_session uuid,p_roster uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not gcc_cert.host() then raise exception 'Host access required';end if;
 delete from gcc_cert.roster where session_id=p_session and id=p_roster and issued_at is null;return found;
end $$;
create function public.gcc_cert_assign(p_session uuid,p_roster uuid,p_teacher uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not gcc_cert.host() then raise exception 'Host access required';end if;
 if p_teacher is not null and not exists(select 1 from public.teachers where id=p_teacher and is_active) then raise exception 'Invalid teacher';end if;
 update gcc_cert.roster set teacher_id=p_teacher where session_id=p_session and id=p_roster;return found;
end $$;
create function public.gcc_cert_batch(p_session uuid,p_ids uuid[]) returns jsonb language plpgsql security definer set search_path='' as $$
declare h boolean:=gcc_cert.host();t uuid;s gcc_cert.sessions;result jsonb;n int;
begin
 if not h then t:=gcc_cert.teacher();if t is null then raise exception 'Sign in required';end if;end if;
 if coalesce(cardinality(p_ids),0) not between 1 and 50 then raise exception 'Select 1 to 50 recipients';end if;
 select * into s from gcc_cert.sessions where id=p_session for share;
 if not found or s.expires_at<=now() or s.held_on>(now() at time zone 'Asia/Tokyo')::date then raise exception 'Issuance unavailable';end if;
 perform 1 from gcc_cert.roster where session_id=s.id and id=any(p_ids) and(h or teacher_id=t) for update;
 get diagnostics n=row_count;
 if n<>cardinality(p_ids) then raise exception 'Unauthorized recipient';end if;
 with updated as(update gcc_cert.roster set certificate_id=coalesce(certificate_id,'GC-'||extract(year from s.held_on)::int||'-'||upper(encode(extensions.gen_random_bytes(12),'hex'))),issued_at=coalesce(issued_at,now())
 where session_id=s.id and id=any(p_ids) and(h or teacher_id=t) returning *)
 select jsonb_agg(gcc_cert.payload(s,u) order by u.name) into result from updated u;
 return result;
end $$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('gcc-certificate-templates','gcc-certificate-templates',true,2097152,array['image/jpeg']);
create policy gcc_cert_template_insert on storage.objects for insert to authenticated with check(bucket_id='gcc-certificate-templates' and name~'^templates/[0-9a-f-]{36}\.jpg$' and exists(select 1 from public.profiles where id=auth.uid() and role='host'));
revoke all on all functions in schema gcc_cert from public,anon,authenticated;
do $$declare f regprocedure;begin
 for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'gcc_cert_%' loop
  execute format('revoke all on function %s from public, anon, authenticated',f);
  execute format('grant execute on function %s to authenticated',f);
 end loop;
end $$;
grant execute on function public.gcc_cert_claim(text,text),public.gcc_cert_verify(text,text) to anon;
notify pgrst,'reload schema';
commit;
