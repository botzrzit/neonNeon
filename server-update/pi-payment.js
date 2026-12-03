// Netlify Function: Pi Mainnet payments (approve / complete / cancel)
// Environment variables (Netlify > Site configuration > Environment variables):
//   PI_API_KEY      -> Server API Key of the Mainnet app (Pi Developer Portal)
//   ALLOWED_ORIGIN  -> (optional) game origin, default https://movo333.github.io

const PI_API = 'https://api.minepi.com/v2';
const { PI_API_KEY } = process.env;
// قائمة المصادر المسموحة (مفصولة بفاصلة). ALLOWED_ORIGIN في Netlify تُضاف إلى القائمة الافتراضية ولا تحلّ محلها.
const ALLOWED_ORIGINS = [
  'https://movo333.github.io',
  'https://supc-inc.supercowboy.workers.dev',
  ...(process.env.ALLOWED_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean),
];

// Prices must match buy('<id>', price) in index.html
const CATALOG = { coins: 0.2, hearts: 0.2, level: 0.2, world: 0.5, o_rainbow: 0.5, o_coins: 0.2, o_life: 0.3 };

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

async function pi(path, method = 'GET', body) {
  const r = await fetch(PI_API + path, {
    method,
    headers: { Authorization: `Key ${PI_API_KEY}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Pi API ${r.status}: ${JSON.stringify(data).slice(0, 200)}`);
  return data;
}

// Checks that the payment is for a known item at the exact price
function checkPayment(p) {
  const item = p && p.metadata && p.metadata.item;
  const price = CATALOG[item];
  if (price === undefined) return 'Unknown item';
  if (Math.abs(Number(p.amount) - price) > 1e-9) return 'Wrong amount';
  if (p.status && (p.status.cancelled || p.status.user_cancelled)) return 'Payment cancelled';
  return null;
}

exports.handler = async (event) => {
  // نردّ بنفس مصدر الطلب إن كان مسموحاً (حل مشكلة CORS بعد نقل اللعبة لنطاق جديد)
  const reqOrigin = (event.headers && (event.headers.origin || event.headers.Origin)) || '';
  cors['Access-Control-Allow-Origin'] = ALLOWED_ORIGINS.includes(reqOrigin) ? reqOrigin : ALLOWED_ORIGINS[0];
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: cors, body: '' };
  if (event.httpMethod === 'GET') return json(200, { ok: true, fn: 'pi-payment', keySet: !!PI_API_KEY, keyLength: (PI_API_KEY || '').length });
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!PI_API_KEY) return json(500, { error: 'Server is not configured' });

  try {
    const { action, paymentId, txid } = JSON.parse(event.body || '{}');
    if (!paymentId || typeof paymentId !== 'string' || !/^[\w-]{5,100}$/.test(paymentId))
      return json(400, { error: 'Invalid paymentId' });
    const id = encodeURIComponent(paymentId);

    if (action === 'approve') {
      const p = await pi(`/payments/${id}`);
      const bad = checkPayment(p);
      if (bad) return json(400, { error: bad });
      if (!(p.status && p.status.developer_approved)) await pi(`/payments/${id}/approve`, 'POST');
      return json(200, { ok: true });
    }

    if (action === 'complete') {
      if (!txid || typeof txid !== 'string') return json(400, { error: 'Missing txid' });
      const p = await pi(`/payments/${id}`);
      const bad = checkPayment(p);
      if (bad) return json(400, { error: bad });
      if (p.transaction && p.transaction.txid && p.transaction.txid !== txid)
        return json(400, { error: 'txid mismatch' });
      // already completed before: refuse so an old paymentId cannot be replayed for a new reward
      if (p.status && p.status.developer_completed) return json(409, { error: 'Already completed' });
      await pi(`/payments/${id}/complete`, 'POST', { txid });
      return json(200, { ok: true });
    }

    if (action === 'cancel') {
      try { await pi(`/payments/${id}/cancel`, 'POST'); } catch (e) { /* may already be closed */ }
      return json(200, { ok: true });
    }

    return json(400, { error: 'Unknown action' });
  } catch (e) {
    console.error('[pi-payment]', e.message);
    return json(500, { error: 'Server error' });
  }
};
