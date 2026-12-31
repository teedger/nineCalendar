// Nine Calendar: "Share" and "Post to story" under the Today box.
// Share sends a link whose preview picture (/og/<date>.png) shows today's nine and the weather.
// Post to story records a 6-second animated 9:16 card (falling snow, the ger, today's nine,
// Ulaanbaatar weather) and hands the video to the phone's share sheet (Instagram, Facebook,
// Messenger stories...). Where a browser can't share files, it downloads the video instead.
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
  const temp = w => w ? `${w.temp < 0 ? '−' : ''}${Math.abs(w.temp)}°C` : '';

  // ---------- Share a link ----------
  const menu = document.getElementById('sh-menu');
  document.getElementById('sh-link').addEventListener('click', async () => {
    const d = await load().catch(() => null);
    const url = d ? linkFor(d) : 'https://9calendar.date/';
    const text = d ? textFor(d) : 'The Nine Calendar';
    const vid = ready;
    if (vid && navigator.canShare && navigator.canShare({ files: [vid] })) {
      try { await navigator.share({ files: [vid], title: 'The Nine Calendar', text: `${text} ${url}` }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    if (navigator.share) {
      try { await navigator.share({ title: 'The Nine Calendar', text, url }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const u = encodeURIComponent(url), t = encodeURIComponent(text);
    const mobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
    menu.innerHTML = [
      [mobile ? `fb-messenger://share/?link=${u}` : `https://www.facebook.com/sharer/sharer.php?u=${u}`, mobile ? 'Messenger' : 'Facebook'],
      [`https://www.facebook.com/sharer/sharer.php?u=${u}`, 'Facebook', !mobile],
      [`https://twitter.com/intent/tweet?text=${t}&url=${u}`, 'X'],
    ].filter(x => !x[2]).map(([h, l]) => `<a class="btn" href="${h}" target="_blank" rel="noopener">${l}</a>`).join('')
      + '<button class="btn" id="sh-copy">Copy link</button>';
    menu.hidden = false;
    document.getElementById('sh-copy').onclick = async e => {
      try { await navigator.clipboard.writeText(url); e.target.textContent = 'Link copied'; }
      catch { prompt('Copy this link', url); }
    };
  });

  // ---------- Story card ----------
  const W = 1080, H = 1920, FPS = 30, SECONDS = 6;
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
  const HORSE = 'M0 10L4 4L7 0L8 3L10 3L16 12L30 12L34 13L37 12L40 22L35 16L34 17L33 24L34 34L32 34L30 25L29 21L17 21L15 34L13 34L12 22L11 18L6 12L1 13Z';
  const SHEEP = 'M4 10l3-4 4 1 3-3 4 2 3-1 3 4-1 4-3 1v5h-1.5l-1-5h-8l-1 5H8l-1-5-2-1z';

  let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const flakes = Array.from({ length: 150 }, () => ({ x: rnd() * W, y: rnd() * H, r: 3 + rnd() * 9, v: 60 + rnd() * 140, sw: 10 + rnd() * 30, ph: rnd() * 6.28, star: rnd() < 0.2 }));

  const wrap = (ctx, text, x, y, maxW, lh) => {
    const words = text.split(' '); let line = '', lines = [];
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    lines.push(line); lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh)); return lines.length;
  };
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

  function weatherIcon(ctx, kind, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 3 / s * 1.4; ctx.strokeStyle = C.ink; ctx.lineCap = 'round';
    const sun = () => { ctx.fillStyle = '#e9b949'; ctx.beginPath(); ctx.arc(32, 30, 12, 0, 7); ctx.fill(); ctx.stroke(); ctx.stroke(new Path2D('M32 8v6M32 46v6M10 30h6M48 30h6M16 14l4 4M44 42l4 4M48 14l-4 4M16 46l4-4')); };
    const cloud = (dx, dy) => { ctx.save(); ctx.translate(dx, dy); ctx.fillStyle = C.paper; const p = new Path2D('M16 50h34a10 10 0 0 0 0-20 14 14 0 0 0-27-3 10 10 0 0 0-7 23z'); ctx.fill(p); ctx.stroke(p); ctx.restore(); };
    if (kind === 'clear') sun();
    else if (kind === 'partly') { ctx.save(); ctx.translate(-6, -6); ctx.scale(.8, .8); sun(); ctx.restore(); cloud(4, 6); }
    else if (kind === 'snow') { cloud(0, -8); ctx.strokeStyle = C.blue; ctx.stroke(new Path2D('M22 54v8M18 58h8M36 56v8M32 60h8M50 54v8M46 58h8')); }
    else if (kind === 'rain') { cloud(0, -8); ctx.strokeStyle = C.blue; ctx.stroke(new Path2D('M22 54l-3 8M36 54l-3 8M50 54l-3 8')); }
    else { cloud(0, 2); if (kind === 'fog') ctx.stroke(new Path2D('M10 60h44')); }
    ctx.restore();
  }

  function frame(ctx, d, t) {
    // sky
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#9fc2e3'); g.addColorStop(.6, '#d9e8f3'); g.addColorStop(1, '#f4f1ea');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // snow behind the card
    const snow = (front) => flakes.forEach((f, i) => {
      if ((i % 3 === 0) !== front) return;
      const y = (f.y + f.v * t) % (H + 40) - 20, x = f.x + Math.sin(t * 1.3 + f.ph) * f.sw;
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.strokeStyle = 'rgba(255,255,255,.95)';
      if (f.star) { ctx.save(); ctx.translate(x, y); ctx.rotate(t + f.ph); ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-f.r * 1.6, 0); ctx.lineTo(f.r * 1.6, 0); ctx.stroke(); } ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(x, y, f.r * .7, 0, 7); ctx.fill(); }
    });
    snow(false);
    ctx.textAlign = 'center'; ctx.fillStyle = C.ink;
    ctx.font = '900 78px "Playfair Display", Georgia, serif'; ctx.fillText('The Nine Calendar', W / 2, 190);
    ctx.font = 'italic 34px "Old Standard TT", Georgia, serif'; ctx.fillStyle = C.soft; ctx.fillText('Nine nines of Mongolian winter', W / 2, 245);

    // card (bobs gently)
    const bob = Math.sin(t * 2) * 6, cy = 330 + bob;
    ctx.save(); ctx.shadowColor = 'rgba(27,24,19,.18)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rr(ctx, 90, cy, W - 180, 820, 56); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    rr(ctx, 90, cy, W - 180, 820, 56); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.blue; ctx.font = '700 36px "Old Standard TT", Georgia, serif';
    const kick = d.on ? `DAY ${d.day} OF 81` : 'THE COUNT HAS NOT BEGUN';
    ctx.letterSpacing = '6px'; ctx.fillText(kick, W / 2, cy + 100); ctx.letterSpacing = '0px';
    // big number pops in
    const s = .6 + .4 * ease(t / .7) + Math.sin(Math.min(t / .7, 1) * Math.PI) * .08;
    ctx.save(); ctx.translate(W / 2, cy + 380); ctx.scale(s, s);
    ctx.font = '900 330px "Playfair Display", Georgia, serif'; ctx.fillStyle = C.blue;
    ctx.fillText(String(d.on ? d.nine : d.until), 0, 0); ctx.restore();
    ctx.fillStyle = C.ink; ctx.font = '700 44px "Old Standard TT", Georgia, serif';
    ctx.fillText(d.on ? d.label : 'days to the First Nine', W / 2, cy + 455);
    ctx.font = '900 76px "Playfair Display", Georgia, serif';
    const n = wrap(ctx, d.on ? d.title : `Starts ${d.startDate}`, W / 2, cy + 560, W - 300, 84);
    ctx.font = 'italic 700 44px "Playfair Display", Georgia, serif'; ctx.fillStyle = C.soft;
    const sayY = cy + 560 + n * 84 + 10;
    const m = wrap(ctx, d.on ? `“${d.saying}.”` : '“Traditional milk vodka will freeze.”', W / 2, sayY, W - 320, 56);
    ctx.font = '36px "Old Standard TT", Georgia, serif'; ctx.fillStyle = C.ink;
    if (d.on) ctx.fillText(`${d.range} · ${d.daysLeft} days left`, W / 2, Math.min(cy + 780, sayY + m * 56 + 36));

    // weather pill
    if (d.weather) {
      const pw = 640, px = (W - pw) / 2, py = cy + 850;
      rr(ctx, px, py, pw, 150, 75); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      weatherIcon(ctx, d.weather.kind, px + 40, py + 12, 1.9);
      ctx.textAlign = 'left'; ctx.fillStyle = C.ink; ctx.font = '900 70px "Playfair Display", Georgia, serif';
      const tt = temp(d.weather).replace('°C', ''); ctx.fillText(tt, px + 190, py + 82);
      const tw = ctx.measureText(tt).width; ctx.font = '700 38px "Old Standard TT", Georgia, serif'; ctx.fillText('°C', px + 196 + tw, py + 70);
      ctx.font = '30px "Old Standard TT", Georgia, serif'; ctx.fillText(`Ulaanbaatar · ${d.weather.desc}`, px + 192, py + 124);
      ctx.textAlign = 'center';
    }

    // ground, ger, animals, smoke
    ctx.fillStyle = C.paper; ctx.fillRect(0, H - 290, W, 290);
    ctx.fillStyle = C.ink; ctx.fillRect(0, H - 292, W, 5);
    ctx.save(); ctx.translate(W / 2 - 130 * 2.4, H - 292 - 170 * 2.4); ctx.scale(2.4, 2.4);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const [p, fill, stroke, lw] of GER) {
      const path = new Path2D(p);
      if (fill) { ctx.fillStyle = C[fill]; ctx.fill(path); }
      ctx.strokeStyle = stroke || C.ink; ctx.lineWidth = lw || 3; ctx.stroke(path);
    }
    ctx.strokeStyle = C.paper; ctx.lineWidth = 1.6; ctx.stroke(new Path2D('M130 142l6 9-6 9-6-9z'));
    for (let k = 0; k < 3; k++) { // smoke puffs
      const p = ((t * .5 + k / 3) % 1); ctx.globalAlpha = 1 - p;
      ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 2; ctx.beginPath();
      const yy = 58 - p * 40; ctx.moveTo(153, yy + 6); ctx.bezierCurveTo(147 + Math.sin(t * 3 + k) * 3, yy, 159, yy - 4, 153, yy - 10); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(236, 136 - Math.abs(Math.sin(t * 3)) * 3); ctx.fillStyle = C.ink; ctx.fill(new Path2D(HORSE)); ctx.restore();
    ctx.save(); ctx.translate(-4, 138 - Math.abs(Math.sin(t * 3 + 1)) * 3); ctx.scale(1.3, 1.3); ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; const sp = new Path2D(SHEEP); ctx.fill(sp); ctx.stroke(sp); ctx.restore();
    ctx.restore();
    snow(true);
    ctx.fillStyle = C.ink; ctx.font = '700 46px "Old Standard TT", Georgia, serif'; ctx.fillText('9calendar.date', W / 2, H - 90);
  }

  const dlg = document.getElementById('story');
  const cv = document.getElementById('story-cv'), ctx = cv.getContext('2d');
  const go = document.getElementById('story-go'), msg = document.getElementById('story-msg');
  let raf = 0, file = null;

  const FONTS = ['900 80px "Playfair Display"', 'italic 700 40px "Playfair Display"', '400 30px "Old Standard TT"', '700 30px "Old Standard TT"', 'italic 400 30px "Old Standard TT"'];
  // Records the snow video on a hidden canvas, so Share can send it the moment it's tapped.
  function recordVideo(d) {
    const type = pickType();
    const c2 = document.createElement('canvas'); c2.width = W; c2.height = H;
    if (!type || !c2.captureStream) return Promise.resolve(null);
    return Promise.all(FONTS.map(f => document.fonts.load(f).catch(() => 0))).then(() => new Promise(res => {
      const x2 = c2.getContext('2d'); const t0 = performance.now();
      frame(x2, d, 0);
      const tick = setInterval(() => frame(x2, d, (performance.now() - t0) / 1000 % SECONDS), 1000 / FPS);
      const rec = new MediaRecorder(c2.captureStream(FPS), { mimeType: type, videoBitsPerSecond: 6e6 });
      const parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data);
      rec.onstop = () => { clearInterval(tick); const ext = type.includes('mp4') ? 'mp4' : 'webm';
        res(new File(parts, `nine-calendar-${d.date}.${ext}`, { type: type.split(';')[0] })); };
      rec.start(); setTimeout(() => rec.state === 'recording' && rec.stop(), SECONDS * 1000 + 150);
    })).catch(() => null);
  }
  const pickType = () => ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));

  async function openStory() {
    const d = await load();
    await Promise.all(FONTS.map(f => document.fonts.load(f).catch(() => 0)));
    dlg.showModal(); file = null; go.disabled = true; go.textContent = 'Preparing video…';
    const t0 = performance.now();
    const loop = () => { frame(ctx, d, (performance.now() - t0) / 1000 % SECONDS); raf = requestAnimationFrame(loop); };
    cancelAnimationFrame(raf); loop();
    if (ready) { file = ready; go.disabled = false; go.textContent = canFiles ? 'Share to story' : 'Download video'; msg.textContent = ''; return; }
    const type = pickType();
    if (!type || !cv.captureStream) { go.textContent = 'Save picture'; go.disabled = false; msg.textContent = 'This browser can’t record video, so you can save a still picture.'; return; }
    const rec = new MediaRecorder(cv.captureStream(FPS), { mimeType: type, videoBitsPerSecond: 6e6 });
    const parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data);
    rec.onstop = () => {
      const ext = type.includes('mp4') ? 'mp4' : 'webm';
      file = new File(parts, `nine-calendar-${d.date}.${ext}`, { type: type.split(';')[0] });
      go.disabled = false;
      go.textContent = navigator.canShare && navigator.canShare({ files: [file] }) ? 'Share to story' : 'Download video';
      msg.textContent = ext === 'webm' ? 'Tip: Instagram prefers MP4. On a phone this button opens the share sheet.' : '';
    };
    rec.start(); setTimeout(() => rec.state === 'recording' && rec.stop(), SECONDS * 1000 + 150);
  }

  go.addEventListener('click', async () => {
    const d = data;
    if (!file) { // still picture fallback
      cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `nine-calendar-${d.date}.png`; a.click(); }); return;
    }
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'The Nine Calendar', text: textFor(d) + ' ' + linkFor(d) }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  });
  document.getElementById('story-x').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => cancelAnimationFrame(raf));
  document.getElementById('sh-story').addEventListener('click', openStory);

  // Phones that can share files: make the video in the background after the page settles.
  let ready = null;
  const canFiles = navigator.canShare && (() => { try { return navigator.canShare({ files: [new File([''], 'a.mp4', { type: 'video/mp4' })] }); } catch { return false; } })();
  if (canFiles) setTimeout(() => load().then(recordVideo).then(f => { ready = f; }).catch(() => 0), 1500);
})();
