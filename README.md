# NUR Energetics — Solar Desert Hub

A high-end, single-page marketing site for **NUR Energetics**, an automated solar
energy hub concept in Uzbekistan. Built as a fully static site — **pure
HTML, CSS and JavaScript with zero frameworks, zero build step and no backend** —
and optimised for instant static deployment on [Vercel](https://vercel.com).

---

## ✨ Highlights

- **100% static** — no Node build, no bundler, no dependencies to install.
- **Cinematic UI** — animated hero, particle field, interactive maps, ROI
  calculator, animated charts and a live app mockup.
- **Performance-first** — `requestAnimationFrame`-driven animations,
  rAF-throttled scroll listeners, debounced resize handling, and work paused
  when off-screen via `IntersectionObserver`.
- **Fully responsive** — tuned layouts for mobile, tablet and desktop.
- **SEO-ready** — full meta, Open Graph and Twitter Card tags, canonical URL,
  `site.webmanifest` and a generated social share image.
- **Resilient** — animated loading screen with multiple fail-safes so the page
  is never stuck, even if JavaScript is disabled or fails to load.
- **Accessible** — keyboard focus rings, `prefers-reduced-motion` support and
  ARIA labelling.

---

## 📁 Project structure

```
.
├── index.html          # Markup + SEO / Open Graph / icon metadata
├── style.css           # All styles (design tokens, layout, animations, responsive)
├── script.js           # All behaviour (vanilla JS, IIFE, no globals)
├── favicon.ico         # Multi-resolution favicon (16/32/48)
├── site.webmanifest    # PWA / installable web app manifest
├── vercel.json         # Vercel static config (clean URLs, caching, security headers)
├── README.md
├── assets/             # Shared downloadable assets (PDFs, docs) — add as needed
├── images/             # Raster images — includes the generated og-cover.png
├── videos/             # Video files — add as needed
└── icons/              # favicon.svg, app icons, apple-touch-icon
```

All asset paths in the code are **relative** (`./style.css`, `./icons/...`),
so the site works identically from any deploy URL or subpath.

---

## 🚀 Deploy to Vercel

The project is deploy-ready as-is. Pick whichever method suits you.

### Option 1 — Drag & drop (fastest)

1. Go to **<https://vercel.com/new>**.
2. Drag the **entire project folder** onto the upload area.
3. Vercel detects a static site automatically — no settings needed.
4. Click **Deploy**. The site is live in seconds.

### Option 2 — Vercel CLI

```bash
npm i -g vercel      # one-time install
cd "Nur Energetics"  # the project folder
vercel               # follow the prompts (preview deploy)
vercel --prod        # promote to production
```

When asked, accept the defaults:
- **Framework Preset:** `Other`
- **Build Command:** *(leave empty)*
- **Output Directory:** `.` *(the project root)*

### Option 3 — Git integration (continuous deploy)

1. Push this folder to a GitHub / GitLab / Bitbucket repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Framework preset **Other**, no build command, output directory `.`.
4. Every push to the default branch redeploys automatically.

There is **no build step** — Vercel serves the files directly.

---

## ⚙️ `vercel.json`

```jsonc
{
  "cleanUrls": true,        // /index.html is served at /
  "trailingSlash": false,   // no forced trailing slash
  "headers": [ ... ]        // security headers + long cache for static assets
}
```

- **Security headers** (`X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy`) are applied to every response.
- **Images / icons / fonts** are cached for one year (`immutable`).
- **`style.css` / `script.js`** use `must-revalidate` so content updates appear
  immediately on the next deploy (filenames are not content-hashed).

---

## 🔧 Customise before going live (optional)

The site works perfectly with the defaults. For best SEO and social previews on
**your own domain**, update these in `index.html` after the first deploy:

| Tag                              | Default        | Recommended for production            |
|----------------------------------|----------------|---------------------------------------|
| `<link rel="canonical">`         | `./` (relative)| `https://your-domain.com/`            |
| `og:image` / `twitter:image`     | `./images/og-cover.png` | absolute `https://your-domain.com/images/og-cover.png` |

Some social platforms require **absolute** URLs for share images. The relative
path works for the page itself; switch to an absolute URL once your domain is known.

To replace the social share image, drop a 1200×630 PNG/JPG at
`images/og-cover.png`.

---

## 🖥️ Local preview

It is a plain static site, so any static server works:

```bash
# Python 3
python -m http.server 5500

# Node
npx serve .
```

Then open <http://localhost:5500>. You can also just open `index.html`
directly in a browser, though a local server is recommended so that relative
paths and the web manifest resolve exactly as they will in production.

---

## 🧰 Tech

- **HTML5** — semantic markup, inline SVG illustrations.
- **CSS3** — custom properties, grid/flex layouts, `backdrop-filter`,
  `clamp()` fluid type, keyframe animations.
- **Vanilla JavaScript (ES2020)** — single IIFE, no globals, no libraries.
- **Google Fonts** — Inter, Poppins, Space Grotesk (loaded from the Google CDN
  with system-font fallbacks if unavailable).

No framework. No backend. No database.

---

© 2026 NUR Energetics. Designed for the energy of the future ⚡
