-- Test-only fields used by the real photo access policy.
ALTER TABLE public.teachers ADD COLUMN IF NOT EXISTS photo_path text;
ALTER TABLE public.teachers ADD COLUMN IF NOT EXISTS directory_visible boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION public.gcc_v116_can_read_photo(p_path text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $fn$
 SELECT COALESCE(auth.uid() IS NOT NULL AND (
   EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=auth.uid() AND p.role='host')
   OR EXISTS (SELECT 1 FROM public.teachers t WHERE t.auth_user_id=auth.uid()
      AND t.is_active AND t.photo_path=p_path)
   OR (EXISTS(SELECT 1 FROM public.teachers reader JOIN public.profiles pr ON reader.auth_user_id=pr.id
      WHERE reader.auth_user_id=auth.uid() AND reader.is_active AND pr.role='teacher')
     AND EXISTS(SELECT 1 FROM public.teachers subject WHERE subject.photo_path=p_path
      AND subject.directory_visible AND subject.is_active))
 ),false);
$fn$;
REVOKE ALL ON FUNCTION public.gcc_v116_can_read_photo(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gcc_v116_can_read_photo(text) TO authenticated;

