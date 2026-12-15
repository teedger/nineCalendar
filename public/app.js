// Nine Calendar · date logic, scroll story and the 3D snow-particle scene (plain WebGL, no libraries)
{
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTH = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const WD = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const ORD = ['First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth'];
const SHORT = ['Ice','Frost','Cold','Deep','Thaw','Roads','Melt','Mud','Warmth'];

/* ---------------- Dates ---------------- */
// Test any day with ?date=2027-01-15 or #date-2027-01-15
function getToday() {
  const m = location.search.match(/date=(\d{4})-(\d{2})-(\d{2})/) || location.hash.match(/date-(\d{4})-(\d{2})-(\d{2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const diff = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
const fmt = d => `${d.getDate()} ${MON[d.getMonth()]}`;
const fmtLong = d => `${d.getDate()} ${MONTH[d.getMonth()]}`;

function countStatus(t) {
  let start = new Date(t.getFullYear(), 11, 22);
  if (t < start) start = new Date(t.getFullYear() - 1, 11, 22);
  const d = diff(start, t);
  if (d < 81) return { during: true, start, day: d + 1, nine: Math.floor(d / 9) + 1, dayInNine: d % 9 + 1 };
  const next = new Date(t.getFullYear(), 11, 22);
  return { during: false, start: next, until: diff(t, next), lastEnd: addDays(start, 80) };
}

const today = getToday();
const st = countStatus(today);
const season = st.start; // the count shown on the page: the current one, or the next one

/* ---------------- Text from nine-translation.json (the cards' source of truth) ---------------- */
function applyNames(data) {
  for (const k in data) {
    const [label, title, context, script] = data[k];
    for (const root of $$(`[data-nine="${k}"]`)) {
      const set = (f, v) => root.querySelectorAll(`[data-f="${f}"]`).forEach(el => { el.textContent = v; });
      set('label', label); set('title', title); set('context', context); set('script', script);
    }
  }
}
fetch('nine-translation.json').then(r => r.ok ? r.json() : null).then(d => d && applyNames(d)).catch(() => {});

/* ---------------- Fill dates and today's status ---------------- */
function fillDates() {
  for (let i = 1; i <= 9; i++) {
    const a = addDays(season, (i - 1) * 9), b = addDays(season, i * 9 - 1);
    const sec = $(`#nine-${i}`), card = $(`.nine-card[data-nine="${i}"]`);
    sec.querySelector('.range').textContent = `${fmt(a)} – ${fmt(b)}`;
    card.querySelector('.nine-dates').textContent = `${fmt(a)} – ${fmt(b)}`;
    const now = st.during && st.nine === i, past = st.during && i < st.nine;
    sec.classList.toggle('is-now', now);
    card.classList.toggle('is-now', now);
    card.classList.toggle('is-past', past);
  }
  const end = addDays(season, 80);
  $('.hero .meta').textContent = `81 days · ${fmt(season)} ${season.getFullYear()} to ${fmt(end)} ${end.getFullYear()} · nine periods of nine days`;

  const title = $('#today-title'), sub = $('#today-sub'), facts = $('#today-facts');
  $('#today-date').textContent = `${WD[today.getDay()]}, ${fmtLong(today)} ${today.getFullYear()}`;
  let rows = [];
  if (st.during) {
    const name = $(`#nine-${st.nine} h2`).textContent;
    const left = 9 - st.dayInNine, toEnd = 81 - st.day;
    $('#hero-status').textContent = `Today is day ${st.day} of 81 · ${ORD[st.nine - 1]} Nine`;
    title.innerHTML = '<span class="w"></span><span class="c"></span>';
    title.querySelector('.w').textContent = `Day ${st.day} of 81`;
    title.querySelector('.c').textContent = `${ORD[st.nine - 1]} Nine`;
    sub.textContent = `${name}, day ${st.dayInNine} of 9. ${left ? `${left} more day${left > 1 ? 's' : ''} in this nine` : 'Last day of this nine'}${toEnd ? `, and ${toEnd} until the count ends on ${fmtLong(end)}.` : '. The count ends today: spring by the calendar.'}`;
    rows = [['Current nine', `${ORD[st.nine - 1]} Nine`, true], ['Day in this nine', `${st.dayInNine} of 9`], ['Days counted', `${st.day} of 81`], ['Count ends', fmtLong(end)]];
  } else {
    const u = st.until;
    $('#hero-status').textContent = u === 1 ? 'The count begins tomorrow' : `The count begins in ${u} days`;
    title.innerHTML = '<span class="w"></span><span class="c"></span>';
    title.querySelector('.w').textContent = u === 1 ? '1 day' : `${u} days`;
    title.querySelector('.c').textContent = 'until the first nine';
    const isDec = today.getMonth() === 11;
    sub.textContent = isDec
      ? `The nine nines begin on ${WD[season.getDay()]}, ${fmtLong(season)}, at the winter solstice. Wrap up: the first nine is when milk vodka freezes.`
      : `The last count ended on ${fmtLong(st.lastEnd)}. The next one begins on ${fmtLong(season)} ${season.getFullYear()}, at the winter solstice.`;
    rows = [['First nine starts', `${fmtLong(season)}`, true], ['Days to go', `${u}`], ['Count ends', `${fmtLong(end)} ${end.getFullYear()}`], ['Length', '81 days']];
  }
  facts.innerHTML = rows.map(() => '<div><dt></dt><dd></dd></div>').join('');
  [...facts.children].forEach((el, i) => {
    el.querySelector('dt').textContent = rows[i][0];
    const dd = el.querySelector('dd'); dd.textContent = rows[i][1]; if (rows[i][2]) dd.className = 'red';
  });
  $('#footer-date').textContent = `${WD[today.getDay()]}, ${MONTH[today.getMonth()]} ${today.getDate()}, ${today.getFullYear()}`;
}
fillDates();
if (!st.during) $('.hl-today').textContent = 'When the count is running, today’s column turns brown.';

/* ---------------- Dock: 81-day scrubber shaped like the cold curve ---------------- */
const cold = d => { // 1..81 → 0..1, coldest around day 27
  const x = (d - 27) / (d < 27 ? 26 : 40);
  return Math.max(0.12, Math.exp(-x * x * 1.6));
};
const ticksEl = $('#ticks');
ticksEl.innerHTML = Array.from({ length: 9 }, (_, g) =>
  `<button class="grp" type="button" data-g="${g + 1}" aria-label="${ORD[g]} Nine"><span class="bars">${
    Array.from({ length: 9 }, (_, k) => { const d = g * 9 + k + 1; return `<i style="--h:${Math.round(18 + 82 * cold(d))}%" data-d="${d}"></i>`; }).join('')
  }</span><span class="gl">${g + 1} · ${SHORT[g]}</span><span class="gs">${g + 1}</span></button>`).join('');
const bars = $$('#ticks i');
if (st.during) bars[st.day - 1].classList.add('today');
ticksEl.addEventListener('click', e => {
  const g = e.target.closest('.grp'); if (!g) return;
  $(`#nine-${g.dataset.g}`).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
});

/* ---------------- Scroll story ---------------- */
const sections = $$('[data-scene]');
const capEl = $('#cap');
let active = null, fill = -1;
function setCaption(s) {
  const m = s.match(/^(.*?)\[(.*)\](.*)$/);
  capEl.textContent = '';
  if (!m) { capEl.textContent = s; return; }
  capEl.append(m[1]);
  const mk = document.createElement('mark'); mk.textContent = m[2]; capEl.append(mk);
  capEl.append(m[3]);
}
function onScroll() {
  const mid = innerHeight * 0.5;
  let cur = sections[0];
  for (const s of sections) if (s.getBoundingClientRect().top <= mid) cur = s;
  if (cur !== active) {
    active = cur;
    if (cur.dataset.cap) setCaption(cur.dataset.cap);
    scene && scene.show(cur.dataset.scene, cur);
    $$('.grp').forEach(g => g.classList.toggle('cur', cur.dataset.nine === g.dataset.g));
  }
  // days filled on the scrubber
  let f = 0;
  const p1 = $('#nine-1').getBoundingClientRect().top;
  if (p1 <= mid) {
    f = 81;
    for (let i = 1; i <= 9; i++) {
      const r = $(`#nine-${i}`).getBoundingClientRect();
      if (r.bottom > mid) { f = (i - 1) * 9 + Math.max(0, Math.min(9, Math.ceil((mid - r.top) / r.height * 9))); break; }
    }
  }
  if (f !== fill) { fill = f; bars.forEach((b, i) => b.classList.toggle('on', i < f)); }
}

/* ---------------- 3D scene ---------------- */
const scene = (() => {
  const cv = $('#scene');
  const gl = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false });
  if (!gl) { document.documentElement.classList.add('no3d'); return null; }
  const small = innerWidth < 820;
  const N = small ? 4200 : 7400, SN = small ? 520 : 1100;
  const R = Math.random, PI = Math.PI;

  /* palette from CSS, so dark mode just works */
  const KEYS = ['--blue', '--bark', '--red', '--gold', '--brown', '--green', '--ice'];
  let pal = [];
  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    pal = KEYS.map(k => {
      const c = document.createElement('canvas').getContext('2d');
      c.fillStyle = cs.getPropertyValue(k).trim() || '#000'; c.fillRect(0, 0, 1, 1);
      const d = c.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255];
    });
  }
  readPalette();

  /* ---- point samplers: each returns one [x, y, z, colourKey] ---- */
  function textSampler(str, family, weight, stretch, depth = 0.22, key = 0) {
    const W = 360, H = 360, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    let size = 300;
    const setFont = () => { x.font = `${weight} ${size}px ${family}`; if (stretch && 'fontStretch' in x) x.fontStretch = stretch; };
    setFont();
    const w = x.measureText(str).width;
    if (w > W * 0.92) { size = size * W * 0.92 / w; setFont(); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000';
    x.fillText(str, W / 2, H / 2 + size * 0.04);
    const img = x.getImageData(0, 0, W, H).data, px = [];
    for (let i = 0; i < W * H; i++) if (img[i * 4 + 3] > 140) px.push(i);
    if (!px.length) px.push((H / 2) * W + W / 2);
    return () => {
      const i = px[(R() * px.length) | 0];
      return [((i % W) + R() - W / 2) / (W / 2) * 1.05, -(((i / W) | 0) + R() - H / 2) / (H / 2) * 1.05, (R() - 0.5) * depth, key];
    };
  }
  function lathe(profile, key, noise = 0.008) {
    const seg = []; let tot = 0;
    for (let i = 1; i < profile.length; i++) {
      const [r0, y0] = profile[i - 1], [r1, y1] = profile[i];
      const l = Math.hypot(r1 - r0, y1 - y0) * (0.4 + (r0 + r1)); tot += l; seg.push([tot, r0, y0, r1, y1]);
    }
    return () => {
      const t = R() * tot; const s = seg.find(q => q[0] >= t) || seg[seg.length - 1];
      const u = R(), r = s[1] + (s[3] - s[1]) * u + (R() - 0.5) * noise, y = s[2] + (s[4] - s[2]) * u, a = R() * PI * 2;
      return [Math.cos(a) * r, y, Math.sin(a) * r, typeof key === 'function' ? key(y) : key];
    };
  }
  function tube(curve, rad, key) {
    return () => {
      const t = R(), [x, y, z] = curve(t), r = rad(t), a = R() * PI * 2, b = R() * PI * 2;
      return [x + Math.cos(a) * r * Math.cos(b), y + Math.sin(a) * r, z + Math.cos(a) * r * Math.sin(b), typeof key === 'function' ? key(t) : key];
    };
  }
  function sphere(r, cx, cy, cz, key, sx = 1, sy = 1, sz = 1) {
    return () => {
      const u = R() * 2 - 1, a = R() * PI * 2, s = Math.sqrt(1 - u * u);
      return [cx + s * Math.cos(a) * r * sx, cy + u * r * sy, cz + s * Math.sin(a) * r * sz, key];
    };
  }
  const line = (a, b, key, j = 0.012) => () => { const t = R(); return [a[0] + (b[0] - a[0]) * t + (R() - .5) * j, a[1] + (b[1] - a[1]) * t + (R() - .5) * j, a[2] + (b[2] - a[2]) * t + (R() - .5) * j, key]; };
  const pick = arr => () => arr[(R() * arr.length) | 0]();
  const specks = (sx, sy, sz, key, cy = 0) => () => [(R() - .5) * sx, cy + (R() - .5) * sy, (R() - .5) * sz, key];

  /* ---- shapes: lists of [weight, sampler] ---- */
  const SH = {};
  SH.nine = () => [[0.9, textSampler('9', '"TikTok Sans", "Arial Black", sans-serif', 900, 'expanded', 0.3, 0)], [0.1, specks(2.6, 2.4, 1.2, 6)]];

  SH.ger = (warm = false) => {
    const wall = () => { // lattice wall (khana)
      const a = R() * PI * 2, y = -0.55 + R() * 0.55;
      let r = 0.72;
      const u = a * 0.72 * 7, v = y * 7;
      const onLattice = Math.abs(((u + v) % 1 + 1) % 1 - 0.5) < 0.08 || Math.abs(((u - v) % 1 + 1) % 1 - 0.5) < 0.08;
      if (!onLattice && R() < 0.6) r += 0.03;
      return [Math.cos(a) * r, y, Math.sin(a) * r, onLattice ? 0 : 6];
    };
    const roof = () => { const t = R(), a = R() * PI * 2, r = 0.78 - t * 0.64, y = t * 0.36; const pole = Math.abs(((a / (PI * 2) * 36) % 1) - 0.5) < 0.1; return [Math.cos(a) * r, y + (pole ? 0.01 : 0), Math.sin(a) * r, pole ? 1 : 0]; };
    const crown = tube(t => [Math.cos(t * PI * 2) * 0.14, 0.37, Math.sin(t * PI * 2) * 0.14], () => 0.02, 1);
    const door = () => { const a = PI / 2 + (R() - 0.5) * 0.36, y = -0.55 + R() * 0.38; return [Math.cos(a) * 0.735, y, Math.sin(a) * 0.735, warm ? 3 : 2]; };
    const ground = () => { const a = R() * PI * 2, r = 0.7 + Math.sqrt(R()) * 0.55; return [Math.cos(a) * r, -0.56 - R() * 0.03, Math.sin(a) * r, 6]; };
    const pipe = line([0.26, 0.2, -0.05], [0.26, 0.62, -0.05], 1, 0.03);
    const smoke = () => { const t = R(); return [0.26 + Math.sin(t * 7) * 0.05 * t + t * 0.18 + (R() - .5) * 0.07 * (1 + t), 0.64 + t * 0.42, -0.05 + (R() - .5) * 0.07 * (1 + t), 6]; };
    if (warm) { // lamplight spilling from the door onto the snow, and a few stars
      const glow = () => { const a = PI / 2 + (R() - 0.5) * 0.5, r = 0.76 + R() * R() * 0.55; return [Math.cos(a) * r + (R() - .5) * 0.12 * (r - 0.7), -0.555, Math.sin(a) * r, 3]; };
      const stars = () => [(R() - .5) * 2.6, 0.55 + R() * 0.7, -0.4 - R() * 0.6, 3];
      return [[0.27, wall], [0.25, roof], [0.03, crown], [0.07, door], [0.17, ground], [0.07, glow], [0.03, pipe], [0.07, smoke], [0.04, stars]];
    }
    return [[0.3, wall], [0.27, roof], [0.03, crown], [0.07, door], [0.22, ground], [0.03, pipe], [0.08, smoke]];
  };
  SH.story = () => SH.ger(true);

  SH.grid = () => {
    const day = st.during ? st.day : 0;
    const cell = () => {
      const row = (R() * 9) | 0, col = (R() * 9) | 0, d = row * 9 + col + 1;
      const h = 0.05 + cold(d) * 0.55 * (d === day ? 1.25 : 1);
      const cx = (col - 4) * 0.21, cz = (row - 4) * 0.21, w = 0.055;
      let x, y, z; const f = R(), cr = (R() * 4) | 0, sx = cr & 1 ? w : -w, sz = cr & 2 ? w : -w;
      if (f < 0.4) { x = cx + sx; z = cz + sz; y = R() * h; }                       // vertical edges
      else if (f < 0.7) { const u = (R() - .5) * 2 * w; y = h; if (R() < .5) { x = cx + u; z = cz + sz; } else { x = cx + sx; z = cz + u; } } // top outline
      else { x = cx + (R() - .5) * 2 * w; z = cz + (R() - .5) * 2 * w; y = h; }     // top face
      const key = d === day ? 2 : (day && d < day) ? 0 : 6;
      return [x, y - 0.3, z, key];
    };
    return [[0.9, cell], [0.1, specks(2.6, 0.02, 2.6, 6, -0.31)]];
  };

  const bottleProfile = [[0, -0.72], [0.31, -0.72], [0.35, -0.66], [0.35, 0.02], [0.3, 0.18], [0.13, 0.3], [0.11, 0.56], [0.135, 0.6], [0.135, 0.7], [0, 0.7]];
  SH.bottle = () => [
    [0.6, lathe(bottleProfile, 0)],
    [0.18, () => { const a = R() * PI * 2, r = Math.sqrt(R()) * 0.31, y = -0.7 + R() * 0.66; return [Math.cos(a) * r, y, Math.sin(a) * r, 6]; }],
    [0.12, () => { const a = R() * PI * 2, r = 0.42 + R() * 0.5, y = -0.72 + R() * 1.5; return [Math.cos(a) * r, y, Math.sin(a) * r, 6]; }],
    [0.1, () => { const a = R() * PI * 2, r = Math.sqrt(R()) * 1.1; return [Math.cos(a) * r, -0.74, Math.sin(a) * r, 6]; }],
  ];

  SH.flake = () => {
    const parts = [];
    for (let k = 0; k < 6; k++) {
      const a = k * PI / 3, d = [Math.cos(a), Math.sin(a)];
      parts.push(line([0, 0, 0], [d[0] * 0.95, d[1] * 0.95, 0], 0, 0.035));
      for (const [at, len] of [[0.38, 0.3], [0.62, 0.22], [0.82, 0.12]]) for (const s of [-1, 1]) {
        const b = a + s * PI / 3, o = [d[0] * at, d[1] * at, 0];
        parts.push(line(o, [o[0] + Math.cos(b) * len, o[1] + Math.sin(b) * len, 0], 0, 0.03));
      }
    }
    const hex = () => { const k = (R() * 6) | 0, t = R(), a0 = k * PI / 3, a1 = a0 + PI / 3; return [(Math.cos(a0) * (1 - t) + Math.cos(a1) * t) * 0.22, (Math.sin(a0) * (1 - t) + Math.sin(a1) * t) * 0.22, (R() - .5) * 0.04, 1]; };
    return [[0.8, pick(parts)], [0.06, hex], [0.14, specks(2.4, 2.2, 1.2, 6)]];
  };

  function horns(big) {
    const L = big ? 0.84 : 0.7, rise = big ? 0.5 : 0.32, th = big ? 0.085 : 0.065;
    const horn = s => tube(t => [s * (0.24 + t * L), 0.2 + Math.sin(t * PI * 0.85) * rise - t * t * 0.05, -0.05 + Math.sin(t * PI) * 0.18 + t * 0.12], t => th * (1 - t * 0.85) + 0.008, t => t > (big ? 0.55 : 0.75) ? 6 : 0);
    const head = sphere(0.3, 0, 0.02, 0, 1, 1, 1.25, 0.9);
    const muzzle = sphere(0.2, 0, -0.32, 0.1, 1, 1.05, 0.8, 0.95);
    const ear = s => sphere(0.09, s * 0.34, 0.08, -0.02, 1, 1.4, 0.6, 0.6);
    const parts = [[0.2, horn(1)], [0.2, horn(-1)], [0.24, head], [0.12, muzzle], [0.03, ear(1)], [0.03, ear(-1)], [0.08, specks(2.6, 2.2, 1.2, 6)]];
    if (big) { // icicles hanging from the horns
      const ic = [];
      for (let k = 0; k < 14; k++) {
        const s = k % 2 ? 1 : -1, t = 0.35 + (k >> 1) / 7 * 0.6, x = s * (0.24 + t * L), y = 0.2 + Math.sin(t * PI * 0.85) * rise - t * t * 0.05 - th * (1 - t * .85), z = -0.05 + Math.sin(t * PI) * 0.18 + t * 0.12;
        ic.push(line([x, y, z], [x, y - 0.08 - R() * 0.14, z], 6, 0.01));
      }
      parts.push([0.1, pick(ic)]);
    }
    return parts;
  }
  SH.horns3 = () => horns(false);
  SH.horns4 = () => horns(true);

  SH.bowl = () => [
    [0.42, lathe([[0, -0.42], [0.22, -0.42], [0.26, -0.36], [0.52, -0.14], [0.68, 0.08], [0.7, 0.1]], 0)],
    [0.14, () => { const a = R() * PI * 2, r = 0.55 + Math.sqrt(R()) * 0.45; return [Math.cos(a) * r, -0.44, Math.sin(a) * r, 0]; }],
    [0.3, () => { const a = R() * PI * 2, rr = Math.sqrt(R()), r = rr * 0.6; return [Math.cos(a) * r, 0.06 + 0.26 * (1 - rr * rr) * (0.6 + R() * 0.4), Math.sin(a) * r, 3]; }],
    [0.14, () => { const k = (R() * 3) | 0, t = R(); return [(k - 1) * 0.22 + Math.sin(t * 9 + k) * 0.06, 0.36 + t * 0.75, (R() - .5) * 0.04, 6]; }],
  ];

  SH.road = () => {
    const H = (x, z) => -0.3 + 0.07 * Math.sin(x * 2.3 + 1) * Math.cos(z * 1.7) + 0.04 * Math.sin(z * 4.1);
    const rx = z => 0.42 * Math.sin(z * 2.1) + 0.1 * z;
    return [
      [0.48, () => { const x = (R() - .5) * 2.8, z = (R() - .5) * 2.8; return [x, H(x, z) + R() * 0.02, z, 6]; }],
      [0.38, () => { const z = (R() - .5) * 2.8, x = rx(z) + (R() - .5) * 0.22; return [x, H(x, z) - 0.015, z, 1]; }],
      [0.14, () => { const z = (R() - .5) * 2.8, s = R() < .5 ? -1 : 1, x = rx(z) + s * 0.13; return [x, H(x, z) + 0.01, z, 0]; }],
    ];
  };

  SH.hills = () => {
    const H = (x, z) => -0.45 + 0.75 * Math.exp(-((x + 0.35) ** 2 + (z + 0.1) ** 2) * 3) + 0.5 * Math.exp(-((x - 0.55) ** 2 + (z - 0.25) ** 2) * 4) + 0.35 * Math.exp(-((x - 0.1) ** 2 + (z + 0.85) ** 2) * 5);
    return [[1, () => {
      const x = (R() - .5) * 2.8, z = (R() - .5) * 2.8, y = H(x, z);
      const bare = y + 0.09 * Math.sin(x * 9) * Math.cos(z * 11) > -0.05;
      return [x, y, z, bare ? 4 : 0];
    }]];
  };

  SH.mud = () => {
    const prints = [];
    for (let k = 0; k < 9; k++) {
      const z = -1.1 + k * 0.27, x = (k % 2 ? 0.12 : -0.12) + Math.sin(z * 1.3) * 0.2;
      prints.push(() => { // sole + heel
        const heel = R() < 0.35, a = R() * PI * 2, r = Math.sqrt(R());
        const cz = heel ? z + 0.07 : z - 0.04, rx = heel ? 0.042 : 0.052, rz = heel ? 0.05 : 0.085;
        return [x + Math.cos(a) * r * rx, -0.33 - 0.02, cz + Math.sin(a) * r * rz, 1];
      });
    }
    return [
      [0.42, () => { const x = (R() - .5) * 2.8, z = (R() - .5) * 2.8; return [x, -0.3 + 0.03 * Math.sin(x * 5) * Math.cos(z * 4), z, 4]; }],
      [0.18, () => { const k = (R() * 7) | 0, cx = Math.sin(k * 7.1) * 1.1, cz = Math.cos(k * 3.3) * 1.1, a = R() * PI * 2, r = Math.sqrt(R()) * (0.18 + (k % 3) * 0.06); return [cx + Math.cos(a) * r, -0.27, cz + Math.sin(a) * r, 0]; }],
      [0.4, pick(prints)],
    ];
  };

  SH.sun = () => {
    const rays = [];
    for (let k = 0; k < 16; k++) { const a = k * PI / 8; rays.push(line([Math.cos(a) * 0.52, 0.3 + Math.sin(a) * 0.52, 0], [Math.cos(a) * (k % 2 ? 0.72 : 0.86), 0.3 + Math.sin(a) * (k % 2 ? 0.72 : 0.86), 0], 3, 0.025)); }
    const sprouts = [];
    for (let k = 0; k < 13; k++) {
      const x = (k - 6) * 0.17 + Math.sin(k * 5) * 0.04, z = Math.cos(k * 2.7) * 0.5, h = 0.12 + (k % 3) * 0.05, y0 = -0.62;
      sprouts.push(line([x, y0, z], [x, y0 + h, z], 5, 0.012));
      sprouts.push(tube(t => [x + Math.sin(t * PI * 0.5) * 0.08, y0 + h * 0.65 + t * 0.05, z], t => 0.014 * Math.sin(t * PI) + 0.003, 5));
      sprouts.push(tube(t => [x - Math.sin(t * PI * 0.5) * 0.07, y0 + h * 0.45 + t * 0.04, z], t => 0.012 * Math.sin(t * PI) + 0.003, 5));
    }
    return [
      [0.42, sphere(0.42, 0, 0.3, 0, 3)],
      [0.16, pick(rays)],
      [0.18, pick(sprouts)],
      [0.24, () => { const x = (R() - .5) * 2.6, z = (R() - .5) * 1.6; return [x, -0.63, z, R() < 0.4 ? 0 : 4]; }],
    ];
  };

  SH.count = () => {
    const n = st.during ? String(st.day) : String(Math.min(st.until, 999));
    return [[0.9, textSampler(n, '"TikTok Sans", "Arial Black", sans-serif', 900, 'expanded', 0.28, st.during ? 0 : 0)], [0.1, specks(2.6, 2.4, 1.2, 6)]];
  };
  SH.snow = () => [[1, () => [(R() - .5) * 5, (R() - .5) * 3.2, (R() - .5) * 2, 6]]];

  /* layout per scene: spin = full turn or gentle sway, pitch tilts flat scenes toward the camera */
  const LOOK = {
    nine: { spin: 0, pitch: 0.05, size: 0.95 }, ger: { spin: 1, pitch: 0.32, size: 0.85 }, story: { spin: 0, pitch: 0.28, size: 0.85, yaw: 0.25 }, grid: { spin: 0, pitch: 0.5, size: 0.85, yaw: 0.6 },
    bottle: { spin: 1, pitch: 0.18 }, flake: { spin: 0, pitch: 0.1 }, horns3: { spin: 0, pitch: 0.12 }, horns4: { spin: 0, pitch: 0.12 },
    bowl: { spin: 1, pitch: 0.42, size: 0.9 }, road: { spin: 1, pitch: 0.6, size: 0.78 }, hills: { spin: 1, pitch: 0.5, size: 0.78 },
    mud: { spin: 1, pitch: 0.75, size: 0.78 }, sun: { spin: 0, pitch: 0.12 }, count: { spin: 0, pitch: 0.05, size: 0.95 },
    snow: { spin: 0, pitch: 0, size: 1, fade: 0.35 },
  };

  const cache = {};
  function build(name) {
    if (cache[name]) return cache[name];
    const parts = SH[name](), pos = new Float32Array(N * 3), key = new Uint8Array(N);
    const tw = parts.reduce((s, p) => s + p[0], 0);
    let i = 0;
    for (let p = 0; p < parts.length; p++) {
      const n = p === parts.length - 1 ? N - i : Math.round(parts[p][0] / tw * N);
      for (let k = 0; k < n && i < N; k++, i++) {
        const q = parts[p][1](); pos[i * 3] = q[0]; pos[i * 3 + 1] = q[1]; pos[i * 3 + 2] = q[2]; key[i] = q[3];
      }
    }
    // shuffle point order so every morph mixes parts
    for (let a = N - 1; a > 0; a--) {
      const b = (R() * (a + 1)) | 0;
      for (let c = 0; c < 3; c++) { const t = pos[a * 3 + c]; pos[a * 3 + c] = pos[b * 3 + c]; pos[b * 3 + c] = t; }
      const t = key[a]; key[a] = key[b]; key[b] = t;
    }
    return (cache[name] = { pos, key });
  }

  /* ---- GL setup ---- */
  const vs = `
attribute vec3 p; attribute vec3 c; attribute vec2 a;
uniform mat3 Rm; uniform vec2 off; uniform float asp, k, ps, dist, time, isFlat, fade;
varying vec3 vc; varying float va;
void main(){
  vc = c;
  if (isFlat > .5) {
    gl_Position = vec4(p.xy, 0., 1.);
    gl_PointSize = ps * a.x * .9;
    va = .9 * a.y;
    return;
  }
  vec3 q = Rm * (p + .006 * vec3(sin(time*.9 + a.y*40.), cos(time*.7 + a.y*31.), 0.));
  float z = dist - q.z;
  float f = k * dist / z;
  gl_Position = vec4(q.x * f / asp + off.x, q.y * f + off.y, 0., 1.);
  gl_PointSize = ps * a.x * (dist / z);
  va = clamp(1.25 - (z - dist) * .45, .3, 1.) * fade;
}`;
  const fs = `
precision mediump float;
varying vec3 vc; varying float va;
uniform float fFlat;
void main(){
  vec2 d = gl_PointCoord - .5; float r = length(d);
  if (r > .5) discard;
  if (fFlat > .5) { // soft snowflake: white core, sky-blue rim
    gl_FragColor = vec4(mix(vec3(1.), vc, smoothstep(.12, .45, r)), va * smoothstep(.5, .3, r));
    return;
  }
  gl_FragColor = vec4(vc, va * smoothstep(.5, .15, r));
}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); document.documentElement.classList.add('no3d'); return null; }
  gl.useProgram(prog);
  const U = {}; for (const n of ['Rm', 'off', 'asp', 'k', 'ps', 'dist', 'time', 'isFlat', 'fFlat', 'fade']) U[n] = gl.getUniformLocation(prog, n);
  const A = { p: gl.getAttribLocation(prog, 'p'), c: gl.getAttribLocation(prog, 'c'), a: gl.getAttribLocation(prog, 'a') };

  const cur = new Float32Array(N * 3), col = new Float32Array(N * 3), aux = new Float32Array(N * 2), rate = new Float32Array(N);
  let tgt = null, tcol = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { aux[i * 2] = 1.3 + R() * 1.6; aux[i * 2 + 1] = R(); rate[i] = 0.035 + R() * 0.07; }
  // start as a loose snow cloud
  for (let i = 0; i < N * 3; i++) cur[i] = (R() - 0.5) * 4;

  const sp = new Float32Array(SN * 3), scol = new Float32Array(SN * 3), saux = new Float32Array(SN * 2), svel = new Float32Array(SN * 2);
  for (let i = 0; i < SN; i++) { sp[i * 3] = R() * 2 - 1; sp[i * 3 + 1] = R() * 2 - 1; saux[i * 2] = 0.8 + R() * R() * 4.2; saux[i * 2 + 1] = 0.35 + R() * 0.65; svel[i * 2] = 0.03 + R() * 0.06; svel[i * 2 + 1] = R() * PI * 2; }

  const mk = () => gl.createBuffer();
  const B = { p: mk(), c: mk(), a: mk(), sp: mk(), sc: mk(), sa: mk() };
  const up = (b, d, usage = gl.DYNAMIC_DRAW) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, usage); };
  up(B.a, aux, gl.STATIC_DRAW); up(B.sa, saux, gl.STATIC_DRAW); up(B.p, cur); up(B.c, col); up(B.sp, sp); up(B.sc, scol);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);

  function setColours() {
    if (!tgt) return;
    for (let i = 0; i < N; i++) { const c = pal[tgt.key[i]]; tcol[i * 3] = c[0]; tcol[i * 3 + 1] = c[1]; tcol[i * 3 + 2] = c[2]; }
    const sc = pal[6];
    for (let i = 0; i < SN; i++) { scol[i * 3] = sc[0]; scol[i * 3 + 1] = sc[1]; scol[i * 3 + 2] = sc[2]; }
    up(B.sc, scol);
  }

  let W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; gl.viewport(0, 0, cv.width, cv.height);
  }
  resize(); addEventListener('resize', resize);

  let name = null, look = LOOK.snow, settled = false;
  const view = { yaw: 0, pitch: 0.2, offx: 0.5, offy: 0, k: 0.6, fade: 1 };
  let mx = 0, my = 0;
  addEventListener('pointermove', e => { mx = e.clientX / W - 0.5; my = e.clientY / H - 0.5; }, { passive: true });

  let ready = false, pending = null;
  function show(n) {
    if (!ready) { pending = n; return; }
    if (!SH[n] || n === name) return;
    name = n; look = LOOK[n] || LOOK.snow; tgt = build(n); setColours(); settled = false;
    if (reduce) { cur.set(tgt.pos); col.set(tcol); }
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { readPalette(); setColours(); settled = false; });
  new MutationObserver(() => { readPalette(); setColours(); settled = false; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  let last = performance.now(), t0 = last;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = (now - t0) / 1000;
    const asp = W / H, narrow = W < 820, hero = name === 'nine';

    // where the model sits: right half on desktop, top band on phones
    let ox, oy, k;
    if (narrow) { ox = 0; oy = hero ? -0.42 : 0.5; k = Math.min(hero ? 0.4 : 0.34, 0.8 * asp); }
    else { ox = hero ? 0.4 : 0.5; oy = hero ? -0.38 : 0.02; k = Math.min(hero ? 0.5 : 0.66, 0.4 * asp); }
    if (name === 'snow') { ox = 0; oy = 0; k = 0.66; }
    k *= look.size || 1;
    const e = reduce ? 1 : 1 - Math.pow(0.0015, dt);
    view.offx += (ox - view.offx) * e; view.offy += (oy - view.offy) * e; view.k += (k - view.k) * e;
    view.fade += ((look.fade || 1) - view.fade) * e;
    const yawT = (look.yaw || 0) + (reduce ? 0.5 : look.spin ? t * 0.22 : Math.sin(t * 0.35) * 0.45);
    view.yaw = look.spin ? yawT + mx * 0.6 : view.yaw + (yawT + mx * 0.6 - view.yaw) * e;
    view.pitch += ((look.pitch || 0) + my * 0.25 - view.pitch) * e;

    // morph points toward the target shape
    if (tgt && !settled) {
      let moving = 0;
      const p = tgt.pos;
      for (let i = 0; i < N; i++) {
        const r = reduce ? 1 : 1 - Math.pow(1 - rate[i], dt * 60);
        for (let c = 0; c < 3; c++) {
          const j = i * 3 + c, d = p[j] - cur[j];
          cur[j] += d * r; col[j] += (tcol[j] - col[j]) * r;
          if (d > 0.002 || d < -0.002) moving++;
        }
      }
      settled = moving === 0;
      gl.bindBuffer(gl.ARRAY_BUFFER, B.p); gl.bufferSubData(gl.ARRAY_BUFFER, 0, cur);
      gl.bindBuffer(gl.ARRAY_BUFFER, B.c); gl.bufferSubData(gl.ARRAY_BUFFER, 0, col);
    }

    // falling snow
    if (!reduce) {
      for (let i = 0; i < SN; i++) {
        sp[i * 3 + 1] -= svel[i * 2] * dt * saux[i * 2] * 0.5;
        sp[i * 3] += Math.sin(t * 0.6 + svel[i * 2 + 1]) * 0.0006;
        if (sp[i * 3 + 1] < -1.05) { sp[i * 3 + 1] = 1.05; sp[i * 3] = R() * 2 - 1; }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, B.sp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sp);
    }

    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const cy = Math.cos(view.yaw), sy = Math.sin(view.yaw), cp = Math.cos(view.pitch), spp = Math.sin(view.pitch);
    // rotate around Y (yaw) then X (pitch); column-major for GL
    const m = [cy, spp * sy, -cp * sy, 0, cp, spp, sy, -spp * cy, cp * cy];
    gl.uniformMatrix3fv(U.Rm, false, m);
    gl.uniform2f(U.off, view.offx, view.offy);
    gl.uniform1f(U.asp, asp); gl.uniform1f(U.k, view.k); gl.uniform1f(U.ps, dpr * (narrow ? 1.7 : 2.1));
    gl.uniform1f(U.dist, 3.2); gl.uniform1f(U.time, reduce ? 0 : t);

    const draw = (bp, bc, ba, n, flat, fade) => {
      gl.uniform1f(U.isFlat, flat); gl.uniform1f(U.fFlat, flat); gl.uniform1f(U.fade, fade);
      gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.enableVertexAttribArray(A.p); gl.vertexAttribPointer(A.p, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bc); gl.enableVertexAttribArray(A.c); gl.vertexAttribPointer(A.c, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, ba); gl.enableVertexAttribArray(A.a); gl.vertexAttribPointer(A.a, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, n);
    };
    draw(B.sp, B.sc, B.sa, SN, 1, 1);
    draw(B.p, B.c, B.a, N, 0, view.fade);
    if (!window.__ncStop) requestAnimationFrame(frame);
  }
  // build the shapes once the fonts are in, so the "9" uses TikTok Sans
  (document.fonts ? document.fonts.load('900 100px "TikTok Sans"').catch(() => {}) : Promise.resolve()).then(() => {
    ready = true;
    if (pending) show(pending);
    requestAnimationFrame(frame);
  });
  return { show, frame };
})();

let ticking = false;
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } }, { passive: true });
addEventListener('resize', onScroll);
onScroll();

// refresh at midnight so "today" stays right on an open tab
const now = new Date(), mid = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
setTimeout(() => location.reload(), mid - now + 1000);
}
