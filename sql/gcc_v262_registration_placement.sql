-- Atomic host workflow. The existing operation RPC owns all authorization, row
-- locking, capacity, roster-version, fixed-pair and publication checks.
-- This wrapper is SECURITY INVOKER; it has no direct table privileges.
BEGIN;
CREATE OR REPLACE FUNCTION public.gcc_v262_registration_placement(p_offer_id uuid,p_action text,p_data jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE
 s jsonb; member jsonb; target text; contact_role text; mode text; auth_data jsonb;
 roster jsonb; helpers jsonb; wanted jsonb; eligible jsonb; assignments jsonb;
 next_room int; rooms int; person jsonb; rid text; item record; name_matches int;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Teacher sign-in required'; END IF;
 IF p_action IS NULL OR p_action NOT IN ('save_roster_and_place','auto_place','arrange_and_place')
 OR p_data IS NULL OR jsonb_typeof(p_data)<>'object' OR octet_length(p_data::text)>750000 THEN RAISE EXCEPTION 'Invalid placement operation'; END IF;
 auth_data:=jsonb_build_object('admin_mode',coalesce((p_data->>'admin_mode')::boolean,false));
 -- The old RPC locks the offer row; nested calls share its transaction.
 s:=public.gcc_v249_session_operations(p_offer_id,'read',auth_data);
 IF s->>'role' IS DISTINCT FROM 'host' THEN RAISE EXCEPTION 'Only the session host can arrange rooms'; END IF;
 IF coalesce((p_data->>'revision')::bigint,-1)<>coalesce((s->>'revision')::bigint,0) THEN RAISE EXCEPTION 'Session changed. Refresh before saving.'; END IF;

 IF p_action='save_roster_and_place' THEN
  target:=p_data->>'teacher_id';
  SELECT x INTO member FROM jsonb_array_elements(s->'members') x WHERE x->>'teacher_id'=target;
  IF member IS NULL THEN RAISE EXCEPTION 'No approved class allocation'; END IF;
  contact_role:=p_data->>'contact_role';
  IF contact_role IS NULL OR contact_role NOT IN ('with_students','facilitator_only','student','contact_only') THEN RAISE EXCEPTION 'Choose the registration contact role'; END IF;
  IF coalesce((member->>'is_host')::boolean,false) AND contact_role<>'with_students' THEN RAISE EXCEPTION 'The session host remains a facilitator'; END IF;
  mode:=CASE WHEN contact_role IN ('student','contact_only') THEN 'students_only' ELSE contact_role END;
  roster:=p_data->'students';helpers:=p_data->'helpers';
  IF roster IS NULL OR jsonb_typeof(roster)<>'array' OR helpers IS NULL OR jsonb_typeof(helpers)<>'array' THEN RAISE EXCEPTION 'Invalid registration lists'; END IF;
  IF contact_role='student' THEN
   SELECT count(*) INTO name_matches FROM jsonb_array_elements(roster) x WHERE lower(btrim(x->>'name'))=lower(btrim(member->>'teacher'));
   IF name_matches<>1 THEN RAISE EXCEPTION 'Include the registration contact exactly once in the student list'; END IF;
  END IF;
  IF mode='students_only' AND jsonb_array_length(helpers)>0 THEN RAISE EXCEPTION 'Remove adult helpers before selecting students only'; END IF;
  s:=public.gcc_v249_session_operations(p_offer_id,'save_roster',
   (p_data-'contact_role'-'room_overrides')||auth_data||jsonb_build_object('participation_mode',mode));
 ELSIF p_action='arrange_and_place' THEN
  s:=public.gcc_v249_session_operations(p_offer_id,'arrange',auth_data||jsonb_build_object('revision',s->'revision','room_count',p_data->'room_count'));
 END IF;
 rooms:=greatest(1,least(100,coalesce((s->>'room_count')::int,1)));
 IF s->'chart' IS NULL OR s->'chart'='null'::jsonb THEN
  s:=public.gcc_v249_session_operations(p_offer_id,'arrange',auth_data||jsonb_build_object('revision',s->'revision','room_count',rooms));
 END IF;

 -- Build eligible IDs from the authoritative post-save facilitator pool, not
 -- names. A class's contact and extra helpers have independent identities.
 IF target IS NOT NULL THEN
  SELECT x INTO member FROM jsonb_array_elements(s->'members') x WHERE x->>'teacher_id'=target;
  SELECT coalesce(jsonb_agg(x),'[]') INTO eligible FROM jsonb_array_elements(s->'facilitator_pool') x
   WHERE x->>'id'=target OR EXISTS(SELECT 1 FROM jsonb_array_elements(member->'helpers') h WHERE h->>'id'=x->>'id');
 ELSE eligible:=s->'facilitator_pool'; END IF;
 wanted:=coalesce(p_data->'room_overrides','{}'::jsonb);
 IF jsonb_typeof(wanted)<>'object' THEN RAISE EXCEPTION 'Invalid facilitator room choices'; END IF;
 FOR item IN SELECT key,value FROM jsonb_each_text(wanted) LOOP
  IF item.value IS NULL OR item.value !~ '^[0-9]{1,3}$' OR item.value::int NOT BETWEEN 1 AND rooms
   OR NOT EXISTS(SELECT 1 FROM jsonb_array_elements(eligible) f WHERE f->>'id'=item.key)
  THEN RAISE EXCEPTION 'Invalid facilitator room choice'; END IF;
 END LOOP;

 -- Keep every valid existing placement except an expressly selected manual move.
 SELECT coalesce(jsonb_agg(jsonb_build_object('teacher_id',x->>'teacher_id','room',(x->>'room')::int)),'[]')
 INTO assignments FROM jsonb_array_elements(s->'facilitators') x
 WHERE (x->>'room')::int BETWEEN 1 AND rooms AND NOT (wanted ? (x->>'teacher_id'))
 AND EXISTS(SELECT 1 FROM jsonb_array_elements(s->'facilitator_pool') f WHERE f->>'id'=x->>'teacher_id');
 FOR item IN SELECT key,value FROM jsonb_each_text(wanted) LOOP
  assignments:=assignments||jsonb_build_array(jsonb_build_object('teacher_id',item.key,'room',item.value::int));
 END LOOP;
 FOR person IN SELECT x FROM jsonb_array_elements(eligible) x ORDER BY x->>'school',x->>'name',x->>'id' LOOP
  rid:=person->>'id';
  IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(assignments) x WHERE x->>'teacher_id'=rid) THEN
   -- First cover an empty room; tie-break by student load, then room number.
   SELECT n INTO next_room FROM generate_series(1,rooms) n ORDER BY
    (SELECT count(*) FROM jsonb_array_elements(assignments) x WHERE (x->>'room')::int=n),
    (SELECT count(*) FROM jsonb_array_elements(s->'chart') x WHERE (x->>'room')::int=n) DESC,n LIMIT 1;
   assignments:=assignments||jsonb_build_array(jsonb_build_object('teacher_id',rid,'room',next_room));
  END IF;
 END LOOP;
 s:=public.gcc_v249_session_operations(p_offer_id,'save_facilitators',auth_data||jsonb_build_object('revision',s->'revision','facilitators',assignments));
 RETURN s;
END $$;
REVOKE ALL ON FUNCTION public.gcc_v262_registration_placement(uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gcc_v262_registration_placement(uuid,text,jsonb) TO authenticated;
COMMIT;
