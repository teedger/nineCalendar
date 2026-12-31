// GET /og/YYYY-MM-DD.png -> the 1200x630 picture shown when someone shares 9calendar.date.
// The homepage points its og:image at today's file, so every day gets a fresh link preview.
import { ImageResponse } from 'workers-og';
import { countFor, fmt, ubWeather, nines } from '../../shared/nine.js';
import { weatherIcon, snowLayer } from '../../shared/art.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let fontCache;
async function fonts(env, origin) {
  if (fontCache) return fontCache;
  const get = async (f) => (await env.ASSETS.fetch(new Request(`${origin}/fonts/og/${f}`))).arrayBuffer();
  const [p900, pi, o400, o700] = await Promise.all(['playfair-900.ttf', 'playfair-700-italic.ttf', 'old-standard-400.ttf', 'old-standard-700.ttf'].map(get));
  fontCache = [
    { name: 'Playfair', data: p900, weight: 900, style: 'normal' },
    { name: 'Playfair', data: pi, weight: 700, style: 'italic' },
    { name: 'Old Standard', data: o400, weight: 400, style: 'normal' },
    { name: 'Old Standard', data: o700, weight: 700, style: 'normal' },
  ];
  return fontCache;
}

export async function onRequestGet({ request, env, params, waitUntil }) {
  const url = new URL(request.url);
  const m = String(params.date).match(/^(\d{4}-\d\d-\d\d)\.png$/);
  if (!m) return new Response('Not found', { status: 404 });
  const cache = caches.default;
  const hit = await cache.match(request).catch(() => null);
  if (hit) return hit;

  const c = countFor(m[1]);
  const [T, w, F] = await Promise.all([nines(env, url.origin), ubWeather(env, { waitUntil }), fonts(env, url.origin)]);

  let kicker, big, title, saying, foot;
  if (c.on) {
    kicker = `DAY ${c.day} OF 81`;
    big = String(c.nine);
    title = T[c.nine][1];
    saying = `“${T[c.nine][2]}.”`;
    foot = `${c.daysLeft} days of winter left`;
  } else {
    kicker = 'THE COUNT HAS NOT BEGUN';
    big = String(c.until);
    title = `${c.until} days to the First Nine`;
    saying = '“Traditional milk vodka will freeze.”';
    foot = `Starts ${fmt(c.start)}`;
  }
  const temp = w ? `${w.temp < 0 ? '−' : ''}${Math.abs(w.temp)}` : '';

  // The nine's scene (pre-rendered by tools/render_share.js) sits in a frame on the right.
  const artRes = await env.ASSETS.fetch(new Request(`${url.origin}/og/art-${c.on ? c.nine : 1}.png`));
  const artB = new Uint8Array(await artRes.arrayBuffer()); let bin = '';
  for (let i = 0; i < artB.length; i += 32768) bin += String.fromCharCode.apply(null, artB.subarray(i, i + 32768));
  const art = 'data:image/png;base64,' + btoa(bin);
  const label = c.on ? T[c.nine][0] : 'The count starts soon';

  const html = `
<div style="display:flex;width:1200px;height:630px;position:relative;background:linear-gradient(180deg,#f2d4cc 0%,#e9dfe4 55%,#bcd3e4 100%);font-family:'Old Standard';color:#2a211c">
  <img src="${snowLayer(1200, 630)}" width="1200" height="630" style="position:absolute;left:0;top:0"/>
  <div style="display:flex;position:absolute;right:40px;top:40px;width:550px;height:550px;border:5px solid #2a211c;border-radius:36px;overflow:hidden;background:#fbf6ec">
    <img src="${art}" width="550" height="550"/>
  </div>
  <div style="display:flex;flex-direction:column;position:absolute;left:60px;top:48px;width:560px">
    <div style="display:flex;font-family:'Playfair';font-weight:900;font-size:32px;letter-spacing:1px">The Nine Calendar</div>
    <div style="display:flex;margin-top:40px;font-weight:700;font-size:24px;letter-spacing:4px;color:#2d5f93">${esc(kicker)}</div>
    <div style="display:flex;margin-top:10px;font-family:'Playfair';font-weight:900;font-size:66px;line-height:1.02">${esc(c.on ? label : title)}</div>
    <div style="display:flex;margin-top:8px;font-family:'Playfair';font-style:italic;font-weight:700;font-size:40px;color:#2d5f93">${esc(c.on ? title : '')}</div>
    <div style="display:flex;margin-top:18px;font-size:28px">${esc(foot)}</div>
    ${w ? `<div style="display:flex;align-items:center;margin-top:26px;background:#fbf6ec;border:3px solid #2a211c;border-radius:40px;padding:6px 22px 6px 10px;width:360px">
      <img src="${weatherIcon(w.kind)}" width="64" height="68"/>
      <div style="display:flex;align-items:flex-start;margin-left:8px;font-family:'Playfair';font-weight:900;font-size:44px;line-height:1">${esc(temp)}<span style="font-family:'Old Standard';font-weight:700;font-size:24px;margin-left:3px">°C</span></div>
      <div style="display:flex;margin-left:12px;font-size:20px">Ulaanbaatar</div>
    </div>` : ''}
  </div>
  <div style="display:flex;position:absolute;left:60px;bottom:34px;background:#2d5f93;color:#fbf6ec;border-radius:40px;padding:8px 26px;font-family:'Playfair';font-weight:900;font-size:30px">9calendar.date</div>
</div>`;

  const res = new ImageResponse(html, { width: 1200, height: 630, fonts: F });
  const out = new Response(res.body, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=1800' } });
  waitUntil(cache.put(request, out.clone()).catch(() => 0));
  return out;
}
