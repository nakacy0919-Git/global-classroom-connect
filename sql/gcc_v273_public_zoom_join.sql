-- V27.3: the shared invitation link may open the published participant Zoom meeting.
-- Deliberately separate from private participant/roster APIs and public grouped overview.
BEGIN;
CREATE OR REPLACE FUNCTION public.gcc_v273_join_zoom(p_code text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $fn$
DECLARE
 info jsonb; a public.exchange_availability%ROWTYPE; w gcc_ops_v248.workspace%ROWTYPE;
 link text; base text; pwd text;
 unavailable jsonb:='{"available":false}'::jsonb;
BEGIN
 -- Reuse exact unambiguous short-code validation and expiration.
 info:=public.gcc_v257_invitation(p_code);
 SELECT * INTO a FROM public.exchange_availability WHERE id=(info->>'id')::uuid;
 IF NOT FOUND OR lower(coalesce(info->>'platform','zoom'))<>'zoom'
    OR lower(a.status::text) IN ('cancelled','canceled','deleted','archived','completed') THEN RETURN unavailable; END IF;
 SELECT * INTO w FROM gcc_ops_v248.workspace WHERE offer_id=a.id;
 IF NOT coalesce(w.published AND w.plan IS NOT NULL AND w.plan_signature=gcc_ops_v248.signature(a.id),false) THEN
  RETURN unavailable;
 END IF;
 SELECT btrim(zoom_url) INTO link FROM gcc_ops_v248.extras_v249 WHERE offer_id=a.id;
 IF link IS NULL OR char_length(link)>2000 THEN RETURN unavailable; END IF;
 base:=split_part(split_part(link,'?',1),'#',1);
 -- Participant join paths only: never a Zoom host/start URL or unrelated redirect.
 IF base !~* '^https://([a-z0-9-]+\.)*zoom\.us/(j/[0-9]+|my/[a-z0-9._-]+|wc/join/[0-9]+)/?$'
 OR link ~* '[?&](zak|tk|hostkey|host_key|start_url|token)=' THEN RETURN unavailable; END IF;
 -- Preserve only the participant passcode (never host tokens or tracking parameters).
 pwd:=substring(link FROM '[?&]pwd=([a-zA-Z0-9%._~+/=-]+)(&|#|$)');
 IF link ~ '[?&]pwd=' AND pwd IS NULL THEN RETURN unavailable; END IF;
 RETURN jsonb_build_object('available',true,'zoom_url',base||CASE WHEN pwd IS NULL THEN '' ELSE '?pwd='||pwd END);
END $fn$;
REVOKE ALL ON FUNCTION public.gcc_v273_join_zoom(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.gcc_v273_join_zoom(text) TO anon,authenticated;
COMMIT;
