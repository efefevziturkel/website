import React from 'react';
import type { Metadata } from 'next';
import { HomePage } from '@/components/home/HomePage';
import { SITE_URL } from '@/data/projects';
import { OG_COVER, ROBOTS, SEO_DESCRIPTION, SEO_TITLE, SITE_NAME } from '@/data/seo';
import { FAQ_ITEMS } from '@/data/siteContent';
import { getContributions } from '@/lib/githubCalendar';
import './home.css';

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

export default async function Page() {
  const github = await getContributions();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd),
        }}
      />
      <HomePage github={github} />
    </>
  );
}
