// Renders the ready-made share files from public/share-video.js, one set per nine:
//   public/story/nine-N.gif   story loop, 540x960 (what "Post to story" shares)
//   public/story/nine-N.mp4   the same loop as a 1080x1920 video with sound
//   public/og/art-N.png       the scene picture inside the link thumbnail
//   <out>/full-ad-nine-N.mp4  the full 17-second ad with sound (kept in the project folder)
// Usage: node tools/render_share.js <out-dir-for-full-ads> [nines e.g. 1,2,3]
// Needs: playwright with Chromium, ffmpeg, python3 (serves public/ on port 8790).
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const root = path.resolve(__dirname, '..'), pub = path.join(root, 'public');
const out = process.argv[2], only = (process.argv[3] || '1,2,3,4,5,6,7,8,9').split(',').map(Number);
const FPS = 30, LOOP = [0.3, 5.8];
const ff = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args]);

(async () => {
  const srv = spawn('python3', ['-m', 'http.server', '8790', '--bind', '127.0.0.1', '-d', pub], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 1200));
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('http://127.0.0.1:8790/index.html'); await p.addScriptTag({ url: '/share-video.js' });
  await p.evaluate(async () => { for (const f of ['900 80px "Playfair Display"', 'italic 700 40px "Playfair Display"', '400 30px "Old Standard TT"', '700 30px "Old Standard TT"', 'italic 400 30px "Old Standard TT"']) await document.fonts.load(f); });
  fs.mkdirSync(path.join(pub, 'story'), { recursive: true }); fs.mkdirSync(path.join(pub, 'og'), { recursive: true }); if (out) fs.mkdirSync(out, { recursive: true });
  for (const n of only) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `nine${n}-`));
    await p.evaluate(async (n) => {
      const T = await (await fetch('/nine-translation.json')).json();
      window.__d = { on: true, nine: n, label: T[n][0], title: T[n][1], saying: T[n][2], day: null, weather: null };
      window.__c = document.createElement('canvas'); window.__c.width = 1080; window.__c.height = 1920;
    }, n);
    const shot = async (expr, file) => { const u = await p.evaluate(expr); fs.writeFileSync(file, Buffer.from(u.split(',')[1], 'base64')); };
    // thumbnail art
    await shot(`(() => { const c = document.createElement('canvas'); c.width = 600; c.height = 600; NineVideo.thumbArt(c.getContext('2d'), __d, 600, 600); return c.toDataURL('image/png'); })()`, path.join(pub, 'og', `art-${n}.png`));
    // sound: the whole ad, rendered offline
    const wav = await p.evaluate(async (secs) => {
      const ac = new OfflineAudioContext(2, 44100 * secs, 44100); NineVideo.soundtrack(ac, ac.destination, __d);
      const buf = await ac.startRendering(); const L = buf.getChannelData(0), R = buf.getChannelData(1), n = L.length;
      const dv = new DataView(new ArrayBuffer(44 + n * 4)); const w = (o, s) => [...s].forEach((ch, i) => dv.setUint8(o + i, ch.charCodeAt(0)));
      w(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
      dv.setUint32(24, 44100, true); dv.setUint32(28, 44100 * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 4, true);
      for (let i = 0; i < n; i++) { dv.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); dv.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
      let s = ''; const u8 = new Uint8Array(dv.buffer); for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s);
    }, 17.2);
    fs.writeFileSync(path.join(tmp, 'sound.wav'), Buffer.from(wav, 'base64'));
    // story loop frames
    const nl = Math.round((LOOP[1] - LOOP[0]) * FPS);
    for (let i = 0; i < nl; i++) await shot(`(NineVideo.story(__c.getContext('2d'), __d, ${LOOP[0] + i / FPS}), __c.toDataURL('image/jpeg', .9))`, path.join(tmp, `s${String(i).padStart(4, '0')}.jpg`));
    ff(['-framerate', String(FPS), '-i', path.join(tmp, 's%04d.jpg'), '-vf', 'fps=12,scale=432:768:flags=lanczos,split[a][b];[a]palettegen=max_colors=64:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', path.join(pub, 'story', `nine-${n}.gif`)]);
    ff(['-framerate', String(FPS), '-i', path.join(tmp, 's%04d.jpg'), '-ss', String(10.8 + LOOP[0]), '-t', String(LOOP[1] - LOOP[0]), '-i', path.join(tmp, 'sound.wav'),
      '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '96k', '-shortest', '-movflags', '+faststart', path.join(pub, 'story', `nine-${n}.mp4`)]);
    // full ad
    if (out) {
      for (let i = 0; i < 17 * FPS; i++) await shot(`(NineVideo.frame(__c.getContext('2d'), __d, null, ${i / FPS}), __c.toDataURL('image/jpeg', .88))`, path.join(tmp, `f${String(i).padStart(4, '0')}.jpg`));
      ff(['-framerate', String(FPS), '-i', path.join(tmp, 'f%04d.jpg'), '-i', path.join(tmp, 'sound.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-preset', 'veryfast',
        '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', path.join(out, `full-ad-nine-${n}.mp4`)]);
    }
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log('nine', n, 'done');
  }
  await b.close(); srv.kill();
})();
