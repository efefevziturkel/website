import type { Metadata } from 'next';
import './globals.css';
import { PortfolioProvider } from '@/context/PortfolioContext';

export const metadata: Metadata = {
  title: 'Efe Fevzi Türkel | Veri Analitiği, Modern Web & Sonuç Odaklı Mühendislik',
  description:
    'Herkes AI ile site yapabiliyor; farkı doğru kurgu, temiz veri ve çalışan mühendislik yaratıyor. Efe Fevzi Türkel — Next.js 15, Python, SQL, Power BI ve finansal risk analitiği portfolyosu.',
  keywords: [
    'Efe Fevzi Türkel',
    'Efe Türkel',
    'veri analitiği',
    'veri bilimi',
    'kredi risk analitiği',
    'finansal risk analizi',
    'Next.js 15 portfolyo',
    'React 19 TypeScript',
    'Python SQL Power BI',
    'AI destekli yazılım geliştirme',
    'İstanbul Nişantaşı Üniversitesi',
    'bilgisayar mühendisliği',
  ],
  authors: [{ name: 'Efe Fevzi Türkel' }],
  referrer: 'strict-origin-when-cross-origin',
  alternates: {
    canonical: 'https://efefevziturkel.github.io/website/',
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: 'i_xtCeyPrJOUv21AsSuv6pq9dZbTn1hpmWEOvFjOUXk',
  },
  openGraph: {
    type: 'website',
    url: 'https://efefevziturkel.github.io/website/',
    siteName: 'Efe Fevzi Türkel | Veri Analitiği & Modern Web Portfolyosu',
    locale: 'tr_TR',
    title: 'Efe Fevzi Türkel | Veri Analitiği, Modern Web & Sonuç Odaklı Mühendislik',
    description:
      'Tasarımı, veriyi ve kodu sonuç getirecek şekilde birleştiriyoruz. Kredi risk analitiği, ilişkisel SQL veri modelleri ve Next.js 15 projeleri.',
    images: [
      {
        url: 'https://efefevziturkel.github.io/website/assets/avatar.jpg',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Efe Fevzi Türkel | Veri Analitiği & Modern Web Portfolyosu',
    description:
      'Tasarımı, veriyi ve kodu sonuç getirecek şekilde birleştiriyoruz. Kredi risk analitiği, SQL veri modelleri ve Next.js 15 projeleri.',
    images: ['https://efefevziturkel.github.io/website/assets/avatar.jpg'],
  },
};

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Efe Fevzi Türkel',
  url: 'https://efefevziturkel.github.io/website/',
  jobTitle: 'Veri Analitiği & Yazılım Mühendisliği Adayı',
  affiliation: {
    '@type': 'CollegeOrUniversity',
    name: 'İstanbul Nişantaşı Üniversitesi',
  },
  sameAs: [
    'https://github.com/efefevziturkel',
    'https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        {process.env.NODE_ENV === 'production' && (
          <meta
            httpEquiv="Content-Security-Policy"
            content="default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; media-src 'self'; connect-src 'self' https://formspree.io https://cloudflareinsights.com https://*.cloudflareinsights.com; object-src 'none'; base-uri 'self'; form-action 'self' https://formspree.io;"
          />
        )}
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        {/* Studio SVG Favicon (#111111 + #2B3BFF + #B6F23A) */}
        <link
          rel="icon"
          type="image/svg+xml"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='16' fill='%23111111'/><rect x='14' y='34' width='9' height='16' rx='4.5' fill='%23E9E9FB'/><rect x='27.5' y='24' width='9' height='26' rx='4.5' fill='%232B3BFF'/><rect x='41' y='14' width='9' height='36' rx='4.5' fill='%23B6F23A'/></svg>"
        />
        {/* Google Fonts: Bricolage Grotesque, Manrope & JetBrains Mono */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=JetBrains+Mono:wght@500;600;700&family=Manrope:wght@400;500;600;700&display=swap"
          rel="stylesheet"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd),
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
