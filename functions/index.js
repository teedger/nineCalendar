// Cloudflare Pages Function for "/" only (every other path is served as a plain file).
// Visitors in Japan, or whose first browser language is Japanese, are sent to /ja/.
// The language links (/?lang=en, /?lang=ja) save the choice in a cookie for a year,
// and the saved choice always wins over the automatic guess.
import { ubToday, countFor } from '../shared/nine.js';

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
  // Point the link preview at today's picture (current nine + Ulaanbaatar weather).
  const img = `${url.origin}/og/${ubToday()}.png`;
  const swap = { element(el) { el.setAttribute('content', img); } };
  // Short link text: which nine and how many days are left, nothing more.
  const c = countFor(ubToday());
  const NAMES = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth'];
  const ogTitle = c.on ? `${NAMES[c.nine]} Nine · Day ${c.day} of 81` : `${c.until} days to the First Nine`;
  const ogDesc = c.on ? `${c.daysLeft} days of Mongolian winter left` : 'The Mongolian winter count';
  const set = (v) => ({ element(el) { el.setAttribute('content', v); } });
  const rewritten = new HTMLRewriter()
    .on('meta[property="og:title"]', set(ogTitle))
    .on('meta[property="og:description"]', set(ogDesc))
    .on('meta[property="og:image"]', swap)
    .on('meta[name="twitter:image"]', swap)
    .transform(res);
  const out = new Response(rewritten.body, rewritten);
  out.headers.append('Vary', 'Accept-Language, Cookie');
  out.headers.set('Cache-Control', 'public, max-age=600');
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
