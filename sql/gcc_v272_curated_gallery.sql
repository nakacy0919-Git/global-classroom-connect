-- V27.2 — private, admin-curated display ordering and honorary co-founder badge.
-- No teacher/role/consent records are modified. A configured card must still pass V27.1 eligibility.
BEGIN;
CREATE TABLE IF NOT EXISTS gcc_ops_v248.gallery_display_priority (
  teacher_id uuid PRIMARY KEY REFERENCES public.teachers(id) ON DELETE CASCADE,
  display_priority smallint NOT NULL CHECK (display_priority > 0),
  cofounder boolean NOT NULL DEFAULT false
);
ALTER TABLE gcc_ops_v248.gallery_display_priority ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE gcc_ops_v248.gallery_display_priority FROM PUBLIC,anon,authenticated;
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
    'cofounder',COALESCE(g.cofounder,false),
    'facilitator',t.volunteer_facilitator,'gc_host',t.volunteer_host,
    'website',t.website_url,'instagram',t.instagram_url,'facebook',t.facebook_url
  ) ORDER BY CASE WHEN t.gcc_founder IS TRUE THEN 0 WHEN g.display_priority IS NOT NULL THEN 1
                      WHEN upper(s.country_code)='JP' THEN 3 ELSE 2 END,
             g.display_priority NULLS LAST,s.country_name,t.display_name,t.id),'[]'::jsonb)
  INTO people FROM public.teachers t JOIN public.schools s ON s.id=t.school_id
  LEFT JOIN gcc_ops_v248.gallery_display_priority g ON g.teacher_id=t.id
  WHERE t.is_active IS TRUE AND s.is_active IS TRUE AND t.directory_visible IS TRUE
    AND gcc_ops_v248.active_teacher(t.id);
  RETURN people;
END $fn$;
REVOKE ALL ON FUNCTION public.gcc_v122_volunteer_gallery() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gcc_v122_volunteer_gallery() TO authenticated;
COMMIT;
