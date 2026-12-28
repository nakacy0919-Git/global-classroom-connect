\set ON_ERROR_STOP on
BEGIN;
UPDATE public.exchange_availability SET session_details=jsonb_set(session_details,'{max_participants}','30') WHERE id='30000000-0000-0000-0000-000000000001';
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claim.sub','',true);
DO $$
DECLARE g jsonb; p jsonb:='{"registration_role":"student","teacher":"Supervisor A","school":"Self School","country":"JP","email":"","participation_mode":"students_only","expected":1,"students":[{"name":"Self Student","grade":"10"}],"helpers":[]}';
BEGIN
 g:=public.gcc_v257_guest_registration('300000000000',repeat('d',64),'create',p);
 IF g->>'registration_role'<>'student' OR g->>'teacher'<>'Supervisor A' OR g->>'expected'<>'1' OR g->'students'->0->>'grade'<>'10' OR g->>'status'<>'pending' THEN RAISE EXCEPTION 'Student registration incorrect';END IF;
 BEGIN PERFORM public.gcc_v257_guest_registration('300000000000',repeat('e',64),'create',jsonb_set(p,'{students,0,grade}','""'));RAISE EXCEPTION 'Missing grade accepted';EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Student registration requires%' THEN RAISE;END IF;END;
 BEGIN PERFORM public.gcc_v257_guest_registration('300000000000',repeat('e',64),'create',p||'{"expected":2}'::jsonb);RAISE EXCEPTION 'Extra seat accepted';EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Student registration requires%' THEN RAISE;END IF;END;
 BEGIN PERFORM public.gcc_v257_guest_registration('300000000000',repeat('d',64),'update',p||jsonb_build_object('registration_role','teacher','version',g->>'version'));RAISE EXCEPTION 'Student role escalation accepted';EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Invalid registration role%' THEN RAISE;END IF;END;
 BEGIN PERFORM public.gcc_v257_guest_registration('300000000000',repeat('d',64),'update',p||jsonb_build_object('participation_mode','with_students','version',g->>'version'));RAISE EXCEPTION 'Student facilitator accepted';EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Student registration requires%' THEN RAISE;END IF;END;
 g:=public.gcc_v257_guest_registration('300000000000',repeat('d',64),'update',p||jsonb_build_object('students',jsonb_build_array(jsonb_set(g->'students'->0,'{grade}','"11"')),'version',g->>'version'));
 IF g->'students'->0->>'grade'<>'11' OR g->>'registration_role'<>'student' THEN RAISE EXCEPTION 'Student edit incorrect';END IF;
 g:=public.gcc_v257_guest_registration('300000000000',repeat('e',64),'create','{"teacher":"Guest Teacher","school":"Class School","country":"JP","participation_mode":"with_students","expected":2,"students":[{"name":"Class A"},{"name":"Class B"}],"helpers":[]}');
 IF g->>'registration_role'<>'teacher' OR jsonb_array_length(g->'students')<>2 THEN RAISE EXCEPTION 'Legacy teacher roster regression';END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',true);
DO $$
DECLARE o uuid:='30000000-0000-0000-0000-000000000001';s jsonb;g text;
BEGIN
 s:=public.gcc_v249_session_operations(o,'read','{}');
 SELECT x->>'id' INTO g FROM jsonb_array_elements(s->'requests') x WHERE x->>'registration_role'='student' AND x->>'teacher'='Supervisor A' AND x->>'student_name'='Self Student' AND x->>'student_grade'='11';
 IF g IS NULL THEN RAISE EXCEPTION 'Host cannot distinguish student request';END IF;
 s:=public.gcc_v249_session_operations(o,'review_guest',jsonb_build_object('revision',s->'revision','request_id',g,'decision','approved'));
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(s->'members') x WHERE x->>'teacher_id'=g AND x->>'registration_role'='student') THEN RAISE EXCEPTION 'Member role missing';END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(s->'facilitator_pool') x WHERE x->>'id'=g) THEN RAISE EXCEPTION 'Student became facilitator';END IF;
 s:=public.gcc_v249_session_operations(o,'arrange',jsonb_build_object('revision',s->'revision','room_count',2));
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(s->'chart') x WHERE x->>'name'='Self Student' AND x->>'school'='Self School' AND (x->>'room')::int BETWEEN 1 AND 2) THEN RAISE EXCEPTION 'Student was not placed';END IF;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PASS V275: role-first registration, one student seat, host approval and placement' AS result;
