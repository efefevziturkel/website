import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  PROJECT_CASE_STUDIES,
  SITE_URL,
  getProjectBySlug,
} from '@/data/projects';
import {
  IconArrowLeft,
  IconArrowRight,
  IconArrowUpRight,
  IconCheck,
  IconGithub,
} from '@/components/Icons';
import { ROBOTS, SITE_NAME, breadcrumbJsonLd } from '@/data/seo';
import { BonanzaDock } from '@/components/BonanzaDock';
import { BlueFooter } from '@/components/BlueFooter';
import { ModalsAndFx } from '@/components/ModalsAndFx';

export function generateStaticParams() {
  return PROJECT_CASE_STUDIES.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  const canonicalUrl = `${SITE_URL}/projeler/${project.slug}/`;

  return {
    title: project.seoTitle,
    description: project.seoDescription,
    keywords: project.seoKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: ROBOTS,
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      title: project.seoTitle,
      description: project.seoDescription,
      siteName: SITE_NAME,
      locale: 'tr_TR',
      publishedTime: project.datePublished,
      authors: ['Efe Fevzi Türkel'],
      images: [{ url: project.ogImage, alt: project.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: project.seoTitle,
      description: project.seoDescription,
      images: [project.ogImage],
    },
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const otherProject = PROJECT_CASE_STUDIES.find((p) => p.slug !== project.slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: project.title,
    description: project.seoDescription,
    image: project.ogImage,
    datePublished: project.datePublished,
    inLanguage: 'tr-TR',
    author: {
      '@type': 'Person',
      name: 'Efe Fevzi Türkel',
      url: `${SITE_URL}/`,
    },
    mainEntityOfPage: `${SITE_URL}/projeler/${project.slug}/`,
    keywords: project.seoKeywords.join(', '),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd(project.title, `${SITE_URL}/projeler/${project.slug}/`)
          ),
        }}
      />

      <div className="bonanza-top-corners">
        <Link href="/" className="bonanza-corner-brand">
          <span className="corner-brand-dot" aria-hidden="true" />
          <span>Efe Fevzi Türkel</span>
        </Link>
      </div>

      <main className="case-study-page">
        <div className="container-wide">
          <div style={{ marginBottom: '20px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <Link href="/#projeler" className="btn-pill btn-ghost-light">
              <IconArrowLeft size={16} />
              <span>Projelere Dön</span>
            </Link>

            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill btn-blue"
            >
              <IconGithub size={16} />
              <span>Kodu Gör</span>
              <IconArrowUpRight size={14} />
            </a>
          </div>

          <article>
            <header className="case-hero-card">
              <h1 className="case-title" style={{ marginTop: 0 }}>{project.title}</h1>
              <div style={{ marginTop: '12px' }}>
                <span className="pill-tag pill-blue pill-mono">{project.category}</span>
              </div>
              <p className="case-subtitle">{project.subtitle}</p>

              <div
                style={{
                  marginTop: '28px',
                  borderRadius: '18px',
                  overflow: 'hidden',
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg-hero-black)',
                }}
              >
                <img
                  src={`../../${project.image}`}
                  alt={project.title}
                  style={{
                    width: '100%',
                    height: 'auto',
                    maxHeight: '500px',
                    objectFit: 'contain',
                    margin: '0 auto',
                  }}
                />
              </div>

              <div className="case-highlights-grid">
                {project.highlights.map((item) => (
                  <div key={item.label} className="case-hl-card">
                    <div className="case-hl-value tabular">{item.value}</div>
                    <div style={{ fontWeight: 700, marginTop: '4px' }}>{item.label}</div>
                    <p
                      style={{
                        fontSize: '0.86rem',
                        color: 'var(--text-muted-light)',
                        marginTop: '6px',
                      }}
                    >
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </header>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                gap: '22px',
              }}
            >
              <section className="case-section-card">
                <h2 className="modal-title">Merak ettiğim soru</h2>
                <p className="modal-body-text" style={{ marginTop: '12px' }}>
                  {project.problemStatement}
                </p>
              </section>

              <section className="case-section-card">
                <h2 className="modal-title">Nasıl kurdum?</h2>
                <p className="modal-body-text" style={{ marginTop: '12px' }}>
                  {project.architectureSummary}
                </p>
              </section>
            </div>

            <section className="case-section-card">
              <h2 className="modal-title">Adım adım ne yaptım?</h2>
              <div
                style={{
                  marginTop: '18px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                  gap: '16px',
                }}
              >
                {project.methodologySteps.map((m) => (
                  <div key={m.step} className="modal-cv-box">
                    <h3
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.12rem',
                        fontWeight: 800,
                      }}
                    >
                      {m.title}
                    </h3>
                    <div style={{ marginTop: '8px' }}>
                      <span className="pill-tag pill-lime pill-mono">Adım {m.step}</span>
                    </div>
                    <p className="modal-body-text" style={{ marginTop: '8px' }}>
                      {m.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="case-section-card">
              <h2 className="modal-title">{project.sqlSnippetTitle}</h2>
              <pre className="case-code-pre">
                <code>{project.sqlSnippet}</code>
              </pre>
            </section>

            <section className="case-section-card">
              <h2 className="modal-title">Ne buldum, ne öğrendim?</h2>
              <ul className="modal-feature-list" style={{ marginTop: '16px' }}>
                {project.keyTakeaways.map((point, idx) => (
                  <li key={idx}>
                    <IconCheck size={16} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div
                style={{
                  marginTop: '22px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                {project.techStack.map((tech) => (
                  <span key={tech} className="pill-tag pill-lavender pill-mono">
                    {tech}
                  </span>
                ))}
              </div>

              <div
                style={{
                  marginTop: '28px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill btn-blue"
                >
                  <IconGithub size={16} />
                  <span>Kodu GitHub’da Gör</span>
                  <IconArrowUpRight size={14} />
                </a>

                {otherProject && (
                  <Link
                    href={`/projeler/${otherProject.slug}/`}
                    className="btn-pill btn-ghost-light"
                  >
                    <span>
                      Sıradaki: {otherProject.title.split('&')[0].trim()}
                    </span>
                    <IconArrowRight size={16} />
                  </Link>
                )}
              </div>
            </section>
          </article>
        </div>
      </main>

      <BlueFooter isSubpage />
      <BonanzaDock isSubpage />
      <ModalsAndFx isSubpage />
    </>
  );
}
