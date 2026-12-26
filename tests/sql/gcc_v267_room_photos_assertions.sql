\set ON_ERROR_STOP on
BEGIN;
UPDATE public.teachers SET photo_path='host.webp' WHERE id='20000000-0000-0000-0000-000000000001';
UPDATE public.teachers SET photo_path='partner.webp',directory_visible=true WHERE id='20000000-0000-0000-0000-000000000002';
UPDATE public.teachers SET photo_path='unrelated.webp',directory_visible=true WHERE id='20000000-0000-0000-0000-000000000003';
DO $$ BEGIN
 IF has_function_privilege('anon','public.gcc_v267_room_photos(uuid,boolean)','EXECUTE') THEN RAISE EXCEPTION 'anonymous photos grant'; END IF;
END $$;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',true);
DO $$
DECLARE o uuid:='30000000-0000-0000-0000-000000000001'; s jsonb; photos jsonb; overview jsonb;
BEGIN
 s:=public.gcc_v249_session_operations(o,'read','{}');
 s:=public.gcc_v249_session_operations(o,'save_roster',jsonb_build_object('revision',s->'revision','finalized',true,'students','[{"name":"A"},{"name":"B"}]'::jsonb));
 s:=public.gcc_v249_session_operations(o,'arrange',jsonb_build_object('revision',s->'revision','room_count',2));
 s:=public.gcc_v249_session_operations(o,'save_zoom',jsonb_build_object('revision',s->'revision','zoom_url','https://zoom.us/j/12345'));
 s:=public.gcc_v249_session_operations(o,'save_facilitators',jsonb_build_object('revision',s->'revision','facilitators','[{"teacher_id":"20000000-0000-0000-0000-000000000001","room":1},{"teacher_id":"20000000-0000-0000-0000-000000000002","room":2}]'::jsonb));
 s:=public.gcc_v249_session_operations(o,'publish',jsonb_build_object('revision',s->'revision','allow_partial',true));
 photos:=public.gcc_v267_room_photos(o,false);
 IF photos->>'20000000-0000-0000-0000-000000000001' IS DISTINCT FROM 'host.webp' OR photos ? '20000000-0000-0000-0000-000000000003' THEN RAISE EXCEPTION 'host photo scope incorrect %',photos; END IF;
 overview:=public.gcc_v260_participant_overview(left(replace(o::text,'-',''),12),NULL);
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(overview->'facilitators') f WHERE f->>'photo_path'='host.webp') THEN RAISE EXCEPTION 'private overview photo missing'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000003',true);
DO $$ BEGIN
 BEGIN PERFORM public.gcc_v267_room_photos('30000000-0000-0000-0000-000000000001',false);
 RAISE EXCEPTION 'unrelated teacher accepted';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Session room access required%' THEN RAISE;END IF; END;
END $$;
RESET ROLE;
ROLLBACK;
