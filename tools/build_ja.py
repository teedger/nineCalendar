#!/usr/bin/env python3
"""Build the Japanese edition (public/ja/) from the English page and Telmuun's translation.

Usage: python3 tools/build_ja.py [path/to/NotoSerifJP[wght].ttf]

Reads  public/index.html, public/app.js, i18n/20261224_9calendar_EN-JA.json
Writes public/ja/index.html, public/ja/app.js, public/ja/nine-translation.json
With a font path, also writes public/fonts/noto-serif-jp-subset.woff2 holding only
the characters the Japanese page uses (needs: pip install fonttools brotli).
Run it again after any change to the English page or the translation.
"""
import html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
L = json.loads((ROOT / "i18n/20261224_9calendar_EN-JA.json").read_text(encoding="utf-8"))
e = html.escape


def tcy(text):
    """Escape, and keep 1-2 digit numbers upright in vertical text (縦中横)."""
    return re.sub(r"(?<!\d)(\d{1,2})(?!\d)", r'<span class="tcy">\1</span>', e(text))


def rep(s, old, new, n=1):
    c = s.count(old)
    assert c == n, f"expected {n} of {old[:70]!r}, found {c}"
    return s.replace(old, new)


# ---------- index.html ----------
h = (PUB / "index.html").read_text(encoding="utf-8")
m, ms, lead, today, grid, feat, story = L["meta"], L["masthead"], L["lead"], L["today"], L["grid"], L["feature"], L["story"]

h = rep(h, '<html lang="en">', '<html lang="ja">')
h = re.sub(r"<title>.*?</title>", f"<title>{e(m['title'])}</title>", h, count=1)
h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{e(m["description"])}">', h, count=1)
h = rep(h, '<link rel="canonical" href="https://9calendar.date/">',
        '<link rel="canonical" href="https://9calendar.date/ja/">\n'
        '<link rel="alternate" hreflang="en" href="https://9calendar.date/">\n'
        '<link rel="alternate" hreflang="ja" href="https://9calendar.date/ja/">\n'
        '<link rel="alternate" hreflang="x-default" href="https://9calendar.date/">')
h = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{e(m["ogTitle"])}">', h, count=1)
h = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{e(m["ogDescription"])}">\n<meta property="og:locale" content="ja_JP">', h, count=1)
h = rep(h, '<meta property="og:url" content="https://9calendar.date/">', '<meta property="og:url" content="https://9calendar.date/ja/">')
h = rep(h, '<meta name="author" content="Telmuun Sukhbaatar">', f'<meta name="author" content="{e(m["author"])}">')
h = rep(h, 'href="favicon.svg"', 'href="/favicon.svg"')
h = h.replace('href="fonts/', 'href="/fonts/')
h = rep(h, '<link rel="stylesheet" href="styles.css">',
        '<link rel="preload" href="/fonts/noto-serif-jp-subset.woff2" as="font" type="font/woff2" crossorigin>\n'
        '<link rel="stylesheet" href="/styles.css">\n<link rel="stylesheet" href="/ja/ja.css">')
h = rep(h, '<script src="app.js"></script>', '<script src="/ja/app.js"></script>')

h = rep(h, '<span id="r-date">Ulaanbaatar</span><span id="r-no">Winter edition</span><span>Price: one bowl of milk tea</span>',
        f'<span id="r-date">{e(ms["railPlace"])}</span><span id="r-no">{e(ms["railEdition"])}</span>'
        f'<span>{e(ms["railPrice"])}</span><span class="lang"><a href="/?lang=en" hreflang="en" lang="en">English</a></span>')
h = rep(h, '<span class="lang"><a href="/?lang=ja" hreflang="ja" lang="ja">日本語</a></span>', '')  # the English page's own switch
h = rep(h, '<div class="ear">“All the cold that’s fit to count.” 81 days, 22 Dec to 12 Mar.</div>',
        f'<div class="ear">{e(ms["earLeftQuote"])}{e(ms["earLeftText"])}</div>')
h = rep(h, '<h1>The Nine Calendar</h1>', f'<h1><span class="seal" aria-hidden="true">冬</span>{e(ms["title"])}</h1>')
h = rep(h, '<span class="mong" lang="mn-Mong" title="Yisün yisü: nine nines">ᠶᠢᠰᠦᠨ ᠶᠢᠰᠦ</span><span>Nine nines of Mongolian winter</span>',
        f'<span class="mong" lang="mn-Mong" title="{e(ms["earRightScriptTitle"])}">{ms["earRightScript"]}</span><span>{e(ms["earRightText"])}</span>')
