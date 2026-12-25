-- Link-only, read-only session overview. Existing approved participant / private
-- registration APIs are unchanged. Do not expose student rosters, grades, email,
-- edit credentials or meeting credentials to the anonymous link.
BEGIN;
CREATE OR REPLACE FUNCTION public.gcc_v261_public_overview(p_code text,p_school text DEFAULT NULL,p_name text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE
 a public.exchange_availability%ROWTYPE;
 w gcc_ops_v248.workspace%ROWTYPE;
 e gcc_ops_v248.extras_v249%ROWTYPE;
 info jsonb; published boolean:=false;
 students jsonb:='[]'; facilitators jsonb:='[]'; countries jsonb; matches jsonb:='[]';
 school_count integer; student_count integer; facilitator_count integer;
BEGIN
 info:=public.gcc_v257_invitation(p_code);
 SELECT * INTO a FROM public.exchange_availability WHERE id=(info->>'id')::uuid;
 SELECT * INTO w FROM gcc_ops_v248.workspace WHERE offer_id=a.id;
 SELECT * INTO e FROM gcc_ops_v248.extras_v249 WHERE offer_id=a.id;
 SELECT count(DISTINCT m.school_id),coalesce(jsonb_agg(DISTINCT m.country_code) FILTER (WHERE m.country_code IS NOT NULL),'[]')
 INTO school_count,countries FROM gcc_ops_v248.members(a.id) m;
 SELECT count(*) INTO student_count FROM gcc_ops_v248.people_v249(a.id);
 SELECT count(*) INTO facilitator_count FROM gcc_ops_v248.facilitator_pool_v249(a.id);
 published:=coalesce(w.published AND w.plan IS NOT NULL AND w.plan_signature=gcc_ops_v248.signature(a.id),false);
 IF published THEN
  SELECT coalesce(jsonb_agg(jsonb_build_object('school',q.school_name,'country',q.country_code,'room',q.room,'count',q.n) ORDER BY q.room,q.school_name),'[]')
  INTO students FROM (
   SELECT p.school_name,p.country_code,(x->>'room')::integer AS room,count(*) AS n
   FROM jsonb_array_elements(w.plan) x JOIN gcc_ops_v248.people_v249(a.id) p
    ON p.teacher_id=(x->>'teacher_id')::uuid AND p.student_no=(x->>'student_no')::int
   GROUP BY p.school_name,p.country_code,(x->>'room')::integer
  ) q;
  SELECT coalesce(jsonb_agg(jsonb_build_object('name',p.facilitator_name,'school',p.school_name,'country',p.country_code,
    'room',(x->>'room')::integer) ORDER BY (x->>'room')::int,p.school_name,p.facilitator_name),'[]')
  INTO facilitators FROM jsonb_array_elements(e.facilitators) x JOIN gcc_ops_v248.facilitator_pool_v249(a.id) p ON p.facilitator_id=(x->>'teacher_id')::uuid;
  -- Exact school + registered display name only; never return names, IDs or other student records.
  IF char_length(btrim(coalesce(p_school,''))) BETWEEN 1 AND 160 AND char_length(btrim(coalesce(p_name,''))) BETWEEN 1 AND 100 THEN
   SELECT coalesce(jsonb_agg(q.room ORDER BY q.room),'[]') INTO matches FROM (
    SELECT DISTINCT (x->>'room')::integer AS room
    FROM jsonb_array_elements(w.plan) x JOIN gcc_ops_v248.people_v249(a.id) p
     ON p.teacher_id=(x->>'teacher_id')::uuid AND p.student_no=(x->>'student_no')::int
    WHERE lower(btrim(p.school_name))=lower(btrim(p_school))
     AND lower(btrim(p.student_name))=lower(btrim(p_name))
   ) q;
  END IF;
 END IF;
 RETURN info||jsonb_build_object('public_view',true,'published',published,'school_count',school_count,'student_count',student_count,
  'facilitator_count',facilitator_count,'countries',countries,'room_count',coalesce(w.room_count,a.room_count,0),
  'student_groups',students,'facilitators',facilitators,'matched_rooms',matches);
END $$;
REVOKE ALL ON FUNCTION public.gcc_v261_public_overview(text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gcc_v261_public_overview(text,text,text) TO anon,authenticated;
COMMIT;
