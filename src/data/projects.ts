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
    seoTitle: 'Kredi Risk Analizi: SQL ve Excel Projesi | Efe Fevzi Türkel',
    seoDescription:
      'Hangi kredi sorunlu hale geliyor? SQL ile gecikme ve NPL segmentasyonu, Excel ile yönetici paneli: adım adım kredi risk analizi projesi ve kodu.',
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
      'Hangi kredi sorunlu hale geliyor? Üç tabloyu SQL ile birleştirip yanıtı tek bir yönetici paneline sığdırdım.',
    problemStatement:
      'Bir müşteri taksidini geciktirdiğinde banka bunu ne kadar erken fark ederse o kadar az kaybeder. Ama bilgi dağınıktır: müşteri bir tabloda, kredi başka bir tabloda, ödemeler üçüncüsündedir. Ben bu parçaları birleştirip gecikme gününü (DPD, Days Past Due) tek yerden izlemek ve riskin hangi şehirde, meslekte ve kredi türünde toplandığını görmek istedim.',
    architectureSummary:
      'Önce tabloları SQL ile birleştirip temizledim. Risk kuralını Excel formülüne değil, CASE WHEN ile doğrudan SQL’e yazdım: kural tek yerde durunca herkes aynı sayıyı görüyor. Son katmanda pivot tablolar ve ortak dilimleyicilerle filtrelenebilir bir panel var.',
    highlights: [
      {
        label: 'Risk Segmentasyonu',
        value: '3 Kademe',
        detail: '0-30 gün normal · 31-90 gün yakın izleme · 90+ gün takipteki kredi (NPL)',
      },
      {
        label: 'Veri Mimarisi',
        value: '3 Tablo JOIN',
        detail: 'Müşteri, kredi ve taksit kayıtları tek modelde',
      },
      {
        label: 'Karar Destek',
        value: 'Dinamik KPI',
        detail: 'Şehre ve kredi türüne göre tek tıkla filtre',
      },
    ],
    methodologySteps: [
      {
        step: '01',
        title: 'Tabloları birleştirdim',
        description:
          'Müşteri, kredi ve taksit tablolarını anahtarları üzerinden INNER JOIN ile bağladım; eksik ve mükerrer kayıtları ayıkladım. JOIN yanlışsa sonrasındaki her sayı yanlıştır.',
      },
      {
        step: '02',
        title: 'Riski üç gruba ayırdım',
        description:
          'Bankacılıkta 90 gün kritik eşiktir: geçen kredi takipteki alacak (NPL) sayılır. Bu yüzden 0-30 günü normal, 31-90 günü yakın izleme, 90 gün üstünü NPL olarak etiketledim.',
      },
      {
        step: '03',
        title: 'Sonucu görselleştirdim',
        description:
          'Tahsilat, brüt risk ve NPL tutarı üstteki kartlarda. Pasta grafik riskin ağırlığını, sütun grafik meslek gruplarına göre tahsilatı gösteriyor.',
      },
      {
        step: '04',
        title: 'Paneli etkileşimli yaptım',
        description:
          'Dilimleyicileri (slicer) bütün pivot tablolara bağladım. Bir şehir seçince panelin tamamı o şehre dönüyor.',
      },
    ],
    keyTakeaways: [
      'Çok tahsilat yapılan bazı meslek gruplarında gecikme de yoğunlaşıyordu. Yani “çok ödüyor” ile “zamanında ödüyor” aynı şey değil; bu gruplar için ek teminat kriteri önerdim.',
      'Hesabı SQL’de yapınca Excel dosyası sadeleşti ve rapor her seferinde aynı sonucu veriyor.',
      'Öğrendiğim şey: iyi bir panel çok grafik göstermez, bir sonraki soruyu sordurur.',
    ],
    techStack: [
      'SQL (PostgreSQL / MySQL)',
      'INNER JOIN & CASE WHEN',
      'Python (Pandas / NumPy)',
      'Microsoft Excel Pivot Tables',
      'Dinamik Slicers & Rapor Bağlantıları',
      'Kredi Riski & NPL Modellemesi',
    ],
    sqlSnippetTitle: 'Risk gruplarını oluşturan SQL sorgusu',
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
    seoTitle: 'E-Ticaret Satış Analizi: SQL ve Excel Projesi | Efe Fevzi Türkel',
    seoDescription:
      'Çok satmak neden çok kazanmak değil? SQL veritabanı ve Excel paneliyle e-ticarette ciro, kârlılık ve iade analizi: adım adım veri analizi projesi ve kodu.',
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
      'Çok satmak her zaman çok kazanmak değil. İadelerin hangi kategoride kârı erittiğini veriyle aradım.',
    problemStatement:
      'Ciro güzel görünür ama yanıltabilir: satılan ürün iade gelirse kazanç gider, kargo masrafı kalır. Sipariş, ürün ve müşteri verisini bir araya getirip şu soruya baktım: Hangi şehir ve kategori gerçekten kazandırıyor, hangisi sadece hareketli görünüyor?',
    architectureSummary:
      'Üç tabloyu Foreign Key ile bağladım; böylece müşterisi veya ürünü olmayan sipariş kaydı oluşamıyor. Temizliği ve kârlılık hesabını SQL’de yaptım, sonucu kategori ve şehre göre filtrelenen bir Excel panelinde topladım.',
    highlights: [
      {
        label: 'İstanbul Ciro Payı',
        value: '%51,6',
        detail: '32.350 TL cironun 16.700 TL’si İstanbul’dan',
      },
      {
        label: 'En Stabil Kategori',
        value: '%0 Fire',
        detail: 'Giyimde hiç iade veya kayıp görülmedi',
      },
      {
        label: 'Riskli Kategoriler',
        value: '%25 – %28,6',
        detail: 'Ev yaşamda %25 iade, elektronikte %28,58 kayıp',
      },
    ],
    methodologySteps: [
      {
        step: '01',
        title: 'Veritabanını tasarladım',
        description:
          'Tabloları normalize ettim, yani aynı bilgiyi iki yerde tutmadım. Foreign Key kuralları hatalı kaydı daha girerken engelliyor.',
      },
      {
        step: '02',
        title: 'Veriyi temizledim',
        description:
          'Ondalık ve kuruş ayracı karışmıştı; tek bir virgül ciroyu yüz kat şişirebilir. Düzelttikten sonra brüt satış, iade tutarı ve net marjı hesapladım.',
      },
      {
        step: '03',
        title: 'İadeleri ölçtüm',
        description:
          'Her kategorinin iade oranını çıkardım: giyim %0, ev yaşam %25, elektronik %28,58. Aynı ciro, kategorisine göre çok farklı kâr bırakabiliyor.',
      },
      {
        step: '04',
        title: 'Hepsini tek panele taşıdım',
        description:
          'İstanbul, İzmir, Ankara, Antalya ve Bursa’yı yan yana koydum. Ortak dilimleyiciler sayesinde her kırılım bir tık uzakta.',
      },
    ],
    keyTakeaways: [
      'Cironun %51,6’sı İstanbul’dan geliyor. Stok önceliği için güçlü bir işaret, ama tek şehre bu kadar bağlı olmak bir risk de.',
      'Elektronik ve ev yaşamda iade yüksek; ilk adım olarak paketlemeyi ve ürün açıklamalarını iyileştirmeyi önerdim.',
      'Giyimdeki %0 kayıp etkileyici ama veri seti küçük. Kampanya bütçesini oraya kaydırmadan önce daha fazla siparişle doğrulamak gerekir.',
    ],
    techStack: [
      'SQL (MySQL / PostgreSQL)',
      'Foreign Key & İlişkisel Şema',
      'JOIN & Agregasyon Sorguları',
      'Microsoft Excel Çoklu Pivot',
      'Operasyonel Fire & İade Analizi',
      'Bölgesel Ciro Modellemesi',
    ],
    sqlSnippetTitle: 'Şehir ve kategoriye göre iade oranı sorgusu',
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
    seoTitle: 'React ve Next.js ile Portfolyo Sitesi | Efe Fevzi Türkel',
    seoDescription:
      'React, Next.js ve TypeScript ile iki dilli portfolyo sitesi nasıl yapılır? Mimari, SEO, güvenlik ve GitHub Actions ile yayın: adım adım proje ve kodu.',
    seoKeywords: [
      'Efe Fevzi Türkel',
      'Next.js 15 portfolyo',
      'React 19 TypeScript web sitesi',
      'AI-Assisted Engineering',
      'statik site SEO Next.js',
      'Obsidian Soundstage UI UX tasarım',
      'GitHub Actions otomatik yayın',
    ],
    image: 'assets/desk_scene.jpg',
    ogImage: `${SITE_URL}/assets/desk_scene.jpg`,
    github: 'https://github.com/efefevziturkel/website',
    category: 'Web & AI • Next.js 15 & TypeScript',
    title: 'Veri Bilimi & Risk Analitiği Portfolyo Platformu',
    subtitle:
      'Projelerimi anlatan bu siteyi, web geliştirmeyi öğrenmek için bir projeye dönüştürdüm.',
    problemStatement:
      'GitHub’daki kod tek başına hikayeyi anlatmıyor; çoğu kişi depoyu açıp kapatıyor. Projelerimde neyi neden yaptığımı Türkçe ve İngilizce anlatan, telefonda da rahat okunan ve aramalarda bulunabilen bir yer istedim.',
    architectureSummary:
      'Site düz HTML, CSS ve JavaScript ile başladı, büyüyünce Next.js 15 ve TypeScript’e taşıdım. Statik üretim sayesinde her sayfa hazır HTML olarak GitHub Pages’te duruyor; sunucu masrafı yok. Her güncellemeyi GitHub Actions derleyip yayınlıyor.',
    highlights: [
      {
        label: 'Mimari & Hız',
        value: 'Next.js 15 SSG',
        detail: 'Hazır HTML sayfaları, 140 kB altında ilk yükleme',
      },
      {
        label: 'Dil & Erişilebilirlik',
        value: 'TR / EN & WCAG AA',
        detail: 'Sayfa yenilenmeden dil değişimi, dile göre CV ve yüksek kontrast',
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
        title: 'Siteyi parçalara ayırdım',
        description:
          'Tek büyük dosyayı bağımsız React bileşenlerine böldüm. Artık bir bölümü değiştirirken diğerini bozma ihtimalim çok daha düşük.',
      },
      {
        step: '02',
        title: 'Yapay zekayla hızlandım, kendim denetledim',
        description:
          'Kodlama ajanlarını taslak ve tekrar eden işler için kullandım. Kontrastı, telefonda taşmayı ve hareketi azaltmak isteyen ziyaretçileri ise ayrıca kontrol ettim.',
      },
      {
        step: '03',
        title: 'Google’ın anlayacağı hale getirdim',
        description:
          'Her projenin kendi adresi var. Site haritası ve JSON-LD etiketleri, arama motoruna sayfanın kimin hangi çalışması olduğunu söylüyor.',
      },
      {
        step: '04',
        title: 'Güvenliği ve yayını otomatikleştirdim',
        description:
          'Dışarıdan kod çalışmasın diye içerik güvenlik kuralı (CSP), spam gelmesin diye form sınırı ekledim. Kodu gönderdiğimde site kendiliğinden derlenip yayına çıkıyor.',
      },
    ],
    keyTakeaways: [
      'Yapay zeka hız kazandırıyor ama yön vermiyor. Ne istediğimi netleştirmeyince çıkan sonuç da netleşmiyor.',
      '3B sahne büyük ekranda etkileyici, telefonda yük olabiliyor. Küçük ekranda sade akışa geçmek daha iyi bir deneyim sunuyor.',
      'Hızlı ve güvenli bir site için pahalı sunucu şart değil; statik sayfalar çoğu zaman yetiyor.',
    ],
    techStack: [
      'Next.js 15 (App Router)',
      'React 19 & TypeScript',
      'AI-Assisted Engineering',
      'Modern CSS3 (Obsidian Soundstage Vault)',
      '3B Perspektif Koridor & Figma UI',
      'Technical SEO & JSON-LD',
      'GitHub Actions CI/CD',
    ],
    sqlSnippetTitle: 'Statik üretimi açan Next.js ayarı',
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