h = rep(h, '<span>Weather: <b id="d-wx">the count has not begun</b></span><span id="d-line">Nine periods · nine days each</span><span>Made by Telmuun Sukhbaatar</span>',
        f'<span><b id="d-wx">{e(ms["weatherDefault"])}</b></span><span id="d-line">{e(ms["periods"])}</span><span>{e(ms["madeBy"])}</span>')

h = rep(h, '<h2>Eighty-one days of cold, counted in nines</h2>', f'<h2>{e(lead["heading"])}</h2>')
h = re.sub(r'(<article class="lead">\s*<h2>.*?</h2>\s*)<p class="deck">.*?</p>', lambda x: x.group(1) + f'<p class="deck">{e(lead["deck"])}</p>', h, count=1, flags=re.S)
h = rep(h, '<p class="by">By the Nine Calendar desk · Ulaanbaatar</p>', f'<p class="by">{e(lead["byline"])}</p>')
# lead paragraphs: keep the little horse drawing at the end of the last one
lm = re.search(r'(<article class="lead">.*?<div class="cols">)(.*?)(\n      </div>\n    </article>)', h, re.S)
horse = re.search(r'(<svg class="tiny".*?</svg>)</p>\s*$', lm.group(2), re.S).group(1)
ps = lead["paragraphs"]
body = "".join(f'\n        <p{" class=\"drop\"" if i == 0 else ""}>{tcy(p)}{" " + horse if i == len(ps) - 1 else ""}</p>' for i, p in enumerate(ps))
h = h[:lm.start()] + lm.group(1).replace('<div class="cols">', '<div class="cols vt dan">') + body + lm.group(3) + h[lm.end():]

h = rep(h, '<aside class="box" aria-label="Today by the count">', f'<aside class="box" aria-label="{e(today["ariaLabel"])}">')
h = rep(h, '<h3>Today, by the count</h3>', f'<h3>{e(today["heading"])}</h3>')
h = rep(h, 'aria-label="81 days, one square per day"', f'aria-label="{e(today["stripAriaLabel"])}"')
sheep = re.search(r'<p class="legend">One square per day\. Blue is today; grey has passed\. The icon above each block is its saying\. (<svg.*?</svg>) Choose a block to read that nine\.</p>', h, re.S)
h = h[:sheep.start()] + f'<p class="legend">{e(today["legend"])} {sheep.group(1)}</p>' + h[sheep.end():]

h = rep(h, ' The nine nines</h2><p>Choose any nine to read the full story</p>', f' {e(grid["heading"])}</h2><p>{e(grid["text"])}</p>')
h = rep(h, 'aria-label="A ger at night with smoke rising from the stove pipe, a horse and a sheep beside it"', f'aria-label="{e(feat["imageAriaLabel"])}"')
h = rep(h, '<h2 style="text-align:center">Winter is for stories</h2>', f'<h2 style="text-align:center">{e(feat["heading"])}</h2>')
fm = re.search(r'<div class="cols" style="columns:2 220px">(.*?)\n      </div>', h, re.S)
sheep2 = re.search(r'(<svg class="tiny".*?</svg>)</p>\s*$', fm.group(1), re.S).group(1)
fp = feat["paragraphs"]
fbody = "".join(f'\n        <p{" class=\"drop\"" if i == 0 else ""}>{tcy(p)}{" " + sheep2 if i == len(fp) - 1 else ""}</p>' for i, p in enumerate(fp))
h = h[:fm.start()] + '<div class="cols vt">' + fbody + '\n      </div>' + h[fm.end():]
h = re.sub(r'<blockquote class="pull">.*?</blockquote>',
           f'<blockquote class="pull">{feat["quoteHtml"]}\n        <footer>{e(feat["quoteSource"])}</footer></blockquote>', h, count=1, flags=re.S)
h = rep(h, 'The sayings are traditional folk observations, not forecasts.</span>', f'{e(L["footer"]["note"])}</span>')
h = rep(h, '<a href="https://telmuun.com">telmuun.com</a>', f'<a href="https://telmuun.com">{e(L["footer"]["linkText"])}</a>')

