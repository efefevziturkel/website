# Design System — Bonanza 3D WebGL Spatial Studio

<!-- impeccable:design-schema 1 -->

## Home Page (current)

`/` renders `src/components/home/HomePage.tsx` with `src/app/home.css` (all rules and colour tokens under `.tsl`) and the copy in `src/data/homeCopy.ts`.

- **Flow:** dark opening (`OpeningStage`) → corridor walk past the sentences in `walk` (`homeCopy.ts`; an empty entry is a stop without text, the corridor grows with the number of entries) → white light opens → bright paper sections alternating with night sections, joined by halftone edges (`HalftoneEdge`).
- **Palette:** paper `#FAFAF7`, ink `#0D1012`, slate `#5B6560`, night `#060A08`, bone `#EEF0EC`, accent orange `#FF5A1F` (`#C93A05` for text on paper), neon red `#FF2E4A` in the opening beam.
- **Corridor (`WebGLTunnelCanvas light="neon"`):** palette measured from Bonanza Studios' corridor. Green-black ground `#020403`, dim copper wall and ceiling dots, neutral floor dots, rounded dark portals every 1.8 units as thin teal-grey outlines (`#1B353A`). A few portals are lit neon tubes: amber (`#E9C29A`, core `#FFFBF2`) at the doorway, then dark, cyan (`#8EE0E8`, core `#E9FDFE`), amber, repeating. Lit portals tint nearby wall dots and reflect in the glossy floor. At the end (`endRef`) the corridor floods teal (`#153237` → `#26535C`) and the light in the middle swells to white before the paper sections open.
- **Headline type (`KineticText`):** letters slide up one by one with the scroll (corridor lines follow the walk; the hero headline stands still from the start) and the key phrase sits in a tilted pill: blue `#2B3BFF`, lime `#B6F23A` or pink `#F0289B`. Body copy stays still. Reduced motion shows the finished text.
- **Word scrub (`WordScrub`, in `#fark`):** one sentence whose words light up in turn with the scroll, key words filling blue, lime or pink pills, while a small label rides above the first line.
- **Dock (`HopDock`):** night-toned glass bar with one icon per section and the language switch. A ball sits in a notch over the section on screen, with its name below, in the colour of that section's heading pill (blue, lime or pink); when the section changes, the ball hops over and the notch reopens where it lands (0.42 s). The dock shrinks to 82% while the page scrolls, except on hover or keyboard focus. Reduced motion: the ball moves without hopping.
- **No scrollbar** on the home page (`html:has(.tsl)`), so the opening feels like falling into the page; wheel, touch and keyboard scrolling are unchanged.
- The sections below describe the previous room-based home page. Its components are still in `src/components` but no route uses them; the subpages still use its colour tokens.

## Visual World

Combines **Bonanza Studios' Awwwards spatial architecture** (real GPU WebGL/GLSL 3D architectural tunnel intro & page ending, strictly non-overlapping Z-axis room progression, hardware LED dot-matrix displays, scroll-assembled prototype layers, and a bottom frosted Floating Dock with rising mega-menus) with Efe Fevzi Türkel's committed 6-color studio palette.

1. **Ray-Intersected GPU WebGL 3D Architectural Corridor (`WebGLTunnelCanvas` & `BonanzaIntro`):** Opens with a 1.9s entry overlay (`000% → 100%` LED counter) over the still corridor. Scrolling drives a damped Z-axis camera (`BonanzaSpatialStage`) with reading dwell plateaus across 6 non-overlapping 3D stages (`0.42 + 0.52 = 0.94 < 1.0`, eliminating overlapping room ghosting) as the surrounding 3D GLSL gallery shifts smoothly across `#111111` → `#FAFAF7` → `#E9E9FB` → `#FAFAF7` → `#E9E9FB` → `#2B3BFF`.
2. **Frosted Obsidian Floating Dock with Rising Mega-Menus (`BonanzaDock`):** Bottom-centered frosted glass pill dock (`backdrop-filter: blur(20px) saturate(160%)` on desktop, solid dark pill on mobile for zero scroll jank) with hover-triggered rising **Tools & Stack** and **Selected Projects** mega-menus, a full **Studio Navigation Matrix** (including 3D Intro Replay, TR/EN toggle, and localized CV PDF), and an electric lime `İletişim ↗` CTA.
3. **Hardware LED Dot-Matrix & Z-Synced Word Scrub (`LedMatrixDisplay`, `ScrubTextReveal`):** Glowing `#B6F23A` / `#2B3BFF` 8×3 pixel LED badges pair with Z-depth-scrubbed thesis statements whose accent words fill inside `#2B3BFF`, `#B6F23A`, and `#F0289B` pills beneath a travelling active-word sticker.

