// Nine Calendar: "Share" and "Post to story" under the Today box.
// Share sends only the link; its preview picture is /og/<date>.png (functions/og) with today's
// nine and Ulaanbaatar weather. Post to story shares a ready-made file for the current nine,
// public/story/nine-N.gif (made by tools/render_share.js), so nothing is recorded on the phone.
(() => {
  if (!document.getElementById('share')) return;
  const STORY = 'gif'; // 'gif' or 'mp4': both are made for every nine
  const q = new URLSearchParams(location.search).get('date');
  let data = null;
  const load = () => data ? Promise.resolve(data)
    : fetch('/api/today' + (q ? `?date=${encodeURIComponent(q)}` : '')).then(r => r.json()).then(j => (data = j));
  const linkFor = d => `https://9calendar.date/?s=${d.date}`;
  const textFor = d => d.on ? `${d.label}, day ${d.day} of 81 · ${d.daysLeft} days of winter left` : `${d.until} days until the Mongolian winter count begins.`;

  // ---------- Share the link ----------
  const menu = document.getElementById('sh-menu');
  document.getElementById('sh-link').addEventListener('click', async () => {
    const d = await load().catch(() => null);
    const url = d ? linkFor(d) : 'https://9calendar.date/', text = d ? textFor(d) : 'The Nine Calendar';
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
  });

  // ---------- Post to story ----------
  const dlg = document.getElementById('story'), img = document.getElementById('story-img');
  const go = document.getElementById('story-go'), msg = document.getElementById('story-msg');
  const canFiles = f => { try { return !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch { return false; } };
  let file = null, filePromise = null;
  const getFile = () => filePromise || (filePromise = load().then(d => {
    const n = d.on ? d.nine : 1, src = `/story/nine-${n}.${STORY}`;
    return fetch(src).then(r => r.blob()).then(b => (file = new File([b], `nine-calendar-${STORY === 'gif' ? 'story' : 'story'}-${d.date}.${STORY}`, { type: STORY === 'gif' ? 'image/gif' : 'video/mp4' })));
  }));
  // Fetch it quietly once the page has settled, so the button answers at once.
  setTimeout(() => getFile().catch(() => (filePromise = null)), 2500);

  document.getElementById('sh-story').addEventListener('click', async () => {
    dlg.showModal(); go.disabled = true; go.textContent = 'Loading…'; msg.textContent = '';
    try { await getFile(); } catch { go.textContent = 'Try again'; go.disabled = false; filePromise = null; return; }
    img.src = URL.createObjectURL(file);
    go.disabled = false; go.textContent = canFiles(file) ? 'Share to story' : 'Download';
  });
  go.addEventListener('click', async () => {
    if (!file) { go.disabled = true; try { await getFile(); img.src = URL.createObjectURL(file); } catch { filePromise = null; } go.disabled = false; return; }
    if (canFiles(file)) {
      try { await navigator.share({ files: [file], title: 'The Nine Calendar' }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  });
  document.getElementById('story-x').addEventListener('click', () => dlg.close());
})();
