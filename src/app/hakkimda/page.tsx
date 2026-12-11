import type { Metadata } from 'next';
import Link from 'next/link';
import { PROJECT_CASE_STUDIES, SITE_URL } from '@/data/projects';
import { OG_COVER, PERSON, ROBOTS, SITE_NAME, breadcrumbJsonLd } from '@/data/seo';
import {
  IconArrowLeft,
  IconArrowRight,
  IconArrowUpRight,
  IconGithub,
  IconLinkedin,
  IconMail,
} from '@/components/Icons';
import { BonanzaDock } from '@/components/BonanzaDock';
import { BlueFooter } from '@/components/BlueFooter';

const URL = `${SITE_URL}/hakkimda/`;
const TITLE = 'Hakkımda | Efe Fevzi Türkel, Veri Bilimci & Full-Stack';
const DESCRIPTION =
  'İstanbul’da bilgisayar mühendisliği öğrencisi, veri bilimci ve full-stack geliştirici adayı Efe Fevzi Türkel: projeleri, eğitimi, kullandığı araçlar ve CV’si.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  robots: ROBOTS,
  openGraph: {
    type: 'profile',
    url: URL,
    siteName: SITE_NAME,
    locale: 'tr_TR',
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_COVER],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [OG_COVER] },
};

const profileJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: URL,
  name: TITLE,
  inLanguage: 'tr-TR',
  mainEntity: PERSON,
};

const DATA_TOOLS = ['Python', 'Pandas', 'NumPy', 'Scikit-Learn', 'SQL', 'PostgreSQL', 'MySQL', 'Power BI', 'Excel'];
const WEB_TOOLS = ['TypeScript', 'React', 'Next.js', 'FastAPI', 'Docker', 'Git & GitHub', 'GitHub Actions'];

const PROJECT_LINK_TEXT: Record<string, string> = {
  'kredi-risk-analitigi': 'Hangi kredinin sorunlu hale geldiğini SQL ve Excel ile bulan kredi risk analizi.',
  'e-ticaret-satis-analitigi': 'İadelerin kârı nerede erittiğini gösteren e-ticaret satış analizi.',
  'kisisel-portfolyo-platformu': 'Şu an gezdiğin bu site: React ve Next.js ile baştan sona.',
};

const EDUCATION = [
  {
    title: 'Bilgisayar Mühendisliği, Lisans',
    place: 'İstanbul Nişantaşı Üniversitesi',
    date: 'Ekim 2024 – devam ediyor',
    detail:
      'Veri yapıları ve algoritmalar, veritabanı sistemleri, istatistik ve olasılık, doğrusal cebir, yazılım mühendisliği.',
  },
  {
    title: 'Veri Bilimi ve Yapay Zeka Sertifikası',
    place: 'Coderspace',
    date: 'Ağustos – Eylül 2026',
    detail: 'Python ile veri analizi, keşifsel veri analizi, Scikit-Learn ve yapay zeka temelleri.',
  },
];

