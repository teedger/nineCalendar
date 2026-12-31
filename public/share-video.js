// Nine Calendar video ad (1080x1920, 17 s), drawn on a canvas and recorded by share.js.
// Five full-screen scenes, each with its own sound:
//   1  0.0-3.6   A snowy horse close up, the ger and sheep far behind. "What is a nine?"
//   2  3.6-7.2   Sheep bundled up and huddled together in the хашаа (pen). More about the nine.
//   3  7.2-10.8  Into the ger: the painted furniture and the stove, then up and out of the toono.
//   4  10.8-14.8 Milk vodka freezing in the snowstorm, then today's nine.
//   5  14.8-17   Explore all nine at 9calendar.date
// Look: centred, symmetrical, flat pastel colours, like a storybook diorama.
(() => {
  const W = 1080, H = 1920, SECONDS = 17;
  const SC = [0, 3.6, 7.2, 10.8, 14.8, SECONDS]; // scene start times
  const X = 0.45;                                   // cross-fade length
  const P = {
    ink: '#2a211c', paper: '#fbf6ec', cream: '#f4ead7', pink: '#f2d4cc', rose: '#e9b5a8', sky: '#bcd3e4',
    blue: '#2d5f93', teal: '#4f8d8a', mustard: '#e0b24a', red: '#b9473b', orange: '#d9763a', brown: '#8a5a3b',
    dark: '#3b2a20', wood: '#a7774f', snow: '#ffffff', storm: '#5f6f82',
  };
  const SERIF = '"Playfair Display", Georgia, serif', TEXT = '"Old Standard TT", Georgia, serif';
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  let seed = 5; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const FL = Array.from({ length: 500 }, () => ({ x: rnd() * W, y: rnd() * H, r: 2 + rnd() * 8, v: .5 + rnd(), ph: rnd() * 6.3 }));

  // ---------- helpers ----------
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const path = (c, d, fill, stroke, lw) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 4; c.stroke(p); } };
  const blob = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  const sky = (c, top, bottom) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bottom); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  const cam = (c, s, cx, cy) => { c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); };
  function snow(c, t, amt, wind, fall, size = 1, alpha = .9) {
    c.fillStyle = `rgba(255,255,255,${alpha})`; c.strokeStyle = `rgba(255,255,255,${alpha})`; c.lineCap = 'round';
    const n = Math.round(FL.length * amt);
    for (let i = 0; i < n; i++) {
      const f = FL[i];
      const y = ((f.y + fall * f.v * t) % (H + 60)) - 30;
      const x = (((f.x + wind * f.v * t + Math.sin(t * 1.4 + f.ph) * 22) % (W + 60)) + W + 60) % (W + 60) - 30;
      if (wind > 400) { c.lineWidth = f.r * .6 * size; c.beginPath(); c.moveTo(x, y); c.lineTo(x - wind * f.v * .025, y - fall * f.v * .025); c.stroke(); }
      else { c.beginPath(); c.arc(x, y, f.r * .6 * size, 0, 7); c.fill(); }
    }
  }
  function wrap(c, text, x, y, maxW, lh) {
    const words = text.split(' '); let line = '', lines = [];
    for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    lines.push(line); lines.forEach((l, i) => c.fillText(l, x, y + i * lh)); return lines.length;
  }
  // Text that fades in and rises a little.
  function say(c, t, at, text, y, font, color, maxW = 860, lh = 70, spacing = 0) {
    const a = ease(seg(t, at, at + .7)); if (a <= 0) return 0;
    c.save(); c.globalAlpha *= a; c.fillStyle = color; c.font = font; c.textAlign = 'center'; c.letterSpacing = spacing + 'px';
    const n = wrap(c, text, W / 2, y + (1 - a) * 26, maxW, lh); c.restore(); return n;
  }
  function card(c, t, at, y, h) { // cream title card
    const a = ease(seg(t, at, at + .6)); if (a <= 0) return;
    const base = c.globalAlpha; c.save(); c.globalAlpha = base * a * .94; rr(c, 90, y, W - 180, h, 40); c.fillStyle = P.paper; c.fill();
    c.globalAlpha = base * a; c.lineWidth = 4; c.strokeStyle = P.ink; c.stroke();
    rr(c, 104, y + 14, W - 208, h - 28, 30); c.lineWidth = 1.5; c.stroke(); c.restore();
  }
  function ger(c, x, y, s, door = P.orange) { // a ger seen from the front, x = centre, y = ground
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    path(c, 'M-100 0Q-104 -40 -96 -62Q0 -50 96 -62Q104 -40 100 0Z', P.paper, P.ink, 4);
    path(c, 'M-104 -60Q-110 -72 -90 -78L-24 -102Q0 -108 24 -102L90 -78Q110 -72 104 -60Q0 -48 -104 -60Z', P.cream, P.ink, 4);
    path(c, 'M-100 -36Q0 -26 100 -36', null, P.red, 5);
    path(c, 'M-24 -102Q0 -110 24 -102Q0 -98 -24 -102Z', P.red, P.ink, 3);
    path(c, 'M-16 0V-44H16V0Z', door, P.ink, 4);
    path(c, 'M0 -38l8 10-8 10-8-10z', null, P.mustard, 3);
    path(c, 'M10 -104V-140h9v38', P.dark, P.ink, 3);
    c.restore();
  }
  function sheep(c, x, y, s, t, ph = 0, scarf = null, face = 1) {
    c.save(); c.translate(x, y); c.scale(s * face, s);
    const sh = Math.sin(t * 38 + ph) * 1.2; c.translate(sh, 0); // shivering
    blob(c, 0, -34, 46, 30, P.cream);
    [[-30, -44], [-10, -56], [12, -56], [32, -44], [-36, -26], [36, -26]].forEach(([a, b]) => blob(c, a, b, 18, 16, P.cream));
    c.strokeStyle = P.ink; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -34, 50, 32, 0, 0, 7); c.stroke();
    path(c, 'M-22 -6v18M-6 -4v16M10 -4v16M26 -6v18', null, P.ink, 6);
    blob(c, -52, -40, 15, 20, P.dark); blob(c, -58, -54, 7, 5, P.dark);
    blob(c, -57, -44, 2.5, 2.5, P.paper);
    if (scarf) { path(c, 'M-44 -30q8 6 18 0l2 10q-10 6-20 0z', scarf, P.ink, 2); path(c, 'M-30 -22l-2 18h7l1-16', scarf, P.ink, 2); }
    blob(c, -30, -60, 12, 6, P.snow); blob(c, 10, -64, 14, 6, P.snow);
    c.restore();
  }
  function breath(c, x, y, t, s = 1, dir = -1) {
    for (let k = 0; k < 3; k++) {
      const q = (t * .7 + k / 3) % 1; c.globalAlpha = (1 - q) * .55;
      blob(c, x + dir * q * 90 * s, y - q * 30 * s, (10 + q * 30) * s, (7 + q * 20) * s, '#ffffff');
    }
    c.globalAlpha = 1;
  }

  // ---------- Scene 1: the snowy horse ----------
  function s1(c, t, d) {
    sky(c, P.pink, P.sky);
    c.save(); cam(c, 1 + t * .03, W / 2, H * .55);
    // distant hills, ger and sheep (small, centred behind)
    path(c, `M0 1180Q270 1110 540 1150Q810 1110 1080 1180V1920H0Z`, '#e8eef3');
    path(c, `M0 1240Q540 1190 1080 1240V1920H0Z`, P.paper);
    ger(c, 300, 1225, .9); ger(c, 790, 1215, .6);
    for (let i = 0; i < 5; i++) sheep(c, 470 + i * 34, 1232, .38, t, i, null, i % 2 ? 1 : -1);
    snow(c, t, .35, 40, 140, .7, .7);
    c.restore();
    // the horse's head, big, coming in from the right
    c.save(); const hx = -40 + (1 - ease(seg(t, 0, 1.4))) * 160; c.translate(hx, 20); c.scale(2.75, 2.75);
    c.rotate(Math.sin(t * 1.2) * .012);
    const head = 'M372 640C360 420 330 250 290 175C280 152 268 140 252 138L246 98L230 136C198 142 160 168 128 210C104 244 80 280 70 306C62 328 70 348 92 352C112 357 130 352 142 345C162 334 176 322 192 320C230 316 246 336 252 366C256 392 250 480 236 640Z';
    path(c, head, P.brown, P.ink, 3);
    path(c, 'M128 210C150 196 170 188 186 186L176 206C160 214 140 226 120 240Z', '#f3e2cf'); // blaze
    path(c, 'M290 175C312 220 336 320 350 640L384 640C372 420 350 250 300 160Z', P.dark, P.ink, 2); // mane
    [[150, 230], [200, 250], [120, 280], [175, 300], [230, 280], [260, 230], [105, 230]].forEach(([a, b], i) => blob(c, a, b, 9 + (i % 3) * 3, 5 + (i % 2) * 2, 'rgba(255,255,255,.9)')); // snow stuck on the face
    path(c, 'M250 140C268 132 290 150 300 170C285 160 268 152 250 150Z', P.dark);
    // halter, red with a mustard buckle
    path(c, 'M86 300C120 288 160 286 196 292M196 292C214 250 226 205 238 150', null, P.red, 9);
    blob(c, 196, 292, 9, 9, P.mustard);
    blob(c, 206, 206, 10, 8, P.ink); blob(c, 203, 203, 3, 3, '#fff');
    path(c, 'M196 196l-6-6M204 194l-2-8M212 196l2-8', null, '#fff', 2.5); // frosty lashes
    blob(c, 86, 324, 7, 5, P.ink);
    // snow sitting on the head and mane
    [[150, 192, 30, 10], [190, 172, 24, 9], [236, 144, 18, 8], [300, 178, 16, 12], [318, 232, 14, 12], [332, 300, 14, 12], [342, 380, 14, 12], [100, 262, 16, 8], [240, 102, 8, 8], [175, 182, 14, 9]].forEach(([a, b, rx, ry]) => blob(c, a, b, rx, ry, P.snow));
    c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 26; i++) { const a = (i * 37) % 60, b = (i * 53) % 50; c.beginPath(); c.arc(70 + a, 300 + b * .9, 2, 0, 7); c.fill(); } // frosty muzzle
    breath(c, 64, 330, t, 1.2);
    c.restore();
    snow(c, t, .6, 60, 220, 1.2);
    card(c, t, .5, 1420, 400);
    say(c, t, .6, 'WHAT IS A NINE?', 1520, `700 38px ${TEXT}`, P.blue, 860, 70, 6);
    say(c, t, 1.0, 'Mongolia counts its coldest season in nine nines.', 1612, `900 56px ${SERIF}`, P.ink, 820, 66);
    say(c, t, 1.7, 'Nine days each: 81 days from the solstice to spring.', 1740, `italic 400 36px ${TEXT}`, P.ink, 860, 44);
  }

  // ---------- Scene 2: sheep huddled in the хашаа ----------
  function s2(c, t) {
    sky(c, '#cfdbe6', P.pink);
    c.save(); cam(c, 1.08 - t * .025, W / 2, 1100);
    path(c, 'M0 1000H1080V1920H0Z', P.paper);
    // back fence of the pen
    for (let i = 0; i < 7; i++) { const x = 60 + i * 160; path(c, `M${x - 12} 1010V720h24V1010Z`, P.wood, P.ink, 3); blob(c, x, 716, 22, 9, P.snow); }
    for (const y of [770, 860, 950]) { path(c, `M30 ${y}H1050v28H30Z`, '#b98a5f', P.ink, 3); path(c, `M30 ${y}H1050v-6H30Z`, P.snow); }
    // side boards in perspective
    path(c, 'M0 1100L140 1010V720L0 650Z', '#9a6b45', P.ink, 3); path(c, 'M1080 1100L940 1010V720L1080 650Z', '#9a6b45', P.ink, 3);
    // the huddle: sheep packed together, bundled in scarves
    const scarves = [P.red, P.mustard, P.teal, null, P.red, P.mustard, null, P.teal, P.red];
    const spots = [[540, 1150, 2], [360, 1180, 1.9], [720, 1180, 1.9], [450, 1260, 2.2], [640, 1265, 2.2], [230, 1290, 1.9], [860, 1290, 1.9], [540, 1360, 2.5], [330, 1390, 2.1]];
    spots.forEach(([x, y, s], i) => { const lean = Math.sin(t * 1.5 + i) * 6; sheep(c, x + lean, y, s, t, i * 1.7, scarves[i], i % 2 ? -1 : 1); });
    for (let i = 0; i < 4; i++) breath(c, 300 + i * 160, 1150 + (i % 2) * 60, t + i * .3, .8, i % 2 ? 1 : -1);
    c.restore();
    snow(c, t, .55, 120, 200, 1.1);
    card(c, t, .4, 1460, 360);
    say(c, t, .5, 'It’s an old herders’ calendar.', 1570, `900 54px ${SERIF}`, P.ink, 820, 64);
    say(c, t, 1.2, 'Each nine has its own saying about how cold it gets, and the herds huddle close to keep warm.', 1670, `italic 400 38px ${TEXT}`, P.ink, 820, 48);
  }

  // ---------- Scene 3: inside the ger, then up through the toono ----------
  function s3(c, t) {
    const into = ease(seg(t, 0, 1.0));   // walking in the door
    const up = ease(seg(t, 1.9, 3.6));   // tilting up and out of the roof
    if (into < 1) { // outside, zooming at the door
      c.save(); sky(c, P.pink, P.sky); path(c, 'M0 1300H1080V1920H0Z', P.paper);
      cam(c, 1 + into * 9, W / 2, 1270); ger(c, W / 2, 1300, 3.6); c.restore();
      snow(c, t, .4, 80, 200);
      if (into > .55) { c.fillStyle = `rgba(214,118,58,${(into - .55) / .45})`; c.fillRect(0, 0, W, H); }
      return;
    }
    c.save(); { const cy = 960 + (-1500 - 960) * up, s = 1 + 1.6 * up * up; c.translate(W / 2, H / 2); c.scale(s, s); c.translate(-W / 2, -cy); }
    // walls: red lattice (khana) on a warm background
    c.fillStyle = '#f0c9a0'; c.fillRect(0, -2600, W, 4600);
    c.save(); c.beginPath(); c.rect(0, 560, W, 760); c.clip(); c.fillStyle = '#e8b98c'; c.fillRect(0, 560, W, 760);
    c.strokeStyle = P.red; c.lineWidth = 7; for (let i = -12; i < 22; i++) { c.beginPath(); c.moveTo(i * 70, 560); c.lineTo(i * 70 + 760, 1320); c.moveTo(i * 70 + 760, 560); c.lineTo(i * 70, 1320); c.stroke(); }
    c.restore();
    // roof poles (uni) radiating up to the toono
    const tx = W / 2, ty = -1500;
    c.strokeStyle = P.orange; c.lineWidth = 12; for (let i = 0; i <= 18; i++) { const x = -300 + i * (W + 600) / 18; c.beginPath(); c.moveTo(x, 560); c.lineTo(tx + (x - tx) * .12, ty + 60); c.stroke(); }
    c.fillStyle = '#e9d7c0'; c.beginPath(); c.moveTo(-300, 560); for (let i = 0; i <= 18; i++) c.lineTo(-300 + i * (W + 600) / 18, 560); c.lineTo(W + 300, 540); c.stroke();
    // toono (roof ring) with the sky in it
    blob(c, tx, ty, 170, 170, P.orange); blob(c, tx, ty, 140, 140, '#cfe0ee');
    c.save(); c.beginPath(); c.arc(tx, ty, 140, 0, 7); c.clip(); snow(c, t, .5, 300, 300); c.restore();
    path(c, `M${tx - 140} ${ty}H${tx + 140}M${tx} ${ty - 140}V${ty + 140}`, null, P.orange, 12);
    // two pillars, the stove and its pipe
    path(c, `M${tx - 110} 1500V${ty + 170}h22V1500Z`, P.orange, P.ink, 3); path(c, `M${tx + 88} 1500V${ty + 170}h22V1500Z`, P.orange, P.ink, 3);
    path(c, `M${tx - 12} 1240V${ty + 140}h24V1240Z`, '#3a3a3a', P.ink, 2);
    // floor, rug, furniture painted orange with blue patterns
    path(c, 'M0 1320H1080V1920H0Z', '#c98b5a');
    path(c, 'M140 1560H940L1040 1900H40Z', P.red, P.ink, 3); path(c, 'M220 1600H860L930 1860H150Z', null, P.mustard, 6);
    for (const [x, w] of [[210, 240], [630, 240]]) {
      path(c, `M${x} 1080h${w}v240h-${w}Z`, P.orange, P.ink, 4);
      path(c, `M${x + 20} 1100h${w - 40}v90h-${w - 40}Z`, null, P.blue, 6);
      path(c, `M${x + 50} 1150l${(w - 100) / 2} -30 ${(w - 100) / 2} 30 -${(w - 100) / 2} 30Z`, P.mustard, P.ink, 2);
      path(c, `M${x + 20} 1210h${w - 40}v90h-${w - 40}Z`, null, P.blue, 6);
    }
    path(c, 'M0 1180h150v300H0Z', P.red, P.ink, 4); path(c, 'M930 1180h150v300H930Z', P.red, P.ink, 4); // beds
    path(c, 'M470 1240h140v160h-140Z', '#2f2f2f', P.ink, 4); // stove
    const fl = .6 + .4 * Math.sin(t * 22) * Math.sin(t * 13);
    blob(c, 540, 1340, 40, 24 + fl * 8, '#ffb347'); blob(c, 540, 1345, 22, 12 + fl * 5, '#fff1b0');
    c.globalAlpha = .18 + .08 * fl; blob(c, 540, 1330, 380, 260, '#ffb347'); c.globalAlpha = 1;
    // a teapot on the stove, steaming
    path(c, 'M500 1240q40-60 80 0z', P.teal, P.ink, 3); breath(c, 590, 1200, t, .7, 1);
    c.restore();
    if (up > .8) { c.fillStyle = `rgba(207,224,238,${(up - .8) / .2})`; c.fillRect(0, 0, W, H); }
    c.save(); c.globalAlpha = 1 - up;
    card(c, t, 1.15, 1500, 260);
    say(c, t, 1.25, 'Inside the ger, families wait out the 81 days around the stove.', 1610, `900 48px ${SERIF}`, P.ink, 800, 60);
    c.restore();
  }

  // ---------- Scene 4: milk vodka freezing in the storm, then today's nine ----------
  function s4(c, t, d, art, opt = {}) {
    const n = d.on ? d.nine : 1, cold = n <= 4;
    const fr = ease(seg(t, .4, 2.4)); // how far the nine's change has gone (freezing, thawing...)
    if (cold) { sky(c, '#7b8da2', '#cfd9e3'); snow(c, t, 1, 900, 1100, 1, .55); }
    else {
      sky(c, n >= 8 ? '#bfe0f0' : '#cfe0ee', n >= 9 ? '#f6ecd0' : P.pink);
      const sun = n >= 9 ? 1 : .55 + n * .05; c.save(); c.globalAlpha = sun; blob(c, 540, 860 - fr * 60, 130, 130, P.mustard); c.restore();
      if (n <= 6) snow(c, t, .25 * (1 - fr), 40, 160, .8, .7);
    }
    c.save(); cam(c, 1 + t * .04, W / 2, 900);
    HERO[n](c, t, fr);
    if (cold) { // frost creeping in from the corners
      c.strokeStyle = `rgba(255,255,255,${.8 * fr})`; c.lineWidth = 4;
      for (const [ox, oy, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) {
        c.save(); c.translate(ox, oy); c.scale(sx, sy);
        for (let i = 0; i < 6; i++) { const L = fr * (180 + i * 40); c.beginPath(); c.moveTo(0, i * 50); c.lineTo(L, i * 50 + L * .6); c.moveTo(L * .5, i * 50 + L * .3); c.lineTo(L * .5 + 40 * fr, i * 50 + L * .3 - 30 * fr); c.stroke(); }
        c.restore();
      }
    }
    c.restore();
    if (opt.noText) return;
    card(c, t, 1.5, 160, 500);
    say(c, t, 1.6, !d.on ? 'THE COUNT HAS NOT BEGUN' : d.day ? `TODAY · DAY ${d.day} OF 81` : 'THE NINE CALENDAR', 270, `700 38px ${TEXT}`, P.blue, 860, 60, 6);
    say(c, t, 1.9, d.on ? `${d.label}: ${d.title}` : `${d.until} days to the First Nine`, 370, `900 62px ${SERIF}`, P.ink, 820, 72);
    say(c, t, 2.5, `“${d.on ? d.saying : 'Traditional milk vodka will freeze'}.”`, 540, `italic 700 44px ${SERIF}`, P.ink, 800, 54);
    if (d.weather) say(c, t, 3.0, `Ulaanbaatar now: ${d.weather.temp < 0 ? '−' : ''}${Math.abs(d.weather.temp)}°C`, 1640, `700 44px ${TEXT}`, P.ink);
  }

  // ---------- Scene 4 heroes, one per nine ----------
  const ground = (c, col = P.paper) => path(c, 'M0 1180Q540 1120 1080 1180V1920H0Z', col);
  const stool = (c) => { path(c, 'M300 1180h480v40h-480Z', P.wood, P.ink, 4); path(c, 'M340 1220l-30 260M740 1220l30 260', null, P.ink, 12); };
  function vodka(c, t, fr, times) { // 1 and 2: a bottle and a bowl of milk vodka freezing from the bottom
    ground(c); stool(c);
    const bx = 450, by = 1180, shape = `M${bx - 70} ${by}V${by - 360}Q${bx - 70} ${by - 430} ${bx - 26} ${by - 470}V${by - 560}h52V${by - 470}Q${bx + 70} ${by - 430} ${bx + 70} ${by - 360}V${by}Z`;
    c.save(); const bottle = new Path2D(shape); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(bottle); c.clip(bottle);
    c.fillStyle = `rgba(250,248,240,${.75 + fr * .25})`; c.fillRect(bx - 80, by - 330, 160, 340);
    c.fillStyle = `rgba(200,225,245,${fr * .8})`; c.fillRect(bx - 80, by - fr * 600, 160, fr * 600);
    c.strokeStyle = `rgba(255,255,255,${fr})`; c.lineWidth = 3;
    for (let i = 0; i < 10; i++) { const y0 = by - i * 52; if (y0 < by - fr * 600) break; c.beginPath(); c.moveTo(bx - 70, y0); c.lineTo(bx - 20 + (i % 3) * 15, y0 - 40); c.lineTo(bx + 10, y0 - 10); c.moveTo(bx + 70, y0 - 20); c.lineTo(bx + 20, y0 - 50); c.stroke(); }
    c.restore();
    c.strokeStyle = P.ink; c.lineWidth = 5; c.stroke(new Path2D(shape));
    path(c, `M${bx - 30} ${by - 560}h60v-40h-60Z`, P.red, P.ink, 4);
    path(c, `M${bx - 60} ${by - 250}h120v110h-120Z`, P.cream, P.ink, 3);
    if (times) { c.fillStyle = P.blue; c.font = `900 48px ${SERIF}`; c.textAlign = 'center'; c.fillText(times, bx, by - 178); }
    else path(c, `M${bx - 40} ${by - 210}l40-20 40 20-40 20Z`, null, P.blue, 4);
    blob(c, bx, by - 600, 34, 10, P.snow); blob(c, bx - 60, by - 360, 14, 8, P.snow);
    path(c, 'M600 1100q80 100 160 0z', P.paper, P.ink, 4);
    blob(c, 680, 1100, 80, 16, fr > .6 ? '#d6e8f6' : '#f7f3e8'); c.strokeStyle = P.ink; c.lineWidth = 3; c.beginPath(); c.ellipse(680, 1100, 80, 16, 0, 0, 7); c.stroke();
    if (fr > .6) { c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(new Path2D('M630 1100l30-8 20 10 30-12M650 1108l20-14')); }
    path(c, 'M600 1100q80 100 160 0', null, P.blue, 4);
  }
  function cow(c, t, fr, big) { // 3 and 4: a cow's face, its horns icing over from the tips
    ground(c);
    const s = big ? .95 : .85; c.save(); c.translate(540, 1240); c.scale(s, s);
    path(c, 'M-110 190C-170 250 -200 400 -210 700H210C200 400 170 250 110 190Z', big ? P.dark : P.brown, P.ink, 4); // neck and shoulders c.rotate(Math.sin(t * 1.3) * .015);
    const hl = big ? 1.35 : 1; // older cow, longer horns
    const horn = (k) => `M${k * 70} -120C${k * 140} -140 ${k * 200 * hl} -170 ${k * 215 * hl} ${-250 - 40 * hl}C${k * 175 * hl} -190 ${k * 120} -165 ${k * 70} -150Z`;
    for (const k of [-1, 1]) {
      path(c, horn(k), '#efe3c8', P.ink, 4);
      c.save(); c.clip(new Path2D(horn(k))); c.fillStyle = `rgba(214,234,248,${.95})`;
      const tipX = k * 215 * hl, tipY = -250 - 40 * hl; c.beginPath(); c.arc(tipX, tipY, 40 + fr * 220, 0, 7); c.fill(); c.restore();
      for (let i = 0; i < (big ? 5 : 3); i++) { const L = fr * (26 + i * 8); const x = k * (90 + i * 26 * hl), y = -146 - i * 12; path(c, `M${x - 6} ${y}L${x} ${y + L}L${x + 6} ${y}Z`, '#e4f2fb', '#9fc2dc', 1.5); }
    }
    path(c, 'M-150 -110C-200 -120 -220 -80 -170 -60L-110 -70Z', P.brown, P.ink, 4); path(c, 'M150 -110C200 -120 220 -80 170 -60L110 -70Z', P.brown, P.ink, 4); // ears
    path(c, 'M-120 -150C-130 -40 -100 120 -80 190C-40 240 40 240 80 190C100 120 130 -40 120 -150C60 -175 -60 -175 -120 -150Z', big ? P.dark : P.brown, P.ink, 4);
    path(c, 'M-40 -150C-30 -60 -20 40 0 60C20 40 30 -60 40 -150C10 -160 -10 -160 -40 -150Z', '#f3e2cf'); // white blaze
    path(c, 'M-90 150C-90 110 90 110 90 150C90 220 -90 220 -90 150Z', '#e7b7a6', P.ink, 4); // muzzle
    blob(c, -40, 160, 12, 9, P.ink); blob(c, 40, 160, 12, 9, P.ink);
    blob(c, -70, -40, 14, 12, P.ink); blob(c, 70, -40, 14, 12, P.ink); blob(c, -74, -44, 4, 4, '#fff'); blob(c, 66, -44, 4, 4, '#fff');
    path(c, 'M-70 -150q35 -20 70 0q35 -20 70 0', null, P.dark, 10); // forelock
    [[-60, -160, 40, 12], [40, -165, 46, 12], [-110, -100, 16, 10], [110, -100, 16, 10]].forEach(([a, b, rx, ry]) => blob(c, a, b, rx, ry * (.5 + fr), P.snow));
    path(c, 'M-60 200q60 30 120 0v40q-60 30-120 0z', P.red, P.ink, 3); // a knitted scarf
    breath(c, 0, 210, t, 1.4, -1); breath(c, 20, 210, t + .5, 1.4, 1);
    c.restore();
  }
  function rice(c, t, fr) { // 5: raw rice on a plate stops freezing
    ground(c); c.save(); c.translate(540, 1180); c.scale(1.5, 1.5); c.translate(-540, -1180); stool(c);
    path(c, 'M330 1150Q540 1240 750 1150Q540 1100 330 1150Z', P.paper, P.ink, 4);
    path(c, 'M370 1150Q540 1200 710 1150Q540 1120 370 1150Z', null, P.blue, 4);
    let s2 = 9; const r = () => (s2 = (s2 * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 160; i++) { const a = r() * 6.28, rad = Math.sqrt(r()); const x = 540 + Math.cos(a) * 150 * rad, y = 1140 + Math.sin(a) * 26 * rad - r() * 40 * (1 - rad);
      c.save(); c.translate(x, y); c.rotate(r() * 3); blob(c, 0, 0, 7, 3.2, '#fffdf6'); c.strokeStyle = 'rgba(42,33,28,.35)'; c.lineWidth = 1; c.stroke(); c.restore(); }
    c.globalAlpha = 1 - fr; blob(c, 540, 1130, 175, 52, 'rgba(214,234,248,.85)'); // frost melting off
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(new Path2D('M420 1120l40 10 30-14 40 18 40-16 40 12 40-10')); c.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const q = (t * .8 + i / 4) % 1; c.globalAlpha = fr * (1 - q); blob(c, 360 + i * 120, 1170 + q * 120, 6, 10, '#8fc3e6'); } // drips
    c.globalAlpha = 1;
    path(c, 'M440 1010l-30 -60M540 990v-70M640 1010l30 -60', null, `rgba(224,178,74,${fr})`, 6); // warmth rising
    c.restore();
  }
  function road(c, t, fr) { // 6: roads come out from under the snow
    ground(c, '#f3f1ea');
    path(c, 'M470 1150L610 1150L900 1920H180Z', '#7d6a5a');
    c.strokeStyle = '#f0d36b'; c.lineWidth = 10; c.setLineDash([60, 50]); c.lineDashOffset = -t * 120; c.beginPath(); c.moveTo(540, 1150); c.lineTo(540, 1920); c.stroke(); c.setLineDash([]);
    // snow sliding off the road from the near end towards the horizon
    const edge = 1920 - fr * 720;
    c.fillStyle = P.snow; c.beginPath(); c.moveTo(470, 1150); c.lineTo(610, 1150); c.lineTo(610 + (900 - 610) * (edge - 1150) / 770, edge); c.lineTo(470 - (470 - 180) * (edge - 1150) / 770, edge); c.fill();
    for (let i = 0; i < 9; i++) { const y = 1180 + i * 85; blob(c, 470 - (470 - 180) * (y - 1150) / 770 - 30, y, 60 + i * 6, 18 + i * 2, P.snow); blob(c, 610 + (900 - 610) * (y - 1150) / 770 + 30, y, 60 + i * 6, 18 + i * 2, P.snow); }
    for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 1160 + i * 190, x = 540 + k * (110 + i * 120); path(c, `M${x} ${y}v-${120 + i * 40}`, null, P.ink, 6 + i * 2); blob(c, x, y - 120 - i * 40, 8 + i * 2, 5 + i, P.snow); }
    ger(c, 540, 1150, .5); // a ger far down the road
  }
  function hills(c, t, fr) { // 7: hilltop snow melts
    const hill = (x, w, h, col) => { path(c, `M${x - w} 1220Q${x} ${1220 - h * 2} ${x + w} 1220Z`, col, P.ink, 4);
      const k = 1 - fr * .75; c.save(); c.clip(new Path2D(`M${x - w} 1220Q${x} ${1220 - h * 2} ${x + w} 1220Z`));
      path(c, `M${x - w} ${1220 - h * (1 - k * .9)}Q${x - w * .3} ${1220 - h * (1 - k * .9) - 30} ${x} ${1220 - h * (1 - k * .9) + 10}Q${x + w * .3} ${1220 - h * (1 - k * .9) - 30} ${x + w} ${1220 - h * (1 - k * .9)}V0H${x - w}Z`, P.snow); c.restore();
      c.strokeStyle = P.ink; c.lineWidth = 4; c.stroke(new Path2D(`M${x - w} 1220Q${x} ${1220 - h * 2} ${x + w} 1220`)); };
    hill(250, 330, 260, '#8fae7a'); hill(830, 330, 260, '#8fae7a'); hill(540, 380, 380, '#7a9d6a');
    path(c, 'M0 1220H1080V1920H0Z', '#a9c48f');
    for (let i = 0; i < 6; i++) { const q = (t * .6 + i / 6) % 1; c.globalAlpha = fr * (1 - q) * .8; path(c, `M${300 + i * 90} ${1100 + q * 140}q10 20 0 40`, null, '#6fb0dc', 6); }
    c.globalAlpha = 1;
    ger(c, 540, 1330, 1.1); sheep(c, 300, 1360, .7, t, 1); sheep(c, 790, 1360, .7, t, 2, null, -1);
  }
  function mud(c, t, fr) { // 8: footsteps squelch in the mud
    path(c, 'M0 1180Q540 1120 1080 1180V1920H0Z', '#7a5a3e');
    for (let i = 0; i < 7; i++) blob(c, 160 + i * 130, 1400 + (i % 2) * 180, 70, 20, '#5e4330');
    for (let i = 0; i < 5; i++) { const shown = clamp(fr * 5 - i); if (shown <= 0) continue; c.globalAlpha = shown;
      const x = 400 + (i % 2) * 220, y = 1820 - i * 150; path(c, `M${x - 40} ${y}q40 -90 80 0q-40 30 -80 0Z`, '#4b3424'); c.globalAlpha = 1; }
    const step = (t * 1.4) % 1, up = Math.sin(step * Math.PI); // a boot stomping
    const bx = 540, by = 1350 - up * 220;
    path(c, `M${bx - 60} ${by - 300}h110v220h60q40 0 40 50v30h-210Z`, P.red, P.ink, 5);
    path(c, `M${bx - 60} ${by}h210v-24h-210Z`, P.ink);
    if (up < .2) for (let k = 0; k < 8; k++) { const a = Math.PI + k * Math.PI / 7; blob(c, bx + 45 + Math.cos(a) * (60 + (.2 - up) * 600), 1360 + Math.sin(a) * (40 + (.2 - up) * 300), 10, 8, '#5e4330'); }
  }
  function spring(c, t, fr) { // 9: spring warmth arrives
    path(c, 'M0 1180Q540 1120 1080 1180V1920H0Z', '#9cc77f');
    c.save(); c.translate(540, 860 - fr * 60); c.rotate(t * .3); c.strokeStyle = P.mustard; c.lineWidth = 10;
    for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(180, 0); c.lineTo(250, 0); c.stroke(); } c.restore();
    for (let i = 0; i < 40; i++) { const x = 20 + i * 26, h = fr * (40 + (i * 37) % 60); path(c, `M${x} 1240q${i % 2 ? 8 : -8} -${h / 2} 0 -${h}`, null, '#4f8a3a', 6); }
    for (let i = 0; i < 8; i++) { const g = clamp(fr * 2 - .6 - i * .08); if (g <= 0) continue; const x = 120 + i * 120, y = 1260 + (i % 3) * 60;
      path(c, `M${x} ${y}v-${50 * g}`, null, '#4f8a3a', 5); blob(c, x, y - 50 * g, 16 * g, 16 * g, [P.mustard, P.rose, '#fff'][i % 3]); blob(c, x, y - 50 * g, 6 * g, 6 * g, P.orange); }
    ger(c, 540, 1200, 1.5); sheep(c, 280, 1300, .9, t * .1, 0); sheep(c, 820, 1300, .9, t * .1, 2, null, -1);
    for (let k = 0; k < 2; k++) { const x = (t * 160 + k * 500) % 1300 - 100, y = 900 + k * 90 + Math.sin(t * 8 + k) * 10; path(c, `M${x - 22} ${y}q11 -14 22 0q11 -14 22 0`, null, P.ink, 4); } // birds
  }
  const HERO = { 1: (c, t, f) => vodka(c, t, f), 2: (c, t, f) => vodka(c, t, f, '×4'), 3: (c, t, f) => cow(c, t, f, false), 4: (c, t, f) => cow(c, t, f, true), 5: rice, 6: road, 7: hills, 8: mud, 9: spring };

  // ---------- Scene 5: explore ----------
  function s5(c, t) {
    sky(c, P.pink, '#f7e6d6');
    blob(c, W / 2, 760, 210, 210, P.mustard);
    path(c, 'M0 1180Q540 1120 1080 1180V1920H0Z', P.paper);
    ger(c, W / 2, 1200, 2.6);
    sheep(c, 200, 1225, 1, t, 0, P.red); sheep(c, 880, 1225, 1, t, 2, P.teal, -1);
    snow(c, t, .25, 30, 120, .8, .8);
    say(c, t, .2, 'Explore all nine at', 330, `italic 700 60px ${SERIF}`, P.ink);
    const a = ease(seg(t, .5, 1.1));
    c.save(); c.globalAlpha = a; c.translate(W / 2, 470); c.scale(.85 + .15 * a, .85 + .15 * a);
    rr(c, -440, -100, 880, 170, 85); c.fillStyle = P.blue; c.fill();
    c.fillStyle = P.paper; c.font = `900 104px ${SERIF}`; c.textAlign = 'center'; c.fillText('9calendar.date', 0, 22); c.restore();
    say(c, t, 1.0, 'THE NINE CALENDAR', 1560, `700 40px ${TEXT}`, P.ink, 860, 60, 8);
  }

  const SCENES = [s1, s2, s3, s4, s5];
  let buf = null;
  function frame(ctx, d, art, t) {
    t = Math.min(Math.max(t, 0), SECONDS - 0.001);
    let i = SC.findIndex((s, k) => t >= s && t < SC[k + 1]);
    ctx.save(); SCENES[i](ctx, t - SC[i], d, art); ctx.restore();
    const next = i + 1;
    if (next < SCENES.length && t > SC[next] - X) { // cross-fade into the next scene
      if (!buf) { buf = document.createElement('canvas'); buf.width = W; buf.height = H; }
      const b = buf.getContext('2d'); b.clearRect(0, 0, W, H); b.save(); SCENES[next](b, 0, d, art); b.restore();
      ctx.save(); ctx.globalAlpha = ease((t - (SC[next] - X)) / X); ctx.drawImage(buf, 0, 0); ctx.restore();
    }
  }

  // ---------- Sound ----------
  function soundtrack(ac, out, d) {
    const n = d && d.on ? d.nine : 1, cold = n <= 4;
    const t0 = ac.currentTime + 0.05, sr = ac.sampleRate;
    const noise = (sec, brown = true) => { const n = Math.ceil(sr * sec), b = ac.createBuffer(1, n, sr), ch = b.getChannelData(0); let l = 0;
      for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + .02 * w) / 1.02; ch[i] = l * 3.5; } else ch[i] = w; } return b; };
    const env = (g, pts) => { g.gain.setValueAtTime(0, t0); pts.forEach(([at, v]) => g.gain.linearRampToValueAtTime(v, t0 + at)); };
    // wind through the whole film: soft, cosy-muffled in the ger, a storm for the vodka
    { const s = ac.createBufferSource(); s.buffer = noise(SECONDS); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .7;
      f.frequency.setValueAtTime(420, t0); f.frequency.linearRampToValueAtTime(600, t0 + 3); f.frequency.linearRampToValueAtTime(500, t0 + 7);
      f.frequency.linearRampToValueAtTime(220, t0 + 8.2); f.frequency.linearRampToValueAtTime(240, t0 + 10.6); f.frequency.linearRampToValueAtTime(900, t0 + 11.4); f.frequency.linearRampToValueAtTime(450, t0 + 15);
      const g = ac.createGain(); env(g, [[.4, .45], [3.4, .5], [7, .55], [8, .15], [10.6, .15], [11.2, cold ? 1.1 : .22], [14.6, cold ? .9 : .2], [15.4, .2], [SECONDS, 0]]);
      s.connect(f).connect(g).connect(out); s.start(t0); }
    // horse snort (scene 1)
    { const s = ac.createBufferSource(); s.buffer = noise(.6, false); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.2;
      const g = ac.createGain(); g.gain.setValueAtTime(0, t0 + 1.3); g.gain.linearRampToValueAtTime(.5, t0 + 1.35); g.gain.exponentialRampToValueAtTime(.001, t0 + 1.85);
      s.connect(f).connect(g).connect(out); s.start(t0 + 1.3); }
    // sheep bleats (scene 2): a buzzy tone with a fast wobble
    const bleat = (at, f0, len = .7, v = .16) => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t0 + at); o.frequency.linearRampToValueAtTime(f0 * .92, t0 + at + len);
      const lfo = ac.createOscillator(); lfo.frequency.value = 7; const lg = ac.createGain(); lg.gain.value = .5; const am = ac.createGain(); am.gain.value = .5; lfo.connect(lg).connect(am.gain);
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 2;
      const g = ac.createGain(); g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(v, t0 + at + .06); g.gain.setValueAtTime(v, t0 + at + len - .15); g.gain.linearRampToValueAtTime(0, t0 + at + len);
      o.connect(am).connect(f).connect(g).connect(out); o.start(t0 + at); lfo.start(t0 + at); o.stop(t0 + at + len); lfo.stop(t0 + at + len); };
    bleat(4.1, 330); bleat(5.0, 410, .55, .12); bleat(6.1, 300, .8);
    // fire crackle and a warm hum inside the ger (scene 3)
    { const s = ac.createBufferSource(); const n = Math.ceil(sr * 3.6), b = ac.createBuffer(1, n, sr), ch = b.getChannelData(0);
      for (let i = 0; i < n; i++) ch[i] = Math.random() < .0009 ? (Math.random() * 2 - 1) : ch[i - 1] * .6 || 0;
      s.buffer = b; const g = ac.createGain(); env(g, [[8.1, 0], [8.4, .7], [10.2, .7], [10.8, 0]]); s.connect(g).connect(out); s.start(t0 + 7.2);
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = 110; const og = ac.createGain(); env(og, [[8.1, 0], [8.6, .06], [10.4, .06], [10.9, 0]]); o.connect(og).connect(out); o.start(t0 + 7.2); o.stop(t0 + 11); }
    // scene 4: ice crackling for the cold nines; drips, squelches or birds for the warm ones
    if (cold) { const s = ac.createBufferSource(); const len = Math.ceil(sr * 2.4), b = ac.createBuffer(1, len, sr), ch = b.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() < .002 * (i / len + .2) ? (Math.random() * 2 - 1) : ch[i - 1] * .3 || 0;
      s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2500; const g = ac.createGain(); g.gain.value = .8; s.connect(f).connect(g).connect(out); s.start(t0 + 11.1); }
    const blip = (at, f0, f1, len, v, type = 'sine') => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type;
      o.frequency.setValueAtTime(f0, t0 + at); o.frequency.exponentialRampToValueAtTime(f1, t0 + at + len);
      g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(v, t0 + at + .005); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + len); o.connect(g).connect(out); o.start(t0 + at); o.stop(t0 + at + len + .02); };
    if (n >= 5 && n <= 7) for (let i = 0; i < 9; i++) blip(11.2 + i * .38 + (i % 3) * .07, 1400 + (i % 4) * 220, 500, .12, .12); // water drips
    if (n === 8) for (let i = 0; i < 6; i++) { const at = 11 + i / 1.4 + .3; const s = ac.createBufferSource(); s.buffer = noise(.25); const f = ac.createBiquadFilter(); f.type = 'lowpass';
      f.frequency.setValueAtTime(900, t0 + at); f.frequency.exponentialRampToValueAtTime(150, t0 + at + .22); const g = ac.createGain(); g.gain.setValueAtTime(.9, t0 + at); g.gain.exponentialRampToValueAtTime(.001, t0 + at + .25);
      s.connect(f).connect(g).connect(out); s.start(t0 + at); } // squelch with each step
    if (n === 9) for (let i = 0; i < 8; i++) { const at = 11.1 + i * .45 + (i % 2) * .12; blip(at, 2600 + (i % 3) * 400, 3800, .09, .07); blip(at + .12, 3400, 2400, .1, .06); } // birdsong
    // chimes: a soft one for each scene's text, bells at the end
    const bell = (at, f, v = .22, dur = 2.2) => [1, 2.76, 5.4].forEach((m, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(v / (i + 1), t0 + at + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + dur / (i + 1)); o.connect(g).connect(out); o.start(t0 + at); o.stop(t0 + at + dur); });
    bell(.6, 523.25, .12); bell(4.1, 587.33, .1); bell(8.4, 659.25, .1);
    bell(12.4, 523.25, .2); bell(12.75, 659.25, .16); bell(13.3, 783.99, .14);
    bell(15.3, 392, .28, 3); bell(15.3, 783.99, .14, 3); bell(15.7, 587.33, .12, 2.5);
  }

  // Story loop (for the ready-made GIF/MP4 per nine): scene 4 with its text and the website.
  function story(c, d, t) {
    s4(c, t, d, null);
    const a = ease(seg(t, 3.2, 3.8)); if (a <= 0) return;
    c.save(); c.globalAlpha = a; c.translate(W / 2, 1780);
    rr(c, -330, -70, 660, 120, 60); c.fillStyle = P.blue; c.fill();
    c.fillStyle = P.paper; c.font = `900 72px ${SERIF}`; c.textAlign = 'center'; c.fillText('9calendar.date', 0, 14); c.restore();
  }
  // Square-ish picture of a nine's scene for the link thumbnail.
  function thumbArt(c, d, w, h, y0 = 500) {
    const big = document.createElement('canvas'); big.width = W; big.height = H;
    const b = big.getContext('2d'); s4(b, 3.6, d, null, { noText: true });
    const ch = W * h / w; c.drawImage(big, 0, y0, W, ch, 0, 0, w, h);
  }
  window.NineVideo = { W, H, SECONDS, frame, soundtrack, story, thumbArt };
})();
