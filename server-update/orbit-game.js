// Netlify Function: cloud save + leaderboard (Neon Postgres over HTTP)
// Environment variables:
//   DATABASE_URL    -> Neon connection string (postgresql://...)
//   ALLOWED_ORIGIN  -> (optional) game origin, default https://movo333.github.io

const PI_API = 'https://api.minepi.com/v2';
const { DATABASE_URL } = process.env;
// قائمة المصادر المسموحة (مفصولة بفاصلة). ALLOWED_ORIGIN في Netlify تُضاف إلى القائمة الافتراضية ولا تحلّ محلها.
const ALLOWED_ORIGINS = [
  'https://movo333.github.io',
  'https://supc-inc.supercowboy.workers.dev',
  ...(process.env.ALLOWED_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean),
];

const cors = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGINS[0],
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin',
};
const json = (code, body) => ({
  statusCode: code,
  headers: { 'Content-Type': 'application/json', ...cors },
  body: JSON.stringify(body),
});

// ── Neon SQL over HTTP (no npm packages needed) ──
async function sql(query, params = []) {
  const host = new URL(DATABASE_URL).hostname.replace('-pooler', '');
  const r = await fetch(`https://${host}/sql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': DATABASE_URL },
    body: JSON.stringify({ query, params }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Neon ${r.status}: ${String(data.message || '').slice(0, 200)}`);
  return data.rows || [];
}

// ── verify the player through Pi (never trust a uid sent by the client) ──
const tokenCache = new Map(); // token -> { user, exp }
async function verifyUser(accessToken) {
  if (!accessToken || typeof accessToken !== 'string') throw Object.assign(new Error('Missing token'), { code: 401 });
  const hit = tokenCache.get(accessToken);
  if (hit && hit.exp > Date.now()) return hit.user;
  const r = await fetch(`${PI_API}/me`, { headers: { Authorization: `Bearer ${accessToken}` } });
  if (!r.ok) throw Object.assign(new Error('Invalid token'), { code: 401 });
  const me = await r.json();
  if (!me.uid) throw Object.assign(new Error('Invalid user'), { code: 401 });
  const user = { uid: me.uid, username: me.username || '' };
  if (tokenCache.size > 500) tokenCache.clear();
  tokenCache.set(accessToken, { user, exp: Date.now() + 5 * 60 * 1000 });
  return user;
}

const clampInt = (v, min, max, def) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
};
const parseJsonb = (v) => {
  if (typeof v !== 'string') return v;
  try { return JSON.parse(v); } catch (e) { return null; }
};

let schemaReady = false;
async function ensureSchema() {
  if (schemaReady) return;
  await sql(`CREATE TABLE IF NOT EXISTS orbit_players (
    pi_uid text PRIMARY KEY, pi_username text, best int DEFAULT 0, coins int DEFAULT 0,
    own jsonb, skin text, up jsonb, updated_at timestamptz DEFAULT now())`);
  await sql('CREATE INDEX IF NOT EXISTS orbit_best_idx ON orbit_players (best DESC)');
  schemaReady = true;
}
const cleanOwn = (a) => Array.isArray(a) ? a.filter(x => typeof x === 'string' && x.length <= 20).slice(0, 20) : [];
const cleanUp = (u) => ({ shield: u && u.shield ? 1 : 0, life: u && u.life ? 1 : 0 });

exports.handler = async (event) => {
  const reqOrigin = (event.headers && (event.headers.origin || event.headers.Origin)) || '';
  cors['Access-Control-Allow-Origin'] = ALLOWED_ORIGINS.includes(reqOrigin) ? reqOrigin : ALLOWED_ORIGINS[0];
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: cors, body: '' };
  if (event.httpMethod !== 'POST') return json(200, { ok: true, fn: 'orbit-game', dbSet: !!DATABASE_URL });
  if (!DATABASE_URL) return json(500, { error: 'Server is not configured' });
  try {
    const b = JSON.parse(event.body || '{}');
    await ensureSchema();
    if (b.action === 'save') {
      const u = await verifyUser(b.accessToken);
      await sql(`INSERT INTO orbit_players (pi_uid, pi_username, best, coins, own, skin, up, updated_at)
        VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7::jsonb,now())
        ON CONFLICT (pi_uid) DO UPDATE SET pi_username=EXCLUDED.pi_username,
          best=GREATEST(orbit_players.best, EXCLUDED.best), coins=EXCLUDED.coins,
          own=EXCLUDED.own, skin=EXCLUDED.skin, up=EXCLUDED.up, updated_at=now()`,
        [u.uid, u.username, clampInt(b.best, 0, 10000000, 0), clampInt(b.coins, 0, 100000000, 0),
         JSON.stringify(cleanOwn(b.own)), String(b.skin || 'aqua').slice(0, 20), JSON.stringify(cleanUp(b.up))]);
      return json(200, { ok: true });
    }
    if (b.action === 'load') {
      const u = await verifyUser(b.accessToken);
      const r = await sql('SELECT best, coins, own, skin, up FROM orbit_players WHERE pi_uid=$1', [u.uid]);
      const p = r[0] ? { ...r[0], own: parseJsonb(r[0].own), up: parseJsonb(r[0].up) } : null;
      return json(200, { player: p });
    }
    if (b.action === 'leaderboard') {
      const rows = await sql('SELECT pi_username, best FROM orbit_players ORDER BY best DESC LIMIT 50');
      return json(200, { rows });
    }
    return json(400, { error: 'Unknown action' });
  } catch (e) {
    console.error('[orbit-game]', e.message);
    return json(e.code || 500, { error: e.code === 401 ? e.message : 'Server error' });
  }
};
