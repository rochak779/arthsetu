-- Broker access tokens stay on the server. Row-level security already limits
-- people to their own row, but that row included the tokens, so any script
-- running in the page could read them. The app only needs to know whether a
-- broker is connected.
ALTER TABLE public.users
  ADD COLUMN kite_connected boolean GENERATED ALWAYS AS (kite_accesstoken IS NOT NULL) STORED,
  ADD COLUMN groww_connected boolean GENERATED ALWAYS AS (groww_accesstoken IS NOT NULL) STORED,
  ADD COLUMN upstox_connected boolean GENERATED ALWAYS AS (upstox_accesstoken IS NOT NULL) STORED;

-- Column grants: anything not listed here, including columns added later, is
-- invisible to the browser. Edge functions use the service role and are unaffected.
REVOKE ALL ON public.users FROM anon, authenticated;
GRANT SELECT (user_id, full_name, email, created_at, email_verifiedat, last_login_date,
              kite_connected, groww_connected, upstox_connected)
  ON public.users TO authenticated;
GRANT INSERT (user_id, full_name, email, created_at, email_verifiedat, last_login_date),
      UPDATE (user_id, full_name, email, created_at, email_verifiedat, last_login_date)
  ON public.users TO authenticated;