h = rep(h, '<button class="btn" id="a-close">← Front page</button>', f'<button class="btn" id="a-close">{e(story["back"])}</button>')
h = rep(h, '<span class="t">The Nine Calendar</span>', f'<span class="t">{e(story["siteName"])}</span>')
h = rep(h, '<button class="btn" id="a-prev" aria-label="Previous nine">‹ Prev</button>', f'<button class="btn" id="a-prev" aria-label="{e(story["prevAriaLabel"])}">{e(story["prev"])}</button>')
h = rep(h, '<button class="btn" id="a-next" aria-label="Next nine">Next ›</button>', f'<button class="btn" id="a-next" aria-label="{e(story["nextAriaLabel"])}">{e(story["next"])}</button>')
h = rep(h, '<div class="cols" id="a-body"></div>', '<div class="cols vt" id="a-body"></div>')
(PUB / "ja").mkdir(exist_ok=True)
(PUB / "ja/index.html").write_text(h, encoding="utf-8")

# ---------- app.js ----------
a = (PUB / "app.js").read_text(encoding="utf-8")
js_L = json.dumps({k: L[k] for k in ("today", "grid", "story", "stories", "dates", "status", "errors")}, ensure_ascii=False)
a = re.sub(r"\nconst A=\{\n.*?\n\};\n",
           lambda _: "\n// Japanese strings from i18n/20261224_9calendar_EN-JA.json (built by tools/build_ja.py)\n"
           f"const L={js_L};\n"
           "const f=(s,o={})=>s.replace(/\\{(\\w+)\\}/g,(m,k)=>k in o?o[k]:m);\n"
           "const sp=s=>{const i=s.indexOf('：');return i<0?[s,'']:[s.slice(0,i),s.slice(i+1)]};\n"
           "const A=Object.fromEntries(Object.entries(L.stories).map(([k,v])=>[k,{dek:v.deck,b:v.body,fig:v.caption}]));\n",
           a, count=1, flags=re.S)
assert "const L=" in a
a = rep(a, "M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];", "M=L.dates.monthsShort;")
a = rep(a, "const fmt=d=>`${d.getDate()} ${M[d.getMonth()]}`;",
        "const fmt=d=>f(L.dates.short,{month:M[d.getMonth()],day:d.getDate()});\nconst rg=(a,b)=>f(L.dates.range,{start:fmt(a),end:fmt(b)});")
a = rep(a, "const W=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];", "const W=L.dates.weekdays;")
a, n = re.subn(r"document\.getElementById\('r-date'\)\.textContent=`.*?`;\n",
               lambda _: "document.getElementById('r-date').textContent=f(L.dates.railDate,{year:today.getFullYear(),month:L.dates.monthsLong[today.getMonth()],day:today.getDate(),weekday:W[today.getDay()]});\n", a, count=1)
assert n == 1
a = rep(a, "state.on?`Winter edition · Day ${state.day} of 81`:`Winter edition · ${state.until} days to the first nine`",
        "state.on?f(L.status.railEditionInSeason,{day:state.day}):f(L.status.railEditionOffSeason,{n:state.until})")
a = rep(a, "state.on?T[state.nine][2].toLowerCase():'the count has not begun'",
        "state.on?f(L.status.weatherInSeason,{saying:T[state.nine][2]}):L.status.weatherOffSeason")
# big number: the number stays large, the words around it small
a = rep(a, "if(state.on){big.innerHTML=`${state.day}<small>of 81</small>`;tt.textContent=`${T[state.nine][0]}: ${T[state.nine][1]}`;ts.textContent=`Day ${state.inNine} of 9. “${T[state.nine][2]}.”`}",
        "const bg=(t,k,v)=>{const[p,q]=t.split(`{${k}}`);return`<small>${p}</small>${v}<small>${q}</small>`};\n"
        "if(state.on){big.innerHTML=bg(L.today.inSeason.count,'day',state.day);tt.textContent=f(L.today.inSeason.name,{label:T[state.nine][0],title:T[state.nine][1]});ts.textContent=f(L.today.inSeason.detail,{n:state.inNine,saying:T[state.nine][2]})}")
a = rep(a, "else{big.innerHTML=`${state.until}<small>${state.until===1?'day':'days'} to go</small>`;tt.textContent='The count has not begun';ts.textContent=`The First Nine starts on ${fmt(start)}, the winter solstice.`}",
        "else{big.innerHTML=bg(state.until===1?L.today.offSeason.countOne:L.today.offSeason.countOther,'n',state.until);tt.textContent=L.today.offSeason.name;ts.textContent=f(L.today.offSeason.detail,{date:fmt(start)})}")
a, n = re.subn(r"const facts=state\.on\?.*?;\n",
               lambda _: "const F=L.today.facts,facts=(state.on?[f(F.thisNine,{range:rg(...rng(state.nine))}),state.nine<9?f(F.nextNine,{label:T[state.nine+1][0],date:fmt(rng(state.nine+1)[0])}):F.nextNineLast,f(F.daysLeft,{n:81-state.day})]"
               ":[f(F.countBegins,{date:fmt(start)}),f(F.coldestStretch,{range:rg(rng(3)[0],rng(4)[1])}),f(F.countEnds,{date:fmt(new Date(start.getTime()+80*DAY))})]).map(sp);\n", a, count=1)
