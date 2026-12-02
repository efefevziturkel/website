import type { Metadata } from 'next';
import './globals.css';
import { PortfolioProvider } from '@/context/PortfolioContext';

export const metadata: Metadata = {
  title: 'Efe Fevzi Türkel | Veri Bilimi, İş Zekası & Finansal Risk Analitiği Portfolyosu',
  description:
    "İstanbul Nişantaşı Üniversitesi Bilgisayar Mühendisliği 3. sınıf öğrencisi Efe Fevzi Türkel'in Veri Bilimi, Finansal Risk Analitiği, Makine Öğrenmesi, SQL ve İş Zekası (Power BI / Excel) portfolyosu.",
  keywords: [
    'Efe Fevzi Türkel',
    'Efe Türkel',
    'veri bilimi',
    'veri analizi',
    'kredi risk analitiği',
    'finansal risk analizi',
    'data science',
    'data analyst',
    'machine learning',
    'python',
    'SQL',
    'Power BI',
    'Nişantaşı Üniversitesi',
    'bilgisayar mühendisliği',
    'portfolyo',
    'CV',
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
    siteName: 'Efe Fevzi Türkel | Veri Bilimi & Risk Analitiği Portfolyosu',
    locale: 'tr_TR',
    title: 'Efe Fevzi Türkel | Veri Bilimi & Finansal Risk Analitiği Portfolyosu',
    description:
      'Efe Fevzi Türkel: Veri analizi, kredi risk analitiği, makine öğrenmesi modelleri, SQL veritabanı mimarisi ve Power BI / Excel dashboard projeleri.',
    images: [
      {
        url: 'https://efefevziturkel.github.io/website/assets/avatar.jpg',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Efe Fevzi Türkel | Veri Bilimi & Finansal Risk Analitiği Portfolyosu',
    description:
      'Efe Fevzi Türkel: Veri analizi, kredi risk analitiği, makine öğrenmesi modelleri, SQL veritabanı mimarisi ve Power BI / Excel dashboard projeleri.',
    images: ['https://efefevziturkel.github.io/website/assets/avatar.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" data-theme="dark" className="fx-on" data-fx-lang="tr" suppressHydrationWarning>
      <head>
        {process.env.NODE_ENV === 'production' && (
          <meta
            httpEquiv="Content-Security-Policy"
            content="default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com data:; img-src 'self' data: https:; media-src 'self'; connect-src 'self' https://formspree.io https://cloudflareinsights.com https://*.cloudflareinsights.com; object-src 'none'; base-uri 'self'; form-action 'self' https://formspree.io;"
          />
        )}
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        {/* Vector SVG Favicon (No Emoji) */}
        <link
          rel="icon"
          type="image/svg+xml"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='%23070a13'/><rect x='12' y='34' width='10' height='18' rx='3' fill='%2300f2fe'/><rect x='27' y='22' width='10' height='30' rx='3' fill='%234facfe'/><rect x='42' y='12' width='10' height='40' rx='3' fill='%239d4edd'/></svg>"
        />
        {/* Google Fonts: Plus Jakarta Sans & Space Grotesk */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
        {/* FontAwesome 6 Icons CDN with SRI */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
          integrity="sha512-DTOQO9RWCH3ppGqcWaEA1BIZOC6xxalwEsw9c2QQeAIftl+Vegovlnee1c9QX4TctnWMn13TZye+giMm8e2LwA=="
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              name: 'Efe Fevzi Türkel',
              url: 'https://efefevziturkel.github.io/website/',
              jobTitle: 'Veri Bilimi & Finansal Risk Analitiği Adayı',
              affiliation: {
                '@type': 'CollegeOrUniversity',
                name: 'İstanbul Nişantaşı Üniversitesi',
              },
              sameAs: [
                'https://github.com/efefevziturkel',
                'https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel',
              ],
            }),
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