function Tags({ items }: { items: readonly string[] }) {
  return (
    <div style={{ marginTop: '18px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
      {items.map((item) => (
        <span key={item} className="pill-tag pill-lavender pill-mono">
          {item}
        </span>
      ))}
    </div>
  );
}

const twoCols = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
  gap: '0 22px',
} as const;

const cardGrid = {
  marginTop: '18px',
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
  gap: '16px',
} as const;

const cardTitle = {
  fontFamily: 'var(--font-display)',
  fontSize: '1.12rem',
  fontWeight: 800,
} as const;

export default function AboutPage() {
  return (
    <>
      {[profileJsonLd, breadcrumbJsonLd('Hakkımda', URL)].map((data) => (
        <script
          key={data['@type']}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
      ))}

      <div className="bonanza-top-corners">
        <Link href="/" className="bonanza-corner-brand">
          <span className="corner-brand-dot" aria-hidden="true" />
          <span>Efe Fevzi Türkel</span>
        </Link>
      </div>

      <main className="case-study-page">
        <div className="container-wide">
          <div style={{ marginBottom: '20px' }}>
            <Link href="/" className="btn-pill btn-ghost-light">
              <IconArrowLeft size={16} />
              <span>Ana Sayfa</span>
            </Link>
          </div>

          <header className="case-hero-card">
            <h1 className="case-title" style={{ marginTop: 0, maxWidth: '22ch' }}>
              Efe Fevzi Türkel: Veri Bilimci ve Full-Stack Geliştirici
            </h1>
            <p className="case-subtitle">
              İstanbul Nişantaşı Üniversitesi’nde bilgisayar mühendisliği 3. sınıf öğrencisiyim. Veriyi
              Python ve SQL ile çözüyor, bulduğumu React ve Next.js ile herkesin açıp kullanabileceği bir
              ekrana dönüştürüyorum.
            </p>
          </header>

          <div style={twoCols}>
            <section className="case-section-card">
              <h2 className="modal-title">Veri bilimi: sorudan karara</h2>
              <p className="modal-body-text" style={{ marginTop: '12px' }}>
                Önce veriyi temizlerim. Eksik, hatalı ve tekrar eden kayıtlar ayıklanmadan çıkan hiçbir
                grafiğe güvenmem. Sonra keşifsel veri analiziyle (EDA) dağılıma bakar, gerekiyorsa model
                kurarım. Bulduğumu da Power BI ya da Excel’de, toplantıda açılıp okunabilecek bir panele
                taşırım.
              </p>
              <Tags items={DATA_TOOLS} />
            </section>

            <section className="case-section-card">
              <h2 className="modal-title">Full-stack: analizden ürüne</h2>
              <p className="modal-body-text" style={{ marginTop: '12px' }}>
                Analiz bir dosyada kalırsa onu üç kişi görür. Web tarafını da bu yüzden öğreniyorum: arayüzü
                React ve Next.js ile kuruyor, Python’daki işi FastAPI ile bir servise çeviriyor, yayını
                GitHub Actions’a bırakıyorum.
              </p>
              <Tags items={WEB_TOOLS} />
            </section>
          </div>

          <section className="case-section-card">
            <h2 className="modal-title">Veri bilimi ve web projelerim</h2>
            <div style={cardGrid}>
              {PROJECT_CASE_STUDIES.map((project) => (
                <div key={project.slug} className="modal-cv-box">
                  <h3 style={cardTitle}>
                    <Link href={`/projeler/${project.slug}/`}>
                      {project.title} <IconArrowRight size={15} />
                    </Link>
                  </h3>
                  <p className="modal-body-text" style={{ marginTop: '8px' }}>
                    {PROJECT_LINK_TEXT[project.slug] ?? project.subtitle}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="case-section-card">
            <h2 className="modal-title">Eğitim ve sertifika</h2>
            <div style={cardGrid}>
              {EDUCATION.map((item) => (
                <div key={item.title} className="modal-cv-box">
                  <h3 style={cardTitle}>{item.title}</h3>
                  <p style={{ marginTop: '6px', fontWeight: 700, fontSize: '0.94rem' }}>
                    {item.place} · {item.date}
                  </p>
                  <p className="modal-body-text" style={{ marginTop: '8px' }}>
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="case-section-card">
            <h2 className="modal-title">Birlikte çalışalım</h2>
            <p className="modal-body-text" style={{ marginTop: '12px', maxWidth: '64ch' }}>
              Veri bilimi, veri analitiği veya yazılım ekibinde staj arıyorum. Aklınızda bir proje ya da
              cevaplanmasını istediğiniz bir veri sorusu varsa yazın.
            </p>
            <div style={{ marginTop: '22px', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <a href="mailto:efefturkel@gmail.com" className="btn-pill btn-blue">
                <IconMail size={16} />
                <span>E-posta gönder</span>
              </a>
              <a
                href="https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel"
                target="_blank"
                rel="me noopener noreferrer"
                className="btn-pill btn-ghost-light"
              >
                <IconLinkedin size={16} />
                <span>LinkedIn</span>
              </a>
              <a
                href="https://github.com/efefevziturkel"
                target="_blank"
                rel="me noopener noreferrer"
                className="btn-pill btn-ghost-light"
              >
                <IconGithub size={16} />
                <span>GitHub</span>
              </a>
              <a
                href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/assets/Efe_Fevzi_Turkel_CV_TR.pdf`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pill btn-ghost-light"
              >
                <span>CV’mi aç</span>
                <IconArrowUpRight size={14} />
              </a>
            </div>
          </section>
        </div>
      </main>

      <BlueFooter isSubpage />
      <BonanzaDock isSubpage subpageRoom={-1} />
    </>
  );
}
