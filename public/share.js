// Nine Calendar: "Share" and "Post to story" under the Today box.
// Both buttons make a 9:16 video ad with sound in the browser (scenes in share-video.js).
// The older 10-second card below is kept as a fallback:
//   0-2.4 s  a snowstorm (wind)            2-4 s  the ger, horses and sheep come out of the snow
//   3.6-7 s  which nine it is, its drawing and its saying (a chime)
//   7-8.6 s  what a nine is                8.6-10 s  "Explore at 9calendar.date"
// Share sends the video with the link (Messenger, Facebook...), Post to story hands it to the
// phone's share sheet for a story. Computers download it, and Share also offers link buttons.
// The link preview picture is /og/<date>.png (functions/og).
(() => {
  const box = document.getElementById('share');
  if (!box) return;
  const q = new URLSearchParams(location.search).get('date');
  let data = null;
  const load = () => data ? Promise.resolve(data)
    : fetch('/api/today' + (q ? `?date=${encodeURIComponent(q)}` : '')).then(r => r.json()).then(j => (data = j));
  const linkFor = d => `https://9calendar.date/?s=${d.date}`;
  const textFor = d => d.on
    ? `${d.label}, day ${d.day} of 81 · ${d.daysLeft} days of winter left`
    : `${d.until} days until the Mongolian winter count begins.`;
  const temp = w => w ? `${w.temp < 0 ? '−' : ''}${Math.abs(w.temp)}` : '';

  // ---------- Link buttons (computers, or when a phone can't send files) ----------
  const menu = document.getElementById('sh-menu');
  async function shareLink() {
    const d = await load().catch(() => null);
    const url = d ? linkFor(d) : 'https://9calendar.date/';
    const text = d ? textFor(d) : 'The Nine Calendar';
    if (navigator.share) {
      try { await navigator.share({ title: 'The Nine Calendar', text, url }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const u = encodeURIComponent(url), t = encodeURIComponent(text);
    const mobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
    menu.innerHTML = (mobile ? `<a class="btn" href="fb-messenger://share/?link=${u}">Messenger</a>` : '')
      + `<a class="btn" href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a>`
      + `<a class="btn" href="https://twitter.com/intent/tweet?text=${t}&url=${u}" target="_blank" rel="noopener">X</a>`
      + '<button class="btn" id="sh-copy" type="button">Copy link</button>';
    menu.hidden = false;
    document.getElementById('sh-copy').onclick = async e => {
      try { await navigator.clipboard.writeText(url); e.target.textContent = 'Link copied'; }
      catch { prompt('Copy this link', url); }
    };
  }

  // ---------- The video ----------
  const W = 1080, H = 1920, FPS = 30;
  const V = window.NineVideo; // the 5-scene ad (share-video.js); the simpler card below is the fallback
  const SECONDS = V ? V.SECONDS : 10;
  const C = { ink: '#1b1813', blue: '#2d5f93', brown: '#6a4628', paper: '#fbf9f4', soft: '#5b544a' };
  const GER = [
    ['M36 122Q33 145 38 166Q130 174 222 166Q227 145 224 122Z', 'paper'],
    ['M30 126Q26 116 42 111L106 94Q130 89 154 94L218 111Q234 116 230 126Q130 136 30 126Z', 'paper'],
    ['M106 94Q130 87 154 94Q130 99 106 94Z', 'brown'],
    ['M117 133h26v37h-26z', 'brown'],
    ['M150 93V62h6v31', null],
    ['M233 168l-9-42M27 168l9-42', null, C.brown],
    ['M35 136Q130 146 225 136M36 154Q130 164 224 154', null, C.ink, 1.6],
    ['M50 122L110 95M76 126L118 94M184 126L142 94M210 122L150 95', null, 'rgba(27,24,19,.45)', 1.6],
  ];
  const HORSE = new Path2D('M0 10L4 4L7 0L8 3L10 3L16 12L30 12L34 13L37 12L40 22L35 16L34 17L33 24L34 34L32 34L30 25L29 21L17 21L15 34L13 34L12 22L11 18L6 12L1 13Z');
  const SHEEP = new Path2D('M4 10l3-4 4 1 3-3 4 2 3-1 3 4-1 4-3 1v5h-1.5l-1-5h-8l-1 5H8l-1-5-2-1z');
  const SERIF = '"Playfair Display", Georgia, serif', TEXT = '"Old Standard TT", Georgia, serif';
  const FONTS = [`900 80px ${SERIF}`, `italic 700 40px ${SERIF}`, `400 30px ${TEXT}`, `700 30px ${TEXT}`, `italic 400 30px ${TEXT}`];

  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const seg = (t, a, b) => clamp((t - a) / (b - a)); // 0..1 progress through [a, b]
  const back = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

  let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const flakes = Array.from({ length: 420 }, () => ({ x: rnd() * W, y: rnd() * H, r: 2 + rnd() * 9, v: 0.4 + rnd(), ph: rnd() * 6.28, star: rnd() < 0.15 }));

  // The nine's drawing from the front page, as a still picture.
  function nineArt(n) {
    const D = window.NINE_ART && window.NINE_ART[n];
    if (!D) return Promise.resolve(null);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140" width="800" height="560" style="color:${C.ink}"><style>
      .ln{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
      .th{fill:none;stroke:currentColor;stroke-width:1;stroke-linecap:round}
      .pap{fill:${C.paper}}.bl{stroke:${C.blue}}.blf{fill:${C.blue}}.br{stroke:${C.brown}}.brf{fill:${C.brown}}.inkf{fill:${C.ink}}
      .fall,.ring{display:none}.step{opacity:1}</style>${D}</svg>`;
    return new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null);
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  }

  const wrap = (ctx, text, x, y, maxW, lh) => {
    const words = text.split(' '); let line = '', lines = [];
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    lines.push(line); lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh)); return lines.length;
  };
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

  function weatherIcon(ctx, kind, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.lineCap = 'round';
    const sun = () => { ctx.fillStyle = '#e9b949'; ctx.beginPath(); ctx.arc(32, 30, 12, 0, 7); ctx.fill(); ctx.stroke(); ctx.stroke(new Path2D('M32 8v6M32 46v6M10 30h6M48 30h6M16 14l4 4M44 42l4 4M48 14l-4 4M16 46l4-4')); };
    const cloud = (dx, dy) => { ctx.save(); ctx.translate(dx, dy); ctx.fillStyle = C.paper; const p = new Path2D('M16 50h34a10 10 0 0 0 0-20 14 14 0 0 0-27-3 10 10 0 0 0-7 23z'); ctx.fill(p); ctx.stroke(p); ctx.restore(); };
    if (kind === 'clear') sun();
    else if (kind === 'partly') { ctx.save(); ctx.translate(-6, -6); ctx.scale(.8, .8); sun(); ctx.restore(); cloud(4, 6); }
    else if (kind === 'snow') { cloud(0, -8); ctx.strokeStyle = C.blue; ctx.stroke(new Path2D('M22 54v8M18 58h8M36 56v8M32 60h8M50 54v8M46 58h8')); }
    else if (kind === 'rain') { cloud(0, -8); ctx.strokeStyle = C.blue; ctx.stroke(new Path2D('M22 54l-3 8M36 54l-3 8M50 54l-3 8')); }
    else { cloud(0, 2); if (kind === 'fog') ctx.stroke(new Path2D('M10 60h44')); }
    ctx.restore();
  }

  // Snow: a blizzard at first (fast, slanted, dense), calming to gentle snowfall.
  function snow(ctx, t, front) {
    const storm = 1 - ease(seg(t, 1.6, 3.4));             // 1 = full storm, 0 = calm
    const count = Math.round(flakes.length * (0.3 + 0.7 * storm));
    const wind = 900 * storm + 30, fall = 260 + 900 * storm;
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const f = flakes[i]; if ((i % 3 === 0) !== front) continue;
      const y = ((f.y + fall * f.v * t) % (H + 60)) - 30;
      const x = ((f.x + wind * f.v * t + Math.sin(t * 1.3 + f.ph) * 24) % (W + 60) + W + 60) % (W + 60) - 30;
      if (storm > 0.25) { // streaks in the storm
        ctx.lineWidth = f.r * 0.7; ctx.globalAlpha = 0.85;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - wind * f.v * 0.03, y - fall * f.v * 0.03); ctx.stroke(); ctx.globalAlpha = 1;
      } else if (f.star) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(t + f.ph); ctx.lineWidth = 3;
        for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-f.r * 1.6, 0); ctx.lineTo(f.r * 1.6, 0); ctx.stroke(); }
        ctx.restore();
      } else { ctx.beginPath(); ctx.arc(x, y, f.r * .7, 0, 7); ctx.fill(); }
    }
  }

  function scene(ctx, t) { // ger, two horses and three sheep, rising out of the snow
    const p = ease(seg(t, 1.9, 3.6)), ground = H - 300;
    ctx.save(); ctx.globalAlpha = p;
    ctx.fillStyle = C.paper; ctx.fillRect(0, ground, W, H - ground);
    ctx.fillStyle = C.ink; ctx.fillRect(0, ground - 2, W, 5);
    ctx.translate(0, (1 - p) * 120);
    const s = 2.3; ctx.save(); ctx.translate(W / 2 - 130 * s, ground - 170 * s); ctx.scale(s, s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const [d, fill, stroke, lw] of GER) {
      const path = new Path2D(d);
      if (fill) { ctx.fillStyle = C[fill]; ctx.fill(path); }
      ctx.strokeStyle = stroke || C.ink; ctx.lineWidth = lw || 3; ctx.stroke(path);
    }
    ctx.strokeStyle = C.paper; ctx.lineWidth = 1.6; ctx.stroke(new Path2D('M130 142l6 9-6 9-6-9z'));
    for (let k = 0; k < 3; k++) { // smoke
      const q = ((t * .5 + k / 3) % 1); ctx.globalAlpha = p * (1 - q);
      ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 2; ctx.beginPath();
      const yy = 58 - q * 40; ctx.moveTo(153, yy + 6); ctx.bezierCurveTo(147 + Math.sin(t * 3 + k) * 3, yy, 159, yy - 4, 153, yy - 10); ctx.stroke();
    }
    ctx.restore(); ctx.globalAlpha = p;
    const animal = (path, x, sc, flip, ph, ink) => {
      ctx.save(); ctx.translate(x, ground - 34 * sc - Math.abs(Math.sin(t * 3 + ph)) * 6); ctx.scale(flip ? -sc : sc, sc);
      if (ink) { ctx.fillStyle = C.ink; ctx.fill(path); } else { ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.fill(path); ctx.stroke(path); }
      ctx.restore();
    };
    animal(HORSE, 860, 2.4, false, 0, true);
    animal(HORSE, 1050, 2.1, true, 1.4, true);
    ctx.save(); ctx.translate(0, -34 * 0.4); animal(SHEEP, 40, 3.2, false, .6); animal(SHEEP, 150, 2.8, false, 2.1); animal(SHEEP, 250, 3, true, 3.3); ctx.restore();
    ctx.restore();
  }

  function frame(ctx, d, art, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#8fb5da'); g.addColorStop(.6, '#d6e6f2'); g.addColorStop(1, '#f4f1ea');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    snow(ctx, t, false);
    scene(ctx, t);
    ctx.textAlign = 'center';

    // Masthead drops in with the scene
    const m = ease(seg(t, 2.2, 3.2));
    ctx.globalAlpha = m; ctx.fillStyle = C.ink;
    ctx.font = `900 76px ${SERIF}`; ctx.fillText('The Nine Calendar', W / 2, 150 - (1 - m) * 40);
    ctx.globalAlpha = 1;

    // Card: which nine, its drawing, its saying
    const cIn = seg(t, 3.6, 4.3), cOut = seg(t, 6.9, 7.3);
    const y0 = 220, ch = 1060;
    if (cIn > 0 && cOut < 1) {
      ctx.save(); ctx.globalAlpha = 1 - cOut;
      const sc = back(cIn); ctx.translate(W / 2, y0 + ch / 2); ctx.scale(sc, sc); ctx.translate(-W / 2, -(y0 + ch / 2));
      ctx.save(); ctx.shadowColor = 'rgba(27,24,19,.2)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
      rr(ctx, 80, y0, W - 160, ch, 56); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
      rr(ctx, 80, y0, W - 160, ch, 56); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.fillStyle = C.blue; ctx.font = `700 40px ${TEXT}`; ctx.letterSpacing = '6px';
      ctx.fillText(d.on ? `TODAY · DAY ${d.day} OF 81` : 'THE COUNT HAS NOT BEGUN', W / 2, y0 + 95); ctx.letterSpacing = '0px';
      ctx.font = `900 92px ${SERIF}`; ctx.fillStyle = C.ink;
      ctx.fillText(d.on ? d.label : `${d.until} days to go`, W / 2, y0 + 205);
      if (art) { // drawing pops in, then breathes
        const a = back(seg(t, 4.0, 4.7)), wob = Math.sin(t * 2.4) * 0.015;
        ctx.save(); ctx.translate(W / 2, y0 + 470); ctx.scale(a * (1 + wob), a * (1 - wob)); ctx.rotate(Math.sin(t * 1.7) * 0.02);
        ctx.drawImage(art, -360, -252, 720, 504); ctx.restore();
      }
      const s1 = seg(t, 4.6, 5.2); ctx.globalAlpha = (1 - cOut) * s1;
      ctx.fillStyle = C.blue; ctx.font = `900 64px ${SERIF}`;
      ctx.fillText(d.on ? d.title : 'Starts at the solstice', W / 2, y0 + 805 + (1 - s1) * 20);
      const s2 = seg(t, 5.1, 5.8); ctx.globalAlpha = (1 - cOut) * s2;
      ctx.fillStyle = C.soft; ctx.font = `italic 700 50px ${SERIF}`;
      wrap(ctx, `“${d.on ? d.saying : 'Traditional milk vodka will freeze'}.”`, W / 2, y0 + 895 + (1 - s2) * 20, W - 280, 62);
      ctx.restore();
    }

    // What is a nine?
    const wIn = seg(t, 7.1, 7.6), wOut = seg(t, 8.5, 8.8);
    if (wIn > 0 && wOut < 1) {
      ctx.save(); ctx.globalAlpha = ease(wIn) * (1 - wOut);
      rr(ctx, 80, 330, W - 160, 760, 56); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.fillStyle = C.blue; ctx.font = `700 40px ${TEXT}`; ctx.letterSpacing = '6px'; ctx.fillText('WHAT IS A NINE?', W / 2, 440); ctx.letterSpacing = '0px';
      ctx.fillStyle = C.ink; ctx.font = `900 64px ${SERIF}`;
      wrap(ctx, 'Mongolia counts its winter in nine nines.', W / 2, 560, W - 300, 76);
      ctx.font = `400 46px ${TEXT}`; ctx.fillStyle = C.soft;
      wrap(ctx, '81 days from the winter solstice to spring, each nine colder or warmer than the last.', W / 2, 760, W - 300, 60);
      if (d.weather) { ctx.fillStyle = C.ink; ctx.font = `700 42px ${TEXT}`; ctx.fillText(`Ulaanbaatar now: ${temp(d.weather)}°C`, W / 2, 1020); }
      ctx.restore();
    }

    // Call to action
    const e = seg(t, 8.7, 9.3);
    if (e > 0) {
      ctx.save(); ctx.globalAlpha = ease(e);
      ctx.fillStyle = C.ink; ctx.font = `italic 700 60px ${SERIF}`; ctx.fillText('Explore all nine at', W / 2, 600);
      const s = back(e); ctx.translate(W / 2, 760); ctx.scale(s, s);
      rr(ctx, -430, -100, 860, 170, 85); ctx.fillStyle = C.blue; ctx.fill();
      ctx.fillStyle = C.paper; ctx.font = `900 104px ${SERIF}`; ctx.fillText('9calendar.date', 0, 22);
      ctx.restore();
    }

    snow(ctx, t, true);
    // White-out at the very start, clearing as the storm passes
    const white = 1 - ease(seg(t, 0, 2.4));
    if (white > 0) { ctx.fillStyle = `rgba(248,250,252,${(0.92 * white).toFixed(3)})`; ctx.fillRect(0, 0, W, H); snow(ctx, t, false); }
  }

  // Sound, made in the browser: storm wind that dies down, a soft chime for the nine, a bell at the end.
  function soundtrack(ac, out) {
    const t0 = ac.currentTime + 0.05;
    const len = ac.sampleRate * SECONDS, buf = ac.createBuffer(1, len, ac.sampleRate), ch = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; ch[i] = last * 3.5; } // brown noise
    const src = ac.createBufferSource(); src.buffer = buf;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8;
    bp.frequency.setValueAtTime(500, t0); bp.frequency.linearRampToValueAtTime(900, t0 + 1.2); bp.frequency.linearRampToValueAtTime(350, t0 + 3.5);
    const wg = ac.createGain(); wg.gain.setValueAtTime(0, t0); wg.gain.linearRampToValueAtTime(1.0, t0 + 0.4);
    wg.gain.linearRampToValueAtTime(0.9, t0 + 2.0); wg.gain.linearRampToValueAtTime(0.18, t0 + 3.6); wg.gain.linearRampToValueAtTime(0.12, t0 + SECONDS - 0.4); wg.gain.linearRampToValueAtTime(0, t0 + SECONDS);
    src.connect(bp).connect(wg).connect(out); src.start(t0); src.stop(t0 + SECONDS);
    const bell = (at, f, v = 0.25, dur = 2.2) => [1, 2.76, 5.4].forEach((m, i) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(v / (i + 1), t0 + at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur / (i + 1));
      o.connect(g).connect(out); o.start(t0 + at); o.stop(t0 + at + dur);
    });
    bell(3.7, 523.25); bell(4.05, 659.25, .18); bell(4.6, 783.99, .16); // the nine appears
    bell(7.15, 587.33, .14);                                             // what is a nine
    bell(8.75, 392, .3, 3); bell(8.75, 783.99, .14, 3);                   // 9calendar.date
  }

  const dlg = document.getElementById('story');
  const cv = document.getElementById('story-cv'), ctx = cv.getContext('2d');
  const go = document.getElementById('story-go'), msg = document.getElementById('story-msg');
  const alt = document.getElementById('story-link');
  let raf = 0, file = null, mode = 'story', ac = null, run = 0;

  const pickType = () => ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  const canFiles = f => { try { return !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch { return false; } };

  async function open(which) {
    mode = which; const id = ++run;
    // The sound needs the tap that opened this, so start it before anything slow.
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { ac = null; }
    dlg.showModal(); file = null; go.disabled = true; go.textContent = 'Making the video…'; msg.textContent = '';
    alt.hidden = which !== 'share';
    const d = await load();
    const [art] = await Promise.all([nineArt(d.nine), ...FONTS.map(f => document.fonts.load(f).catch(() => 0))]);
    if (id !== run) return;
    const t0 = performance.now();
    cancelAnimationFrame(raf);
    const loop = () => { const t = (performance.now() - t0) / 1000; (V ? V.frame : frame)(ctx, d, art, Math.min(t, SECONDS)); if (t < SECONDS + 0.5 || !rec) raf = requestAnimationFrame(loop); };
    const type = pickType();
    let rec = null;
    if (!type || !cv.captureStream) {
      loop(); go.textContent = 'Save picture'; go.disabled = false;
      msg.textContent = 'This browser can’t record video, so you can save a still picture.'; return;
    }
    const stream = cv.captureStream(FPS);
    if (ac) { const dest = ac.createMediaStreamDestination(); const st = V ? V.soundtrack : soundtrack; st(ac, dest, d); st(ac, ac.destination, d); dest.stream.getAudioTracks().forEach(tr => stream.addTrack(tr)); }
    rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6e6 });
    const parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data);
    rec.onstop = () => {
      if (id !== run) return;
      const ext = type.includes('mp4') ? 'mp4' : 'webm';
      file = new File(parts, `nine-calendar-${d.date}.${ext}`, { type: type.split(';')[0] });
      go.disabled = false;
      go.textContent = canFiles(file) ? (mode === 'share' ? 'Send video' : 'Share to story') : 'Download video';
      msg.textContent = ext === 'webm' ? 'Tip: Instagram prefers MP4 videos.' : '';
    };
    rec.start(); loop();
    setTimeout(() => rec.state === 'recording' && rec.stop(), SECONDS * 1000 + 200);
  }

  go.addEventListener('click', async () => {
    const d = data;
    if (!file) { cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `nine-calendar-${d.date}.png`; a.click(); }); return; }
    if (canFiles(file)) {
      const extra = mode === 'share' ? { text: `${textFor(d)} ${linkFor(d)}` } : {};
      try { await navigator.share({ files: [file], title: 'The Nine Calendar', ...extra }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  });
  alt.addEventListener('click', () => { dlg.close(); shareLink(); });
  document.getElementById('story-x').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => { cancelAnimationFrame(raf); run++; });
  document.getElementById('sh-story').addEventListener('click', () => open('story'));
  document.getElementById('sh-link').addEventListener('click', () => open('share'));
})();
