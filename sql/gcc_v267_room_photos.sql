-- V26.7: only registered teacher IDs, never names, resolve profile photos.
-- Existing private storage policy still decides each viewer's access.
BEGIN;
CREATE OR REPLACE FUNCTION public.gcc_v267_room_photos(p_offer_id uuid,p_admin_mode boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE s jsonb; result jsonb;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Teacher sign-in required'; END IF;
 -- Reuse the current authoritative session access checks.
 s:=public.gcc_v249_session_operations(p_offer_id,'read',jsonb_build_object('admin_mode',p_admin_mode));
 IF s->>'role' IS DISTINCT FROM 'host' AND NOT (s->>'role'='participant' AND coalesce((s->>'published')::boolean,false))
 THEN RAISE EXCEPTION 'Session room access required'; END IF;
 SELECT coalesce(jsonb_object_agg(p.facilitator_id::text,t.photo_path),'{}'::jsonb) INTO result
 FROM gcc_ops_v248.facilitator_pool_v249(p_offer_id) p
 JOIN public.teachers t ON t.id=p.facilitator_id AND t.id=p.teacher_id
 WHERE t.is_active AND nullif(t.photo_path,'') IS NOT NULL AND public.gcc_v116_can_read_photo(t.photo_path);
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.gcc_v267_room_photos(uuid,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gcc_v267_room_photos(uuid,boolean) TO authenticated;

-- Only an authenticated approved attendee sees permitted photos in the private overview.
-- No changes to anonymous overview, student names, or Zoom authorization.
CREATE OR REPLACE FUNCTION public.gcc_v260_participant_overview(p_code text,p_token text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE
 a public.exchange_availability%ROWTYPE;
 w gcc_ops_v248.workspace%ROWTYPE;
 e gcc_ops_v248.extras_v249%ROWTYPE;
 g gcc_ops_v248.guests_v257%ROWTYPE;
 info jsonb; tid uuid; approved boolean:=false; registered boolean:=false;
 published boolean:=false; students jsonb:='[]'; facilitators jsonb:='[]'; countries jsonb;
 school_count integer; student_count integer; facilitator_count integer;
BEGIN
 info:=public.gcc_v257_invitation(p_code);
 SELECT * INTO a FROM public.exchange_availability WHERE id=(info->>'id')::uuid;
 IF p_token IS NOT NULL THEN
  IF p_token !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'Private registration link not accepted'; END IF;
  SELECT * INTO g FROM gcc_ops_v248.guests_v257
   WHERE offer_id=a.id AND secret_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex');
  registered:=FOUND AND g.status IN ('pending','approved');
  approved:=registered AND g.status='approved';
  tid:=g.id;
 ELSIF auth.uid() IS NOT NULL THEN
  tid:=public.gcc_current_teacher_id();
  IF tid IS NOT NULL AND gcc_ops_v248.active_teacher(tid) THEN
   approved:=EXISTS(SELECT 1 FROM gcc_ops_v248.members(a.id) m WHERE m.teacher_id=tid);
   registered:=approved OR EXISTS(SELECT 1 FROM public.session_join_requests r
    WHERE r.offer_id=a.id AND r.requesting_teacher_id=tid AND r.status IN ('pending','approved'));
  END IF;
 END IF;
 IF NOT coalesce(registered,false) THEN RAISE EXCEPTION 'Registered participant access required'; END IF;
 SELECT * INTO w FROM gcc_ops_v248.workspace WHERE offer_id=a.id;
 SELECT * INTO e FROM gcc_ops_v248.extras_v249 WHERE offer_id=a.id;
 SELECT count(DISTINCT m.school_id),coalesce(jsonb_agg(DISTINCT m.country_code) FILTER (WHERE m.country_code IS NOT NULL),'[]')
  INTO school_count,countries FROM gcc_ops_v248.members(a.id) m;
 SELECT count(*) INTO student_count FROM gcc_ops_v248.people_v249(a.id);
 SELECT count(*) INTO facilitator_count FROM gcc_ops_v248.facilitator_pool_v249(a.id);
 published:=approved AND coalesce(w.published AND w.plan IS NOT NULL AND w.plan_signature=gcc_ops_v248.signature(a.id),false);
 IF published THEN
  SELECT coalesce(jsonb_agg(jsonb_build_object('name',p.student_name,'school',p.school_name,'country',p.country_code,
   'room',(x->>'room')::integer,'own',p.teacher_id=tid) ORDER BY (x->>'room')::int,p.school_name,p.student_name),'[]')
   INTO students FROM jsonb_array_elements(w.plan) x JOIN gcc_ops_v248.people_v249(a.id) p ON p.teacher_id=(x->>'teacher_id')::uuid AND p.student_no=(x->>'student_no')::int;
  SELECT coalesce(jsonb_agg(jsonb_build_object('name',p.facilitator_name,'school',p.school_name,'country',p.country_code,
   'room',(x->>'room')::integer,'own',p.teacher_id=tid,
   'photo_path',CASE WHEN p_token IS NULL AND t.is_active AND public.gcc_v116_can_read_photo(t.photo_path) THEN t.photo_path END) ORDER BY (x->>'room')::int,p.school_name,p.facilitator_name),'[]')
   INTO facilitators FROM jsonb_array_elements(e.facilitators) x JOIN gcc_ops_v248.facilitator_pool_v249(a.id) p ON p.facilitator_id=(x->>'teacher_id')::uuid
   LEFT JOIN public.teachers t ON t.id=p.facilitator_id AND t.id=p.teacher_id;
 END IF;
 RETURN info||jsonb_build_object('approved',approved,'published',published,'school_count',school_count,'student_count',student_count,
 'facilitator_count',facilitator_count,'countries',countries,'room_count',coalesce(w.room_count,a.room_count,0),
 'chart',students,'facilitators',facilitators,'zoom_url',CASE WHEN published THEN e.zoom_url END);
END $$;
REVOKE ALL ON FUNCTION public.gcc_v260_participant_overview(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gcc_v260_participant_overview(text,text) TO anon,authenticated;
COMMIT;
