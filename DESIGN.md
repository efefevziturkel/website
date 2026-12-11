# Design System — Bonanza 3D WebGL Spatial Studio

<!-- impeccable:design-schema 1 -->

## Visual World

Combines **Bonanza Studios' Awwwards spatial architecture** (real GPU WebGL/GLSL 3D architectural tunnel intro & page ending, strictly non-overlapping Z-axis room progression, hardware LED dot-matrix displays, scroll-assembled prototype layers, and a bottom frosted Floating Dock with rising mega-menus) with Efe Fevzi Türkel's committed 6-color studio palette.

1. **Ray-Intersected GPU WebGL 3D Architectural Corridor (`WebGLTunnelCanvas` & `BonanzaIntro`):** Opens with a 1.9s GPU WebGL portal warp entry (`000% → 100%` LED counter). Scrolling drives a damped Z-axis camera (`BonanzaSpatialStage`) with reading dwell plateaus across 6 non-overlapping 3D stages (`0.42 + 0.52 = 0.94 < 1.0`, eliminating overlapping room ghosting) as the surrounding 3D GLSL gallery shifts smoothly across `#111111` → `#FAFAF7` → `#E9E9FB` → `#FAFAF7` → `#E9E9FB` → `#2B3BFF`.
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
