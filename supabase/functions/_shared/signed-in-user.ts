import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4'

/**
 * Whether a signed-in person sent this request. Checking that there is an
 * Authorization header isn't enough, and neither is verify_jwt: the app's
 * public anon key, which anyone can copy from the page, passes both.
 */
export async function isSignedIn(req: Request): Promise<boolean> {
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return false
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data, error } = await supabase.auth.getUser(token)
  return !error && !!data.user
}
