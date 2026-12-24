// Cloudflare Pages Function for "/" only (every other path is served as a plain file).
// Visitors in Japan, or whose first browser language is Japanese, are sent to /ja/.
// The language links (/?lang=en, /?lang=ja) save the choice in a cookie for a year,
// and the saved choice always wins over the automatic guess.
const COOKIE = 'nc_lang';

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  const pick = url.searchParams.get('lang');
  if (pick === 'en' || pick === 'ja') {
    url.searchParams.delete('lang');
    return new Response(null, {
      status: 302,
      headers: {
        Location: (pick === 'ja' ? '/ja/' : '/') + url.search,
        'Set-Cookie': `${COOKIE}=${pick}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`,
        'Cache-Control': 'no-store',
      },
    });
  }

  const saved = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)nc_lang=(en|ja)\b/);
  const japanese = saved
    ? saved[1] === 'ja'
    : request.cf?.country === 'JP' || firstLanguage(request.headers.get('Accept-Language')) === 'ja';

  if (japanese) {
    return new Response(null, {
      status: 302,
      headers: { Location: '/ja/' + url.search, Vary: 'Accept-Language, Cookie', 'Cache-Control': 'no-store' },
    });
  }
  const res = await next();
  const out = new Response(res.body, res);
  out.headers.append('Vary', 'Accept-Language, Cookie');
  return out;
}

// The language the browser prefers most, e.g. "ja" for "ja-JP,ja;q=0.9,en;q=0.8".
function firstLanguage(header) {
  if (!header) return '';
  let best = '', bestQ = -1;
  for (const part of header.split(',')) {
    const [tag, ...params] = part.trim().split(';');
    let q = 1;
    for (const p of params) { const m = p.trim().match(/^q=([\d.]+)$/); if (m) q = parseFloat(m[1]); }
    if (tag && tag !== '*' && q > bestQ) { bestQ = q; best = tag.toLowerCase(); }
  }
  return best.split('-')[0];
}
