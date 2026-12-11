import type { MetadataRoute } from 'next';
import { PROJECT_CASE_STUDIES, SITE_URL } from '@/data/projects';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const projectUrls: MetadataRoute.Sitemap = PROJECT_CASE_STUDIES.map((project) => ({
    url: `${SITE_URL}/projeler/${project.slug}/`,
    lastModified: new Date(project.datePublished),
    changeFrequency: 'monthly',
    priority: 0.9,
  }));

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/hakkimda/`,
      lastModified: new Date('2026-12-10'),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    ...projectUrls,
  ];
}
