import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  PROJECT_CASE_STUDIES,
  SITE_URL,
  getProjectBySlug,
} from '@/data/projects';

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
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      title: project.seoTitle,
      description: project.seoDescription,
      siteName: 'Efe Fevzi Türkel | Veri Bilimi & Risk Analitiği Portfolyosu',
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
    author: {
      '@type': 'Person',
      name: 'Efe Fevzi Türkel',
      url: `${SITE_URL}/`,
    },
    mainEntityOfPage: `${SITE_URL}/projeler/${project.slug}/`,
    keywords: project.seoKeywords.join(', '),
  };

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 2 }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Ambient Glows */}
      <div className="aurora-glow aurora-1" aria-hidden="true"></div>
      <div className="aurora-glow aurora-2" aria-hidden="true"></div>

      {/* Top Navigation */}
      <header className="navbar-wrapper">
        <div className="navbar-container">
          <Link href="/" className="brand-logo">
            <span className="logo-bracket">[</span>
            <span className="logo-name">Efe</span>
            <span className="logo-dot">.</span>
            <span className="logo-suffix">data</span>
            <span className="logo-bracket">]</span>
          </Link>

          <div className="nav-actions">
            <Link href="/#projects" className="btn btn-outline-glow btn-sm">
              <i className="fa-solid fa-arrow-left"></i>
              <span>Ana Sayfaya Dön</span>
            </Link>
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary-glow btn-sm"
            >
              <i className="fa-brands fa-github"></i>
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </header>

      <main style={{ paddingTop: '125px', paddingBottom: '90px' }}>
        <article className="container" style={{ maxWidth: '960px' }}>
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.88rem',
              color: 'var(--text-muted)',
              marginBottom: '20px',
              flexWrap: 'wrap',
            }}
          >
            <Link href="/" style={{ color: 'var(--accent-cyan)', textDecoration: 'none' }}>
              Efe Fevzi Türkel
            </Link>
            <span>/</span>
            <Link href="/#projects" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
              Projeler
            </Link>
            <span>/</span>
            <span style={{ color: 'var(--text-primary)' }}>{project.title}</span>
          </nav>

          {/* Header */}
          <div style={{ marginBottom: '36px' }}>
            <span className="section-tag">
              <i className="fa-solid fa-chart-pie"></i>
              <span>{project.category}</span>
            </span>
            <h1
              style={{
                fontSize: 'clamp(1.9rem, 4vw, 2.9rem)',
                lineHeight: 1.2,
                marginBottom: '16px',
              }}
            >
              {project.title}
            </h1>
            <p
              style={{
                fontSize: '1.12rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.7,
                maxWidth: '780px',
              }}
            >
              {project.subtitle}
            </p>
          </div>

          {/* Dashboard Preview Image */}
          <div
            className="glass-panel"
            style={{
              padding: '16px',
              marginBottom: '36px',
              overflow: 'hidden',
            }}
          >
            <img
              src={`../../${project.image}`}
              alt={project.title}
              style={{
                width: '100%',
                height: 'auto',
                borderRadius: '14px',
                display: 'block',
                objectFit: 'contain',
                maxHeight: '520px',
                margin: '0 auto',
              }}
            />
          </div>

          {/* Highlight Metrics */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '20px',
              marginBottom: '36px',
            }}
          >
            {project.highlights.map((item, idx) => (
              <div key={idx} className="glass-panel" style={{ padding: '22px' }}>
                <span
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--accent-cyan)',
                  }}
                >
                  {item.label}
                </span>
                <div
                  style={{
                    fontSize: '1.75rem',
                    fontWeight: 800,
                    fontFamily: 'var(--font-heading)',
                    margin: '8px 0 6px',
                    color: 'var(--text-primary)',
                  }}
                >
                  {item.value}
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Problem & Architecture */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '24px',
              marginBottom: '36px',
            }}
          >
            <section className="glass-panel" style={{ padding: '28px' }}>
              <h2 style={{ fontSize: '1.35rem', marginBottom: '12px' }}>
                <i className="fa-solid fa-bullseye" style={{ color: 'var(--accent-cyan)', marginRight: '8px' }}></i>
                İş Problemi & Amaç
              </h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>
                {project.problemStatement}
              </p>
            </section>

            <section className="glass-panel" style={{ padding: '28px' }}>
              <h2 style={{ fontSize: '1.35rem', marginBottom: '12px' }}>
                <i className="fa-solid fa-layer-group" style={{ color: 'var(--accent-purple)', marginRight: '8px' }}></i>
                Teknik Mimari
              </h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>
                {project.architectureSummary}
              </p>
            </section>
          </div>

          {/* Methodology Steps */}
          <section className="glass-panel" style={{ padding: '30px', marginBottom: '36px' }}>
            <h2 style={{ fontSize: '1.45rem', marginBottom: '22px' }}>
              <i className="fa-solid fa-diagram-project" style={{ color: 'var(--accent-cyan)', marginRight: '10px' }}></i>
              Uygulama Adımları & Metodoloji
            </h2>
            <div style={{ display: 'grid', gap: '18px' }}>
              {project.methodologySteps.map((m) => (
                <div
                  key={m.step}
                  style={{
                    display: 'flex',
                    gap: '16px',
                    alignItems: 'flex-start',
                    padding: '16px',
                    borderRadius: '14px',
                    background: 'var(--bg-glass)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontWeight: 800,
                      fontSize: '1.1rem',
                      color: 'var(--accent-cyan)',
                      minWidth: '32px',
                    }}
                  >
                    {m.step}
                  </span>
                  <div>
                    <h3 style={{ fontSize: '1.08rem', marginBottom: '6px' }}>{m.title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.65 }}>
                      {m.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* SQL Snippet */}
          <section className="glass-panel" style={{ padding: '28px', marginBottom: '36px' }}>
            <h2 style={{ fontSize: '1.35rem', marginBottom: '14px' }}>
              <i className="fa-solid fa-database" style={{ color: 'var(--accent-cyan)', marginRight: '8px' }}></i>
              {project.sqlSnippetTitle}
            </h2>
            <pre
              style={{
                background: 'rgba(7, 10, 19, 0.85)',
                color: '#e2e8f0',
                padding: '18px 20px',
                borderRadius: '14px',
                border: '1px solid var(--border-color)',
                overflowX: 'auto',
                fontSize: '0.88rem',
                lineHeight: 1.65,
                fontFamily: "'JetBrains Mono', 'SF Mono', Menlo, Consolas, monospace",
              }}
            >
              <code>{project.sqlSnippet}</code>
            </pre>
          </section>

          {/* Key Takeaways & Tech Stack */}
          <section className="glass-panel" style={{ padding: '28px', marginBottom: '36px' }}>
            <h2 style={{ fontSize: '1.35rem', marginBottom: '14px' }}>
              <i className="fa-solid fa-lightbulb" style={{ color: 'var(--accent-emerald)', marginRight: '8px' }}></i>
              Stratejik Analitik Çıkarımlar
            </h2>
            <ul
              style={{
                paddingLeft: '20px',
                color: 'var(--text-secondary)',
                lineHeight: 1.8,
                marginBottom: '24px',
              }}
            >
              {project.keyTakeaways.map((point, idx) => (
                <li key={idx} style={{ marginBottom: '8px' }}>
                  {point}
                </li>
              ))}
            </ul>

            <h3 style={{ fontSize: '1.1rem', marginBottom: '12px' }}>Kullanılan Teknolojiler</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {project.techStack.map((tech, idx) => (
                <span
                  key={idx}
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    padding: '6px 14px',
                    borderRadius: '999px',
                    background: 'var(--bg-glass)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--accent-cyan)',
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>

          {/* CTA Footer */}
          <div
            className="glass-panel"
            style={{
              padding: '28px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '4px' }}>
                Kaynak Kodları & Veri Modelini İnceleyin
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
                Projenin tüm SQL sorguları, örnek veri setleri ve Excel dashboard dosyası GitHub üzerinde açıktır.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary-glow btn-sm"
              >
                <i className="fa-brands fa-github"></i>
                <span>GitHub Deposunu Aç</span>
              </a>
              {otherProject && (
                <Link
                  href={`/projeler/${otherProject.slug}/`}
                  className="btn btn-outline-glow btn-sm"
                >
                  <span>Diğer Proje: {otherProject.title.split('&')[0].trim()}</span>
                  <i className="fa-solid fa-arrow-right"></i>
                </Link>
              )}
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
