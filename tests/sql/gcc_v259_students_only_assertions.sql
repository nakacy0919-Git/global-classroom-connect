\set ON_ERROR_STOP on
BEGIN;
UPDATE public.exchange_availability SET session_details=jsonb_set(session_details,'{max_participants}','20') WHERE id='30000000-0000-0000-0000-000000000001';
DELETE FROM public.session_join_requests WHERE requesting_teacher_id='20000000-0000-0000-0000-000000000003';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000003',true);
SELECT public.gcc_v256_teacher_apply_to_session('30000000-0000-0000-0000-000000000001','Student delegation',1,NULL,NULL,'students_only');
RESET ROLE;
UPDATE public.session_join_requests SET status='approved' WHERE requesting_teacher_id='20000000-0000-0000-0000-000000000003';
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000003',true);
DO $$
DECLARE o uuid:='30000000-0000-0000-0000-000000000001';s jsonb;
BEGIN
 s:=public.gcc_v249_session_operations(o,'read','{}');
 s:=public.gcc_v249_session_operations(o,'save_roster',jsonb_build_object('revision',s->'revision','students','[{"name":"School student"}]'::jsonb,'helpers','[]'::jsonb,'finalized',true,'participation_mode','students_only'));
 IF s->'members'->0->>'participation_mode'<>'students_only' THEN RAISE EXCEPTION 'student delegation not saved';END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE anon;
DO $$
DECLARE g jsonb;
BEGIN
 g:=public.gcc_v257_guest_registration('300000000000',repeat('b',64),'create','{"teacher":"Student contact","school":"Guest School","country":"JP","email":"","participation_mode":"students_only","expected":1,"students":[{"name":"Guest student"}],"helpers":[]}');
 IF g->>'status'<>'pending' OR g->>'participation_mode'<>'students_only' OR g->>'school'<>'Guest School' THEN RAISE EXCEPTION 'guest student registration failed';END IF;
 BEGIN
  PERFORM public.gcc_v257_guest_registration('300000000000',repeat('c',64),'create','{"teacher":"Contact","school":"Guest School","country":"JP","participation_mode":"students_only","expected":1,"students":[{"name":"Student"}],"helpers":[{"name":"Adult"}]}');
  RAISE EXCEPTION 'unexpected adult acceptance';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Students only cannot%' THEN RAISE;END IF;END;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',true);
DO $$
DECLARE o uuid:='30000000-0000-0000-0000-000000000001';s jsonb;g text;
BEGIN
 s:=public.gcc_v249_session_operations(o,'read','{}');
 g:=(SELECT x->>'id' FROM jsonb_array_elements(s->'requests') x WHERE x->>'teacher'='Student contact');
 s:=public.gcc_v249_session_operations(o,'review_guest',jsonb_build_object('revision',s->'revision','request_id',g,'decision','approved'));
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(s->'people') x WHERE x->>'name'='Guest student' AND x->>'school'='Guest School') THEN RAISE EXCEPTION 'guest student not linked to school';END IF;
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(s->'people') x WHERE x->>'name'='School student' AND x->>'school'='School 3') THEN RAISE EXCEPTION 'school student not linked';END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(s->'facilitator_pool') x WHERE x->>'id' IN (g,'20000000-0000-0000-0000-000000000003')) THEN RAISE EXCEPTION 'students-only contact appears in facilitator pool';END IF;
 s:=public.gcc_v249_session_operations(o,'arrange',jsonb_build_object('revision',s->'revision','room_count',2));
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(s->'chart') x WHERE x->>'name'='Guest student' AND (x->>'room')::int BETWEEN 1 AND 2) THEN RAISE EXCEPTION 'guest student not arranged';END IF;
END $$;
RESET ROLE;
ROLLBACK;