## Color Tokens

Defined in a single `:root` block in `src/app/globals.css`:

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--bg-hero-black` | `#111111` | Room 01 Hero & WebGL Intro Portal ground |
| `--bg-light` | `#FAFAF7` | Room 02 & Room 04 warm studio white ground |
| `--bg-lavender` | `#E9E9FB` | Room 03 & Room 05 soft lavender ground |
| `--color-blue` | `#2B3BFF` | Room 06 full electric blue portal finale, active dock pills, SVG circuit |
| `--color-lime` | `#B6F23A` | Primary CTAs (`#111111` ink, 14.6:1), LED pixels, brand accent character |
| `--color-pink` | `#F0289B` | Scrub word pills & comparison badges (`--color-pink-ink: #B8146E` for small text on light surfaces, ≥5.4:1) |
| `--text-main` | `#111111` | Primary ink on light/lavender surfaces (15.8:1–18.2:1) |
| Hero neon red (shader) | `#FF2E4A` | `HeroDotField` beam right side + flickering halftone-dissolve LEDs (hsl 352° 100% 59%, same saturation/lightness as Bonanza's `#2fd6ff` cool accent) |
| Hero warm orange (shader) | `#FF5A1F` | `HeroDotField` beam left side + dissolve LEDs |

## Hero Dot Field & Large / Small Screens

- **`HeroDotField`:** Room 01 background — 8px LED dot grid on `#08080A`, a light beam falling onto a dot-matrix bar glyph (warm orange left, neon red right), pointer glow, and a wavy halftone dissolve front whose edge LEDs flicker orange / neon red. Desktop: the front follows scroll depth and reveals the WebGL corridor. Phones: the hero is a full `100svh` screen and the front rises as it scrolls away.
- **4K / 5K:** Above `1900×1000` CSS px, rooms, dock, corner chip and modals get `zoom: var(--ui-zoom)` (1.12 → 2.4). Both shaders cap rendering at ≈2560×1600 pixels per frame; the corridor skips frames that would be identical.
- **Phones:** `viewport-fit: cover` + `env(safe-area-inset-*)` on dock, corner chip and section padding; the dock's tabs scroll inside it so menu + İletişim always fit.

## Corridor Motion Rule

- The corridor moves **only on scroll**: no clock, no pointer sway, and the entry overlay shows it standing still. Walls are a fine, dense (72×80 per unit) near-black dot grid, with the side walls lifted to charcoal grey as if faintly lit at eye level; panels vary slightly in brightness so walking past them is readable in the dark.

## Typography

- **Display (`--font-display`):** `Space Grotesk` (`700`), line height `0.98–1.02`, tracking `-0.036em`.
- **Body (`--font-body`):** `DM Sans` (`400–700`), concise editorial measure (`50–64ch`).
- **Technical / LED (`--font-mono`):** `JetBrains Mono` (`500–700`), `tabular-nums` for clocks, counters, and layer badges.

## Editable Copy & Motion Budget

- **Single Copy & Stack File:** All headlines, short descriptions, scrub tokens, 23-item `TOOLS_LIST` (including `Kubernetes` and `Git & GitHub`), comparison placeholders, and FAQ entries live in `src/data/siteContent.ts`.
- **Mobile & Reduced-Motion Fallback:** Screens `≤ 1024px`, coarse pointers, and `prefers-reduced-motion: reduce` automatically switch to a zero-jank vertical section flow separated by halftone `.dot-burn-divider` edges.

## Raster Asset Provenance

| Asset Path | Provenance / Origin | Usage |
| :--- | :--- | :--- |
| `public/assets/credit_risk_dashboard.png` | Pre-existing author project artifact (Credit Risk Analytics Excel/SQL dashboard) | Room 05 Showcase Card 01, Project Modal, `/projeler/kredi-risk-analitigi/` |
| `public/assets/ecommerce_dashboard.png` | Pre-existing author project artifact (E-Commerce Sales & Operational Analytics dashboard) | Room 05 Showcase Card 02, Project Modal, `/projeler/e-ticaret-satis-analitigi/` |
| `public/assets/desk_scene.jpg` | Pre-existing author studio scene asset | Room 05 Showcase Card 03, Project Modal, `/projeler/kisisel-portfolyo-platformu/` |
| `public/assets/avatar.jpg` | Pre-existing author portrait | Open Graph / Twitter Card metadata |
