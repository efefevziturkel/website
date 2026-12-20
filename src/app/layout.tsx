import type { Metadata, Viewport } from 'next';
import './globals.css';
import './process-board.css';
import { PortfolioProvider } from '@/context/PortfolioContext';
import { SEO_DESCRIPTION, SEO_TITLE, SITE_JSON_LD } from '@/data/seo';

export const metadata: Metadata = {
  title: SEO_TITLE,
  description: SEO_DESCRIPTION,
  authors: [{ name: 'Efe Fevzi Türkel' }],
  referrer: 'strict-origin-when-cross-origin',
  verification: {
    google: 'i_xtCeyPrJOUv21AsSuv6pq9dZbTn1hpmWEOvFjOUXk',
  },
};

// Telefonlarda çentik / home bar alanlarını kullan (env(safe-area-inset-*)), adres çubuğu rengi hero ile aynı
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#08080A',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        {/* Content-Security-Policy: derleme sonunda scripts/apply-csp.mjs ekler */}
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        {/* Studio SVG Favicon (#111111 + #2B3BFF + #B6F23A) */}
        <link
          rel="icon"
          type="image/svg+xml"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='16' fill='%23111111'/><rect x='14' y='34' width='9' height='16' rx='4.5' fill='%23E9E9FB'/><rect x='27.5' y='24' width='9' height='26' rx='4.5' fill='%232B3BFF'/><rect x='41' y='14' width='9' height='36' rx='4.5' fill='%23B6F23A'/></svg>"
        />
        {/* Google Fonts: Space Grotesk, DM Sans & JetBrains Mono */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..700&family=JetBrains+Mono:wght@500;600;700&family=Space+Grotesk:wght@400..700&display=swap"
          rel="stylesheet"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(SITE_JSON_LD),
          }}
        />
        <PortfolioProvider>{children}</PortfolioProvider>
        {/* Cloudflare Web Analytics */}
        <script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          crossOrigin="anonymous"
          data-cf-beacon='{"token": "a1d5e6301c4944c6b99c1a841d9fa1fc"}'
        />
      </body>
    </html>
  );
}
