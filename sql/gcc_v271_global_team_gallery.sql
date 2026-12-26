-- V27.1 — global team directory: include every verified teacher who has chosen
-- to share their profile with approved GCC teachers, regardless of optional fields
-- or volunteer roles. Do not update visibility, role, profile or storage records.
BEGIN;
CREATE OR REPLACE FUNCTION public.gcc_v122_volunteer_gallery()
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $fn$
DECLARE viewer uuid; people jsonb;
BEGIN
  viewer:=public.gcc_current_teacher_id();
  IF NOT gcc_ops_v248.active_teacher(viewer) THEN
    RAISE EXCEPTION 'Confirmed active teacher account required';
  END IF;
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'name',t.display_name,'title',t.job_title,'bio',t.bio,'photo_path',NULLIF(btrim(t.photo_path),''),
    'school',s.name,'city',s.city,'country',s.country_name,'country_code',s.country_code,
    'school_level',s.school_level,'founder',t.gcc_founder,
    'facilitator',t.volunteer_facilitator,'gc_host',t.volunteer_host,
    'website',t.website_url,'instagram',t.instagram_url,'facebook',t.facebook_url
  ) ORDER BY t.gcc_founder DESC,s.country_name,t.display_name),'[]'::jsonb)
  INTO people FROM public.teachers t JOIN public.schools s ON s.id=t.school_id
  WHERE t.is_active IS TRUE AND s.is_active IS TRUE AND t.directory_visible IS TRUE
    AND gcc_ops_v248.active_teacher(t.id);
  RETURN people;
END $fn$;
REVOKE ALL ON FUNCTION public.gcc_v122_volunteer_gallery() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gcc_v122_volunteer_gallery() TO authenticated;
COMMIT;
