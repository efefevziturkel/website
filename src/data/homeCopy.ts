import type { KineticPart } from '@/components/home/KineticText';
import type { Language } from './translations';

/** Ana sayfanın metinleri. Sayılar projelerdeki gerçek sonuçlardır, uydurma veri yok. */

export interface TwoTone {
  strong: string;
  soft: string;
}

interface HomeCopy {
  nav: { home: string; process: string; tools: string; projects: string; faq: string; contact: string; label: string; langLabel: string };
  hero: { title: TwoTone; sub: string };
  /**
   * Koridordaki yazılar, sırayla. [] = boş yer (koridor sürer, yazı çıkmaz).
   * Örnek: [{ text: 'Düz yazı' }, { text: 'renkli kelime', color: 'blue' }]  (blue | lime | pink)
   * Satır eklersen koridor uzar, silersen kısalır. tr ve en aynı sayıda olsun.
   */
  walk: readonly (readonly KineticPart[])[];
  process: {
    heading: TwoTone;
    question: { from: string; to: string; text: string; sources: string };
    sql: { file: string };
    chart: {
      byCity: string;
      byReturn: string;
      cityTitle: string;
      cityNote: string;
      returnTitle: string;
      returnNote: string;
      source: string;
      switchLabel: string;
    };
  };
  tools: { heading: TwoTone; count: string; what: string; how: string; pick: string };
  projects: {
    heading: TwoTone;
    read: string;
    code: string;
    credit: { title: string; text: string; slider: string; day: string; bands: readonly [string, string, string] };
    ecommerce: { title: string; text: string; figure: string; label: string };
    site: { title: string; text: string };
  };
  approach: { heading: TwoTone };
  faq: { heading: TwoTone };
  contact: { heading: TwoTone; text: string; copy: string; copied: string; cv: string };
  footer: { rights: string; current: string; top: string };
}

