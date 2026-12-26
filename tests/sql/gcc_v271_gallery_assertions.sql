\set ON_ERROR_STOP on
BEGIN;
UPDATE public.teachers SET directory_visible=false,gcc_founder=false,volunteer_facilitator=false,volunteer_host=false;
UPDATE public.teachers SET directory_visible=true,gcc_founder=true,photo_path='founder.webp' WHERE id='20000000-0000-0000-0000-000000000001';
UPDATE public.teachers SET directory_visible=true,photo_path=NULL,bio=NULL,website_url=NULL WHERE id='20000000-0000-0000-0000-000000000002';
UPDATE public.teachers SET directory_visible=true WHERE id='20000000-0000-0000-0000-000000000004';
DO $$ BEGIN
 IF has_function_privilege('anon','public.gcc_v122_volunteer_gallery()','EXECUTE') THEN RAISE EXCEPTION 'anonymous gallery grant'; END IF;
 IF NOT has_function_privilege('authenticated','public.gcc_v122_volunteer_gallery()','EXECUTE') THEN RAISE EXCEPTION 'missing approved account RPC grant'; END IF;
END $$;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',true);
DO $$
DECLARE people jsonb;
BEGIN
 people:=public.gcc_v122_volunteer_gallery();
 IF jsonb_array_length(people)<>2 THEN RAISE EXCEPTION 'wrong gallery membership %',people; END IF;
 IF people->0->>'name' IS DISTINCT FROM 'Teacher 1' THEN RAISE EXCEPTION 'founder ordering'; END IF;
 IF NOT EXISTS(SELECT FROM jsonb_array_elements(people) p WHERE p->>'name'='Teacher 2' AND p->>'photo_path' IS NULL AND p->>'bio' IS NULL AND p->>'website' IS NULL AND p->>'facilitator'='false' AND p->>'gc_host'='false') THEN RAISE EXCEPTION 'incomplete regular teacher excluded'; END IF;
 IF EXISTS(SELECT FROM jsonb_array_elements(people) p WHERE p->>'name' IN ('Teacher 3','Teacher 4') OR p ? 'email' OR p ? 'auth_user_id' OR p ? 'volunteer_note') THEN RAISE EXCEPTION 'private/unverified person or field leaked'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000004',true);
DO $$ BEGIN
 BEGIN
  PERFORM public.gcc_v122_volunteer_gallery();
  RAISE EXCEPTION 'unconfirmed viewer accepted';
 EXCEPTION WHEN OTHERS THEN IF SQLERRM NOT LIKE 'Confirmed active teacher account required%' THEN RAISE; END IF; END;
END $$;
RESET ROLE;
ROLLBACK;
