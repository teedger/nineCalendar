# Есийн Тоолол - Mongolian Nine Calendar

A newspaper front page for the Mongolian winter count, the nine nines (Есийн тоолол). It shows which nine it is today and tells the story of each one.

Live: https://9calendar.date/

## About the Nine Periods

In Mongolian tradition, the coldest part of winter is divided into nine periods called "Ес" (Nine), each lasting exactly 9 days, for a total of 81 days. The count begins on 22 December each year and ends on 12 March (11 March in a leap year).

### The Nine Periods:

The Mongolian sayings, with the names and translations the site uses:

1. **Нэрмэл архи хөлдөнө** - Nine of Ice: traditional milk vodka will freeze
2. **Хорз архи хөлдөнө** - Nine of Frost: even quadruple-distilled milk vodka will freeze
3. **Гунан үхрийн эвэр хуга хөлдөнө** - Nine of Immense Cold: a three-year-old cow's horns will freeze
4. **Дөнөн үхрийн эвэр хуга хөлдөнө** - Nine of Deep Winter: a four-year-old cow's horns will freeze
5. **Тавьсан будаа хөлдөхгүй** - Nine of Thaw: raw rice left on a plate will no longer freeze
6. **Зурайсан зам гарна** - Nine of Defrost: the roads will emerge from under the snow
7. **Довын толгой борлоно** - Nine of Melting: hilltop snow will melt
8. **Нал, шал болно** - Nine of Mud: footsteps will make squelching sounds in the mud
9. **Ерийн дулаан болно** - Nine of Warmth: spring warmth arrives

## What the Page Shows Through the Year

- **22 December to 12 March**: the day of the count (1 to 81), the current nine and its saying, the dates of this nine and the next, and the days left.
- **The rest of the year**: a countdown to the next 22 December, with the dates the count begins and ends.

## Design (December 2026)

An interactive newspaper front page, built from the sample Telmuun approved on 18 Dec 2026 (`design/newspaper-sample.html`, spec in `design/NEWSPAPER-SPEC.md`).

- **Front page**: blackletter masthead, a lead article on the count, a "Today, by the count" box with an 81-square strip (one square per day, one block per nine), and all nine nines as a 3x3 grid (2 columns under 860px, 1 under 520px). Each nine has a small looping ink drawing of its saying and an icon next to its number.
- **Articles**: click a nine (or a block in the Today strip) to open its full article: headline, deck, vertical Mongolian script, large drawing, three columns with a drop cap, an aside row and an ulzii knot end mark. Prev/Next, the arrow keys and Esc work, and `#nine-1` to `#nine-9` link straight to an article.
- **Ornaments**: alkhan khee border, ulzii knot, horn hooks in the Today box corners, and the "Winter is for stories" feature with a ger, a horse and a sheep.
- **Today**: the page works out where the count stands for any date, with a countdown before 22 December and outside the season. Test a date with `?date=2027-01-12`.
- **Mongolian script**: vertical (`writing-mode: vertical-lr`), Noto Sans Mongolian; the names, sayings and script of the nine come from `public/nine-translation.json`. Everything else is in English.
- **Fonts** are self-hosted in `public/fonts/`, Latin subset woff2: UnifrakturMaguntia (masthead), Playfair Display (headlines), Old Standard TT (body), plus Noto Sans Mongolian. All SIL Open Font License.
- Light and dark ("night edition") follow the system setting; motion stops under "reduce motion". No WebGL, no libraries, no build step.

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd nineCalendar
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

## Project Structure

```
nineCalendar/
├── server.js           # Express server for running it locally
├── public/                 # Published to GitHub Pages on every push to main
│   ├── index.html          # Front page markup (masthead, lead, Today box, feature)
│   ├── styles.css          # Layout, type and colors
│   ├── app.js              # Date logic, ink drawings, the nine grid and article pages
│   ├── nine-translation.json  # Names, sayings and Mongolian script of the nine
│   ├── favicon.svg
│   ├── og.jpg              # Picture shown when the link is shared
│   └── fonts/              # Self-hosted fonts
├── design/                 # Approved sample, spec and favicon source
├── .github/workflows/pages.yml  # GitHub Pages deploy
├── LOG.md                  # Change log
├── package.json
└── README.md
```

## Technology Stack

- **Site**: plain HTML, CSS and JavaScript. It is static, so any web server can host `public/`.
- **Hosting**: GitHub Pages, deployed by GitHub Actions.
- **Local server**: Node.js with Express (`server.js`).
- **Drawings and icons**: inline SVG, animated with CSS.

## Customization

- **Names, sayings and Mongolian script**: `public/nine-translation.json`
- **Article texts and drawings**: the `A` (articles), `D` (drawings) and `I` (icons) objects at the top of `public/app.js`
- **Start date**: 22 December, set in the date logic of `public/app.js`. The front page text in `public/index.html` names the dates too.
- **Colors**: the CSS variables under `:root` in `public/styles.css`. Each has a light and a dark value.

## Browser Support

Tested in Chrome. The colors use the CSS `light-dark()` function, so it needs a browser version from 2024 or later (Chrome or Edge 123, Firefox 120, Safari 17.5).

## License

ISC

## Contributing

Feel free to submit issues and enhancement requests!

---

**Хаврын амьсгал хүртэл!** (Until the breath of spring!)

## Japanese edition (/ja/)

- `public/ja/` is the Japanese edition, built from the English page and Telmuun's translation in `i18n/20261224_9calendar_EN-JA.json`. Don't edit `public/ja/index.html` or `public/ja/app.js` by hand. Change the English page or the translation, then run `python3 tools/build_ja.py path/to/NotoSerifJP[wght].ttf` (it also rebuilds the font subset `public/fonts/noto-serif-jp-subset.woff2`).
- `functions/index.js` (a Cloudflare Pages Function on `/` only) sends visitors in Japan, or whose first browser language is Japanese, to `/ja/`. The "English" and "日本語" links (`/?lang=en`, `/?lang=ja`) save the reader's choice in a cookie, and that choice always wins.