export const HOME_COPY: Record<Language, HomeCopy> = {
  tr: {
    nav: {
      home: 'Giriş',
      process: 'Süreç',
      tools: 'Araçlar',
      projects: 'Projeler',
      faq: 'Sorular',
      contact: 'İletişim',
      label: 'Sayfa bölümleri',
      langLabel: 'Switch to English',
    },
    hero: {
      title: { strong: 'Mühendisin disiplini, tasarımcının gözü,', soft: 'analistin sezgisi.' },
      sub: 'Ben Efe. Bilgisayar mühendisliği 3. sınıf öğrencisiyim; kredi riski ve satış verisini okunabilir panellere dönüştürüyorum.',
    },
    walk: [
      [{ text: 'Veriyi anlamak', color: 'lime' }, { text: 'işin yarısı.' }],
      [{ text: 'Diğer yarısı, onu herkesin kullanabileceği bir' }, { text: 'ürüne', color: 'pink' }, { text: 'dönüştürmek.' }],
      [],
      [],
    ],
    process: {
      heading: { strong: 'Bir soruyla başlarım.', soft: 'Kararla bitiririm.' },
      question: {
        from: 'Satış ekibi',
        to: 'Kime: Efe',
        text: 'Cirolar iyi görünüyor. Peki çok satan kategori gerçekten çok kazandırıyor mu?',
        sources: 'Yanıt üç tabloda saklı',
      },
      sql: { file: 'iade_orani.sql' },
      chart: {
        byCity: 'Ciro',
        byReturn: 'Kayıp',
        cityTitle: 'Cironun %51,6’sı tek şehirden geliyor',
        cityNote: 'Şehre göre ciro, toplam 32.350 TL',
        returnTitle: 'Elektronikte siparişlerin %28,58’i iade ya da iptal',
        returnNote: 'İade ve iptal edilen siparişlerin oranı',
        source: 'Kaynak: e-ticaret satış analizi projem. Veri seti küçük, oranlar yön gösterir.',
        switchLabel: 'Grafik görünümü',
      },
    },
    tools: {
      heading: { strong: 'Araç çantam.', soft: 'Hangisi ne işe yarıyor?' },
      count: 'araç',
      what: 'Nedir?',
      how: 'Ben nasıl kullanıyorum?',
      pick: 'Araç seç',
    },
    projects: {
      heading: { strong: 'Derste öğrendim,', soft: 'burada denedim.' },
      read: 'Nasıl yaptım?',
      code: 'Kodu gör',
      credit: {
        title: 'Hangi kredi sorunlu hale geliyor?',
        text: 'Müşteri, kredi ve taksit kayıtlarını SQL ile birleştirdim. Her kredi, gecikme gününe göre üç gruptan birine düşüyor.',
        slider: 'Gecikme gününü değiştir',
        day: 'gün gecikme',
        bands: ['Normal', 'Yakın izleme', 'Takipteki kredi (NPL)'],
      },
      ecommerce: {
        title: 'Çok satmak, çok kazanmak mı?',
        text: 'İadelerin hangi kategoride kârı erittiğini ve cironun nereden geldiğini aradım.',
        figure: '%51,6',
        label: 'ciro İstanbul’dan',
      },
      site: {
        title: 'Gezdiğin bu site',
        text: 'Next.js ve TypeScript ile yazdım. İki dilli, statik, her güncellemede kendiliğinden yayına çıkıyor.',
      },
    },
    approach: { heading: { strong: 'Yapay zeka hepimizde var.', soft: 'Fark, ne sorduğunda.' } },
    faq: { heading: { strong: 'Merak edilenler.', soft: 'Kısa cevaplar.' } },
    contact: {
      heading: { strong: 'Tanışalım mı?', soft: 'Öğrenmeye hazırım.' },
      text: 'Veri analitiği, finansal risk veya yazılım ekibinizde bir stajyere yer varsa konuşalım.',
      copy: 'Adresi kopyala',
      copied: 'Kopyalandı',
      cv: 'CV’mi aç',
    },
    footer: {
      rights: '© 2026 Efe Fevzi Türkel · İstanbul’da tasarlandı ve kodlandı.',
      current: 'Hakkımda',
      top: 'Başa dön',
    },
  },
  en: {
    nav: {
      home: 'Home',
      process: 'Process',
      tools: 'Tools',
      projects: 'Projects',
      faq: 'Questions',
      contact: 'Contact',
      label: 'Page sections',
      langLabel: 'Türkçeye geç',
    },
    hero: {
      title: { strong: 'An engineer’s discipline, a designer’s eye,', soft: 'an analyst’s instinct.' },
      sub: 'I’m Efe, a third-year computer engineering student turning credit risk and sales data into dashboards people can read.',
    },
    walk: [
      [{ text: 'Understanding data', color: 'lime' }, { text: 'is half the job.' }],
      [{ text: 'The other half is turning it into a' }, { text: 'product', color: 'pink' }, { text: 'anyone can use.' }],
      [],
      [],
    ],
    process: {
      heading: { strong: 'I start with a question.', soft: 'I finish with a decision.' },
      question: {
        from: 'Sales team',
        to: 'To: Efe',
        text: 'Revenue looks good. But does the category that sells the most really earn the most?',
        sources: 'The answer sits in three tables',
      },
      sql: { file: 'return_rate.sql' },
      chart: {
        byCity: 'Revenue',
        byReturn: 'Losses',
        cityTitle: 'One city brings in 51.6% of revenue',
        cityNote: 'Revenue by city, 32,350 TL in total',
        returnTitle: 'In electronics, 28.58% of orders are returned or cancelled',
        returnNote: 'Share of orders returned or cancelled',
        source: 'Source: my e-commerce analysis project. The dataset is small, so read the rates as a direction.',
        switchLabel: 'Chart view',
      },
    },
    tools: {
      heading: { strong: 'My toolkit.', soft: 'What is each one for?' },
      count: 'tools',
      what: 'What is it?',
      how: 'How do I use it?',
      pick: 'Pick a tool',
    },
    projects: {
      heading: { strong: 'Learned in class,', soft: 'tested here.' },
      read: 'How I built it',
      code: 'See the code',
      credit: {
        title: 'Which loan is about to go bad?',
        text: 'I joined customer, loan and instalment records in SQL. Every loan falls into one of three groups by days past due.',
        slider: 'Change the days past due',
        day: 'days past due',
        bands: ['Normal', 'Watchlist', 'Non-performing (NPL)'],
      },
      ecommerce: {
        title: 'Does selling more mean earning more?',
        text: 'I looked for the categories where returns eat the profit, and for where the revenue comes from.',
        figure: '51.6%',
        label: 'of revenue is from Istanbul',
      },
      site: {
        title: 'The site you are on',
        text: 'Written with Next.js and TypeScript. Bilingual, static, and published automatically on every update.',
      },
    },
    approach: { heading: { strong: 'We all have AI.', soft: 'The difference is what you ask.' } },
    faq: { heading: { strong: 'Good questions.', soft: 'Short answers.' } },
    contact: {
      heading: { strong: 'Shall we talk?', soft: 'I’m ready to learn.' },
      text: 'If your data, financial risk or software team has room for an intern, let’s talk.',
      copy: 'Copy address',
      copied: 'Copied',
      cv: 'Open my CV',
    },
    footer: {
      rights: '© 2026 Efe Fevzi Türkel · Designed and coded in Istanbul.',
      current: 'About me',
      top: 'Back to top',
    },
  },
};

/** E-ticaret projesinin Excel panelindeki gerçek toplamlar. */
export const CITY_REVENUE = [
  { name: 'İstanbul', value: 16700 },
  { name: 'İzmir', value: 6300 },
  { name: 'Ankara', value: 4000 },
  { name: 'Antalya', value: 3050 },
  { name: 'Bursa', value: 2300 },
] as const;

export const LOSS_RATES = [
  { name: { tr: 'Elektronik', en: 'Electronics' }, value: 28.58 },
  { name: { tr: 'Ev yaşam', en: 'Home' }, value: 25 },
  { name: { tr: 'Giyim', en: 'Apparel' }, value: 0 },
] as const;
