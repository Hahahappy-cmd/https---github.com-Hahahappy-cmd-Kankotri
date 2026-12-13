# Kankotri · A Gujarati wedding invitation

A mobile-first, static React + TypeScript invitation with an animated maroon envelope, original palace and botanical SVG artwork, Gujarati and English, a canvas scratch card, ceremony timeline, family acknowledgements, countdown, photo lightbox, venue directions, calendar downloads, sharing, and optional music and WhatsApp RSVP.

Personalised for **Jeel (જીલ) & Hritvik (ઋત્વિક)**, with celebrations on **21–24 January 2027**. The wedding invitation and Baraat arrival are on **Sunday, 24 January 2027, from 4:00 PM IST**, at **Crystal Green Party Plot, Mehsana**. Hasta Melap, the main auspicious wedding ceremony, is at 7:00 PM IST. Dinner is at 7:00 PM and Kanya Vidai at 10:00 PM, at the same wedding venue. Family names, contacts, Hindu-calendar dates, dress codes, and RSVP details remain unset and hidden. The Moments gallery includes the three supplied couple photographs, optimised as WebP images. The invitation includes the supplied Vela Milan Ni recording, trimmed from 1:05 to 2:05. English name spellings can be corrected in the configuration.

## Run locally

Use Node.js **22.18+** (or Node 24+) and npm.

```sh
npm install
npm run dev
```

Open the Local URL printed by Vite, usually `http://127.0.0.1:5173`.

```sh
npm run build    # TypeScript check, static build, sharing image & initial HTML metadata
npm run preview  # Serve the production build
npm test         # Timezone, countdown, and RFC 5545 calendar tests
```

For browser checks, start `npm run dev` in a separate terminal, then:

```sh
npx playwright install chromium
npx playwright test
npm run test:production  # After building: verify compiled assets and metadata under a subpath
```

Browser checks cover 320, 375, 390, 430, 768, 1024, and 1440px in both languages, keyboard opening, language persistence, scratch reveal, menu, sharing, calendar downloads, lightbox, and RSVP. Automated Chromium coverage does not replace a final check on physical iOS/Android devices and WhatsApp's in-app browser.

The opening also has dedicated viewport checks at 320 × 568, 375 × 667, 375 × 812, 390 × 844, 393 × 852, 430 × 932, 768 × 1024, and 1440 × 900, plus landscape and dynamic-height changes. They verify maroon viewport edges, hidden inner content, readable layout, scroll containment, and locking until the exit animation finishes. To repeat these in Safari's WebKit engine:

```sh
npx playwright install webkit
npx playwright test tests/browser/opening-viewport.spec.ts --browser=webkit
```

Use `npm run format` to format the source with Prettier. Visual QA screenshots can be regenerated with `node scripts/qa-capture.mjs` while the development server is running; these stay in the ignored `.qa/screenshots/` directory.

## Personalise the invitation

Edit **`src/config/weddingConfig.ts`**. TypeScript interfaces describe every supported field. Gujarati and English UI translations live in `src/locales/gu.ts` and `src/locales/en.ts`; personal and religious text stays in the configuration.

| Configuration                                         | What it controls                                                  |
| ----------------------------------------------------- | ----------------------------------------------------------------- |
| `bride`, `groom`, `brideFirst`                        | Names in both languages, monogram initials, name ordering         |
| `dateTime`, `timezone`, `hinduDate`                   | Wedding instant and traditional calendar date                     |
| `blessings`, `familyDeity`                            | Religious text; family deity is omitted until supplied            |
| `invitation`                                          | Traditional invitation wording and both families                  |
| `days`, `ceremonies`                                  | Any number of events, grouped by date                             |
| `venues`                                              | Any number of locations, addresses, maps, and optional photos     |
| `families`                                            | Independently enabled family acknowledgements and optional photos |
| `photos`, `portrait`, `story`, `relationshipTimeline` | Personal images and story                                         |
| `contacts`, `familyAddress`                           | Hosts, call links, and WhatsApp contacts                          |
| `music`, `rsvp`, `sharing`                            | Optional interactions and sharing metadata                        |
| `palette`, `fonts`, `defaultLanguage`, `sections`     | Appearance, language, and section visibility                      |

