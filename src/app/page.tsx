import React from 'react';
import type { Metadata } from 'next';
import { SpatialProvider } from '@/context/SpatialContext';
import { BonanzaIntro } from '@/components/BonanzaIntro';
import { BonanzaSpatialStage } from '@/components/BonanzaSpatialStage';
import { BonanzaDock } from '@/components/BonanzaDock';
import { HeroSection } from '@/components/HeroSection';
import { ProcessScrubSection } from '@/components/ProcessScrubSection';
import { ToolsCurveSection } from '@/components/ToolsCurveSection';
import { DifferenceSection } from '@/components/DifferenceSection';
import { SelectedWorksSection } from '@/components/SelectedWorksSection';
import { FinalePortalSection } from '@/components/FinalePortalSection';
import { ModalsAndFx } from '@/components/ModalsAndFx';
import { SITE_URL } from '@/data/projects';
import { OG_COVER, ROBOTS, SEO_DESCRIPTION, SEO_TITLE, SITE_NAME } from '@/data/seo';
import { FAQ_ITEMS } from '@/data/siteContent';

export const metadata: Metadata = {
  alternates: { canonical: `${SITE_URL}/` },
  robots: ROBOTS,
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    locale: 'tr_TR',
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    images: [OG_COVER],
  },
  twitter: {
    card: 'summary_large_image',
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    images: [OG_COVER],
  },
};

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map((item) => ({
    '@type': 'Question',
    name: item.question.tr,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer.tr,
    },
  })),
};

export default function HomePage() {
  return (
    <SpatialProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd),
        }}
      />

      <BonanzaIntro />

      <main>
        <BonanzaSpatialStage
          rooms={[
            <HeroSection key="hero" />,
            <ProcessScrubSection key="surec" />,
            <ToolsCurveSection key="araclar" />,
            <DifferenceSection key="fark" />,
            <SelectedWorksSection key="projeler" />,
            <FinalePortalSection key="iletisim" />,
          ]}
        />
      </main>

      <BonanzaDock />
      <ModalsAndFx />
    </SpatialProvider>
  );
}
