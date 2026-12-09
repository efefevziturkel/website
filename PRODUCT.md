# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are data science, business intelligence, and financial risk hiring managers, technical recruiters, and engineering leads (banking, fintech, consulting, and technology companies in Turkey and internationally) evaluating Efe Fevzi Türkel for Data Analytics, Data Science, or Financial Risk internship and junior project roles.

## Product Purpose

An interactive, bilingual (TR / EN) portfolio and case-study showcase for Efe Fevzi Türkel (3rd-year Computer Engineering student at Istanbul Nişantaşı University) that demonstrates quantitative rigor, relational SQL & Python modeling, BI reporting, and AI-assisted modern web engineering, leading visitors to inspect projects, open/download the localized CV PDF, and send a direct inquiry.

## Positioning

Combines financial risk analytics & quantitative engineering depth (3-tier NPL credit risk segmentation, SQL relational modeling, 250K+ processed data rows, operational e-commerce loss matrices) with studio-grade interactive frontend craft—built as a fast, hardened Next.js 15 static export rather than a generic student resume template.

## Operating Context

- Deployed as a static export (`output: 'export'`) to GitHub Pages (`https://efefevziturkel.github.io/website/`) via GitHub Actions (`.github/workflows/deploy.yml`).
- Inspected on both desktop recruiting screens (1280px–1600px) and mobile devices (390px–430px), where smooth scrolling and immediate navbar accessibility are critical.
- Includes dedicated SEO case-study routes under `/projeler/[slug]/` alongside the main portfolio experience.

## Capabilities and Constraints

- **Stack:** Next.js 15 (App Router), React 19, TypeScript, CSS custom properties, static export (`images: { unoptimized: true }`, `basePath: '/website'` in production).
- **Mandatory Preserved Features:**
  - Instant bilingual switching (`TR` / `EN`) without page reload (`src/data/translations.ts`, `PortfolioContext`).
  - Dynamic bilingual CV PDF routing (`assets/Efe_Fevzi_Turkel_CV_TR.pdf` for TR, `assets/Efe_Fevzi_Turkel_CV_EN.pdf` for EN).
  - Hardened Formspree contact form (`https://formspree.io/f/maeelbre`) with `_gotcha` honeypot, 60-second `localStorage` cooldown, CRLF/SMTP header sanitization, strict 4-field allowlist, `credentials: 'omit'`, and 12s `AbortController` timeout.
  - Strict client-side security hygiene: CSP meta tag, SRI on external stylesheets, XSS-safe `SafeRichText` (no `dangerouslySetInnerHTML` for user/translation strings), `Object.freeze` immutable dictionaries, URL allowlists (`isSafePdfUrl`, `isSafeAssetImageUrl`, `isSafeRepoUrl`), `rel="noopener noreferrer"` on external links.
  - Cloudflare Web Analytics beacon preserved in `src/app/layout.tsx`.
  - No background audio/music player.
- **Mobile Performance Constraint:** Zero scroll jank on coarse-pointer / narrow screens; heavy 3D/canvas effects must scale down or pause gracefully on mobile while keeping full visual integrity and visible navigation.

## Brand Commitments

- **Name:** Efe Fevzi Türkel (`[Efe.data]` or refined studio wordmark).
- **Explicit Reference Inspirations:**
  - `deckerj.com` — Figma-inspired artboard frames, canvas coordinates, auto-layout rulers, and tactile interactive widgets.
  - `two26.studio` — Bold kinetic scroll-linked typography and editorial pacing.
  - `bonanza-studios.com` — Spatial room / 3D corridor progression feeling on scroll and elements assembling as the visitor advances.
  - `foxstudiolot.com` — Architectural studio stages, schematic numbering, and layered stacking cards.
- **Identity Constraint:** Replace the legacy dark-navy neon-cyan/purple glassmorphism aesthetic completely; never invent fake clients, testimonials, or unverified metrics.

## Evidence on Hand

- **Real Projects & Assets (`public/assets/` / `assets/`):**
  - `assets/credit_risk_dashboard.png` — Credit Risk Analytics & Portfolio Performance Dashboard (`github.com/efefevziturkel/credit-risk-analytics-dashboard`, 3-tier DPD/NPL segmentation: 0-30 Normal, 31-90 Watchlist, 90+ NPL).
  - `assets/ecommerce_dashboard.png` — E-Commerce Sales & Operational Analytics Dashboard (`github.com/efefevziturkel/ecommerce-sales-sql-excel`, 51.6% Istanbul revenue share, 0% Apparel loss vs 25% Home & 28.58% Electronics return/loss).
  - `assets/desk_scene.jpg` & `assets/efe_character.png` & `assets/avatar.jpg` — Existing visual assets.
  - `assets/Efe_Fevzi_Turkel_CV_TR.pdf` & `assets/Efe_Fevzi_Turkel_CV_EN.pdf` — Verified bilingual CVs.
- **Verified Background:** Istanbul Nişantaşı University Computer Engineering (3rd Year, Oct 2024–Present); OPET field & operations experience (Mar 2025–Nov 2026); Coderspace Data Science & AI Certificate (Aug–Sep 2026); licensed Taekwondo discipline.
- **Absences (Do Not Fabricate):** No corporate client logos, no invented testimonials, no commercial pricing or fake benchmarks.

## Product Principles

1. **Spatial Progression Over Flat Sections:** Scrolling should feel like advancing through numbered architectural/analytical studio rooms, never an endless stack of identical dark cards.
2. **Proof Before Claims:** Surface real SQL logic, credit-risk segmentation data, and live project artifacts right inside interactive Figma-inspired artboard frames.
3. **Kinetic Typographic Authority:** Use scroll-reactive display typography to pace the narrative between dense analytical rooms and calm editorial breathing space.
4. **Zero Compromise on Speed & Security:** Every spatial motion and interactive canvas must run smoothly on both desktop and mobile while passing strict CSP/XSS and static-export constraints.

## Accessibility & Inclusion

- WCAG AA contrast across all interactive surfaces and typography.
- Full keyboard navigation, visible focus states, and strict `prefers-reduced-motion: reduce` fallback that preserves full readability and layout without spatial motion.