### Dates and timezones

The envelope and Palace introduction omit dates and times. The Palace uses the wording in `invitation`; there is no separate Invitation section. The scratch card first reveals the wedding date through scratching or the tap alternative. Its contents stay hidden before interaction, including during loading and language changes. Later programme dates, countdowns, and calendars continue using the unchanged configuration. Initial metadata and the generated sharing image omit dates so link previews preserve the surprise.

Set the wedding and ceremony date/time as **local wall time in the configured IANA timezone**:

```ts
dateTime: '2027-01-24T16:00:00+05:30', // Confirmed invitation and Baraat arrival time.
timezone: 'Asia/Kolkata',
```

An explicit ISO offset such as `2027-02-14T11:30:00+05:30` is also supported. Do not enter a date just to fill the design. Null dates show an announcement message, hide calendar actions, and keep the countdown empty. Guests' own timezones do not alter the wedding's displayed local time. Supply the Hindu-calendar date yourself; it is not inferred or automatically translated.

The `days` array controls day navigation and bilingual day titles. Each ceremony includes `id`, `category`, `title`, `description`, `dateTime`, `timezone`, `venueId`, `kind`, and a colour `theme`. Meals, refreshments, and travel render as compact schedule rows; major ceremonies retain individual decorated invitations. Optional fields include `endDateTime`, `timingType`, `timingLabel`, `relatedCeremonyId`, `transportation`, `dressCode`, and `illustration`. Use `main: true` to highlight the wedding celebration. `timingType: 'programme'` with a bilingual `timingLabel` expresses Sangeet’s shared 1 PM programme; `timingType: 'invitation'` distinguishes the 4 PM wedding invitation and Baraat arrival from the 7 PM Hasta Melap, which uses `main: true`. Dinner at 7 PM and Kanya Vidai at 10 PM remain in the same wedding-day group.

Calendar downloads use UTC instants, configured descriptions, timing notes, transport information, CRLF line endings, and UTF-8-safe folding. **No end time or duration is invented.** Only Mandap Muhurat currently has a confirmed end time (9 AM). Ganesh Sthapana and Mandap Muhurat have `venueId: null` until their locations are confirmed. The other events reference four shared venue entries. Map URLs use the supplied addresses as search queries, not verified pins or guessed coordinates.

### Photographs and artwork

1. Put optimised WebP/AVIF photos in `public/images/` (roughly 1200–1600px wide is usually sufficient).
2. Replace a `photos[].src: null` with `/images/your-photo.webp`.
3. Provide accurate Gujarati and English `alt` and `caption` text.
4. Optionally set `portrait`, `families[].photo`, or `venues[].photo`.

Only real configured photos open in the full-screen, keyboard-accessible lightbox. Placeholder compositions have no fake photograph buttons. Images below the hero are lazy-loaded. Keep `src: null` to retain a designed placeholder. Verify every configured file path before sharing.

The default illustrations are original SVG React components in `src/components/decorations/Ornaments.tsx`. For custom ceremony artwork, place a file in `public/illustrations/` and set `ceremonies[].illustration`.

### Music

Add an audio file you own or have permission to use to `public/music/`, then set:

```ts
music: { src: '/music/wedding-instrumental.mp3', enabled: true, defaultOn: false, volume: 0.35 },
```

The current track is `public/music/vela-milan-ni-65-125.m4a`, a 60-second AAC excerpt of the supplied song from 1:05 to 2:05 with short boundary fades. It loops while the invitation is open. Playback starts only after a guest interaction. With `defaultOn: true` (the current setting), opening the envelope requests playback. The floating control fades music in/out and remembers the preference in session storage. Guests can pause or resume with the existing music button. Missing files and rejected playback show a friendly message. Music pauses when the tab is hidden. Set `enabled: false` to remove the control entirely.

### Optional sections, family, and RSVP

Set a key in `sections` to `false` to remove its section. Each `families[]` and `ceremonies[]` item also has its own `enabled` flag. Family acknowledgement groups remain disabled with empty names until details are supplied. This is independent of the confirmed Mameru ceremony on 22 January. `sections.story` enables the story inside the gallery; keep the gallery enabled to show it.

