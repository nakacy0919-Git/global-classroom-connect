\set ON_ERROR_STOP on
BEGIN;
UPDATE public.exchange_availability SET session_details=jsonb_set(coalesce(session_details,'{}'),'{platform}','"zoom"') WHERE id='30000000-0000-0000-0000-000000000001';
DO $$ BEGIN
 IF NOT has_function_privilege('anon','public.gcc_v273_join_zoom(text)','EXECUTE') THEN RAISE EXCEPTION 'missing anonymous join grant'; END IF;
END $$;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',true);
DO $$
DECLARE o uuid:='30000000-0000-0000-0000-000000000001';s jsonb;
BEGIN
 s:=public.gcc_v249_session_operations(o,'read','{}');
 s:=public.gcc_v249_session_operations(o,'save_roster',jsonb_build_object('revision',s->'revision','finalized',true,'students','[{"name":"Student A"},{"name":"Student B"}]'::jsonb));
 s:=public.gcc_v249_session_operations(o,'arrange',jsonb_build_object('revision',s->'revision','room_count',2));
 s:=public.gcc_v249_session_operations(o,'save_zoom',jsonb_build_object('revision',s->'revision','zoom_url','https://us02web.zoom.us/j/12345?pwd=syntheticPass&omn=tracking'));
END $$;
RESET ROLE;
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claim.sub','',true);
DO $$ BEGIN
 IF public.gcc_v273_join_zoom('300000000000') IS DISTINCT FROM '{"available":false}'::jsonb THEN RAISE EXCEPTION 'unpublished Zoom exposed'; END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',true);
DO $$ DECLARE o uuid:='30000000-0000-0000-0000-000000000001'; s jsonb; BEGIN
 s:=public.gcc_v249_session_operations(o,'read','{}');
 PERFORM public.gcc_v249_session_operations(o,'publish',jsonb_build_object('revision',s->'revision','allow_partial',true));
END $$;
RESET ROLE;
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claim.sub','',true);
DO $$ DECLARE j jsonb; BEGIN
 j:=public.gcc_v273_join_zoom('300000000000');
 IF j IS DISTINCT FROM '{"available":true,"zoom_url":"https://us02web.zoom.us/j/12345?pwd=syntheticPass"}'::jsonb THEN RAISE EXCEPTION 'anonymous Zoom link rejected or leaked extra metadata'; END IF;
 IF public.gcc_v261_public_overview('300000000000',NULL,NULL)?'zoom_url' THEN RAISE EXCEPTION 'grouped overview leaks meeting URL'; END IF;
 BEGIN PERFORM public.gcc_v260_participant_overview('300000000000',NULL); RAISE EXCEPTION 'anonymous private access unexpectedly allowed';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Registered participant access required%' THEN RAISE; END IF; END;
END $$;
RESET ROLE;
UPDATE gcc_ops_v248.extras_v249 SET zoom_url='https://zoom.us/s/123?zak=syntheticHost' WHERE offer_id='30000000-0000-0000-0000-000000000001';
SET LOCAL ROLE anon;
DO $$ BEGIN IF public.gcc_v273_join_zoom('300000000000') IS DISTINCT FROM '{"available":false}'::jsonb THEN RAISE EXCEPTION 'host link exposed'; END IF; END $$;
RESET ROLE;
UPDATE gcc_ops_v248.extras_v249 SET zoom_url='https://zoom.us.evil.test/j/12345' WHERE offer_id='30000000-0000-0000-0000-000000000001';
SET LOCAL ROLE anon;
DO $$ BEGIN IF public.gcc_v273_join_zoom('300000000000') IS DISTINCT FROM '{"available":false}'::jsonb THEN RAISE EXCEPTION 'unsafe host exposed'; END IF; END $$;
RESET ROLE;
UPDATE gcc_ops_v248.extras_v249 SET zoom_url='https://zoom.us/j/12345' WHERE offer_id='30000000-0000-0000-0000-000000000001';
UPDATE gcc_ops_v248.workspace SET plan_signature='stale' WHERE offer_id='30000000-0000-0000-0000-000000000001';
SET LOCAL ROLE anon;
DO $$ BEGIN IF public.gcc_v273_join_zoom('300000000000') IS DISTINCT FROM '{"available":false}'::jsonb THEN RAISE EXCEPTION 'stale chart exposed Zoom'; END IF; END $$;
RESET ROLE;
UPDATE public.exchange_availability SET ends_at=now()-interval '1 minute' WHERE id='30000000-0000-0000-0000-000000000001';
SET LOCAL ROLE anon;
DO $$ BEGIN
 BEGIN PERFORM public.gcc_v273_join_zoom('300000000000'); RAISE EXCEPTION 'expired link accepted';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Session unavailable%' THEN RAISE; END IF; END;
END $$;
RESET ROLE;
ROLLBACK;
