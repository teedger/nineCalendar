// GET /api/today[?date=YYYY-MM-DD] -> the current nine and Ulaanbaatar weather, for the share card.
import { ubToday, countFor, fmt, ubWeather, nines } from '../../shared/nine.js';

export async function onRequestGet({ request, env, waitUntil }) {
  const url = new URL(request.url);
  const q = url.searchParams.get('date');
  const date = q && /^\d{4}-\d\d-\d\d$/.test(q) ? q : ubToday();
  const c = countFor(date);
  const [T, weather] = await Promise.all([nines(env, url.origin), ubWeather(env, { waitUntil })]);
  const body = { date, ...c, weather };
  if (c.on) {
    Object.assign(body, { label: T[c.nine][0], title: T[c.nine][1], saying: T[c.nine][2], mong: T[c.nine][3], range: `${fmt(c.from)} – ${fmt(c.to)}`, nextLabel: c.nine < 9 ? T[c.nine + 1][0] : null, nextDate: c.next ? fmt(c.next) : null });
  } else body.startDate = fmt(c.start);
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=600' } });
}
