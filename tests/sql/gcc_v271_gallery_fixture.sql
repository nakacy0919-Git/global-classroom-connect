-- Synthetic test fields only; no change to production data.
ALTER TABLE public.teachers ADD COLUMN IF NOT EXISTS job_title text,
 ADD COLUMN IF NOT EXISTS bio text,
 ADD COLUMN IF NOT EXISTS photo_path text,
 ADD COLUMN IF NOT EXISTS directory_visible boolean NOT NULL DEFAULT false,
 ADD COLUMN IF NOT EXISTS gcc_founder boolean NOT NULL DEFAULT false,
 ADD COLUMN IF NOT EXISTS volunteer_facilitator boolean NOT NULL DEFAULT false,
 ADD COLUMN IF NOT EXISTS volunteer_host boolean NOT NULL DEFAULT false,
 ADD COLUMN IF NOT EXISTS website_url text,
 ADD COLUMN IF NOT EXISTS instagram_url text,
 ADD COLUMN IF NOT EXISTS facebook_url text;
ALTER TABLE public.schools ADD COLUMN IF NOT EXISTS city text,
 ADD COLUMN IF NOT EXISTS country_name text,
 ADD COLUMN IF NOT EXISTS school_level text;
