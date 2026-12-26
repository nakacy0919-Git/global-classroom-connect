\set ON_ERROR_STOP on
-- Disposable fixture only. Verify curated cards cannot bypass consent or verification.
BEGIN;
UPDATE public.teachers SET directory_visible=false,gcc_founder=false,volunteer_facilitator=false,volunteer_host=false;
UPDATE public.schools SET country_name=CASE WHEN country_code='JP' THEN 'Japan' ELSE 'Philippines' END;
UPDATE public.teachers SET directory_visible=true,gcc_founder=true WHERE id='20000000-0000-0000-0000-000000000001';
UPDATE public.teachers SET directory_visible=true WHERE id IN ('20000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000004');
INSERT INTO auth.users(id,email_confirmed_at)
 SELECT ('a2720000-0000-0000-0000-00000000000'||i)::uuid,now() FROM generate_series(5,9) i;
INSERT INTO public.profiles(id,role)
 SELECT ('a2720000-0000-0000-0000-00000000000'||i)::uuid,'teacher' FROM generate_series(5,9) i;
INSERT INTO public.teachers(id,school_id,auth_user_id,display_name,is_active,directory_visible)
 SELECT ('b2720000-0000-0000-0000-00000000000'||i)::uuid,
        CASE WHEN i=8 THEN '00000000-0000-0000-0000-000000000001' ELSE '00000000-0000-0000-0000-000000000002' END::uuid,
        ('a2720000-0000-0000-0000-00000000000'||i)::uuid,'Teacher '||i,true,i<>9
 FROM generate_series(5,9) i;
INSERT INTO gcc_ops_v248.gallery_display_priority(teacher_id,display_priority,cofounder)
 VALUES ('b2720000-0000-0000-0000-000000000005',1,true),
        ('20000000-0000-0000-0000-000000000003',2,true),
        ('20000000-0000-0000-0000-000000000002',3,true),
        ('b2720000-0000-0000-0000-000000000007',4,false),
        ('20000000-0000-0000-0000-000000000004',1,true),
        ('b2720000-0000-0000-0000-000000000009',1,true);
DO $$ BEGIN
 IF has_table_privilege('anon','gcc_ops_v248.gallery_display_priority','SELECT') OR
    has_table_privilege('authenticated','gcc_ops_v248.gallery_display_priority','SELECT') OR
    has_table_privilege('authenticated','gcc_ops_v248.gallery_display_priority','INSERT') OR
    has_table_privilege('authenticated','gcc_ops_v248.gallery_display_priority','UPDATE') OR
    has_function_privilege('anon','public.gcc_v122_volunteer_gallery()','EXECUTE') THEN
    RAISE EXCEPTION 'curation or gallery exposed'; END IF;
END $$;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','10000000-0000-0000-0000-000000000001',true);
DO $$ DECLARE people jsonb; names text[]; BEGIN
 people:=public.gcc_v122_volunteer_gallery();
 SELECT array_agg(p->>'name' ORDER BY n) INTO names
 FROM jsonb_array_elements(people) WITH ORDINALITY AS rows(p,n);
 IF names IS DISTINCT FROM ARRAY['Teacher 1','Teacher 5','Teacher 3','Teacher 2','Teacher 7','Teacher 6','Teacher 8'] THEN
   RAISE EXCEPTION 'unexpected curated sequence: %',names;
 END IF;
 IF (SELECT count(*) FROM jsonb_array_elements(people) p WHERE p->>'cofounder'='true')<>3
 OR NOT (people->0->>'founder')::boolean OR (people->0->>'cofounder')::boolean
 OR EXISTS(SELECT FROM jsonb_array_elements(people) p WHERE p?'teacher_id' OR p?'display_priority' OR p?'auth_user_id' OR p?'email') THEN
   RAISE EXCEPTION 'incorrect honorary badge or private fields';
 END IF;
END $$;
RESET ROLE;
ROLLBACK;
