# Design System — Outcome-Driven Editorial & Engineering Studio

<!-- impeccable:design-schema 1 -->

## Visual World

A confident, high-contrast editorial studio surface built around how and with what tools Efe Fevzi Türkel delivers working software and analytical systems: *"Artık herkes yapay zekayla site yapabiliyor. Ama sonuç getiren siteleri herkes yapamıyor; önemli olan başarmak."*

1. **Alternating Bold Surfaces + Black Hero + Full Blue Footer:** Opens with a `#111111` black hero featuring a blue-lavender interactive dot-grid and deepening rounded perspective tunnel (`TechGridTunnel`), transitions across alternating `#FAFAF7` (warm off-white) and `#E9E9FB` (lavender) content chapters, and closes with an edge-to-edge `#2B3BFF` vibrant blue footer featuring a live Istanbul local clock and a monumental display wordmark with one `#B6F23A` lime-green character.
2. **Signature Pinned Scrub Word-Fill & Travelling Sticker (`ScrubTextReveal`):** Key thesis statements pin cleanly on desktop (`position: sticky`) and scrub word-by-word from low opacity to solid `#111111` as the visitor scrolls (rewinding smoothly on reverse scroll), illuminating accent words inside `#2B3BFF`, `#B6F23A`, and `#F0289B` pills while a floating sticker badge glides from active word to active word.
3. **Scroll-Drawn Serpentine SVG Tools Infrastructure (`ToolsCurveSection`):** A dynamic cubic-Bézier SVG path draws progressively with scroll alongside a travelling spark icon (`IconSparkNode`), revealing oversized display tool names and opening their corresponding responsibility cards (*What layer it is* + *What we use it for*).

## Color Tokens

Defined in a single `:root` block in `src/app/globals.css`:

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--bg-light` | `#FAFAF7` | Primary open off-white section ground |
| `--bg-lavender` | `#E9E9FB` | Alternating lavender section & card ground |
| `--color-blue` | `#2B3BFF` | Vibrant Blue — primary interactive accent, active pills, SVG curve, full footer |
| `--color-lime` | `#B6F23A` | Lime Green — high-contrast primary CTAs (`#111111` ink, 14.6:1 contrast) & footer letter |
| `--color-pink` | `#F0289B` | Electric Pink — scrub word pills, comparison tags, and validation accents (`#111111` ink, 4.93:1) |
| `--text-main` | `#111111` | Primary ink on light/lavender surfaces (15.8:1–18.2:1) & Hero background |
| `--text-muted-light` | `#3B3E54` | Blue-tinted secondary body ink on `#FAFAF7` and `#E9E9FB` (≥8.3:1) |

## Typography

- **Display (`--font-display`):** `Bricolage Grotesque` (`700–800`), tight line height (`0.98–1.02`), tracking `-0.035em`.
- **Body (`--font-body`):** `Manrope` (`400–700`), `62–65ch` measure, `1.6` line height.
- **Technical / Pills (`--font-mono`):** `JetBrains Mono` (`500–700`), `tabular-nums` for clocks, metrics, and technical layer tags.

## Component Grammar & Accessibility

- **Single `<h1>`** in Hero, strict `<h2>` → `<h3>` section hierarchy, and `Person` + `FAQPage` JSON-LD structured data in `src/app/layout.tsx`.
- **Rounded Geometry:** Pill tags/buttons (`999px`) and generous rounded cards (`16px–24px`) with soft offset depth shadows.
- **60fps Motion & Reduced-Motion Budget:** Scroll scrub animations operate on `transform` and `opacity` (plus SVG `stroke-dashoffset`) inside `IntersectionObserver`-gated `requestAnimationFrame` loops. On mobile (`≤ 860px`) and `prefers-reduced-motion: reduce`, pinned scrub tracks collapse to natural document flow with full-opacity text, and background canvas animations yield to a static dot grid.

## Raster Asset Provenance

| Asset Path | Provenance / Origin | Usage |
| :--- | :--- | :--- |
| `public/assets/credit_risk_dashboard.png` | Pre-existing author project artifact (Credit Risk Analytics Excel/SQL dashboard) | Selected Works Card 01, Project Modal, `/projeler/kredi-risk-analitigi/` |
| `public/assets/ecommerce_dashboard.png` | Pre-existing author project artifact (E-Commerce Sales & Operational Analytics dashboard) | Selected Works Card 02, Project Modal, `/projeler/e-ticaret-satis-analitigi/` |
| `public/assets/desk_scene.jpg` | Pre-existing author studio scene asset | Selected Works Card 03, Project Modal, `/projeler/kisisel-portfolyo-platformu/` |
| `public/assets/avatar.jpg` | Pre-existing author portrait | Open Graph / Twitter Card metadata |
