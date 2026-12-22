# Syarip Muhammad Abdillah - Engineering Portfolio & Technical Blog

> **Live Website:** [https://syarifabdillah.my.id](https://syarifabdillah.my.id)

A minimalist, responsive engineering portfolio and technical blog built with [Hugo](https://gohugo.io/) for a Lead System Engineer / Platform & DevOps specialist.

---

## ⚡ Features

- **Editorial design system:** high-contrast white and electric-blue palette (`#1d4ed8` / `#388bfd`), Inter and Fira Code typography.
- **Dark/light mode without flash:** follows the visitor's system preference until they pick a theme; the choice is applied before first paint.
- **Home page:** intro, calls to action and the latest articles.
- **Documentation search:** instant client-side search over titles, tags and summaries, with topic filters (configured in `params.docFilters`) and `?q=` deep links (e.g. `/posts/?q=kubernetes`).
- **Articles:** table of contents, copy-code buttons, heading anchor links, share bar, tags, related articles and previous/next navigation.
- **Optimized images:** post images are served as responsive, lazy-loaded WebP (`srcset`, explicit `width`/`height`) by a Markdown render hook.
- **SEO:** canonical URLs, Open Graph and Twitter cards with per-article preview images, JSON-LD (`Person`, `WebSite`, `TechArticle`, `BreadcrumbList`), sitemap, `robots.txt` and RSS with full content.
- **Security headers:** HSTS, CSP, Permissions-Policy and others via Netlify `_headers`.
- **Accessibility:** skip link, keyboard-operable controls, visible focus styles, `prefers-reduced-motion` support.
- **Print-friendly resume:** `@media print` rules for clean, ATS-friendly CV printing.

---

## 🛠️ Tech Stack

- **Static site generator:** Hugo Extended **v0.164.0** (same version locally, on Netlify and in CI)
- **Theme base:** Hello Friend NG, vendored in `themes/` and customized through project-level overrides in `layouts/` and `assets/`
- **Styling:** `assets/css/custom.css` (minified and inlined at build time)
- **Hosting:** Netlify (`netlify.toml`)

---

## 📁 Project Layout

| Path | Purpose |
| --- | --- |
| `content/posts/<Article>/index.md` | Articles as page bundles; images live in the bundle's `images/` folder |
| `layouts/partials/head.html` | Meta tags, Open Graph, fonts, inlined CSS |
| `layouts/partials/structured-data.html` | JSON-LD |
| `layouts/partials/single-main.html` | Article and page layout (meta, TOC, share bar, tags, related, nav) |
| `layouts/_default/_markup/render-image.html` | Responsive WebP images |
| `layouts/index.redirects` | Generates Netlify `_redirects` (301) from front-matter `aliases` |
| `assets/js/` | Site scripts (bundled, minified and fingerprinted) |
| `static/_headers` | Security and cache headers |

---

## ✍️ Writing a New Article

```bash
hugo new content "posts/My New Article/index.md"
```

Fill in `title`, `description` (about 150 characters), `tags` and optionally `cover`, then put images in the bundle's `images/` folder and reference them with `![alt text](./images/file.png)`. Keep source images at most about 1600 px wide; Hugo generates the WebP sizes. When you update a published article, set `lastmod`.

If you rename an article's URL, add the old path under `aliases:` so it is redirected with a 301.

---

## 🚀 Local Development

```bash
git clone https://github.com/sectenzorg/personal-website.git
cd personal-website
hugo server -D
```

Open [http://localhost:1313](http://localhost:1313).

## 📦 Production Build

```bash
hugo --gc --minify
```

The site is generated in `public/`. Pull requests are built and link-checked by GitHub Actions (`.github/workflows/build.yml`).

---

## 📄 License

Content © [Syarip Muhammad Abdillah](https://syarifabdillah.my.id). Theme based on Hello Friend NG.
