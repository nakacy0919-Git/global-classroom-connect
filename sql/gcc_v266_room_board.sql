-- One transaction for student and facilitator moves. The audited V249
-- operation remains responsible for authorization, revision locking, valid
-- members, complete student plans, fixed pairs and publication invariants.
BEGIN;
CREATE OR REPLACE FUNCTION public.gcc_v266_room_board(p_offer_id uuid,p_action text,p_data jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE s jsonb; auth_data jsonb;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Teacher sign-in required'; END IF;
 IF p_action IS DISTINCT FROM 'save_room_board' OR p_data IS NULL OR jsonb_typeof(p_data)<>'object'
 OR octet_length(p_data::text)>750000 OR jsonb_typeof(p_data->'plan') IS DISTINCT FROM 'array'
 OR jsonb_typeof(p_data->'facilitators') IS DISTINCT FROM 'array' THEN
  RAISE EXCEPTION 'Invalid room board'; END IF;
 auth_data:=jsonb_build_object('admin_mode',coalesce((p_data->>'admin_mode')::boolean,false));
 s:=public.gcc_v249_session_operations(p_offer_id,'read',auth_data);
 IF s->>'role' IS DISTINCT FROM 'host' THEN RAISE EXCEPTION 'Only the session host can arrange rooms'; END IF;
 IF coalesce((p_data->>'revision')::bigint,-1)<>coalesce((s->>'revision')::bigint,0) THEN
  RAISE EXCEPTION 'Session changed. Refresh before saving.'; END IF;
 s:=public.gcc_v249_session_operations(p_offer_id,'save_plan',
   auth_data||jsonb_build_object('revision',s->'revision','plan',p_data->'plan'));
 s:=public.gcc_v249_session_operations(p_offer_id,'save_facilitators',
   auth_data||jsonb_build_object('revision',s->'revision','facilitators',p_data->'facilitators'));
 RETURN s;
END $$;
REVOKE ALL ON FUNCTION public.gcc_v266_room_board(uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gcc_v266_room_board(uuid,text,jsonb) TO authenticated;
COMMIT;
