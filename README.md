# Syarip Muhammad Abdillah - Engineering Portfolio & Technical Blog

> **Live Website:** [https://syarifabdillah.my.id](https://syarifabdillah.my.id)

Personal site, resume and technical articles of Syarip Muhammad Abdillah, built with [Hugo](https://gohugo.io/).

---

## Features

- **Design:** white, sky and navy with a blue accent (`#1d4ed8` light, `#82b1ff` dark), self-hosted Space Grotesk, Inter and Fira Code variable fonts (no third-party requests).
- **Dark/light mode without flash:** follows the visitor's system preference until they pick a theme; the choice is applied before first paint.
- **Home page:** hero with a layered illustration of the platform (`params.homeStack`), key facts (`params.homeStats`), selected work (`params.homeWork`), recent articles, contact and certifications (`params.homeCertifications`).
- **Documentation search:** press `/` to focus; instant client-side search over titles, tags and descriptions, with topic filters (`params.topics`) and deep links: `/posts/?q=kubernetes` for a search, `/posts/?topic=Kubernetes` for a topic.
- **Articles:** breadcrumbs, sticky "On this page" sidebar (collapsed on small screens; other pages opt in with `sidebar: true`), syntax highlighting, copy-code buttons, heading anchor links, share bar, author box, tags, related articles and previous/next navigation.
- **Optimized images:** post images are served as responsive, lazy-loaded WebP (`srcset`, explicit `width`/`height`) by a Markdown render hook.
- **SEO:** canonical URLs, Open Graph and Twitter cards with per-article preview images, JSON-LD (`Person`, `WebSite`, `TechArticle`, `BreadcrumbList`), sitemap, `robots.txt`, RSS with full content and `llms.txt`. Tag pages with a single article are `noindex` and left out of the sitemap.
- **Search engine verification:** set `params.verification.google` / `.bing` in `config.toml`.
- **Security:** HSTS, strict CSP (same-origin only), Permissions-Policy and others via Netlify `_headers`; `/.well-known/security.txt` (renew `Expires` before 2027-12-31).
- **Accessibility:** skip link, keyboard-operable controls, visible focus styles, `prefers-reduced-motion` support.
- **Printable resume:** `@media print` rules hide navigation and other page chrome.

---

## Tech Stack

- **Static site generator:** Hugo Extended **v0.173.0** (same version locally, on Netlify and in CI)
- **Styling:** `assets/css/custom.css`, the only stylesheet (minified and inlined at build time)
- **Hosting:** Netlify (`netlify.toml`)

---

## Project Layout

| Path | Purpose |
| --- | --- |
| `content/posts/<url-name>/` | One folder per article: `index.md`, its images, and an optional `cover.png` for link previews |
| `layouts/partials/head.html` | Meta tags, Open Graph, fonts, inlined CSS |
| `layouts/partials/structured-data.html` | JSON-LD |
| `layouts/partials/single-main.html` | Article and page layout (meta, TOC, share bar, tags, related, nav) |
| `layouts/_default/_markup/render-image.html` | Responsive WebP images |
| `layouts/index.redirects` | Generates Netlify `_redirects` (301) from front-matter `aliases` |
| `assets/js/` | Site scripts (bundled, minified and fingerprinted) |
| `static/_headers` | Security and cache headers |
| `tools/cv/cv.html` | Source of the ATS CV (`static/Syarip_Muhammad_Abdillah_CV_ATS.pdf`); rebuild with `python tools/cv/build.py` (needs Chrome or Edge and `pypdf`). Keep it in step with `content/resume/index.md` |
| `tools/stack/build.py` | Draws `assets/svg/stack.svg`, the illustration in the hero and the share image |
| `tools/og/og.html` | Source of the default share image (`static/og-image.png`); rebuild with `python tools/og/build.py` |

---

## Writing a New Article

See [WRITING.md](WRITING.md) (in Indonesian). In short: `hugo new content posts/my-article/index.md`, fill in the description and at least one topic, write, remove `draft: true`, push.

---

## Local Development

```bash
git clone https://github.com/sectenzorg/syarifabdillah.git
cd syarifabdillah
hugo server -D
```

Open [http://localhost:1313](http://localhost:1313).

## Production Build

```bash
hugo --gc --minify
```

The site is generated in `public/`. Pull requests are built and link-checked by GitHub Actions (`.github/workflows/build.yml`).

---

## License

Content © [Syarip Muhammad Abdillah](https://syarifabdillah.my.id). Icons from [Feather](https://feathericons.com) (MIT). Fonts: see `static/fonts/LICENSE.md`.
