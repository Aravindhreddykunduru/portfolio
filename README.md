# Aravindhreddy Kunduru — Cinematic 3D Data Engineering Portfolio 

A single-page portfolio for **Aravindhreddy Kunduru, Data Engineer at Low Code Labs, Hyderabad, India**. It combines a real React hero, a cinematic AWS-cloud opening animation and one persistent WebGL world that the visitor flies through while scrolling.

**Stack:** React 19 · Vite 8 · TypeScript · Tailwind CSS 4 · Three.js via React Three Fiber / Drei / postprocessing · GSAP ScrollTrigger · Framer Motion · Lenis smooth scroll · Zustand.

---

## 1. Quick start

```bash
npm ci                    # install exact versions from package-lock.json
cp .env.example .env      # optional: add public contact email / phone
npm run dev               # http://localhost:5173
npm run build             # type-check (tsc -b) + production build into dist/
npm run preview           # serve the production build
npm run lint              # oxlint (0 errors; a few react-compiler warnings remain)
```

URL helpers (for testing):

| URL | Effect |
|---|---|
| `/?nointro` | Skip the opening animation |
| `/?introT=12.5` | Freeze the intro at 12.5 s (screenshots) |
| `/?still` | Disable camera damping (deterministic screenshots) |

---

## 2. Page structure

Sections, in scroll order (ids are used by the navigation):

| Nav label | id | Content |
|---|---|---|
| Home | `top` | Hero: name, role, company, location, portrait, holographic panels, buttons |
| About | `about` | About cards and timeline |
| Experience | `experience` | DATA ENGINEER · LOW CODE LABS · HYDERABAD, INDIA, current work |
| Skills | `skills` | Skills grouped by area |
| (ecosystem) | `ecosystem` | Data-engineering ecosystem scene |
| Oasis | `oasis` | OASIS DATALAKE — SAP SOURCE → BRONZE → SILVER → GOLD (Medallion) |
| Veda | `veda` | VEDA — AWS hosting / infrastructure stage |
| (flow) | `flow` | Data-flow journey |
| Education | `education` | Education, certifications, academics |
| Contact | `contact` | LinkedIn, location, email/phone (when configured) |

