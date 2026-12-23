\set ON_ERROR_STOP on
BEGIN;
-- Admin with no linked teacher identity. No existing users or roles are changed outside the transaction.
INSERT INTO auth.users(id,email_confirmed_at) VALUES('10000000-0000-0000-0000-000000000005',now());
INSERT INTO public.profiles VALUES('10000000-0000-0000-0000-000000000005','host');
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',true);
DO $$
DECLARE o uuid:='30000000-0000-0000-0000-000000000001';s jsonb; token text; helper text;
BEGIN
 s:=public.gcc_v249_session_operations(o,'arrange','{"revision":0,"room_count":15}');
 IF jsonb_array_length(s->'chart')<>0 OR (s->>'room_count')::int<>15 OR (s->>'ready')::boolean THEN RAISE EXCEPTION 'empty preliminary chart failed';END IF;
 s:=public.gcc_v249_session_operations(o,'save_helpers','{"revision":1,"helpers":[{"name":"Volunteer"}]}');
 helper:=(SELECT x->>'id' FROM jsonb_array_elements(s->'facilitator_pool') x WHERE x->>'name'='Volunteer');
 s:=public.gcc_v249_session_operations(o,'save_facilitators',jsonb_build_object('revision',2,'facilitators',jsonb_build_array(jsonb_build_object('teacher_id',helper,'room',15))));
 IF s->'facilitators'->0->>'room'<>'15' THEN RAISE EXCEPTION 'facilitator placement in empty room failed';END IF;
 s:=public.gcc_v249_session_operations(o,'save_roster','{"revision":3,"finalized":true,"release_seats":false,"students":[]}');
 IF (s->>'room_count')::int<>15 OR s->'members'->0->>'finalized'<>'true' OR s->'members'->0->>'expected'<>'2' THEN RAISE EXCEPTION 'empty roster or reservation failed';END IF;
 s:=public.gcc_v249_session_operations(o,'save_zoom','{"revision":4,"zoom_url":"https://zoom.us/j/12345"}');
 BEGIN PERFORM public.gcc_v249_session_operations(o,'publish','{"revision":5}');RAISE EXCEPTION 'partial publication accepted without confirmation';EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Some classes%' THEN RAISE;END IF;END;
 s:=public.gcc_v249_session_operations(o,'publish','{"revision":5,"allow_partial":true}');
 IF NOT (s->>'published')::boolean THEN RAISE EXCEPTION 'partial publication failed';END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000002',true);
DO $$
DECLARE o uuid:='30000000-0000-0000-0000-000000000001';s jsonb; token text; roster jsonb; old_room text;
BEGIN
 s:=public.gcc_v249_session_operations(o);
 IF jsonb_array_length(s->'members')<>1 OR s->'members'->0->>'roster_version'<>'new' THEN RAISE EXCEPTION 'wrong membership or version';END IF;
 token:=s->'members'->0->>'roster_version';
 BEGIN PERFORM public.gcc_v249_session_operations(o,'read','{"admin_mode":true}');RAISE EXCEPTION 'teacher admin escalation';EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Host Admin access%' THEN RAISE;END IF;END;
 -- Stale global revision is safe when own class is unchanged.
 s:=public.gcc_v249_session_operations(o,'save_roster',jsonb_build_object('revision',0,'roster_version',token,'finalized',true,'release_seats',false,'students','[{"name":"Student A"},{"name":"Student B"},{"name":"Student C"}]'::jsonb));
 IF jsonb_array_length(s->'chart')<>3 OR (s->>'room_count')::int<>15 OR NOT (s->>'published')::boolean OR (s->>'extra_seats')::int<>1 THEN RAISE EXCEPTION 'late expansion or chart synchronization failed';END IF;
 IF s->'facilitators'->0->>'room'<>'15' THEN RAISE EXCEPTION 'facilitator assignment lost';END IF;
 BEGIN PERFORM public.gcc_v249_session_operations(o,'save_roster',jsonb_build_object('revision',0,'roster_version',token,'finalized',true,'students','[]'::jsonb));RAISE EXCEPTION 'same-class stale write accepted';EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'This class registration changed%' THEN RAISE;END IF;END;
 BEGIN PERFORM public.gcc_v249_session_operations(o,'save_helpers','{"revision":7,"teacher_id":"20000000-0000-0000-0000-000000000001","helpers":[]}');RAISE EXCEPTION 'cross-class helper write accepted';EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Edit only your own class%' THEN RAISE;END IF;END;
END $$;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000005',true);
DO $$
DECLARE o uuid:='30000000-0000-0000-0000-000000000001';s jsonb; old_room text;
BEGIN
 s:=public.gcc_v249_session_operations(o,'read','{"admin_mode":true}');
 IF s->>'role'<>'host' OR s->>'admin_only'<>'true' OR jsonb_array_length(s->'members')<>2 OR jsonb_array_length(s->'messages')<>0 THEN RAISE EXCEPTION 'admin management or message privacy failed';END IF;
 old_room:=s->'chart'->0->>'room';
 s:=public.gcc_v249_session_operations(o,'save_roster','{"revision":7,"admin_mode":true,"finalized":true,"release_seats":false,"students":[{"name":"Late host student"}]}');
 IF jsonb_array_length(s->'chart')<>4 OR NOT (s->>'published')::boolean OR NOT EXISTS(SELECT 1 FROM jsonb_array_elements(s->'chart') x WHERE x->>'name'='Student A') THEN RAISE EXCEPTION 'admin roster update failed';END IF;
 BEGIN PERFORM public.gcc_v249_session_operations(o,'message','{"revision":8,"admin_mode":true,"request_id":"40000000-0000-0000-0000-000000000001","body":"Impersonation"}');RAISE EXCEPTION 'admin message impersonation';EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Only the session owner%' THEN RAISE;END IF;END;
END $$;
ROLLBACK;
SELECT 'PASS V253: early 15-room chart, zero students, facilitator-only registration, capacity, concurrent classes, admin authorization, published updates' AS result;
