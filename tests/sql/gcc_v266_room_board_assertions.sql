\set ON_ERROR_STOP on
BEGIN;
DO $$ BEGIN
 IF has_function_privilege('anon','public.gcc_v266_room_board(uuid,text,jsonb)','EXECUTE') THEN RAISE EXCEPTION 'anonymous board grant'; END IF;
END $$;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',true);
DO $$
DECLARE o uuid:='30000000-0000-0000-0000-000000000001';s jsonb;before jsonb;plan jsonb;fac jsonb;a text;b text;
BEGIN
 s:=public.gcc_v249_session_operations(o,'read','{}');
 s:=public.gcc_v249_session_operations(o,'save_roster',jsonb_build_object('revision',s->'revision','finalized',true,'students','[{"name":"A"},{"name":"B"}]'::jsonb));
 SELECT x->>'id' INTO a FROM jsonb_array_elements(s->'people') x WHERE x->>'name'='A';
 SELECT x->>'id' INTO b FROM jsonb_array_elements(s->'people') x WHERE x->>'name'='B';
 s:=public.gcc_v249_session_operations(o,'save_pairs',jsonb_build_object('revision',s->'revision','pairs',jsonb_build_array(jsonb_build_array(a,b))));
 s:=public.gcc_v249_session_operations(o,'arrange',jsonb_build_object('revision',s->'revision','room_count',2));
 s:=public.gcc_v249_session_operations(o,'save_zoom',jsonb_build_object('revision',s->'revision','zoom_url','https://zoom.us/j/12345'));
 s:=public.gcc_v249_session_operations(o,'publish',jsonb_build_object('revision',s->'revision','allow_partial',true));
 SELECT jsonb_agg(jsonb_build_object('student_id',x->>'student_id','room',2)) INTO plan FROM jsonb_array_elements(s->'chart') x;
 fac:='[{"teacher_id":"20000000-0000-0000-0000-000000000001","room":2}]'::jsonb;
 s:=public.gcc_v266_room_board(o,'save_room_board',jsonb_build_object('revision',s->'revision','plan',plan,'facilitators',fac));
 IF NOT (s->>'published')::boolean OR EXISTS(SELECT 1 FROM jsonb_array_elements(s->'chart') x WHERE x->>'room'<>'2') OR s->'facilitators'->0->>'room'<>'2' THEN RAISE EXCEPTION 'combined published move failed'; END IF;
 before:=s;
 SELECT jsonb_agg(jsonb_build_object('student_id',x->>'student_id','room',1)) INTO plan FROM jsonb_array_elements(s->'chart') x;
 BEGIN
  PERFORM public.gcc_v266_room_board(o,'save_room_board',jsonb_build_object('revision',s->'revision','plan',plan,'facilitators','[{"teacher_id":"20000000-0000-0000-0000-000000000001","room":99}]'::jsonb));
  RAISE EXCEPTION 'invalid facilitator accepted';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Each registered facilitator%' THEN RAISE;END IF; END;
 s:=public.gcc_v249_session_operations(o,'read','{}');
 IF s->'revision'<>before->'revision' OR s->'chart'<>before->'chart' OR s->'facilitators'<>before->'facilitators' THEN RAISE EXCEPTION 'combined save did not roll back'; END IF;
 BEGIN
  PERFORM public.gcc_v266_room_board(o,'save_room_board',jsonb_build_object('revision',-1,'plan',plan,'facilitators',fac));
  RAISE EXCEPTION 'stale board accepted';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Session changed%' THEN RAISE;END IF; END;
END $$;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000002',true);
DO $$ BEGIN
 BEGIN PERFORM public.gcc_v266_room_board('30000000-0000-0000-0000-000000000001','save_room_board','{"revision":0,"plan":[],"facilitators":[]}');
 RAISE EXCEPTION 'participant board write accepted';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Only the session host%' THEN RAISE;END IF; END;
END $$;
RESET ROLE;
ROLLBACK;
