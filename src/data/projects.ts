export interface ProjectCaseStudy {
  slug: string;
  id: string;
  datePublished: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  image: string;
  ogImage: string;
  github: string;
  category: string;
  title: string;
  subtitle: string;
  problemStatement: string;
  architectureSummary: string;
  highlights: {
    label: string;
    value: string;
    detail: string;
  }[];
  methodologySteps: {
    step: string;
    title: string;
    description: string;
  }[];
  keyTakeaways: string[];
  techStack: string[];
  sqlSnippetTitle: string;
  sqlSnippet: string;
}

export const SITE_URL = 'https://efefevziturkel.github.io/website';

export const PROJECT_CASE_STUDIES: readonly ProjectCaseStudy[] = [
  {
    slug: 'kredi-risk-analitigi',
    id: '1',
    datePublished: '2026-09-15',
    seoTitle: 'Kredi Risk Analitiği & Portföy Performans Paneli | Efe Fevzi Türkel',
    seoDescription:
      'SQL (INNER JOIN, CASE WHEN), Python ve Excel Pivot & Slicers kullanılarak geliştirilen 3 kademeli gecikme/NPL segmentasyonu ve Yönetici Kredi Risk Dashboard vaka analizi.',
    seoKeywords: [
      'Efe Fevzi Türkel',
      'kredi risk analitiği',
      'credit risk analytics',
      'NPL segmentasyonu',
      'SQL CASE WHEN kredi riski',
      'Excel yönetici risk dashboard',
      'portföy performans paneli',
      'finansal veri analizi',
    ],
    image: 'assets/credit_risk_dashboard.png',
    ogImage: `${SITE_URL}/assets/credit_risk_dashboard.png`,
    github: 'https://github.com/efefevziturkel/credit-risk-analytics-dashboard',
    category: 'Finansal Risk Analitiği • SQL & Excel',
    title: 'Kredi Risk Analitiği & Portföy Performans Paneli',
    subtitle:
      'İlişkisel veritabanı modelleme, SQL ile 3 kademeli temerrüt (NPL) sınıflandırması ve dinamik Yönetici Risk Dashboard mimarisi.',
    problemStatement:
      'Bankacılık ve tüketici finansmanı portföylerinde müşteri demografisi, kredi sözleşmeleri ve taksit ödeme kayıtları farklı tablolarda dağınık halde bulunur. Gecikme gün sayılarını (Days Past Due - DPD) tek merkezde birleştirip erken uyarı (Yakın İzleme) ve batık/temerrüt (NPL) riskini meslek grubu, şehir ve kredi türüne göre izlemek kredi zarar karşılıklarını düşürmek için kritiktir.',
    architectureSummary:
      'Ham ilişkisel veritabanı tabloları (musteriler, krediler, taksitler) PostgreSQL/MySQL uyumlu SQL sorgularıyla birleştirilip temizlendi. İş mantığı kuralları SQL katmanında CASE WHEN bloklarıyla uygulandıktan sonra oluşturulan analitik veri modeli, Excel üzerinde çoklu Pivot Tablo ve senkronize Dilimleyiciler (Slicers) ile etkileşimli bir karar destek paneline dönüştürüldü.',
    highlights: [
      {
        label: 'Risk Segmentasyonu',
        value: '3 Kademe',
        detail: '0-30 Gün Normal · 31-90 Gün Yakın İzleme · 90+ Gün NPL/Batık',
      },
      {
        label: 'Veri Mimarisi',
        value: '3 Tablo JOIN',
        detail: 'Müşteriler, Krediler ve Taksitler arası ilişkisel veri bütünlüğü',
      },
      {
        label: 'Karar Destek',
        value: 'Dinamik KPI',
        detail: 'Şehir & kredi türü dilimleyicileriyle tek tıkla portföy filtreleme',
      },
    ],
    methodologySteps: [
      {
        step: '01',
        title: 'İlişkisel Veri Modellemesi & JOIN Mimarisi',
        description:
          'musteriler, krediler ve taksitler tabloları birincil/yabancı anahtarlar üzerinden INNER JOIN ile birleştirilerek eksik ve mükerrer kayıt kontrolleri yapıldı.',
      },
      {
        step: '02',
        title: 'CASE WHEN ile Kredi Riski & NPL Sınıflandırması',
        description:
          'Bankacılık risk standartlarına uygun olarak 0-30 gün gecikme "Normal", 31-90 gün "Riskli / Yakın İzleme" ve 90+ gün "Batık / Temerrüt (NPL)" olarak etiketlendi.',
      },
      {
        step: '03',
        title: 'Yönetici KPI Kartları & Görsel Dağılım',
        description:
          'Toplam Tahsilat, Brüt Risk ve NPL hacmini gösteren dinamik KPI kartları; 2B Pasta Grafiği (risk ağırlığı) ve Kümelenmiş Sütun Grafiği (meslek grubu tahsilat hacmi) ile desteklendi.',
      },
      {
        step: '04',
        title: 'Senkronize Dilimleyiciler & Rapor Bağlantıları',
        description:
          'Şehir ve kredi türü dilimleyicileri (Slicers) tüm Pivot tablolara bağlanarak yöneticilerin tek tıkla bölgesel ve ürün bazlı stres analizi yapabilmesi sağlandı.',
      },
    ],
    keyTakeaways: [
      'Yüksek tahsilat hacmine sahip belirli meslek gruplarında gecikme yoğunlaşması tespit edilerek kredi tahsis aşamasında ek teminat kriteri önerildi.',
      'SQL katmanında yapılan ön agregasyon ve segmentasyon sayesinde Excel tarafında hızlı, hatasız ve tekrarlanabilir raporlama akışı elde edildi.',
      'Portföy kalitesini tek ekranda izleyen yapı, manuel rapor hazırlama süresini minimize ederek veri odaklı karar alma sürecini hızlandırdı.',
    ],
    techStack: [
      'SQL (PostgreSQL / MySQL)',
      'INNER JOIN & CASE WHEN',
      'Python (Pandas / NumPy)',
      'Microsoft Excel Pivot Tables',
      'Dinamik Slicers & Rapor Bağlantıları',
      'Kredi Riski & NPL Modellemesi',
    ],
    sqlSnippetTitle: 'Örnek SQL Risk Segmentasyonu Sorgusu',
    sqlSnippet: `SELECT
  c.city,
  l.loan_type,
  COUNT(DISTINCT l.id) AS total_loans,
  SUM(i.amount) AS total_collection,
  CASE
    WHEN i.days_past_due <= 30 THEN 'Normal (0-30)'
    WHEN i.days_past_due <= 90 THEN 'Yakin Izleme (31-90)'
    ELSE 'Batik / NPL (90+)'
  END AS risk_segment
FROM customers c
INNER JOIN loans l ON l.customer_id = c.id
INNER JOIN installments i ON i.loan_id = l.id
GROUP BY c.city, l.loan_type, risk_segment
ORDER BY total_collection DESC;`,
  },
  {
    slug: 'e-ticaret-satis-analitigi',
    id: '2',
    datePublished: '2026-09-20',
    seoTitle: 'E-Ticaret Satış & Operasyonel Analitik Paneli | Efe Fevzi Türkel',
    seoDescription:
      'İlişkisel SQL veritabanı (Foreign Key, JOIN, Agregasyon) ve Excel çoklu Pivot Dashboard ile e-ticaret ciro, kârlılık, bölgesel dağılım ve iade/fire analizi vaka çalışması.',
    seoKeywords: [
      'Efe Fevzi Türkel',
      'e-ticaret veri analizi',
      'SQL e-ticaret projesi',
      'operasyonel kayıp ve iade analizi',
      'Excel çoklu pivot dashboard',
      'bölgesel ciro analitiği',
      'ilişkisel veritabanı tasarımı',
      'iş zekası portfolyo',
    ],
    image: 'assets/ecommerce_dashboard.png',
    ogImage: `${SITE_URL}/assets/ecommerce_dashboard.png`,
    github: 'https://github.com/efefevziturkel/ecommerce-sales-sql-excel',
    category: 'E-Ticaret Analitiği • SQL & İş Zekası',
    title: 'E-Ticaret Satış & Operasyonel Analitik Paneli',
    subtitle:
      'İlişkisel veritabanı (FK) mimarisiyle satış, iade/operasyonel fire matrisi ve bölgesel ciro yoğunlaşması karar destek paneli.',
    problemStatement:
      'E-ticaret operasyonlarında yalnızca brüt satış cirosuna bakmak yanıltıcıdır; kategori bazlı iade ve operasyonel kayıp oranları net kârlılığı doğrudan aşındırır. Sipariş, ürün ve müşteri verilerini ilişkisel bir şemada doğrulayarak hangi şehirlerin ve ürün gruplarının gerçek kâr ürettiğini görünür kılmak hedeflendi.',
    architectureSummary:
      'musteriler, urunler ve siparisler tabloları arasında Foreign Key bütünlüğü kurularak SQL ile veri temizleme, sayısal format standardizasyonu ve kârlılık hesaplamaları gerçekleştirildi. Ardından Excel üzerinde çoklu Pivot Tablolar ve Dilimleyicilerle departman ve kategori kırılımında canlı operasyonel kontrol paneli tasarlandı.',
    highlights: [
      {
        label: 'İstanbul Ciro Payı',
        value: '%51,6',
        detail: '32.350 TL toplam cironun 16.700 TL kısmı İstanbul pazarından',
      },
      {
        label: 'En Stabil Kategori',
        value: '%0 Fire',
        detail: 'Giyim kategorisi sıfır iade/fire ile en sağlıklı operasyonel grup',
      },
      {
        label: 'Riskli Kategoriler',
        value: '%25 – %28,6',
        detail: 'Ev Yaşam (%25 iade) ve Elektronik (%28,58 operasyonel kayıp)',
      },
    ],
    methodologySteps: [
      {
        step: '01',
        title: 'İlişkisel Veritabanı (ERD & Foreign Key) Tasarımı',
        description:
          'musteriler, urunler ve siparisler tabloları normalize edilerek Foreign Key kısıtlarıyla veri tutarlılığı garanti altına alındı.',
      },
      {
        step: '02',
        title: 'Veri Temizleme & Kârlılık Formülasyonu',
        description:
          'Sayısal alanlardaki ondalık/kuruş ayracı tutarsızlıkları giderildi; SQL agregasyonlarıyla brüt satış, iade tutarı ve net marj metrikleri üretildi.',
      },
      {
        step: '03',
        title: 'Operasyonel Kayıp & İade Matrisi',
        description:
          'Kategori bazlı iptal/iade matrisi kurularak Giyim (%0), Ev Yaşam (%25) ve Elektronik (%28,58) gruplarının kârlılığa etkisi sayısallaştırıldı.',
      },
      {
        step: '04',
        title: 'Bölgesel Ciro & Çoklu Pivot Dashboard',
        description:
          'İstanbul, İzmir, Ankara, Antalya ve Bursa pazar dağılımı tek panelde toplandı; senkronize dilimleyicilerle anlık kırılım analizi sağlandı.',
      },
    ],
    keyTakeaways: [
      'Toplam cironun %51,6\'sını tek başına oluşturan İstanbul pazarı için lojistik ve stok önceliklendirmesi stratejik fırsat olarak belirlendi.',
      'Elektronik (%28,58) ve Ev Yaşam (%25) kategorilerindeki yüksek iade/fire oranlarına karşı paketleme ve ürün açıklaması iyileştirme aksiyonları önerildi.',
      'Giyim kategorisinin %0 fire ile en kararlı kâr merkezi olduğu verilerle kanıtlanarak kampanya bütçesinin bu segmente kaydırılması raporlandı.',
    ],
    techStack: [
      'SQL (MySQL / PostgreSQL)',
      'Foreign Key & İlişkisel Şema',
      'JOIN & Agregasyon Sorguları',
      'Microsoft Excel Çoklu Pivot',
      'Operasyonel Fire & İade Analizi',
      'Bölgesel Ciro Modellemesi',
    ],
    sqlSnippetTitle: 'Örnek SQL Bölgesel Ciro & İade Analizi Sorgusu',
    sqlSnippet: `SELECT
  m.sehir,
  u.kategori,
  COUNT(s.siparis_id) AS siparis_adedi,
  SUM(s.tutar) AS toplam_ciro,
  ROUND(
    100.0 * SUM(CASE WHEN s.durum = 'Iade' THEN 1 ELSE 0 END) / COUNT(*),
    2
  ) AS iade_orani_yuzde
FROM siparisler s
INNER JOIN musteriler m ON m.musteri_id = s.musteri_id
INNER JOIN urunler u ON u.urun_id = s.urun_id
GROUP BY m.sehir, u.kategori
ORDER BY toplam_ciro DESC;`,
  },
  {
    slug: 'kisisel-portfolyo-platformu',
    id: '3',
    datePublished: '2026-12-04',
    seoTitle: 'Veri Bilimi & Risk Analitiği Portfolyo Platformu (Next.js) | Efe Fevzi Türkel',
    seoDescription:
      'Next.js 15 (App Router), React 19, TypeScript ve AI-Assisted Engineering ile geliştirilen çift dilli, SEO uyumlu, etkileşimli veri kanvaslı ve GitHub Actions CI/CD destekli portfolyo platformu vaka analizi.',
    seoKeywords: [
      'Efe Fevzi Türkel',
      'Next.js 15 portfolyo',
      'React 19 TypeScript web sitesi',
      'AI-Assisted Engineering',
      'statik site SEO Next.js',
      'glassmorphism UI UX tasarım',
      'GitHub Actions otomatik yayın',
    ],
    image: 'assets/desk_scene.jpg',
    ogImage: `${SITE_URL}/assets/desk_scene.jpg`,
    github: 'https://github.com/efefevziturkel/website',
    category: 'Web & AI • Next.js 15 & TypeScript',
    title: 'Veri Bilimi & Risk Analitiği Portfolyo Platformu',
    subtitle:
      'Next.js 15 (App Router), React 19, TypeScript ve yapay zeka destekli mühendislik iş akışlarıyla uçtan uca geliştirilen canlı web platformu.',
    problemStatement:
      'Veri bilimi ve finansal risk projelerini yalnızca statik GitHub depolarında bırakmak yerine; teknik derinliği, çok dilli iletişim becerisini (TR/EN), görsel analitik estetiğini ve modern yazılım mühendisliği standartlarını tek bir hızlı, mobil uyumlu ve Google aramalarında üst sıralara çıkabilen platformda sergilemek hedeflendi.',
    architectureSummary:
      'Saf HTML/CSS/JS olarak başlayan mimari, Next.js 15 App Router, React 19 ve TypeScript yapısına geçirildi. Statik dışa aktarma (output: export) ile GitHub Pages üzerinde sıfır sunucu maliyetiyle çalışan platform; React Context tabanlı çift dil/tema yönetimi, XSS korumalı SafeRichText bileşeni, dinamik SSG vaka analizi sayfaları ve GitHub Actions otomatik CI/CD hattı ile kurgulandı.',
    highlights: [
      {
        label: 'Mimari & Hız',
        value: 'Next.js 15 SSG',
        detail: 'Önceden derlenmiş statik HTML/CSS/JS, 140 kB altında ilk yükleme',
      },
      {
        label: 'Dil & Erişilebilirlik',
        value: 'TR / EN & WCAG AA',
        detail: 'Anlık dil değişimi, dinamik CV PDF yönlendirici ve aydınlık/karanlık tema',
      },
      {
        label: 'Güvenlik & Otomasyon',
        value: '21/21 Test',
        detail: 'CSP, SRI, XSS koruması, honeypot form ve GitHub Actions CI/CD',
      },
    ],
    methodologySteps: [
      {
        step: '01',
        title: 'Next.js 15 App Router & Modüler Bileşen Mimarisi',
        description:
          'Monolitik HTML/JS yapısı; Navbar, HeroScene, CanvasBackground, Skills, ProjectsAndCv ve ModalsAndFx gibi izole TypeScript React bileşenlerine ayrıldı.',
      },
      {
        step: '02',
        title: 'AI-Assisted Engineering & UI/UX Optimizasyonu',
        description:
          'Yapay zeka kodlama ajanları ve UI/UX tasarım kurallarıyla aydınlık mod kontrastı (WCAG AA), prefers-reduced-motion desteği ve telefonlarda sıfır taşma/donma sağlayan mobil performans optimizasyonları uygulandı.',
      },
      {
        step: '03',
        title: 'Teknik SEO & Statik Vaka Analizi Sayfaları',
        description:
          'generateStaticParams ile her proje için ayrı SEO sayfaları, otomatik sitemap.xml, robots.txt, JSON-LD (Person & TechArticle) ve Google Search Console doğrulaması kuruldu.',
      },
      {
        step: '04',
        title: 'İstemci Güvenliği & GitHub Actions CI/CD',
        description:
          'dangerouslySetInnerHTML yerine güvenli SafeRichText, Formspree için 60 sn rate-limit + CRLF temizliği ve her git push sonrası otomatik derleyip yayınlayan GitHub Actions iş akışı eklendi.',
      },
    ],
    keyTakeaways: [
      'Yapay zeka destekli mühendislik (AI-Assisted Engineering) süreçlerinin doğru mimari yönlendirmeyle ürün geliştirme hızını ve kod kalitesini katlayabildiği canlı bir ürünle kanıtlandı.',
      'Mobil cihazlarda ağır kanvas katmanları ve backdrop-filter efektleri koşullu olarak hafifletilerek hem estetik hem de akıcı kaydırma deneyimi bir arada sağlandı.',
      'GitHub Pages + Next.js statik dışa aktarma (SSG) kombinasyonu sayesinde sıfır barındırma maliyetiyle kurumsal düzeyde hız, güvenlik ve SEO elde edildi.',
    ],
    techStack: [
      'Next.js 15 (App Router)',
      'React 19 & TypeScript',
      'AI-Assisted Engineering',
      'Modern CSS3 (Glassmorphism & Bento)',
      'HTML5 Canvas & 3D CSS',
      'Technical SEO & JSON-LD',
      'GitHub Actions CI/CD',
    ],
    sqlSnippetTitle: 'Örnek Next.js Statik Export & GitHub Pages Yapılandırması',
    sqlSnippet: `/** @type {import('next').NextConfig} */
const isGithubPages = process.env.GITHUB_PAGES === 'true';

const nextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: isGithubPages ? '/website' : '',
  assetPrefix: isGithubPages ? '/website/' : '',
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;`,
  },
];

export function getProjectBySlug(slug: string): ProjectCaseStudy | undefined {
  return PROJECT_CASE_STUDIES.find((p) => p.slug === slug);
}
