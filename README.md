# Elham Rahimi (伊丽) — personal website

A single-page portfolio for Elham Rahimi: Chinese interpreter, international trade &
sourcing specialist, and co-founder & product manager of
[Turquoise Jackal](https://turquoisejackal.com/).

- **Three languages** — English (default), 中文 and Deutsch, switchable in place.
- **Static** — builds to plain HTML/CSS/JS and runs on GitHub Pages as is.
- **Self-contained** — fonts, stroke data and images are bundled; nothing is loaded
  from a third-party CDN, so the site also works where Google services are blocked.

## Quick start

```bash
npm install
npm run dev        # development server with hot reload
npm run build      # production build → dist/
npm run preview    # serve the production build locally
npm run generate:cv   # re-render the downloadable CV PDFs (see below)
```

Requires Node.js 20 or newer.

## Deploying to GitHub Pages

The repository ships with `.github/workflows/deploy.yml`, which builds the site and
publishes `dist/` on every push to `main`.

1. Push the repository to GitHub.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow manually).

The build uses relative asset paths (`base: './'`), so it works unchanged on both
`<user>.github.io` and `<user>.github.io/<repository>/`.

`og:image` and `og:url` in `index.html` are absolute URLs pointing at
`https://rahimielham626-beep.github.io/` — link previews on social networks require
that. Update both if the site ever moves to another domain.

## Project structure

```
├── index.html                  HTML shell and meta tags
├── public/                     Files copied verbatim (favicon, og-image, robots.txt)
├── scripts/                    One-off asset generators (run manually)
│   ├── generate-world-dots.mjs Land mask for the trade map
│   ├── optimize-images.mjs     Portrait and logo → WebP
│   ├── generate-cv.mjs         CV → PDF, one per language (public/cv/)
│   └── cv/                     CV template and print stylesheet
└── src/
    ├── main.js                 Entry point
    ├── app.js                  Renders the sections and wires shared services
    ├── i18n/                   Translation engine and one file per language
    ├── data/                   Language-independent facts (dates, links, map routes)
    ├── sections/               One module per page section: template() + init()
    ├── components/             Reusable UI pieces (seal, preloader, cursor, rotator…)
    ├── motion/                 Smooth scroll, scroll reveals, text splitting
    ├── webgl/                  Particle scene (three.js) and its shaders
    ├── styles/                 Design tokens, base, components and per-section CSS
    ├── utils/                  DOM and environment helpers
    └── assets/images/          Optimised images used by the page
```

### How a section works

Every file in `src/sections/` exports an object with:

- `template(context)` — returns the section's HTML. Text is never written here;
  elements declare a translation key instead (`data-i18n="about.lead"`).
- `init(context)` — optional; attaches behaviour and animation.

`src/app.js` lists the sections in page order. To add, remove or reorder a section,
edit the `SECTIONS` array there.

## Editing content

| To change…                          | Edit                                                     |
| ----------------------------------- | -------------------------------------------------------- |
| Any visible text                    | `src/i18n/locales/en.js`, `zh.js`, `de.js`               |
| Email, LinkedIn, venture link       | `src/data/profile.js`                                    |
| Career entries and their dates      | `src/data/experience.js` + `experience.items` in locales |
| The six "expertise" characters      | `src/data/expertise.js` + `expertise.items` in locales   |
| Language proficiency                | `src/data/languages.js`                                  |
| Map places and routes               | `src/data/trade.js`                                      |
| Colours, type scale, spacing        | `src/styles/tokens.css`                                  |
| CV-only wording (headline, summary) | the `cv` block in each locale file                       |

The three locale files share one structure. English is the fallback: a key missing
from `zh.js` or `de.js` is shown in English rather than breaking the page.

### Replacing the portrait

Put the new photo in `source-material/` as `IMG_9181.PNG` (or change the file name in
`scripts/optimize-images.mjs`) and run `npm run generate:images`.

## The downloadable CV

`public/cv/` holds the CV as a two-page PDF in each language. The download buttons
(hero, contact section, mobile menu) always serve the file for the language currently
shown.

The PDFs are **generated from the website's own content** — the same locale files and
data modules — by `scripts/generate-cv.mjs`, so the CV and the site cannot drift apart.
After changing any text, dates or the portrait, run:

```bash
npm run generate:cv
```

It prints the CV with headless Chromium. Either install Playwright's build once
(`npx playwright-core install chromium`) or set `CHROME_PATH` to an existing
Chrome/Chromium executable. Each sheet is a fixed A4 page: if an edit makes the text
too long to fit, the script reports which page overflows and exits with an error
instead of shipping a CV with cut-off text. Layout and typography live in
`scripts/cv/cv.css`; how many career entries go on the first page is set by
`FIRST_PAGE_ENTRIES` in `scripts/cv/template.mjs`.

The CV contains email, LinkedIn and location only — no phone number or date of birth.

## Languages

The language is chosen in this order: `?lang=zh` / `?lang=de` in the URL, the
visitor's last choice (stored in `localStorage`), then English. Links such as
`https://…/?lang=de` can therefore be shared to open the site directly in German.

## Motion and accessibility

- The particle backdrop is a single WebGL canvas. It pauses while it is covered or
  the tab is hidden, and lowers its own quality on devices that cannot hold ~30 fps.
- With `prefers-reduced-motion`, the preloader, particle scene, smooth scrolling and
  reveal animations are all switched off and the content is shown immediately.
- Without WebGL, the expertise characters are shown as brush-script text instead.

## Credits

- Typefaces: Fraunces, Manrope, Noto Serif SC, Ma Shan Zheng and Vazirmatn (all SIL
  Open Font License), self-hosted through Fontsource.
- Stroke-order animation: [Hanzi Writer](https://hanziwriter.org/) with data from
  Make Me a Hanzi.
- Map land mask: Natural Earth, via `world-atlas`.
- Motion: GSAP and Lenis. 3D: three.js.

## Privacy note

`source-material/` holds the original CV and photo and is excluded from git, because
the CV contains private details (date of birth, phone number). Keep it that way if
the repository is public.
