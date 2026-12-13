import { SITE_URL } from './projects';

/** Google ve sosyal medya için sitenin kimlik bilgileri. Değiştirmek için tek yer burası. */

export const SEO_TITLE = 'Efe Fevzi Türkel | Veri Bilimci & Full-Stack Geliştirici';

export const SEO_DESCRIPTION =
  'Veri bilimi ve full-stack web geliştirme üzerine çalışan bilgisayar mühendisliği öğrencisi Efe Fevzi Türkel: Python, SQL, Power BI, React ve Next.js projeleri.';

export const SITE_NAME = 'Efe Fevzi Türkel';

export const OG_COVER = {
  url: `${SITE_URL}/assets/og-cover.png`,
  width: 1200,
  height: 630,
  alt: 'Efe Fevzi Türkel: Veri Bilimci ve Full-Stack Geliştirici',
};

export const ROBOTS = {
  index: true,
  follow: true,
  googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
} as const;

export const PERSON = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#kisi`,
  name: 'Efe Fevzi Türkel',
  alternateName: 'Efe Türkel',
  url: `${SITE_URL}/hakkimda/`,
  image: `${SITE_URL}/assets/avatar.jpg`,
  jobTitle: 'Veri Bilimci ve Full-Stack Geliştirici',
  description: SEO_DESCRIPTION,
  affiliation: { '@type': 'CollegeOrUniversity', name: 'İstanbul Nişantaşı Üniversitesi' },
  address: { '@type': 'PostalAddress', addressLocality: 'İstanbul', addressCountry: 'TR' },
  knowsLanguage: ['tr', 'en'],
  knowsAbout: [
    'Veri bilimi',
    'Veri analizi',
    'Full-stack web geliştirme',
    'Makine öğrenmesi',
    'Kredi risk analitiği',
    'Python',
    'SQL',
    'Power BI',
    'React',
    'Next.js',
    'TypeScript',
  ],
  sameAs: [
    'https://github.com/efefevziturkel',
    'https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel',
  ],
};

export const SITE_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    PERSON,
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#site`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      inLanguage: 'tr-TR',
      publisher: { '@id': PERSON['@id'] },
    },
  ],
};

/** Arama sonucunda adresin yerine "Ana sayfa › …" yolunu gösterir. */
export function breadcrumbJsonLd(name: string, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name, item: url },
    ],
  };
}