RSVP is disabled initially. Set `rsvp.enabled: true`, an international `rsvp.whatsapp` number with country code, and your preferred bilingual message. Keep `{name}` and `{count}` in the message template. Guests complete a name and attendee count, then WhatsApp opens with a prefilled message. **The guest sends the message themselves.** No information is sent to a backend or stored in a database.

For direct WhatsApp contacts, use international numbers. Set `phone` for click-to-call. Empty contacts produce no dead buttons. Venue map/directions links only appear when their URLs are configured; paste actual Google Maps URLs instead of a guessed destination.

### Colours, fonts, and language

Edit `palette` for the five theme colours. Edit `fonts` for CSS font-family strings. The original Gujarati and Latin fonts are bundled locally through Fontsource, with no Google Fonts or image CDN requests. To add a different font, add its local font files and corresponding `@font-face`, or install its Fontsource package and import it in `src/main.tsx`.

Gujarati is the default. The language switch stores the visitor's choice locally and changes document language, UI text, and appropriate numerals. Set both language values for personal details; the application never machine-translates names or religious information. Motion respects `prefers-reduced-motion`.

### Share previews and favicon

Set `sharing.url` to the final **public HTTPS invitation URL**, including a project subpath when applicable. Set the bilingual `sharing.title` and `sharing.description` as desired. Each build generates:

- Static Open Graph, Twitter, title, and description metadata in **`dist/index.html`**, readable without JavaScript.
- A **1200 × 630 PNG** at `dist/images/social-preview.png`, using names, date, colours, and initials.
- A monogram SVG favicon using the configured initials.

`SITE_URL`, Cloudflare's `CF_PAGES_URL`, or Vercel's production URL can provide the deployment URL when `sharing.url` is empty. You can set `sharing.image` to your own public image. Rebuild after changing the configuration. A live public URL is required for messaging platforms to retrieve the preview. WhatsApp may cache previews; its final rendering cannot be guaranteed by the site.

Native sharing is used where available, with clipboard and manual-copy fallbacks. A separate WhatsApp share action is always provided. Browser share/clipboard features generally require HTTPS, except on localhost.

## Deploy as a static site

The production output is **`dist/`**. No backend, accounts, runtime secrets, or paid integrations are required. Hosting providers' free-tier availability and limits depend on their current plans.

### Cloudflare Pages

Connect the repository in Pages. Select the Vite framework preset, set build command `npm run build`, output directory `dist`, and Node version 22.18 or newer. Configure `sharing.url` (or `SITE_URL`) with your final Pages/custom-domain address, then deploy. Alternatively build locally and upload `dist/` through Pages Direct Upload.

Official instructions: [Cloudflare Pages build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/).

### Vercel

Import the repository, select Vite, use `npm run build` and `dist`, and select a supported Node version (22.18+). Configure `sharing.url` or `SITE_URL` with the final public URL and deploy. No rewrites are necessary: navigation uses section anchors on one page.

Official instructions: [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite).

### GitHub Pages

The Vite base is relative (`./`) so compiled assets work under a repository subpath. Set `sharing.url` to `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`. The included GitHub Actions workflow builds and uploads `dist/` on pushes to `main` or manual dispatch. Enable **Settings → Pages → Source → GitHub Actions** in your repository. Set the repository Actions variable `SITE_URL` if you prefer it to a configured URL. A `.nojekyll` file is included.

Public asset paths are resolved relative to the app entry point, including on GitHub Pages. Keep config paths such as `/images/photo.webp` and `/music/music.mp3` as documented.

Official instructions: [Custom workflows with GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Structure

```text
src/
  config/weddingConfig.ts        All invitation content and settings
  locales/{gu,en}.ts             Bilingual UI copy
  components/                   Reusable ornaments, scratch card, lightbox, shared UI
  sections/                     Eleven independently maintained invitation sections
  hooks/                        Language, notifications, and audio lifecycle
  utils/                        Timezones, countdown, and ICS generation
  styles/                       Theme, opening, responsive section styles
scripts/generate-metadata.mjs    Build-time social metadata, PNG, favicon
tests/                          Unit and Playwright browser checks
public/                         Your photos, illustrations, and licensed music
```