The nav shows "Oasis" and "Veda" (the reference image's "Q&AS"/"YEDA" were misrenders). To rename, edit `nav` in `src/data/content.ts`.

---

## 3. Editing content (single source of truth)

**All copy lives in `src/data/content.ts`** — profile, nav, about, timeline, skills, projects, education, contact. Nothing is hard-coded elsewhere, and nothing in the site was invented: if a fact is not in `content.ts`, it is not shown. Add or correct details there.

### Contact details
Email and phone are not committed. Set public values in `.env`:
```
VITE_CONTACT_EMAIL=you@example.com
VITE_CONTACT_PHONE=+91XXXXXXXXXX
```
They are bundled into the public site — never put secrets in `VITE_*` variables.

### Resume
**No resume PDF is bundled.** Put your PDF (any `*.pdf` name) in `src/assets/resume/`. `src/lib/resume.ts` discovers it at build time and "Download Resume" (nav, mobile menu) then downloads it as `Aravindhreddy-Kunduru-Resume.pdf` (this path was tested). Until a PDF exists the button shows an honest notice instead of a dead link.

---

## 4. The hero (real components, not an image)

`src/hero/`
- `HeroSection.tsx` — desktop composition on a fixed 1512×801 stage scaled with container-query units (`cqw`), stacked layout below 1180 px. Left: status chip, name, DATA ENGINEER, LOW CODE LABS, Hyderabad, tagline, **Explore Projects** (→ `#oasis`), **Contact Me** (→ `#contact`), **Replay animation**. Right: portrait with a holographic backdrop, platform rings and floating panels.
- `HoloPanel.tsx` — Data Pipeline, Cloud Infrastructure and Medallion Architecture panels.
- `art.tsx` — procedural SVG art (skyline, globe, cylinders, gears, cloud, racks).
- Interactions: parallax + floating panels, animated dashed connection lines with travelling dots, pointer-following light, glowing buttons, glowing active nav item. All disabled/reduced under `prefers-reduced-motion`.

### Portrait
`public/portrait/portrait-hoodie.webp` (PNG fallback alongside) is the black-hoodie person cut out of the finalized hero PNG: original pixels, lossless, with only a transparency mask added. The face is **not** regenerated, retouched, filtered or reconstructed with particles; only an outer CSS glow surrounds the silhouette.
`source-assets/` keeps the untouched original (`hero-final-original.png`, SHA-256 `214026e5…393e`), the cutout, and the old photo (unused, not served).

---

## 5. Opening animation

`src/intro/` — lazy-loaded, **about 14 seconds**, plays **once per browser session**.

Sequence: AWS cloud forms and pulses → five service groups land on platforms with connection lines → panels dissolve into particles → particles gather into a generic energy silhouette placed where the portrait will be → an iris mask opens onto the live hero.

- Controls: **Skip Intro** (also `Esc`), **Continue to Portfolio** (appears from ~10.6 s), **Replay animation** (under the hero buttons).
- Files: `config.ts` (timeline `T`, service groups, `heroRect()` shared by HTML and WebGL), `AWSIntroSequence.tsx` (canvas, driver, finish logic), `AWSIntroScene.tsx`, `AWSCloudScene.tsx`, `AWSServiceGroup/Node/Network.tsx`, `AWSParticleSystem.tsx`, `ParticleTransition.tsx`, `silhouette.ts` (hand-defined shape, **not** derived from the photo), `IntroControls.tsx`.
- **Failsafes** so the page can never stay covered: one idempotent `finish()`, a watchdog ending the intro shortly after its timeline, a 32 s hard timeout, WebGL context-loss handling, an error boundary in `App.tsx`, and the background world is paused while the opaque intro plays.
- Reduced-motion users and browsers without WebGL skip the animation.
- Service icons are neutral glyphs, not AWS logos (set `iconUrl` in `config.ts` to use licensed icons).

---

## 6. The 3D world

`src/scenes/` — one persistent canvas (`World.tsx`) flying along a z-axis path through per-section environments (`lib/world.ts` `ENV`, shots in `shots.ts`, camera rig in `rig.ts`).

- Environments: neural universe (`Hero.tsx`, `neural.tsx`), corridor, `Ecosystem.tsx`, `Oasis.tsx`, `Veda.tsx`, `Flow.tsx`, `Contact.tsx`.
- Atmosphere: dust particles with depth parallax, comet trails and rotating wireframe drifters (`Ambient.tsx`), pointer parallax, bloom and vignette, brightened palettes (`palettes.ts`).
- **Section-aware intensity:** `INTENSITY` in `World.tsx` eases brightness per section so text stays readable.
- Performance: adaptive DPR and reduced particle counts on mobile, lazy-loaded 3D bundle, no-WebGL DOM fallback.

---

## 7. Typography system

Reusable fluid `clamp()` classes in `src/index.css`:
`.eyebrow`, `.display-xl`, `.title-lg`, `.title-md`, `.lead`, `.label`, `.t-card-title`, `.t-body`, `.t-body-sm`, `.t-tl-title`, `.t-tl-text`, `.t-meta`, `.t-btn`.
Metadata text never goes below 13 px. Hero name scales roughly 64–104 px. Fonts are bundled via `@fontsource` (Inter, Sora, Space Grotesk, IBM Plex Mono, Instrument Serif) — no external requests.

---

## 8. Project layout

```
index.html              meta, JSON-LD, portrait preload
public/                 favicon, robots.txt, portrait/
source-assets/          untouched originals (not served)
src/
  App.tsx               layout, intro boundary, sections
  data/content.ts       ALL copy — edit here
  hero/                 real-component hero
  intro/                opening animation
  scenes/               WebGL world
  components/           Nav, Story, Skills, Projects, Closing, ResumeButton, primitives
  lib/                  store (zustand), scroll (Lenis/GSAP), resume, env, world constants
  assets/resume/        drop your PDF here
```

State (`src/lib/store.ts`): `intro`, `reveal`, `introKey`, `replayIntro`, `endIntro`, `section`, `ready`, `webgl`.

---

## 9. Accessibility and resilience

Real `<a href="#id">` links, keyboard-reachable controls, `aria-live` intro captions, `prefers-reduced-motion` support, semantic landmarks, SEO meta + JSON-LD, honest missing-resume notice, no horizontal overflow from 360 px to 1920 px.

---

## 10. Deploy

- **Vercel:** import the repo, add the two env vars, deploy (`vercel.json` included).
- **Netlify:** `netlify.toml` included (build `npm run build`, publish `dist`).
- **Cloudflare Pages:** build `npm run build`, output `dist`.

---

## 11. What was tested (final build)

Run in Chromium with **software WebGL**: `npm ci`, `npm run build`, `npm run lint` (0 errors); intro ends by itself (~14 s); portrait and overlay state after normal end, Skip, Replay and Continue; returning visit (no intro); `?nointro`; `?introT=12.5`; stalled animation loop, WebGL context loss and 4× CPU throttle all recover; every nav link scrolls to its section; mobile menu; widths 1920, 1440, 1366, 1024, 768, 430, 390, 360 with no overflow and the portrait visible; no console errors.

**Not verified:** real-GPU frame rate (software rendering makes heavy 3D sections slow to draw during tests), real-device mobile behaviour.

## 12. Known notes

- No resume PDF ships with the project (see §3).
- ~39 non-error lint warnings come from React-compiler rules on R3F idioms (refs/mutation in render loops) and a footer `Date`; they are harmless.
- AWS service icons are generic, not official logos.
