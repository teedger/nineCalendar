// GET /og/YYYY-MM-DD.png -> the 1200x630 picture shown when someone shares 9calendar.date.
// The homepage points its og:image at today's file, so every day gets a fresh link preview.
import { ImageResponse } from 'workers-og';
import { countFor, fmt, ubWeather, nines } from '../../shared/nine.js';
import { weatherIcon, gerScene, snowLayer } from '../../shared/art.js';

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
  const hit = await cache.match(request);
  if (hit) return hit;

  const c = countFor(m[1]);
  const [T, w, F] = await Promise.all([nines(env, url.origin), ubWeather(env, { waitUntil }), fonts(env, url.origin)]);

  let kicker, big, title, saying, foot;
  if (c.on) {
    kicker = `DAY ${c.day} OF 81 · ${T[c.nine][0].toUpperCase()}`;
    big = String(c.nine);
    title = T[c.nine][1];
    saying = `“${T[c.nine][2]}.”`;
    foot = `${fmt(c.from)} – ${fmt(c.to)} · ${c.daysLeft} days of winter left`;
  } else {
    kicker = 'THE COUNT HAS NOT BEGUN';
    big = String(c.until);
    title = `${c.until} days to the First Nine`;
    saying = '“Traditional milk vodka will freeze.”';
    foot = `The count starts on ${fmt(c.start)}, the winter solstice`;
  }
  const temp = w ? `${w.temp < 0 ? '−' : ''}${Math.abs(w.temp)}` : '';

  const html = `
<div style="display:flex;width:1200px;height:630px;position:relative;background:linear-gradient(180deg,#a9c9e6 0%,#d7e6f2 55%,#f4f1ea 100%);font-family:'Old Standard';color:#1b1813">
  <img src="${snowLayer(1200, 630)}" width="1200" height="630" style="position:absolute;left:0;top:0"/>
  <div style="display:flex;position:absolute;left:0;bottom:0;width:1200px;height:70px;background:#fbf9f4;border-top:3px solid #1b1813"></div>
  <img src="${gerScene()}" width="420" height="225" style="position:absolute;right:36px;bottom:12px"/>
  <div style="display:flex;flex-direction:column;position:absolute;left:64px;top:46px;width:700px">
    <div style="display:flex;font-family:'Playfair';font-weight:900;font-size:30px;letter-spacing:1px">The Nine Calendar</div>
    <div style="display:flex;margin-top:30px;font-weight:700;font-size:24px;letter-spacing:3px;color:#2d5f93">${esc(kicker)}</div>
    <div style="display:flex;align-items:flex-end;margin-top:6px">
      <div style="display:flex;font-family:'Playfair';font-weight:900;font-size:170px;line-height:1;color:#2d5f93">${esc(big)}</div>
      <div style="display:flex;margin-left:24px;margin-bottom:22px;font-family:'Playfair';font-weight:900;font-size:62px;line-height:1.05;width:500px">${esc(title)}</div>
    </div>
    <div style="display:flex;margin-top:18px;font-family:'Playfair';font-style:italic;font-weight:700;font-size:34px;width:640px">${esc(saying)}</div>
    <div style="display:flex;margin-top:18px;font-size:24px;color:#3b362e">${esc(foot)}</div>
  </div>
  ${w ? `<div style="display:flex;align-items:center;position:absolute;right:52px;top:54px;background:#fbf9f4;border:3px solid #1b1813;border-radius:28px;padding:14px 26px 14px 16px">
    <img src="${weatherIcon(w.kind)}" width="96" height="102"/>
    <div style="display:flex;flex-direction:column;margin-left:10px">
      <div style="display:flex;align-items:flex-start;font-family:'Playfair';font-weight:900;font-size:58px;line-height:1">${esc(temp)}<span style="font-family:'Old Standard';font-weight:700;font-size:30px;margin-left:4px;margin-top:4px">°C</span></div>
      <div style="display:flex;font-size:20px;margin-top:4px">Ulaanbaatar · ${esc(w.desc)}</div>
    </div>
  </div>` : ''}
  <div style="display:flex;position:absolute;left:64px;bottom:20px;font-weight:700;font-size:26px">9calendar.date</div>
</div>`;

  const res = new ImageResponse(html, { width: 1200, height: 630, fonts: F });
  const out = new Response(res.body, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=1800' } });
  waitUntil(cache.put(request, out.clone()));
  return out;
}
