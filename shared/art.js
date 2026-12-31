// Small drawings for the share picture, as SVG strings (the same ink style as the site).
const enc = (s) => 'data:image/svg+xml;base64,' + btoa(s);
const ink = '#1b1813', blue = '#2d5f93', brown = '#6a4628', paper = '#fbf9f4';

export function weatherIcon(kind) {
  const sun = `<circle cx="32" cy="30" r="12" fill="#e9b949" stroke="${ink}" stroke-width="3"/><path d="M32 8v6M32 46v6M10 30h6M48 30h6M16 14l4 4M44 42l4 4M48 14l-4 4M16 46l4-4" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
  const cloud = (x = 0, y = 0) => `<path transform="translate(${x} ${y})" d="M16 50h34a10 10 0 0 0 0-20 14 14 0 0 0-27-3 10 10 0 0 0-7 23z" fill="${paper}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`;
  const flakes = `<g stroke="${blue}" stroke-width="2.5" stroke-linecap="round"><path d="M22 54v8M18 58h8M36 56v8M32 60h8M50 54v8M46 58h8"/></g>`;
  const body = {
    clear: sun,
    partly: `<g transform="translate(-6 -6) scale(.8)">${sun}</g>${cloud(4, 6)}`,
    cloud: cloud(0, 2),
    fog: `${cloud(0, -4)}<path d="M10 56h44M16 62h32" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`,
    snow: `${cloud(0, -8)}${flakes}`,
    rain: `${cloud(0, -8)}<path d="M22 54l-3 8M36 54l-3 8M50 54l-3 8" stroke="${blue}" stroke-width="3" stroke-linecap="round"/>`,
  }[kind] || sun;
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 68" width="128" height="136">${body}</svg>`);
}

// The ger, horse and sheep from the "Winter is for stories" drawing.
export function gerScene() {
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 40 280 150" width="420" height="225" fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M0 170h280"/>
<path fill="${paper}" d="M36 122Q33 145 38 166Q130 174 222 166Q227 145 224 122Z"/>
<path stroke-width="1.6" d="M35 136Q130 146 225 136M36 154Q130 164 224 154"/>
<path fill="${paper}" d="M30 126Q26 116 42 111L106 94Q130 89 154 94L218 111Q234 116 230 126Q130 136 30 126Z"/>
<path stroke-width="1.6" opacity=".5" d="M50 122L110 95M76 126L118 94M184 126L142 94M210 122L150 95"/>
<path fill="${brown}" d="M106 94Q130 87 154 94Q130 99 106 94Z"/>
<rect fill="${brown}" x="117" y="133" width="26" height="37"/>
<path stroke="${paper}" stroke-width="1.6" d="M130 142l6 9-6 9-6-9z"/>
<path d="M150 93V62h6v31"/>
<path stroke="#9aa3ad" stroke-width="2" d="M153 56c-6-6 6-10 0-16M153 38c-5-5 5-8 0-13"/>
<path stroke="${brown}" d="M233 168l-9-42M27 168l9-42"/>
<g transform="translate(236 136)"><path fill="${ink}" stroke="none" d="M0 10L4 4L7 0L8 3L10 3L16 12L30 12L34 13L37 12L40 22L35 16L34 17L33 24L34 34L32 34L30 25L29 21L17 21L15 34L13 34L12 22L11 18L6 12L1 13Z"/></g>
<g transform="translate(-2 -50) scale(1.3)"><path fill="${paper}" stroke-width="1.4" d="M4 160l3-4 4 1 3-3 4 2 3-1 3 4-1 4-3 1v5h-1.5l-1-5h-8l-1 5H8l-1-5-2-1z"/><path fill="${ink}" stroke="none" d="M23 157l4-1 2 3-3 3-3-1z"/></g>
</svg>`);
}

// Scattered snowflakes, fixed positions so the picture is the same every time.
export function snowLayer(w, h, n = 70, seed = 7) {
  let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let o = '';
  for (let i = 0; i < n; i++) {
    const x = (r() * w).toFixed(0), y = (r() * h).toFixed(0), rr = (1.5 + r() * 4).toFixed(1);
    o += r() < 0.18
      ? `<g transform="translate(${x} ${y})" stroke="#ffffff" stroke-width="2" stroke-linecap="round"><path d="M0 -9V9M-7.8 -4.5L7.8 4.5M-7.8 4.5L7.8 -4.5"/></g>`
      : `<circle cx="${x}" cy="${y}" r="${rr}" fill="#ffffff" opacity="${(0.55 + r() * 0.45).toFixed(2)}"/>`;
  }
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${o}</svg>`);
}
