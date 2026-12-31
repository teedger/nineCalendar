// Shared by the Pages Functions: which nine it is on a date, and Ulaanbaatar weather.
const DAY = 864e5;

// Today's date in Ulaanbaatar (UTC+8) as YYYY-MM-DD.
export function ubToday(now = Date.now()) {
  return new Date(now + 8 * 3600e3).toISOString().slice(0, 10);
}

// Where a date (YYYY-MM-DD) falls in the count. Day 1 is 22 December.
export function countFor(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const t = Date.UTC(y, m - 1, d);
  const sy = m === 12 && d >= 22 ? y : y - 1;
  const start = Date.UTC(sy, 11, 22);
  const idx = Math.round((t - start) / DAY);
  if (idx >= 0 && idx < 81) {
    const nine = Math.floor(idx / 9) + 1;
    const a = start + (nine - 1) * 9 * DAY;
    return { on: true, day: idx + 1, nine, inNine: (idx % 9) + 1, daysLeft: 80 - idx, from: a, to: a + 8 * DAY, next: nine < 9 ? a + 9 * DAY : null };
  }
  const next = Date.UTC(y, 11, 22);
  return { on: false, until: Math.round((next - t) / DAY), start: next };
}

const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmt = (ms) => { const d = new Date(ms); return `${d.getUTCDate()} ${M[d.getUTCMonth()]}`; };

// OpenWeather's condition codes (and Open-Meteo's WMO codes) folded into a few kinds we can draw.
const owKind = (id) => (id >= 200 && id < 600 ? 'rain' : id < 700 ? 'snow' : id < 800 ? 'fog' : id === 800 ? 'clear' : id <= 802 ? 'partly' : 'cloud');
const wmoKind = (c) => (c === 0 ? 'clear' : c <= 2 ? 'partly' : c === 3 ? 'cloud' : c <= 48 ? 'fog' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : 'rain');
const words = { clear: 'Clear sky', partly: 'Partly cloudy', cloud: 'Cloudy', fog: 'Haze', snow: 'Snow', rain: 'Rain' };

// Current Ulaanbaatar weather. Uses OpenWeather when the OPENWEATHER_KEY secret is set,
// otherwise Open-Meteo (free, no key). Cached for 20 minutes at the edge. Never throws.
export async function ubWeather(env, ctx) {
  const cache = caches.default;
  const key = new Request('https://9calendar.date/__weather-ub-v1');
  const hit = await cache.match(key).catch(() => null);
  if (hit) return hit.json().catch(() => null);
  let w = null;
  try {
    if (env.OPENWEATHER_KEY) {
      const r = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=47.9184&lon=106.9177&units=metric&appid=${env.OPENWEATHER_KEY}`);
      if (r.ok) {
        const j = await r.json();
        const kind = owKind(j.weather?.[0]?.id ?? 800);
        const desc = j.weather?.[0]?.description || words[kind];
        w = { temp: Math.round(j.main.temp), kind, desc: desc[0].toUpperCase() + desc.slice(1), source: 'OpenWeather' };
      }
    }
    if (!w) {
      const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=47.92&longitude=106.92&current=temperature_2m,weather_code&timezone=Asia%2FUlaanbaatar');
      if (r.ok) {
        const j = await r.json();
        const kind = wmoKind(j.current.weather_code);
        w = { temp: Math.round(j.current.temperature_2m), kind, desc: words[kind], source: 'Open-Meteo' };
      }
    }
  } catch (e) { /* weather is a bonus: the card works without it */ }
  if (w) {
    const res = new Response(JSON.stringify(w), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=1200' } });
    const p = cache.put(key, res).catch(() => 0);
    if (ctx?.waitUntil) ctx.waitUntil(p); else await p;
  }
  return w;
}

// Names and sayings come from the same file the page uses.
export async function nines(env, origin) {
  const r = await env.ASSETS.fetch(new Request(origin + '/nine-translation.json'));
  return r.json();
}
