-- GCC V25.6: role-first registration, zero student reservations, and roster update indicators.
-- Existing approvals, names, room plans and invitation URLs are retained.
BEGIN;
ALTER TABLE public.session_join_requests ADD COLUMN IF NOT EXISTS participation_mode text;
ALTER TABLE public.session_join_requests DROP CONSTRAINT IF EXISTS gcc_v212_request_count_check;
ALTER TABLE public.session_join_requests ADD CONSTRAINT gcc_v212_request_count_check CHECK (requested_students BETWEEN 0 AND 500);
ALTER TABLE public.session_join_requests ADD CONSTRAINT gcc_v256_participation_check CHECK (
 CASE WHEN participation_mode IS NULL THEN requested_students>=1
 WHEN participation_mode='facilitator_only' THEN requested_students=0
 WHEN participation_mode='with_students' THEN requested_students BETWEEN 0 AND 500
 ELSE false END
);
ALTER TABLE gcc_ops_v248.rosters ADD COLUMN IF NOT EXISTS student_list_updated_at timestamptz;
ALTER TABLE gcc_ops_v248.rosters ADD COLUMN IF NOT EXISTS last_students_added integer NOT NULL DEFAULT 0;
ALTER TABLE gcc_ops_v248.rosters ADD COLUMN IF NOT EXISTS last_students_added_at timestamptz;
-- Same signed-in, active teacher and offer-lock rules as V25.3; no unapproved access.
CREATE OR REPLACE FUNCTION public.gcc_v256_teacher_apply_to_session(p_offer_id uuid,p_message text,p_students integer,p_age_min integer,p_age_max integer,p_participation_mode text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE tid uuid:=public.gcc_current_teacher_id(); offer public.exchange_availability%ROWTYPE; request_id uuid; max_seats integer; booked integer;
BEGIN
 IF auth.uid() IS NULL OR NOT gcc_ops_v248.active_teacher(tid) THEN RAISE EXCEPTION 'Confirmed active teacher account required'; END IF;
 IF p_participation_mode IS NULL OR p_participation_mode NOT IN ('facilitator_only','with_students') OR p_students IS NULL OR p_students NOT BETWEEN 0 AND 500 OR (p_participation_mode='facilitator_only' AND p_students<>0) THEN RAISE EXCEPTION 'Choose a participation type and valid student count'; END IF;
 IF (p_age_min IS NULL)<>(p_age_max IS NULL) OR (p_age_min IS NOT NULL AND (p_age_min NOT BETWEEN 3 AND 99 OR p_age_max NOT BETWEEN 3 AND 99 OR p_age_min>p_age_max)) OR (p_participation_mode='facilitator_only' AND p_age_min IS NOT NULL) THEN RAISE EXCEPTION 'Enter a valid student age range, or leave both blank'; END IF;
 IF char_length(coalesce(p_message,''))>500 THEN RAISE EXCEPTION 'Message is too long'; END IF;
 SELECT * INTO offer FROM public.exchange_availability WHERE id=p_offer_id FOR UPDATE;
 IF NOT FOUND OR offer.status<>'open' OR offer.ends_at<=now() OR offer.starts_at<=now() OR coalesce((offer.session_details->>'registration_closes_at')::timestamptz,offer.starts_at)<=now() THEN RAISE EXCEPTION 'This session is no longer accepting requests'; END IF;
 IF offer.teacher_id=tid THEN RAISE EXCEPTION 'You cannot request your own session'; END IF;
 IF coalesce(offer.session_details->>'max_participants','') !~ '^[0-9]{1,4}$' THEN RAISE EXCEPTION 'Host must finish the total capacity setting before receiving requests'; END IF;
 max_seats:=(offer.session_details->>'max_participants')::integer;
 SELECT coalesce(sum(requested_students),0) INTO booked FROM public.session_join_requests WHERE offer_id=p_offer_id AND status='approved';
 IF offer.student_count+booked+p_students>max_seats THEN RAISE EXCEPTION 'Not enough remaining student seats'; END IF;
 IF EXISTS(SELECT 1 FROM public.session_join_requests WHERE offer_id=p_offer_id AND requesting_teacher_id=tid) THEN RAISE EXCEPTION 'You already have a request for this session'; END IF;
 INSERT INTO public.session_join_requests(offer_id,requesting_teacher_id,status,message,created_by,requested_students,students_min_age,students_max_age,participation_mode)
 VALUES(p_offer_id,tid,'pending',btrim(coalesce(p_message,'')),auth.uid(),p_students,p_age_min,p_age_max,p_participation_mode) RETURNING id INTO request_id;
 RETURN request_id;
END $$;
REVOKE ALL ON FUNCTION public.gcc_v256_teacher_apply_to_session(uuid,text,integer,integer,integer,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gcc_v256_teacher_apply_to_session(uuid,text,integer,integer,integer,text) TO authenticated;

CREATE OR REPLACE FUNCTION gcc_ops_v248.ready_v249(p_offer uuid)
RETURNS boolean LANGUAGE sql STABLE SET search_path='' AS $$
 SELECT NOT EXISTS(SELECT 1 FROM gcc_ops_v248.members(p_offer) m LEFT JOIN gcc_ops_v248.rosters r ON r.offer_id=p_offer AND r.teacher_id=m.teacher_id
 LEFT JOIN public.session_join_requests q ON q.offer_id=p_offer AND q.requesting_teacher_id=m.teacher_id
 WHERE q.participation_mode IS DISTINCT FROM 'facilitator_only' AND
 (NOT coalesce(r.finalized,coalesce(jsonb_array_length(r.students),0)=m.expected) OR (q.participation_mode='with_students' AND coalesce(jsonb_array_length(r.students),0)=0)))
 AND NOT EXISTS(SELECT 1 FROM public.session_join_requests r WHERE r.offer_id=p_offer AND r.status='approved'
 AND NOT EXISTS(SELECT 1 FROM gcc_ops_v248.members(p_offer) m WHERE m.teacher_id=r.requesting_teacher_id AND NOT m.is_host))
$$;
CREATE OR REPLACE FUNCTION public.gcc_v249_session_operations(p_offer_id uuid, p_action text DEFAULT 'read'::text, p_data jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
 tid uuid; a public.exchange_availability%ROWTYPE; w gcc_ops_v248.workspace%ROWTYPE; e gcc_ops_v248.extras_v249%ROWTYPE;
 is_owner boolean; is_member boolean; is_admin boolean:=false; admin_only boolean:=false; req public.session_join_requests%ROWTYPE; rev bigint; old_map jsonb;
 was_published boolean; had_current_plan boolean; refresh_plan boolean:=false; target uuid; expected integer; max_seats integer; extra_seats integer; roster_count integer; roster jsonb; clean jsonb; helpers jsonb; clean_helpers jsonb; entry jsonb; sid uuid;
 pairs jsonb; facs jsonb; zoom text; withdrawal jsonb; checked jsonb; rooms integer; n integer; v_plan jsonb; members_json jsonb; requests_json jsonb;
 chart jsonb; people_json jsonb; messages_json jsonb; facilitator_json jsonb; facilitator_pool_json jsonb; signature text; msg text; ids uuid[]; status_label text; roster_version text; new_mode text; prior_mode text; old_students jsonb; added_count integer;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Teacher sign-in required';END IF;
 -- Administrator access is opt-in and checked against the server-owned profile.
 IF coalesce((p_data->>'admin_mode')::boolean,false) THEN
  SELECT EXISTS(SELECT 1 FROM public.profiles p JOIN auth.users u ON u.id=p.id
   WHERE p.id=auth.uid() AND p.role='host' AND u.email_confirmed_at IS NOT NULL
   AND NOT coalesce(u.is_anonymous,false) AND u.deleted_at IS NULL AND (u.banned_until IS NULL OR u.banned_until<=now())) INTO is_admin;
  IF NOT is_admin THEN RAISE EXCEPTION 'Host Admin access is required';END IF;
  SELECT t.id INTO tid FROM public.teachers t WHERE t.auth_user_id=auth.uid() AND gcc_ops_v248.active_teacher(t.id);
 ELSE
  tid:=public.gcc_current_teacher_id();
  IF NOT gcc_ops_v248.active_teacher(tid) THEN RAISE EXCEPTION 'Confirmed active teacher account required';END IF;
 END IF;
 IF p_action IS NULL OR p_action NOT IN ('read','save_roster','save_helpers','arrange','save_plan','publish','save_zoom','save_pairs','save_facilitators','withdraw','message','review')
 OR p_data IS NULL OR jsonb_typeof(p_data)<>'object' OR octet_length(p_data::text)>750000 THEN RAISE EXCEPTION 'Invalid session operation';END IF;
 SELECT * INTO a FROM public.exchange_availability WHERE id=p_offer_id FOR UPDATE;
 IF NOT FOUND OR a.ends_at<=now() THEN RAISE EXCEPTION 'Session unavailable or ended';END IF;
 admin_only:=is_admin AND NOT coalesce(a.teacher_id=tid,false);
 is_owner:=is_admin OR coalesce(a.teacher_id=tid,false);
 IF admin_only AND p_action IN ('review','message') THEN RAISE EXCEPTION 'Only the session owner can review or send messages';END IF;
 SELECT * INTO req FROM public.session_join_requests WHERE offer_id=a.id AND requesting_teacher_id=tid;
 is_member:=is_admin OR EXISTS(SELECT 1 FROM gcc_ops_v248.members(a.id) m WHERE m.teacher_id=tid);
 IF NOT is_member THEN
  IF p_action<>'read' OR (a.status<>'open' AND req.id IS NULL) THEN RAISE EXCEPTION 'Only host and approved teachers may operate this session';END IF;
  RETURN jsonb_build_object('role','applicant','offer_id',a.id,'title',coalesce(a.session_details->>'session_name',a.topic),'starts_at',a.starts_at,'ends_at',a.ends_at,'timezone',a.timezone,
  'request_status',coalesce(req.status,'none'),'participation_mode',req.participation_mode,'can_apply',a.status='open' AND req.id IS NULL AND a.starts_at>now() AND coalesce((a.session_details->>'registration_closes_at')::timestamptz,a.starts_at)>now());
 END IF;
 SELECT * INTO w FROM gcc_ops_v248.workspace WHERE offer_id=a.id;
 SELECT * INTO e FROM gcc_ops_v248.extras_v249 WHERE offer_id=a.id;
 rev:=coalesce(w.revision,0);rooms:=coalesce(w.room_count,a.room_count);
 pairs:=coalesce(e.pairs,'[]');facs:=coalesce(e.facilitators,'[]');zoom:=coalesce(e.zoom_url,'');withdrawal:=coalesce(e.withdrawn,'[]');
 had_current_plan:=coalesce(w.plan IS NOT NULL AND w.plan_signature=gcc_ops_v248.signature(a.id),false);
 was_published:=coalesce(w.published AND had_current_plan,false);
 IF p_action<>'read' THEN
  IF NOT is_owner AND p_action NOT IN ('save_roster','save_helpers','message') THEN RAISE EXCEPTION 'Only the session owner can manage this operation';END IF;
  -- Separate class edits can safely proceed concurrently. Same-class changes still require refresh.
  IF coalesce((p_data->>'revision')::bigint,-1)<>rev THEN
   IF p_action NOT IN ('save_roster','save_helpers') OR NOT (p_data ? 'roster_version') THEN RAISE EXCEPTION 'Session changed. Refresh before saving.';END IF;
   target:=coalesce(nullif(p_data->>'teacher_id','')::uuid,CASE WHEN is_admin THEN a.teacher_id ELSE tid END);
   IF NOT is_owner AND target<>tid THEN RAISE EXCEPTION 'Edit only your own class';END IF;
   SELECT md5(to_jsonb(r)::text) INTO roster_version FROM gcc_ops_v248.rosters r WHERE r.offer_id=a.id AND r.teacher_id=target;
   IF coalesce(roster_version,'new') IS DISTINCT FROM p_data->>'roster_version' THEN RAISE EXCEPTION 'This class registration changed. Refresh before saving.';END IF;
  END IF;
  old_map:=CASE WHEN had_current_plan THEN gcc_ops_v248.placements_v249(a.id) ELSE '{}'::jsonb END;
  IF p_action='message' OR p_action='review' THEN
   SELECT * INTO req FROM public.session_join_requests WHERE id=(p_data->>'request_id')::uuid AND offer_id=a.id FOR UPDATE;
   IF NOT FOUND OR (NOT is_owner AND req.requesting_teacher_id<>tid) THEN RAISE EXCEPTION 'Private thread unavailable';END IF;
   IF p_action='review' THEN
    IF NOT is_owner OR req.status<>'pending' OR coalesce(p_data->>'decision','') NOT IN ('approved','declined') THEN RAISE EXCEPTION 'Invalid review';END IF;
    PERFORM public.gcc_teacher_review_request(req.id,p_data->>'decision');
    IF p_data->>'decision'='approved' THEN
     INSERT INTO gcc_ops_v248.messages_v249(offer_id,request_id,sender_id,body,registration_link) VALUES(a.id,req.id,tid,'Your participation has been accepted. Open the link to confirm your participation type and register any students.',true);
     INSERT INTO public.gcc_teacher_notifications_v212(teacher_id,offer_id,request_id,category,title,body) VALUES(req.requesting_teacher_id,a.id,req.id,'session_updated','New registration invitation','Your host accepted your request. Open your exchange workspace to confirm participation and register any students.');
     refresh_plan:=true;
    END IF;
   ELSE
    IF req.status<>'approved' OR req.reconfirmation_required OR NOT gcc_ops_v248.active_teacher(req.requesting_teacher_id) OR NOT gcc_ops_v248.active_teacher(a.teacher_id) THEN RAISE EXCEPTION 'Messaging requires an active approved partnership';END IF;
    msg:=btrim(coalesce(p_data->>'body',''));
    IF char_length(msg) NOT BETWEEN 1 AND 2000 THEN RAISE EXCEPTION 'Enter a message (1–2000 characters)';END IF;
    PERFORM pg_advisory_xact_lock(hashtextextended('gcc249-message:'||tid::text,0));
    IF (SELECT count(*) FROM gcc_ops_v248.messages_v249 WHERE sender_id=tid AND created_at>now()-interval '1 minute')>=10 THEN RAISE EXCEPTION 'Message limit reached. Try again later.';END IF;
    INSERT INTO gcc_ops_v248.messages_v249(offer_id,request_id,sender_id,body,registration_link) VALUES(a.id,req.id,tid,msg,is_owner AND coalesce((p_data->>'registration_link')::boolean,false));
    INSERT INTO public.gcc_teacher_notifications_v212(teacher_id,offer_id,request_id,category,title,body) VALUES(CASE WHEN is_owner THEN req.requesting_teacher_id ELSE a.teacher_id END,a.id,req.id,'session_updated','New private message','An approved partner sent a private message. Open your exchange workspace to read it.');
   END IF;
  ELSIF p_action IN ('save_roster','save_helpers') THEN
   target:=coalesce(nullif(p_data->>'teacher_id','')::uuid,CASE WHEN is_admin THEN a.teacher_id ELSE tid END);
   IF NOT is_owner AND target<>tid THEN RAISE EXCEPTION 'Edit only your own class';END IF;
   SELECT m.expected INTO expected FROM gcc_ops_v248.members(a.id) m WHERE m.teacher_id=target;
   IF expected IS NULL THEN RAISE EXCEPTION 'No approved class allocation';END IF;
   IF p_action='save_roster' THEN
   roster:=p_data->'students';
   SELECT r.participation_mode INTO prior_mode FROM public.session_join_requests r WHERE r.offer_id=a.id AND r.requesting_teacher_id=target AND r.status='approved';
   new_mode:=coalesce(p_data->>'participation_mode',prior_mode);
   IF target=a.teacher_id THEN new_mode:=NULL;
   ELSIF new_mode IS NOT NULL AND new_mode NOT IN ('facilitator_only','with_students') THEN RAISE EXCEPTION 'Choose a participation type'; END IF;
   SELECT coalesce(r.students,'[]') INTO old_students FROM gcc_ops_v248.rosters r WHERE r.offer_id=a.id AND r.teacher_id=target;
   old_students:=coalesce(old_students,'[]');
   IF roster IS NULL OR jsonb_typeof(roster)<>'array' THEN RAISE EXCEPTION 'Invalid roster';END IF;
   roster_count:=jsonb_array_length(roster);
   IF new_mode='facilitator_only' AND roster_count<>0 THEN RAISE EXCEPTION 'Choose facilitator with students to register student names'; END IF;
   IF roster_count>500 THEN RAISE EXCEPTION 'A class may include at most 500 students';END IF;
   -- The offer row is locked above, just as in application and approval RPCs.
   -- Count every approved reservation (including temporarily inactive/reconfirming classes).
   IF roster_count>expected THEN
    IF coalesce(a.session_details->>'max_participants','') !~ '^[0-9]{1,4}$' THEN RAISE EXCEPTION 'Host must set the session capacity before adding seats';END IF;
    max_seats:=least(2000,(a.session_details->>'max_participants')::integer);
    SELECT greatest(0,max_seats-a.student_count-coalesce(sum(r.requested_students),0))::integer INTO extra_seats FROM public.session_join_requests r WHERE r.offer_id=a.id AND r.status='approved';
    IF roster_count-expected>extra_seats THEN RAISE EXCEPTION 'Not enough remaining session seats. Refresh and try again.';END IF;
   END IF;
   IF NOT coalesce((p_data->>'finalized')::boolean,false) AND EXISTS(SELECT 1 FROM gcc_ops_v248.rosters r WHERE r.offer_id=a.id AND r.teacher_id=target AND coalesce(r.finalized,jsonb_array_length(r.students)=expected)) THEN RAISE EXCEPTION 'Confirm your updated registration to keep the published room chart current';END IF;

   clean:='[]';ids:=ARRAY[]::uuid[];
   FOR entry IN SELECT x FROM jsonb_array_elements(roster) x LOOP
    IF jsonb_typeof(entry)<>'object' OR jsonb_typeof(entry->'name') IS DISTINCT FROM 'string' OR char_length(btrim(entry->>'name')) NOT BETWEEN 1 AND 100
    OR coalesce(jsonb_typeof(entry->'grade'),'string')<>'string' OR char_length(coalesce(entry->>'grade',''))>30 THEN RAISE EXCEPTION 'Invalid student name or grade';END IF;
    IF nullif(entry->>'id','') IS NULL THEN sid:=gen_random_uuid();
    ELSE
     sid:=(entry->>'id')::uuid;
     IF NOT EXISTS(SELECT 1 FROM gcc_ops_v248.people_v249(a.id) p WHERE p.student_id=sid AND p.teacher_id=target) THEN RAISE EXCEPTION 'Invalid student identity';END IF;
    END IF;
    IF sid=ANY(ids) THEN RAISE EXCEPTION 'Duplicate student identity';END IF;
    ids:=array_append(ids,sid);clean:=clean||jsonb_build_array(jsonb_build_object('id',sid,'name',btrim(entry->>'name'),'grade',btrim(coalesce(entry->>'grade',''))));
   END LOOP;
   END IF;
   -- Optional extra adult helpers; editing a row preserves its stable identity.
   IF p_data ? 'helpers' THEN
    helpers:=p_data->'helpers';
    IF helpers IS NULL OR jsonb_typeof(helpers)<>'array' OR jsonb_array_length(helpers)>100 THEN RAISE EXCEPTION 'Invalid facilitator list';END IF;
    clean_helpers:='[]';ids:=ARRAY[]::uuid[];
    FOR entry IN SELECT x FROM jsonb_array_elements(helpers) x LOOP
     IF jsonb_typeof(entry)<>'object' OR jsonb_typeof(entry->'name') IS DISTINCT FROM 'string' OR char_length(btrim(entry->>'name')) NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'Invalid facilitator display name';END IF;
     IF nullif(entry->>'id','') IS NULL THEN sid:=gen_random_uuid();
     ELSE
      sid:=(entry->>'id')::uuid;
      IF NOT EXISTS(SELECT 1 FROM gcc_ops_v248.facilitator_pool_v249(a.id) p WHERE p.facilitator_id=sid AND p.teacher_id=target AND p.facilitator_id<>target) THEN RAISE EXCEPTION 'Invalid facilitator identity';END IF;
     END IF;
     IF sid=ANY(ids) THEN RAISE EXCEPTION 'Duplicate facilitator identity';END IF;
     ids:=array_append(ids,sid);clean_helpers:=clean_helpers||jsonb_build_array(jsonb_build_object('id',sid,'name',btrim(entry->>'name')));
    END LOOP;
   ELSE
    SELECT r.helpers INTO clean_helpers FROM gcc_ops_v248.rosters r WHERE r.offer_id=a.id AND r.teacher_id=target;
    clean_helpers:=coalesce(clean_helpers,'[]');
   END IF;
   -- Growth reserves seats immediately (even for a draft); final reductions release them.
   IF p_action='save_roster' THEN
   IF target<>a.teacher_id AND new_mode='facilitator_only' THEN
    UPDATE public.session_join_requests SET participation_mode=new_mode,requested_students=0,students_min_age=NULL,students_max_age=NULL WHERE offer_id=a.id AND requesting_teacher_id=target AND status='approved';
   ELSIF roster_count>expected OR (coalesce((p_data->>'finalized')::boolean,false) AND roster_count<expected AND coalesce((p_data->>'release_seats')::boolean,true)) THEN
    IF target=a.teacher_id THEN UPDATE public.exchange_availability SET student_count=greatest(1,jsonb_array_length(clean)) WHERE id=a.id;
    ELSE UPDATE public.session_join_requests SET participation_mode=new_mode,requested_students=CASE WHEN new_mode IS NULL THEN greatest(1,roster_count) ELSE roster_count END WHERE offer_id=a.id AND requesting_teacher_id=target AND status='approved';END IF;
   ELSIF target<>a.teacher_id AND new_mode IS DISTINCT FROM prior_mode THEN
    UPDATE public.session_join_requests SET participation_mode=new_mode WHERE offer_id=a.id AND requesting_teacher_id=target AND status='approved';
   END IF;
   SELECT count(*) INTO added_count FROM jsonb_array_elements(clean) x WHERE NOT EXISTS(SELECT 1 FROM jsonb_array_elements(old_students) o WHERE o->>'id'=x->>'id');
   INSERT INTO gcc_ops_v248.rosters(offer_id,teacher_id,students,finalized,helpers,student_list_updated_at,last_students_added,last_students_added_at)
   VALUES(a.id,target,clean,coalesce((p_data->>'finalized')::boolean,false),clean_helpers,CASE WHEN clean IS DISTINCT FROM old_students THEN now() END,added_count,CASE WHEN added_count>0 THEN now() END)
   ON CONFLICT(offer_id,teacher_id) DO UPDATE SET students=excluded.students,finalized=excluded.finalized,helpers=excluded.helpers,
    student_list_updated_at=coalesce(excluded.student_list_updated_at,gcc_ops_v248.rosters.student_list_updated_at),
    last_students_added=CASE WHEN added_count>0 THEN added_count ELSE gcc_ops_v248.rosters.last_students_added END,
    last_students_added_at=coalesce(excluded.last_students_added_at,gcc_ops_v248.rosters.last_students_added_at);
   IF added_count>0 AND NOT is_owner THEN
    INSERT INTO public.gcc_teacher_notifications_v212(teacher_id,offer_id,request_id,category,title,body)
    VALUES(a.teacher_id,a.id,req.id,'session_updated','Student registration updated',added_count::text||' student(s) added. Open the session registration dashboard for details.');
   END IF;
   refresh_plan:=true;
   ELSE
    -- Independent helper registration, including a class whose student roster has not been submitted.
    INSERT INTO gcc_ops_v248.rosters(offer_id,teacher_id,students,finalized,helpers) VALUES(a.id,target,'[]',false,clean_helpers)
    ON CONFLICT(offer_id,teacher_id) DO UPDATE SET helpers=excluded.helpers;
    checked:=gcc_ops_v248.prune_v249(a.id,pairs,facs,rooms);facs:=checked->'facilitators';
   END IF;
  ELSIF p_action='withdraw' THEN
   -- Scope is explicit. Never remove the host's class or affect another offer.
   IF coalesce(p_data->>'scope','') NOT IN ('teacher','school','country') THEN RAISE EXCEPTION 'Invalid withdrawal scope';END IF;
   SELECT array_agg(t.id) INTO ids FROM public.session_join_requests r JOIN public.teachers t ON t.id=r.requesting_teacher_id JOIN public.schools s ON s.id=t.school_id WHERE r.offer_id=a.id AND r.status='approved' AND t.id<>a.teacher_id AND (
    (p_data->>'scope'='teacher' AND t.id::text=p_data->>'value') OR
    (p_data->>'scope'='school' AND s.id::text=p_data->>'value') OR
    (p_data->>'scope'='country' AND s.country_code=p_data->>'value'));
   IF coalesce(cardinality(ids),0)=0 THEN RAISE EXCEPTION 'No approved participating class in that scope';END IF;
   UPDATE public.session_join_requests SET status='declined',reviewed_by=auth.uid(),reviewed_at=now(),reconfirmation_required=false
    WHERE offer_id=a.id AND requesting_teacher_id=ANY(ids) AND status='approved';
   DELETE FROM gcc_ops_v248.rosters WHERE offer_id=a.id AND teacher_id=ANY(ids);
   withdrawal:=withdrawal||to_jsonb(ids);refresh_plan:=true;
  ELSIF p_action='save_pairs' THEN
   pairs:=p_data->'pairs';
   IF pairs IS NULL OR jsonb_typeof(pairs)<>'array' OR jsonb_array_length(pairs)>1000 THEN RAISE EXCEPTION 'Invalid fixed pairs';END IF;
   IF EXISTS(SELECT 1 FROM jsonb_array_elements(pairs) x WHERE jsonb_typeof(x)<>'array' OR jsonb_array_length(x)<>2) THEN RAISE EXCEPTION 'Each fixed pair needs two students';END IF;
   IF EXISTS(SELECT 1 FROM jsonb_array_elements(pairs) x CROSS JOIN LATERAL jsonb_array_elements_text(x) y WHERE NOT EXISTS(SELECT 1 FROM gcc_ops_v248.people_v249(a.id) p WHERE p.student_id=y::uuid))
    OR (SELECT count(DISTINCT y::uuid) FROM jsonb_array_elements(pairs) x CROSS JOIN LATERAL jsonb_array_elements_text(x) y)<>2*jsonb_array_length(pairs)
   THEN RAISE EXCEPTION 'Each student can belong to only one valid fixed pair';END IF;
   refresh_plan:=true;
  ELSIF p_action='save_facilitators' THEN
   facs:=p_data->'facilitators';
   IF facs IS NULL OR jsonb_typeof(facs)<>'array' OR jsonb_array_length(facs)>500 THEN RAISE EXCEPTION 'Invalid facilitator list';END IF;
   IF EXISTS(SELECT 1 FROM jsonb_array_elements(facs) x WHERE jsonb_typeof(x)<>'object' OR coalesce(x->>'room','') !~ '^[0-9]{1,3}$'
    OR (x->>'room')::integer NOT BETWEEN 1 AND rooms OR NOT EXISTS(SELECT 1 FROM gcc_ops_v248.facilitator_pool_v249(a.id) m WHERE m.facilitator_id=(x->>'teacher_id')::uuid))
    OR (SELECT count(DISTINCT (x->>'teacher_id')::uuid) FROM jsonb_array_elements(facs) x)<>jsonb_array_length(facs)
   THEN RAISE EXCEPTION 'Each registered facilitator can facilitate one valid room';END IF;
  ELSIF p_action='save_zoom' THEN
   zoom:=btrim(coalesce(p_data->>'zoom_url',''));
   IF was_published AND zoom='' THEN RAISE EXCEPTION 'A published chart must retain its Zoom link';END IF;
   IF char_length(zoom)>2000 OR (zoom<>'' AND zoom !~* '^https://([a-z0-9-]+\.)*zoom\.us/[^[:space:]<>"]+$') THEN RAISE EXCEPTION 'Enter a valid HTTPS zoom.us meeting link';END IF;
  ELSIF p_action='arrange' THEN
   rooms:=(p_data->>'room_count')::integer;SELECT count(*) INTO n FROM gcc_ops_v248.people_v249(a.id);
   IF rooms IS NULL OR rooms NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'Invalid room count';END IF;
   refresh_plan:=true;
  ELSIF p_action='save_plan' THEN
   IF NOT had_current_plan THEN RAISE EXCEPTION 'Arrange the current roster first';END IF;
   v_plan:=p_data->'plan';SELECT count(*) INTO n FROM gcc_ops_v248.people_v249(a.id);
   IF v_plan IS NULL OR jsonb_typeof(v_plan)<>'array' OR jsonb_array_length(v_plan)<>n THEN RAISE EXCEPTION 'Every student needs one room';END IF;
   IF EXISTS(SELECT 1 FROM jsonb_array_elements(v_plan) x WHERE coalesce(x->>'room','') !~ '^[0-9]{1,3}$' OR (x->>'room')::integer NOT BETWEEN 1 AND rooms
    OR NOT EXISTS(SELECT 1 FROM gcc_ops_v248.people_v249(a.id) p WHERE p.student_id=(x->>'student_id')::uuid))
    OR (SELECT count(DISTINCT (x->>'student_id')::uuid) FROM jsonb_array_elements(v_plan) x)<>n THEN RAISE EXCEPTION 'Invalid student assignment';END IF;
   IF EXISTS(SELECT 1 FROM jsonb_array_elements(pairs) pair
    JOIN LATERAL (SELECT x->>'room' r FROM jsonb_array_elements(v_plan) x WHERE (x->>'student_id')::uuid=(pair->>0)::uuid) left_room ON true
    JOIN LATERAL (SELECT x->>'room' r FROM jsonb_array_elements(v_plan) x WHERE (x->>'student_id')::uuid=(pair->>1)::uuid) right_room ON true
    WHERE left_room.r::integer<>right_room.r::integer) THEN RAISE EXCEPTION 'Fixed pairs must stay together';END IF;
   SELECT coalesce(jsonb_agg(jsonb_build_object('teacher_id',p.teacher_id,'student_no',p.student_no,'room',(x->>'room')::integer)),'[]') INTO v_plan
   FROM jsonb_array_elements(v_plan) x JOIN gcc_ops_v248.people_v249(a.id) p ON p.student_id=(x->>'student_id')::uuid;
   UPDATE gcc_ops_v248.workspace SET plan=v_plan,plan_signature=gcc_ops_v248.signature(a.id),published=was_published WHERE offer_id=a.id;
  ELSIF p_action='publish' THEN
   IF NOT had_current_plan THEN RAISE EXCEPTION 'Arrange the current roster first';END IF;
   IF NOT gcc_ops_v248.ready_v249(a.id) AND NOT coalesce((p_data->>'allow_partial')::boolean,false) THEN RAISE EXCEPTION 'Some classes have not completed registration. Confirm publication of the current list.';END IF;
   IF zoom='' THEN RAISE EXCEPTION 'Save the Zoom meeting link first';END IF;
   UPDATE gcc_ops_v248.workspace SET published=true WHERE offer_id=a.id;
  END IF;
  IF refresh_plan THEN
   SELECT count(*) INTO n FROM gcc_ops_v248.people_v249(a.id);
   -- Retain the host's configured count, even when some or all rooms are empty.
   rooms:=greatest(1,least(rooms,100));
   checked:=gcc_ops_v248.prune_v249(a.id,pairs,facs,rooms);pairs:=checked->'pairs';facs:=checked->'facilitators';
   IF had_current_plan OR p_action='arrange' THEN
    v_plan:=gcc_ops_v248.arrange_v253(a.id,rooms,old_map,pairs,p_action<>'arrange');
    INSERT INTO gcc_ops_v248.workspace(offer_id,revision,room_count,plan,plan_signature,published) VALUES(a.id,rev,rooms,v_plan,gcc_ops_v248.signature(a.id),was_published)
    ON CONFLICT(offer_id) DO UPDATE SET room_count=rooms,plan=excluded.plan,plan_signature=excluded.plan_signature,published=excluded.published;
   ELSE
    UPDATE gcc_ops_v248.workspace SET plan=NULL,plan_signature=NULL,published=false WHERE offer_id=a.id;
   END IF;
  END IF;
  INSERT INTO gcc_ops_v248.extras_v249(offer_id,pairs,facilitators,zoom_url,withdrawn) VALUES(a.id,pairs,facs,zoom,withdrawal)
  ON CONFLICT(offer_id) DO UPDATE SET pairs=excluded.pairs,facilitators=excluded.facilitators,zoom_url=excluded.zoom_url,withdrawn=excluded.withdrawn;
  INSERT INTO gcc_ops_v248.workspace(offer_id,revision) VALUES(a.id,rev+1)
  ON CONFLICT(offer_id) DO UPDATE SET revision=rev+1;
 END IF;
 SELECT * INTO w FROM gcc_ops_v248.workspace WHERE offer_id=a.id;
 -- Reload the host allocation because the roster save may have changed it.
 SELECT * INTO a FROM public.exchange_availability WHERE id=p_offer_id;
 extra_seats:=0;
 IF coalesce(a.session_details->>'max_participants','') ~ '^[0-9]{1,4}$' THEN
  max_seats:=least(2000,(a.session_details->>'max_participants')::integer);
  SELECT greatest(0,max_seats-a.student_count-coalesce(sum(r.requested_students),0))::integer INTO extra_seats FROM public.session_join_requests r WHERE r.offer_id=a.id AND r.status='approved';
 END IF;
 signature:=gcc_ops_v248.signature(a.id);
 was_published:=coalesce(w.published AND w.plan_signature=signature,false);
 SELECT coalesce(jsonb_agg(jsonb_build_object('teacher_id',m.teacher_id,'school_id',m.school_id,'school',m.school_name,'teacher',m.teacher_name,'country',m.country_code,'expected',m.expected,'is_host',m.is_host,'participation_mode',q.participation_mode,'student_list_updated_at',r.student_list_updated_at,'last_students_added',coalesce(r.last_students_added,0),'last_students_added_at',r.last_students_added_at,
 'finalized',coalesce(r.finalized,coalesce(jsonb_array_length(r.students),0)=m.expected),'roster_version',coalesce(md5(to_jsonb(r)::text),'new'),'helpers',coalesce(r.helpers,'[]'),
 'students',coalesce((SELECT jsonb_agg(jsonb_build_object('id',p.student_id,'name',p.student_name,'grade',p.grade) ORDER BY p.student_no) FROM gcc_ops_v248.people_v249(a.id) p WHERE p.teacher_id=m.teacher_id),'[]')) ORDER BY m.is_host DESC,m.school_name),'[]')
 INTO members_json FROM gcc_ops_v248.members(a.id) m LEFT JOIN gcc_ops_v248.rosters r ON r.offer_id=a.id AND r.teacher_id=m.teacher_id LEFT JOIN public.session_join_requests q ON q.offer_id=a.id AND q.requesting_teacher_id=m.teacher_id WHERE is_owner OR m.teacher_id=tid;
 IF is_owner THEN
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',r.id,'teacher_id',t.id,'teacher',t.display_name,'school',s.name,'status',CASE WHEN withdrawal ? t.id::text THEN 'withdrawn' ELSE r.status END,'students',r.requested_students,'participation_mode',r.participation_mode,'reconfirmation',r.reconfirmation_required) ORDER BY r.created_at),'[]')
 INTO requests_json FROM public.session_join_requests r JOIN public.teachers t ON t.id=r.requesting_teacher_id JOIN public.schools s ON s.id=t.school_id WHERE r.offer_id=a.id;
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',p.student_id,'name',p.student_name,'school',p.school_name) ORDER BY p.school_name,p.student_name),'[]') INTO people_json FROM gcc_ops_v248.people_v249(a.id) p;
 END IF;
 IF w.plan IS NOT NULL AND w.plan_signature=signature AND (is_owner OR was_published) THEN
 SELECT coalesce(jsonb_agg(jsonb_build_object('student_id',p.student_id,'teacher_id',p.teacher_id,'student_no',p.student_no,'name',p.student_name,'grade',p.grade,'school',p.school_name,'country',p.country_code,'room',(x->>'room')::integer) ORDER BY (x->>'room')::integer,p.school_name,p.student_name),'[]')
 INTO chart FROM jsonb_array_elements(w.plan) x JOIN gcc_ops_v248.people_v249(a.id) p ON p.teacher_id=(x->>'teacher_id')::uuid AND p.student_no=(x->>'student_no')::integer;
 END IF;
 IF is_owner THEN
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',m.facilitator_id,'name',m.facilitator_name,'school',m.school_name,'country',m.country_code) ORDER BY m.school_name,m.facilitator_name),'[]')
 INTO facilitator_pool_json FROM gcc_ops_v248.facilitator_pool_v249(a.id) m;
 END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_object('teacher_id',m.facilitator_id,'teacher',m.facilitator_name,'school',m.school_name,'room',(x->>'room')::integer)),'[]') INTO facilitator_json
 FROM jsonb_array_elements(facs) x JOIN gcc_ops_v248.facilitator_pool_v249(a.id) m ON m.facilitator_id=(x->>'teacher_id')::uuid WHERE is_owner OR was_published;
 SELECT coalesce(jsonb_agg(to_jsonb(z) ORDER BY z.created_at,z.id),'[]') INTO messages_json FROM (
 SELECT m.id,m.request_id,m.sender_id,t.display_name AS sender,m.body,m.registration_link,m.created_at
 FROM gcc_ops_v248.messages_v249 m JOIN public.session_join_requests r ON r.id=m.request_id AND r.offer_id=a.id
 JOIN public.teachers t ON t.id=m.sender_id
 WHERE m.offer_id=a.id AND r.status='approved' AND NOT admin_only AND (is_owner OR r.requesting_teacher_id=tid)
 ORDER BY m.created_at DESC,m.id DESC LIMIT 200
 ) z;
 RETURN jsonb_build_object('role',CASE WHEN is_owner THEN 'host' ELSE 'participant' END,'teacher_id',tid,'offer_id',a.id,'admin_only',admin_only,'title',coalesce(a.session_details->>'session_name',a.topic),
 'starts_at',a.starts_at,'ends_at',a.ends_at,'timezone',a.timezone,'revision',coalesce(w.revision,0),'room_count',coalesce(w.room_count,a.room_count),'members',members_json,'requests',requests_json,'extra_seats',extra_seats,
 'request_id',CASE WHEN is_owner THEN NULL ELSE req.id END,'messages',messages_json,'people',people_json,'pairs',CASE WHEN is_owner THEN pairs ELSE NULL END,
 'facilitators',facilitator_json,'facilitator_pool',facilitator_pool_json,'zoom_url',CASE WHEN is_owner OR was_published THEN zoom ELSE NULL END,'chart',chart,'published',was_published,
 'plan_stale',coalesce(w.plan IS NOT NULL AND w.plan_signature IS DISTINCT FROM signature,false),'ready',gcc_ops_v248.ready_v249(a.id));
END $function$;
REVOKE ALL ON FUNCTION public.gcc_v249_session_operations(uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gcc_v249_session_operations(uuid,text,jsonb) TO authenticated;


COMMIT;
