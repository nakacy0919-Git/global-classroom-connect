\set ON_ERROR_STOP on
BEGIN;
DO $$ BEGIN
 IF has_function_privilege('anon','public.gcc_v249_session_operations(uuid,text,jsonb)','EXECUTE') THEN RAISE EXCEPTION 'anonymous execute leaked';END IF;
END $$;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',true);
DO $$
DECLARE o uuid:='30000000-0000-0000-0000-000000000001';s jsonb;
BEGIN
 s:=public.gcc_v249_session_operations(o,'save_roster','{"revision":0,"finalized":true,"students":[{"name":"Host A"},{"name":"Host B"}]}');
 s:=public.gcc_v249_session_operations(o,'save_roster','{"revision":1,"teacher_id":"20000000-0000-0000-0000-000000000002","finalized":true,"students":[{"name":"Partner A"},{"name":"Partner B"}]}');
 s:=public.gcc_v249_session_operations(o,'arrange','{"revision":2,"room_count":2}');
 s:=public.gcc_v249_session_operations(o,'save_zoom','{"revision":3,"zoom_url":"https://zoom.us/j/123456789"}');
 s:=public.gcc_v249_session_operations(o,'publish','{"revision":4}');
 IF (s->>'extra_seats')::int<>2 OR NOT (s->>'published')::boolean THEN RAISE EXCEPTION 'initial capacity or publication';END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000002',true);
DO $$
DECLARE o uuid:='30000000-0000-0000-0000-000000000001';s jsonb; roster jsonb; original_id text;
BEGIN
 s:=public.gcc_v249_session_operations(o);
 roster:=s->'members'->0->'students';original_id:=roster->0->>'id';
 BEGIN
 PERFORM public.gcc_v249_session_operations(o,'save_roster',jsonb_build_object('revision',5,'teacher_id','20000000-0000-0000-0000-000000000001','finalized',true,'students',roster));
 RAISE EXCEPTION 'cross-school write accepted';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Edit only your own class%' THEN RAISE;END IF;END;
 s:=public.gcc_v249_session_operations(o,'save_roster',jsonb_build_object('revision',5,'finalized',true,'students',roster||'[{"name":"Partner C"},{"name":"Partner D"}]'::jsonb));
 IF (s->>'extra_seats')::int<>0 OR jsonb_array_length(s->'chart')<>6 OR NOT (s->>'published')::boolean OR s->'members'->0->>'expected'<>'4' OR s->'members'->0->'students'->0->>'id'<>original_id THEN RAISE EXCEPTION 'additional registration not synchronized';END IF;
 roster:=s->'members'->0->'students';
 BEGIN PERFORM public.gcc_v249_session_operations(o,'save_roster',jsonb_build_object('revision',6,'finalized',true,'students',roster||'[{"name":"Overflow"}]'::jsonb));
 RAISE EXCEPTION 'over-capacity accepted';EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Not enough remaining session seats%' THEN RAISE;END IF;END;
 BEGIN PERFORM public.gcc_v249_session_operations(o,'save_roster',jsonb_build_object('revision',6,'finalized',false,'students',roster));
 RAISE EXCEPTION 'finalized roster downgraded';EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Confirm your updated registration%' THEN RAISE;END IF;END;
 s:=public.gcc_v249_session_operations(o,'save_roster',jsonb_build_object('revision',6,'finalized',true,'students',roster-3));
 IF (s->>'extra_seats')::int<>1 OR jsonb_array_length(s->'chart')<>5 OR NOT (s->>'published')::boolean THEN RAISE EXCEPTION 'deletion failed to release seat and refresh chart';END IF;
 BEGIN PERFORM public.gcc_v249_session_operations(o,'save_roster',jsonb_build_object('revision',6,'finalized',true,'students',roster));
 RAISE EXCEPTION 'stale save accepted';EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Session changed%' THEN RAISE;END IF;END;
END $$;
ROLLBACK;
SELECT 'PASS V252: expanded class, capacity rejection, released seat, stable chart, ownership and revision' AS result;
