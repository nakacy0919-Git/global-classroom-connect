-- GCC V25.9: students-only school registration. Apply before publishing the UI.
-- No registration data is deleted or rewritten. All existing approval, privacy and capacity rules remain.
BEGIN;
ALTER TABLE public.session_join_requests DROP CONSTRAINT gcc_v256_participation_check;
ALTER TABLE public.session_join_requests ADD CONSTRAINT gcc_v256_participation_check CHECK (
 CASE WHEN participation_mode IS NULL THEN requested_students>=1
 WHEN participation_mode='facilitator_only' THEN requested_students=0
 WHEN participation_mode IN ('with_students','students_only') THEN requested_students BETWEEN 0 AND 500
 ELSE false END);
ALTER TABLE gcc_ops_v248.guests_v257 DROP CONSTRAINT guests_v257_participation_mode_check;
ALTER TABLE gcc_ops_v248.guests_v257 ADD CONSTRAINT guests_v257_participation_mode_check
 CHECK(participation_mode IN ('facilitator_only','with_students','students_only'));
ALTER TABLE gcc_ops_v248.guests_v257 ADD CONSTRAINT gcc259_no_adult_helpers CHECK(participation_mode<>'students_only' OR jsonb_array_length(helpers)=0);

-- Keep the existing V25.7 RPCs, including their authentication, row locking,
-- private ticket, revision checks and grants. Fail atomically if the installed
-- revision is not the expected one. Replace only the indicated expressions.
DO $migration$
DECLARE v record; def text;
BEGIN
 FOR v IN SELECT * FROM (VALUES
 ('public.gcc_v256_teacher_apply_to_session(uuid,text,integer,integer,integer,text)', $old$NOT IN ('facilitator_only','with_students')$old$, $new$NOT IN ('facilitator_only','with_students','students_only')$new$),
 ('public.gcc_v257_guest_registration(text,text,text,jsonb)', $old$NOT IN ('facilitator_only','with_students')$old$, $new$NOT IN ('facilitator_only','with_students','students_only')$new$),
 ('public.gcc_v257_guest_registration(text,text,text,jsonb)', $old$expected:=greatest((p_data->>'expected')::int,jsonb_array_length(roster));$old$, $new$IF mode='students_only' AND jsonb_array_length(new_helpers)>0 THEN RAISE EXCEPTION 'Students only cannot include adult facilitators'; END IF;
  expected:=greatest((p_data->>'expected')::int,jsonb_array_length(roster));$new$),
 ('public.gcc_v257_guest_registration(text,text,text,jsonb)', $old$A guest teacher requested participation.$old$, $new$A guest requested school participation.$new$),
 ('public.gcc_v249_session_operations(uuid,text,jsonb)', $old$NOT IN ('facilitator_only','with_students')$old$, $new$NOT IN ('facilitator_only','with_students','students_only')$new$),
 ('public.gcc_v249_session_operations(uuid,text,jsonb)', $old$roster_count:=jsonb_array_length(clean);$old$, $new$IF new_mode='students_only' AND jsonb_array_length(clean_helpers)>0 THEN RAISE EXCEPTION 'Students only cannot include adult facilitators'; END IF;
    roster_count:=jsonb_array_length(clean);$new$),
 ('public.gcc_v249_session_operations(uuid,text,jsonb)', $old$-- Optional extra adult helpers; editing a row preserves its stable identity.$old$, $new$IF p_action='save_helpers' THEN
    SELECT r.participation_mode INTO new_mode FROM public.session_join_requests r WHERE r.offer_id=a.id AND r.requesting_teacher_id=target AND r.status='approved';
   END IF;
   -- Optional extra adult helpers; editing a row preserves its stable identity.$new$),
 ('public.gcc_v249_session_operations(uuid,text,jsonb)', $old$-- Growth reserves seats immediately (even for a draft); final reductions release them.$old$, $new$IF target<>a.teacher_id AND new_mode='students_only' AND jsonb_array_length(clean_helpers)>0 THEN RAISE EXCEPTION 'Students only cannot include adult facilitators'; END IF;
   -- Growth reserves seats immediately (even for a draft); final reductions release them.$new$),
 ('gcc_ops_v248.ready_v249(uuid)', $old$q.participation_mode='with_students'$old$, $new$q.participation_mode IN ('with_students','students_only')$new$),
 ('gcc_ops_v248.ready_v249(uuid)', $old$g.participation_mode='with_students'$old$, $new$g.participation_mode IN ('with_students','students_only')$new$)
 ) AS changes(f,old_text,new_text) LOOP
  def:=pg_get_functiondef(v.f::regprocedure);
  IF position(v.old_text IN def)=0 THEN RAISE EXCEPTION 'Unexpected installed definition: % / %',v.f,v.old_text; END IF;
  EXECUTE replace(def,v.old_text,v.new_text);
 END LOOP;
END $migration$;

-- Students-only registration remains a member and its school roster is used
-- by people_v249 / arrange_v253, but neither its contact nor any helper can be a facilitator.
CREATE OR REPLACE FUNCTION gcc_ops_v248.facilitator_pool_v249(p_offer uuid)
RETURNS TABLE(facilitator_id uuid,teacher_id uuid,facilitator_name text,school_name text,country_code text)
LANGUAGE sql STABLE SET search_path='' AS $$
 WITH eligible AS (
  SELECT m.* FROM gcc_ops_v248.members(p_offer) m
  LEFT JOIN public.session_join_requests q ON q.offer_id=p_offer AND q.requesting_teacher_id=m.teacher_id AND q.status='approved'
  LEFT JOIN gcc_ops_v248.guests_v257 g ON g.offer_id=p_offer AND g.id=m.teacher_id
  WHERE m.is_host OR coalesce(g.participation_mode,q.participation_mode) IS DISTINCT FROM 'students_only'
 )
 SELECT m.teacher_id,m.teacher_id,m.teacher_name,m.school_name,m.country_code FROM eligible m
 UNION ALL
 SELECT (h->>'id')::uuid,m.teacher_id,h->>'name',m.school_name,m.country_code
 FROM eligible m JOIN gcc_ops_v248.rosters r ON r.offer_id=p_offer AND r.teacher_id=m.teacher_id
 CROSS JOIN LATERAL jsonb_array_elements(r.helpers) h
 UNION ALL
 SELECT (h->>'id')::uuid,m.teacher_id,h->>'name',m.school_name,m.country_code
 FROM eligible m JOIN gcc_ops_v248.guests_v257 g ON g.offer_id=p_offer AND g.id=m.teacher_id
 CROSS JOIN LATERAL jsonb_array_elements(g.helpers) h
$$;
COMMIT;
