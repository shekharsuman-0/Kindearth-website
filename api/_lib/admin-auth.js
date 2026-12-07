// Who may use the admin endpoints: someone signed in to KindEarth Admin with an account that is
// a platform admin. The website doesn't decide that itself: it asks KindEarth's Supabase, the same
// database the admin app signs in to, so there is one admin list for everything.
//
// Needs two settings on Vercel (Project > Settings > Environment Variables), both public values that
// the phone app already contains: SUPABASE_URL and SUPABASE_ANON_KEY. Never the service-role key.

// Where the admin app runs: the installed desktop app, and its development preview
const ADMIN_ORIGINS = ['app://admin', 'http://localhost:5173'];

async function verifySupabaseAdmin(authHeader, { fetchImpl = fetch, env = process.env } = {}) {
  const url = env.SUPABASE_URL;
  const key = env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    return { ok: false, status: 503, error: 'The website is not set up for KindEarth Admin yet: SUPABASE_URL and SUPABASE_ANON_KEY are missing on Vercel.' };
  }

  const match = /^Bearer\s+([\w-]+\.[\w-]+\.[\w-]+)$/.exec(typeof authHeader === 'string' ? authHeader.trim() : '');
  if (!match) return { ok: false, status: 401, error: 'Please sign in to KindEarth Admin.' };
  const headers = { apikey: key, Authorization: `Bearer ${match[1]}` };

  try {
    // 1. Is the sign-in real and current? (Supabase checks the token's signature and expiry.)
    const userRes = await fetchImpl(`${url}/auth/v1/user`, { headers, signal: AbortSignal.timeout(8000) });
    if (!userRes.ok) return { ok: false, status: 401, error: 'Your sign-in has expired. Sign out and in again.' };
    const user = await userRes.json();

    // 2. Is that account a platform admin? (Asked as that person, so only their own answer comes back.)
    const adminRes = await fetchImpl(`${url}/rest/v1/rpc/is_platform_admin`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(8000),
    });
    if (!adminRes.ok || (await adminRes.json()) !== true) {
      return { ok: false, status: 403, error: 'This account is not a KindEarth admin.' };
    }
    return { ok: true, userId: user.id };
  } catch (err) {
    console.error(err);
    return { ok: false, status: 502, error: 'Could not check your sign-in. Please try again.' };
  }
}

module.exports = { verifySupabaseAdmin, ADMIN_ORIGINS };