assert n == 1
a = rep(a, 'aria-label="${T[n+1][0]}"', 'aria-label="${f(L.grid.stripButtonAriaLabel,{label:T[n+1][0]})}"')
a = rep(a, 'aria-label="${T[n][0]}, ${T[n][1]}. Read the story"', 'aria-label="${f(L.grid.cardAriaLabel,{label:T[n][0],title:T[n][1]})}"')
a = rep(a, "<span>${fmt(a)} – ${fmt(b)}</span>", "<span>${rg(a,b)}</span>")
a = rep(a, '<span class="stamp">Today</span>', '<span class="stamp">${L.grid.todayStamp}</span>')
a = rep(a, '<span class="say">“${T[n][2]}.”</span><span class="more">Read the story →</span>',
        '<span class="say">${f(L.grid.cardSaying,{saying:T[n][2]})}</span><span class="more">${L.grid.readStory}</span>')
a = rep(a, "$('a-kick').textContent=`${T[n][0]} · ${fmt(a)} – ${fmt(b)} · Days ${(n-1)*9+1}–${n*9} of 81`;",
        "$('a-kick').textContent=f(L.story.kicker,{label:T[n][0],range:rg(a,b),first:(n-1)*9+1,last:n*9});")
a = rep(a, "$('a-cap').textContent=`${A[n].fig} The saying: “${T[n][2]}.”`;", "$('a-cap').textContent=f(L.story.caption,{caption:A[n].fig,saying:T[n][2]});")
a = rep(a, "const st=state.on?(n<state.nine?'Passed':n===state.nine?`Now, day ${state.inNine} of 9`:`Starts in ${Math.round((a-today)/DAY)} days`):`Starts in ${Math.round((a-today)/DAY)} days`;",
        "const S=L.story.status,up=f(S.upcoming,{n:Math.round((a-today)/DAY)}),st=state.on?(n<state.nine?S.passed:n===state.nine?f(S.now,{n:state.inNine}):up):up;")
a = rep(a, "[[n,'of nine'],[`${fmt(a)}`,'first day'],[st,'status']]",
        "[[n,f(L.story.facts.position,{n})],[fmt(a),sp(L.story.facts.firstDay)[0]],[st,sp(L.story.facts.status)[0]]]")
a = rep(a, "$('a-body').innerHTML=A[n].b.map((p,i)=>`<p${i?'':' class=\"drop\"'}>${p}</p>`).join('');",
        "$('a-body').innerHTML=A[n].b.map((p,i)=>`<p${i?'':' class=\"drop\"'}>${p.replace(/(^|\\D)(\\d{1,2})(?!\\d)/g,'$1<span class=\"tcy\">$2</span>')}</p>`).join('');")
a = rep(a, "fetch('nine-translation.json')", "fetch('/ja/nine-translation.json')")
a = rep(a, "console.warn('Nine Calendar: could not load nine-translation.json',e)", "console.warn(L.errors.consoleLoadFailed,e)")
a = rep(a, "'<p style=\"padding:16px\">The nine could not be loaded. Please reload the page.</p>'", "`<p style=\"padding:16px\">${L.errors.loadFailed}</p>`")
# L is defined inside the IIFE before render, so the catch handler can use it too.
for en in ("Read the story", "of 81", "Winter edition", "Front page"):
    assert en not in a, en
(PUB / "ja/app.js").write_text(a, encoding="utf-8")
(PUB / "ja/nine-translation.json").write_text(json.dumps(L["nines"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

# ---------- font subset ----------
if len(sys.argv) > 1:
    from fontTools import subset
    text = h + a + json.dumps(L, ensure_ascii=False) + "0123456789０１２３４５６７８９〜・：、。「」『』（）！？ー―…"
    chars = sorted({c for c in text if ord(c) > 0x2000 or c.isascii()})
    opts = subset.Options(); opts.flavor = "woff2"; opts.layout_features = ["*"]; opts.name_IDs = ["*"]
    font = subset.load_font(sys.argv[1], opts)
    sub = subset.Subsetter(opts); sub.populate(text="".join(chars)); sub.subset(font)
    out = PUB / "fonts/noto-serif-jp-subset.woff2"
    subset.save_font(font, str(out), opts)
    print("font", out.stat().st_size, "bytes,", len(chars), "chars")
print("built public/ja/")
