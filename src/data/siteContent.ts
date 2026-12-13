import type { Language } from './translations';

/**
 * ============================================================================
 * TEK MERKEZ METİN VE ARAÇLAR DOSYASI
 * Sitedeki tüm başlıkları, kısa açıklamaları, araç listesini ve yer tutucuları
 * bileşen kodlarına dokunmadan doğrudan bu dosyadan değiştirebilirsin.
 * ============================================================================
 */

export type PillAccent = 'blue' | 'lime' | 'pink' | 'lavender';

export interface ScrubWordToken {
  text: string;
  pill?: PillAccent;
  sticker?: string;
  stickerColor?: PillAccent;
}

export interface ToolItem {
  id: string;
  name: string;
  ledCode: string;
  layer: Record<Language, string>;
  accent: PillAccent;
  whatItIs: Record<Language, string>;
  howWeUseIt: Record<Language, string>;
}

export interface ProcessStageCard {
  step: string;
  title: Record<Language, string>;
  detail: Record<Language, string>;
  accent: PillAccent;
}

export interface DifferenceCardItem {
  id: 'problem' | 'iterate' | 'ship' | 'measure';
  title: Record<Language, string>;
  description: Record<Language, string>;
  badge: Record<Language, string>;
  accent: PillAccent;
}

export interface ComparisonMetricSlot {
  label: Record<Language, string>;
  ordinaryValue: Record<Language, string>;
  ourValue: Record<Language, string>;
  isPlaceholder: boolean;
}

export interface FaqItem {
  question: Record<Language, string>;
  answer: Record<Language, string>;
}

// --- 1. ARAÇLAR VE ALTYAPI LİSTESİ (Kolayca ekle / çıkar / düzenle) ---
export const TOOLS_LIST: readonly ToolItem[] = [
  {
    id: 'figma',
    name: 'Figma',
    ledCode: 'UI // DESIGN SYSTEM',
    layer: { tr: 'Arayüz & Kurgu', en: 'Interface & Layout' },
    accent: 'pink',
    whatItIs: {
      tr: 'Arayüzü koda dökmeden önce çizip tartıştığım tasarım masası.',
      en: 'Collaborative design layer for page rhythm, typography scale, and component structure.',
    },
    howWeUseIt: {
      tr: 'Sayfa akışını ve hiyerarşiyi burada çözüyorum; Figma’da beş dakikada taşınan kutu, kodda yarım saat sürüyor.',
      en: 'I lock visual balance and user flow before writing production code.',
    },
  },
  {
    id: 'web-core',
    name: 'HTML / CSS / JS',
    ledCode: 'CORE // TYPESCRIPT',
    layer: { tr: 'Temel Web & TypeScript', en: 'Core Web & TypeScript' },
    accent: 'lime',
    whatItIs: {
      tr: 'Her web sitesinin temeli: yapı HTML, görünüm CSS, davranış JavaScript. TypeScript hatayı kod çalışmadan yakalar.',
      en: 'Native semantic markup, CSS variables, and type-safe browser execution.',
    },
    howWeUseIt: {
      tr: 'Bu sitedeki animasyonların çoğu hazır kütüphane olmadan, doğrudan bu üçlüyle çalışıyor.',
      en: 'I build 60fps motion and strict client validation without bloated bundles.',
    },
  },
  {
    id: 'react',
    name: 'React 19',
    ledCode: 'UI // STATE ENGINE',
    layer: { tr: 'Bileşen Mimarisi', en: 'Component Architecture' },
    accent: 'blue',
    whatItIs: {
      tr: 'Arayüzü tekrar kullanılabilir parçalara bölen kütüphane. Veri değişince yalnızca ilgili parça güncellenir.',
      en: 'Declarative UI library for modular components and predictable state.',
    },
    howWeUseIt: {
      tr: 'Dil değişimi, proje pencereleri ve bu sahneler arası geçiş React ile yönetiliyor.',
      en: 'I drive interactive stages, instant TR/EN & CV switching, and live prototypes.',
    },
  },
  {
    id: 'nextjs',
    name: 'Next.js 15',
    ledCode: 'SSG // APP ROUTER',
    layer: { tr: 'Statik Üretim & SEO', en: 'Static Export & SEO' },
    accent: 'blue',
    whatItIs: {
      tr: 'React üzerine kurulu çatı. Sayfaları önceden HTML’e çevirir; hem hızlı açılır hem Google kolay okur.',
      en: 'Production framework delivering pre-rendered static HTML and route-level SEO.',
    },
    howWeUseIt: {
      tr: 'Bu site ve proje sayfaları tamamen statik üretiliyor, yani arkada ücretli bir sunucu yok.',
      en: 'I pre-render the main experience and project case studies for instant static delivery.',
    },
  },
  {
    id: 'fastapi',
    name: 'FastAPI',
    ledCode: 'API // ASYNC PYTHON',
    layer: { tr: 'Servis & API', en: 'Services & APIs' },
    accent: 'lime',
    whatItIs: {
      tr: 'Python ile hızlıca API yazmayı sağlayan çatı. Gelen veriyi doğrular, dokümanını kendisi çıkarır.',
      en: 'A Python framework for building APIs quickly. It validates incoming data and writes its own docs.',
    },
    howWeUseIt: {
      tr: 'Python’da hazırladığım analizi, bir web arayüzünün çağırabileceği bir servise çevirmek için.',
      en: 'To turn an analysis written in Python into a service a web interface can call.',
    },
  },
  {
    id: 'python',
    name: 'Python',
    ledCode: 'DATA // ML & EDA',
    layer: { tr: 'Veri Analizi & Modelleme', en: 'Data Analytics & ML' },
    accent: 'lime',
    whatItIs: {
      tr: 'Veri biliminin ortak dili. Pandas tabloyu, NumPy sayıyı, Scikit-Learn modeli üstlenir.',
      en: 'Primary data science stack powered by Pandas, NumPy, and Scikit-Learn.',
    },
    howWeUseIt: {
      tr: 'Eksik ve hatalı kayıtları temizliyor, dağılıma bakıyor, modele ancak ondan sonra geçiyorum.',
      en: 'I clean datasets, run exploratory analysis (EDA), and validate risk models.',
    },
  },
  {
    id: 'sql',
    name: 'SQL',
    ledCode: 'DB // RELATIONAL',
    layer: { tr: 'İlişkisel Veritabanı', en: 'Relational Query Layer' },
    accent: 'pink',
    whatItIs: {
      tr: 'Verinin saklandığı yere doğru soruyu sorma dili. Analizin çoğu aslında burada biter.',
      en: 'Relational query standard for joins, schema integrity, and aggregations.',
    },
    howWeUseIt: {
      tr: 'Tabloları JOIN ile birleştirip kredileri gecikme gününe göre üç risk grubuna CASE WHEN ile ayırdım.',
      en: 'I join transactional tables and segment 3-tier NPL credit risk and loss rates.',
    },
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    ledCode: 'DB // ADVANCED SQL',
    layer: { tr: 'İlişkisel Veritabanı', en: 'Relational Database' },
    accent: 'blue',
    whatItIs: {
      tr: 'Açık kaynak ilişkisel veritabanı. Büyük tablolarda ve karmaşık sorgularda güçlü.',
      en: 'An open-source relational database that holds up well with large tables and complex queries.',
    },
    howWeUseIt: {
      tr: 'Pencere fonksiyonu ve alt sorgu isteyen analizleri burada çalıştırıyorum.',
      en: 'I run the analyses that need window functions and subqueries here.',
    },
  },
  {
    id: 'mysql',
    name: 'MySQL',
    ledCode: 'DB // TABLES & JOINS',
    layer: { tr: 'İlişkisel Veritabanı', en: 'Relational Database' },
    accent: 'lavender',
    whatItIs: {
      tr: 'Web dünyasının en yaygın ilişkisel veritabanlarından biri. Kurması kolay, hızlı çalışır.',
      en: 'One of the most widely used relational databases on the web. Easy to set up and fast.',
    },
    howWeUseIt: {
      tr: 'Kredi riski ve e-ticaret projelerimde tabloları kurup JOIN ile birleştirirken kullandım.',
      en: 'I used it to model and join the tables in my credit risk and e-commerce projects.',
    },
  },
  {
    id: 'excel',
    name: 'Excel',
    ledCode: 'BI // PIVOT ENGINE',
    layer: { tr: 'Karar Destek Panelleri', en: 'Executive Pivot Models' },
    accent: 'lime',
    whatItIs: {
      tr: 'Kod bilmeyenin de veriyle konuşabildiği yer: pivot tablolar, dilimleyiciler, hızlı sağlama.',
      en: 'Rapid financial validation tool with Pivot Tables and synchronized Slicers.',
    },
    howWeUseIt: {
      tr: 'SQL sonuçlarını tek tıkla filtrelenen yönetici panellerine dönüştürüyorum.',
      en: 'I convert SQL outputs into one-click filterable executive dashboards.',
    },
  },
  {
    id: 'powerbi',
    name: 'Power BI',
    ledCode: 'BI // DAX & KPI',
    layer: { tr: 'İş Zekası & Görsel KPI', en: 'Business Intelligence' },
    accent: 'blue',
    whatItIs: {
      tr: 'Tabloları ilişkilendirip DAX formülleriyle canlı gösterge paneline çeviren iş zekası aracı.',
      en: 'Enterprise BI platform combining relational schemas and DAX KPI visuals.',
    },
    howWeUseIt: {
      tr: '“Geçen aya göre nasılız?” sorusunu rapor beklemeden, tek ekranda yanıtlamak için.',
      en: 'I track regional revenue share, portfolio health, and loss trends on one screen.',
    },
  },
  {
    id: 'word',
    name: 'Word',
    ledCode: 'OFFICE // DOCUMENTS',
    layer: { tr: 'Rapor & Belge', en: 'Reports & Documents' },
    accent: 'blue',
    whatItIs: {
      tr: 'Microsoft Office’in belge aracı. Stil ve şablonla yüzlerce sayfa bile düzenli kalır.',
      en: 'The document tool in Microsoft Office. With styles and templates, even long files stay tidy.',
    },
    howWeUseIt: {
      tr: 'Proje raporlarını ve ödevleri kaynakçasıyla birlikte burada yazıyorum.',
      en: 'I write project reports and assignments here, references included.',
    },
  },
  {
    id: 'powerpoint',
    name: 'PowerPoint',
    ledCode: 'OFFICE // SLIDES',
    layer: { tr: 'Sunum & Anlatım', en: 'Slides & Storytelling' },
    accent: 'pink',
    whatItIs: {
      tr: 'Microsoft Office’in sunum aracı. İyi slayt az konuşur, anlatana yer bırakır.',
      en: 'The slide tool in Microsoft Office. A good slide says little and leaves room for the speaker.',
    },
    howWeUseIt: {
      tr: 'Analizin sonunda çıkan bulguyu birkaç slayta indirip anlatmak için.',
      en: 'To boil an analysis down to a few slides and present what it found.',
    },
  },
  {
    id: 'outlook',
    name: 'Outlook',
    ledCode: 'OFFICE // MAIL',
    layer: { tr: 'E-posta & Takvim', en: 'Email & Calendar' },
    accent: 'lavender',
    whatItIs: {
      tr: 'Microsoft Office’in e-posta ve takvim uygulaması. Yazışma, toplantı ve hatırlatma tek yerde.',
      en: 'The email and calendar app in Microsoft Office: messages, meetings, and reminders in one place.',
    },
    howWeUseIt: {
      tr: 'Yazışmalarımı ve teslim tarihlerimi düzenli tutmak için.',
      en: 'To keep my correspondence and deadlines in order.',
    },
  },
  {
    id: 'cpp',
    name: 'C++',
    ledCode: 'CORE // ALGORITHMS',
    layer: { tr: 'Algoritma & Performans', en: 'Algorithms & Performance' },
    accent: 'blue',
    whatItIs: {
      tr: 'Donanıma yakın, çok hızlı çalışan dil. Belleği sen yönetirsin, hatayı da sen yaparsın.',
      en: 'A fast language close to the hardware. You manage the memory, so the mistakes are yours too.',
    },
    howWeUseIt: {
      tr: 'Algoritma ve veri yapılarının perde arkasında nasıl çalıştığını anlamak için.',
      en: 'To understand how algorithms and data structures work under the hood.',
    },
  },
  {
    id: 'csharp',
    name: 'C#',
    ledCode: 'CORE // OOP & .NET',
    layer: { tr: 'Nesne Yönelimli Programlama', en: 'Object-Oriented Programming' },
    accent: 'pink',
    whatItIs: {
      tr: 'Microsoft’un .NET dünyasının ana dili. Nesne yönelimli, düzenli ve tip güvenli.',
      en: 'The main language of Microsoft’s .NET world: object-oriented, tidy, and type-safe.',
    },
    howWeUseIt: {
      tr: 'Sınıf, kalıtım ve arayüz gibi nesne yönelimli kavramları uygulamak için.',
      en: 'To put object-oriented ideas such as classes, inheritance, and interfaces into practice.',
    },
  },
  {
    id: 'redis',
    name: 'Redis',
    ledCode: 'CACHE // IN-MEMORY',
    layer: { tr: 'Önbellek', en: 'Caching' },
    accent: 'pink',
    whatItIs: {
      tr: 'Veriyi diskte değil bellekte tutan depo. Sık sorulan cevabı milisaniyede geri verir.',
      en: 'A store that keeps data in memory instead of on disk, so frequent answers come back in milliseconds.',
    },
    howWeUseIt: {
      tr: 'Aynı sorguyu tekrar tekrar çalıştırmak yerine sonucu bir süre saklamak için.',
      en: 'To keep a result for a while instead of running the same query again and again.',
    },
  },
  {
    id: 'docker',
    name: 'Docker',
    ledCode: 'INFRA // CONTAINERS',
    layer: { tr: 'Konteyner', en: 'Containers' },
    accent: 'blue',
    whatItIs: {
      tr: 'Uygulamayı ihtiyaç duyduğu her şeyle paketler. “Bende çalışıyordu” bahanesini bitirir.',
      en: 'Packs an app with everything it needs. It ends the “works on my machine” excuse.',
    },
    howWeUseIt: {
      tr: 'Projeyi başka bir bilgisayarda da aynı şekilde ayağa kaldırmak için.',
      en: 'To bring a project up the same way on any other machine.',
    },
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    ledCode: 'INFRA // K8S CLUSTER',
    layer: { tr: 'Konteyner Orkestrasyon', en: 'Container Orchestration' },
    accent: 'lavender',
    whatItIs: {
      tr: 'Uygulamaları konteyner içinde çalıştırıp yük arttıkça çoğaltan sistem.',
      en: 'Cloud-native orchestration layer for scaling and operating containerized services.',
    },
    howWeUseIt: {
      tr: 'Bu sitenin ona ihtiyacı yok; büyük veri servislerinin nasıl ayakta kaldığını anlamak için stack’imde.',
      en: 'This site does not need it; it is in my stack to understand how large data services stay up.',
    },
  },
  {
    id: 'git-github',
    name: 'Git & GitHub',
    ledCode: 'CI/CD // ACTIONS',
    layer: { tr: 'Versiyon & Otomatik Yayın', en: 'Version Control & CI/CD' },
    accent: 'pink',
    whatItIs: {
      tr: 'Kodun zaman makinesi. Her değişiklik kayıtlı, her hata geri alınabilir.',
      en: 'Distributed version control paired with automated GitHub Actions build pipelines.',
    },
    howWeUseIt: {
      tr: 'Kodu gönderdiğimde GitHub Actions siteyi derleyip yayına alıyor, elle dosya taşımıyorum.',
      en: 'Every push to main builds cleanly via npm ci and deploys automatically.',
    },
  },
  {
    id: 'vscode',
    name: 'VS Code',
    ledCode: 'DEV // EDITOR',
    layer: { tr: 'Kod Editörü', en: 'Code Editor' },
    accent: 'lavender',
    whatItIs: {
      tr: 'Kodu yazdığım, çalıştırdığım ve hatasını ayıkladığım editör.',
      en: 'The editor where I write, run, and debug code.',
    },
    howWeUseIt: {
      tr: 'Python’dan TypeScript’e kadar her işim tek pencerede; terminal ve Git de yanında.',
      en: 'Everything from Python to TypeScript lives in one window, next to the terminal and Git.',
    },
  },
  {
    id: 'hosting-deploy',
    name: 'Pages & Cloudflare',
    ledCode: 'EDGE // CDN & CSP',
    layer: { tr: 'Hosting, CDN & Güvenlik', en: 'Edge Hosting & Telemetry' },
    accent: 'blue',
    whatItIs: {
      tr: 'Sitenin yayında durduğu katman: GitHub Pages barındırır, Cloudflare ziyareti sayar, Formspree mesajı iletir.',
      en: 'GitHub Pages static CDN delivery, Cloudflare Web Analytics, and hardened Formspree.',
    },
    howWeUseIt: {
      tr: 'HTTPS ve CSP kurallarıyla sayfada yalnızca izin verdiğim kaynaklar çalışıyor.',
      en: 'I serve static assets over HTTPS with strict CSP and privacy-first telemetry.',
    },
  },
  {
    id: 'ai-workflows',
    name: 'Yapay Zeka Araçları',
    ledCode: 'AI // WORKFLOWS',
    layer: { tr: 'AI Destekli Mühendislik', en: 'AI-Assisted Engineering' },
    accent: 'lime',
    whatItIs: {
      tr: 'Kod yazan, açıklayan ve test eden dil modelleri. Güçlü bir çalışma arkadaşı, kötü bir patron.',
      en: 'LLM coding workflows, structured prompting, and automated verification passes.',
    },
    howWeUseIt: {
      tr: 'Hız için kullanıyorum; mimariyi ben seçiyor, çıkan kodu okumadan yayına almıyorum.',
      en: 'I accelerate execution while keeping architecture, data truth, and security human-led.',
    },
  },
];

// --- 2. GEÇİŞ SAHNESİ SCRUB CÜMLESİ & CANLI BİRLEŞEN KARTLAR ---
export interface LetterScrubSegment {
  text: string;
  color?: 'lime' | 'pink';
}

/** Süreç sahnesinin harf harf kayan metni. Renkli olacak terimi ayrı parça yap ve color ver. */
export const PROCESS_ABOUT: Record<Language, readonly LetterScrubSegment[]> = {
  tr: [
    { text: 'Veriyi anlamak işin yarısı. Diğer yarısı, o anlayışı hızlı ve herkesin erişebileceği bir ürüne dönüştürmek. Bu yüzden tek bir kutuya sığmıyorum: bir yanım' },
    { text: 'Veri Bilimcinin', color: 'lime' },
    { text: 'merakıyla soruyor, bir yanım' },
    { text: 'Full-Stack', color: 'pink' },
    { text: 'geliştiricinin elleriyle kuruyor. İkisi birleşince ortaya her kararı veriden gelen, kullanması akıcı dijital ürünler çıkıyor.' },
  ],
  en: [
    { text: 'Understanding data is half the job. The other half is turning that understanding into a product that is fast and open to everyone. So I don’t fit in one box: one side of me asks questions with a' },
    { text: 'Data Scientist’s', color: 'lime' },
    { text: 'curiosity, the other builds with a' },
    { text: 'Full-Stack', color: 'pink' },
    { text: 'developer’s hands. Together they produce digital products where every decision comes from data and the experience feels effortless.' },
  ],
};

export const PROCESS_STAGE_CARDS: readonly ProcessStageCard[] = [
  {
    step: '01',
    title: { tr: 'Önce soruyu anlarım', en: 'Understand the question' },
    detail: {
      tr: '“Hangi karar verilecek, veri nereden geliyor?” Bu iki cevap yoksa grafik çizmeye başlamam.',
      en: 'Which decision is this for, and where does the data come from? No charts until both are clear.',
    },
    accent: 'blue',
  },
  {
    step: '02',
    title: { tr: 'Küçük bir sürüm kurarım', en: 'Build a small version' },
    detail: {
      tr: 'Veri modeli ve arayüzü birlikte, çalışan en küçük haliyle kurar, hatayı erken görürüm.',
      en: 'I build the data model and the interface together, as small as possible, so mistakes show up early.',
    },
    accent: 'lime',
  },
  {
    step: '03',
    title: { tr: 'Test eder, yayınlarım', en: 'Test and ship' },
    detail: {
      tr: 'Sayıları kaynağıyla karşılaştırır, mobilde dener, güvenliği kontrol eder ve otomatik yayına alırım.',
      en: 'I check numbers against the source, test on mobile, review security, then deploy automatically.',
    },
    accent: 'pink',
  },
];

// --- 3. FARK SAHNESİ KARTLARI VE ÖNCE/SONRA YER TUTUCULARI ---
export const DIFFERENCE_SCRUB_TOKENS: Record<Language, readonly ScrubWordToken[]> = {
  tr: [
    { text: 'Yapay', sticker: 'AI hız kazandırır', stickerColor: 'blue' },
    { text: 'zeka' },
    { text: 'hız', pill: 'blue' },
    { text: 'verir;' },
    { text: 'sonucu', pill: 'lime', sticker: 'Sonuç odaklı kurgu', stickerColor: 'lime' },
    { text: 'ise' },
    { text: 'doğru' },
    { text: 'problem,', pill: 'pink', sticker: 'Doğrulandı', stickerColor: 'pink' },
    { text: 'temiz' },
    { text: 'veri' },
    { text: 've' },
    { text: 'sağlam', pill: 'blue', sticker: 'Yayında', stickerColor: 'blue' },
    { text: 'yayın' },
    { text: 'getirir.' },
  ],
  en: [
    { text: 'AI', sticker: 'AI gives speed', stickerColor: 'blue' },
    { text: 'gives' },
    { text: 'speed;', pill: 'blue' },
    { text: 'real' },
    { text: 'outcomes', pill: 'lime', sticker: 'Engineered outcome', stickerColor: 'lime' },
    { text: 'come' },
    { text: 'from' },
    { text: 'the' },
    { text: 'right' },
    { text: 'problem,', pill: 'pink', sticker: 'Verified', stickerColor: 'pink' },
    { text: 'clean' },
    { text: 'data,' },
    { text: 'and' },
    { text: 'solid', pill: 'blue', sticker: 'Shipped', stickerColor: 'blue' },
    { text: 'delivery.' },
  ],
};

export const DIFFERENCE_CARDS: readonly DifferenceCardItem[] = [
  {
    id: 'problem',
    title: { tr: 'Doğru soruyla başla', en: 'Start with the right question' },
    description: {
      tr: 'Yanlış sorunun kusursuz cevabı kimsenin işine yaramıyor.',
      en: 'A perfect answer to the wrong question helps no one.',
    },
    badge: { tr: 'Odak', en: 'Focus' },
    accent: 'blue',
  },
  {
    id: 'iterate',
    title: { tr: 'Küçük başla, çabuk dene', en: 'Start small, test early' },
    description: {
      tr: 'İlk sürüm kusurlu olabilir; önemli olan gerçek veriyle erken sınamak.',
      en: 'The first version can be rough; testing it early on real data is what counts.',
    },
    badge: { tr: 'İterasyon', en: 'Iterate' },
    accent: 'lime',
  },
  {
    id: 'ship',
    title: { tr: 'Bitir ve yayınla', en: 'Finish and ship' },
    description: {
      tr: 'Bilgisayarımda çalışması yetmez; hızlı, güvenli ve bulunabilir olmalı.',
      en: 'Working on my laptop is not enough: it has to be fast, safe, and findable.',
    },
    badge: { tr: 'SEO · Hız · Güvenlik', en: 'SEO · Speed · Security' },
    accent: 'pink',
  },
  {
    id: 'measure',
    title: { tr: 'Ölç, öğren, düzelt', en: 'Measure, learn, fix' },
    description: {
      tr: 'Yayın son değil. Sayılara bakar, yanıldığım yeri düzeltirim.',
      en: 'Launch is not the end. I read the numbers and fix what I got wrong.',
    },
    badge: { tr: 'Ölçüm', en: 'Telemetry' },
    accent: 'blue',
  },
];

// Uydurma rakam yok: yalnızca projede doğrulanabilen satırlar.
export const COMPARISON_METRICS: readonly ComparisonMetricSlot[] = [
  {
    label: { tr: 'Dil', en: 'Language' },
    ordinaryValue: { tr: 'Tek dil', en: 'One language' },
    ourValue: { tr: 'TR + EN, sayfa yenilenmeden', en: 'TR + EN, no page reload' },
    isPlaceholder: false,
  },
  {
    label: { tr: 'Yayın süreci', en: 'Deployment' },
    ordinaryValue: { tr: 'Elle dosya yükleme', en: 'Manual file upload' },
    ourValue: { tr: 'GitHub Actions ile otomatik', en: 'Automated with GitHub Actions' },
    isPlaceholder: false,
  },
  {
    label: { tr: 'SEO & Şema Yapısı', en: 'SEO & Schema' },
    ordinaryValue: {
      tr: 'Dağınık başlıklar, eksik şema',
      en: 'Random headings, missing schema',
    },
    ourValue: {
      tr: 'Tek h1, JSON-LD, statik SSG',
      en: 'Single h1, JSON-LD, static SSG',
    },
    isPlaceholder: false,
  },
  {
    label: { tr: 'Güvenlik & Form', en: 'Security & Form' },
    ordinaryValue: {
      tr: 'Varsayılan ayar, korumasız uç nokta',
      en: 'Default config, unprotected form',
    },
    ourValue: {
      tr: 'CSP, honeypot, 60 sn hız sınırı',
      en: 'CSP, honeypot, 60s rate limit',
    },
    isPlaceholder: false,
  },
];

// --- 4. SIK SORULAN SORULAR (JSON-LD FAQPage ile birebir eşleşir) ---
export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: {
      tr: 'Yapay zekayı ne kadar kullanıyorsun?',
      en: 'How much do you rely on AI?',
    },
    answer: {
      tr: 'Sık kullanıyorum ve saklamıyorum. Taslak çıkarmak, tekrarlayan kodu yazmak ve hata ayıklamak için çok iyi. Ama mimariyi ben kuruyor, sayıları kaynağından kontrol ediyor, anlamadığım kodu yayına almıyorum.',
      en: 'Often, and I am open about it. It is great for drafts, repetitive code, and debugging. But I choose the architecture, check numbers against the source, and never ship code I do not understand.',
    },
  },
  {
    question: {
      tr: 'Hangi araçlarla çalışıyorsun?',
      en: 'Which tools do you work with?',
    },
    answer: {
      tr: 'Veri tarafında Python, SQL, Excel ve Power BI; web tarafında TypeScript, React 19, Next.js 15 ve Figma. Kodumu Git ile yönetiyor, GitHub Actions ile yayınlıyorum.',
      en: 'Data: Python, SQL, Excel, and Power BI. Web: TypeScript, React 19, Next.js 15, and Figma. I manage code with Git and deploy through GitHub Actions.',
    },
  },
  {
    question: {
      tr: 'Projelerin kodlarını görebilir miyim?',
      en: 'Can I see the code behind your projects?',
    },
    answer: {
      tr: 'Evet, üçü de GitHub’da açık: kredi risk analizi, e-ticaret satış analizi ve şu an gezdiğiniz bu site. Her birinin sayfasında neyi neden yaptığımı da anlattım.',
      en: 'Yes, all three are open on GitHub: the credit risk analysis, the e-commerce analysis, and this site. Each case page explains what I did and why.',
    },
  },
  {
    question: {
      tr: 'Staj veya proje için nasıl ulaşabilirim?',
      en: 'How can I reach you about an internship or project?',
    },
    answer: {
      tr: 'En kolayı iletişim formu. efefturkel@gmail.com adresine ya da LinkedIn’den de yazabilirsiniz. CV’min Türkçe ve İngilizce PDF’leri de sitede.',
      en: 'The contact form is easiest. You can also write to efefturkel@gmail.com or message me on LinkedIn. My CV is available as a PDF in Turkish and English.',
    },
  },
];

// --- 5. ANA SAYFA SAHNE METİNLERİ (Kısa, net, kolay düzenlenebilir) ---
export const SITE_COPY = {
  tr: {
    brandFull: 'EFE FEVZİ TÜRKEL',
    brandPre: 'EFE FEVZ',
    brandLimeChar: 'İ',
    brandPost: ' TÜRKEL',
    email: 'efefturkel@gmail.com',
    nav: {
      home: 'Giriş',
      process: 'Süreç',
      tools: 'Araçlar',
      difference: 'Fark',
      projects: 'Projeler',
      contact: 'İletişim',
      about: 'Hakkımda',
      menu: 'Menü',
      copyEmail: 'E-postayı Kopyala',
      copiedEmail: 'Kopyalandı',
      cvShort: 'CV PDF',
      replayIntro: 'Girişi Tekrar İzle',
    },
    hero: {
      ledText: 'VERİ & RİSK MÜHENDİSLİĞİ // 3. SINIF',
      titleLine1: 'Mühendisin disiplini, tasarımcının gözü,',
      titleLine2: 'analistin sezgisi.',
      subtitle:
        'Ben Efe, bilgisayar mühendisliği 3. sınıf öğrencisiyim. İlişkisel veri modelleri kurar, SQL ve Python ile kredi riski ve satış verilerini temizler, ölçer, segmentlere ayırır; çıkan sonucu hızlı, güvenli ve okunabilir panellere dönüştürürüm.',
      protoHeader: 'ÇALIŞMA ALANLARIM',
      protoTitle: 'Veri hattından karar paneline',
      protoMetrics: [
        { label: 'Analiz', value: 'SQL + Python' },
        { label: 'Web Çatısı', value: 'Next.js 15 SSG' },
        { label: 'Güvenlik', value: 'CSP + doğrulama' },
      ],
    },
    process: {
      scrollHint: 'Kaydırdıkça cümle tamamlanır',
    },
    tools: {
      ledText: 'ARAÇ ÇANTAM // 23 ARAÇ',
      heading: 'Araç çantam. Hangisi ne işe yarıyor?',
      sub: 'Birini seçin; hem ne olduğunu hem de ben nerede kullandığımı kısaca anlatayım.',
      whatLabel: 'NEDİR?',
      whyLabel: 'BEN NASIL KULLANIYORUM?',
    },
    difference: {
      heading: 'Yapay zeka hepimizde var. Fark, ne sorduğunda.',
      sliderHeading: 'Şablon site ve bu site',
      sliderHint: 'Tutamacı sürükle',
      ordinaryTitle: 'Tek komutla yapılan site',
      ordinaryPoints: [
        'Herkeste aynı şablon, kime seslendiği belli değil',
        'Telefonda denenmemiş, kodu okunmamış',
      ],
      ourTitle: 'Bu site',
      ourPoints: [
        'Kime ne anlatacağı baştan belli',
        'Hızlı statik sayfalar, okunmuş ve test edilmiş kod',
      ],
    },
    projects: {
      ledText: 'PROJELERİM // 3 AÇIK KAYNAK PROJE',
      heading: 'Derste öğrendim, burada denedim.',
      sub: 'Her projede bir soru sordum, veriyle yanıtladım ve kodunu herkese açtım.',
      btnCaseStudy: 'Nasıl Yaptım?',
      btnQuickView: 'Kısaca',
      btnGithub: 'Kod',
    },
    footer: {
      tagline: 'Bilgisayar mühendisliği öğrencisi. Veriyi sever, varsayımı sorgular, öğrendiğini paylaşır.',
      istanbulLabel: 'İSTANBUL YEREL SAATİ',
      backToTop: 'Başa dön',
      rights: '© 2026 Efe Fevzi Türkel · İstanbul Nişantaşı Üniversitesi Bilgisayar Mühendisliği.',
    },
    finale: {
      ledText: 'SIRA SİZDE // CV & İLETİŞİM',
      heading: 'Tanışalım mı?',
      sub: 'Veri analitiği, finansal risk veya yazılım ekibinizde öğrenmeye hazır bir stajyere yer varsa konuşalım. Proje fikirlerine de açığım.',
      cvOpen: 'CV PDF Aç',
      cvDownload: 'İndir',
      cvSummary: 'CV Özeti',
      faqBtn: 'SSS',
      backToStart: 'Başa dön',
      istanbulLabel: 'İSTANBUL YEREL SAATİ',
      rights: '© 2026 Efe Fevzi Türkel · İstanbul’da tasarlandı ve kodlandı.',
    },
  },
  en: {
    brandFull: 'EFE FEVZİ TÜRKEL',
    brandPre: 'EFE FEVZ',
    brandLimeChar: 'İ',
    brandPost: ' TÜRKEL',
    email: 'efefturkel@gmail.com',
    nav: {
      home: 'Intro',
      process: 'Process',
      tools: 'Tools',
      difference: 'The Edge',
      projects: 'Projects',
      contact: 'Contact',
      about: 'About me',
      menu: 'Menu',
      copyEmail: 'Copy Email',
      copiedEmail: 'Copied',
      cvShort: 'CV PDF',
      replayIntro: 'Replay 3D Intro',
    },
    hero: {
      ledText: 'DATA & RISK ENGINEERING // YEAR 3',
      titleLine1: 'An engineer’s discipline, a designer’s eye,',
      titleLine2: 'an analyst’s instinct.',
      subtitle:
        'I’m Efe, a third-year computer engineering student. I design relational data models, use SQL and Python to clean, measure, and segment credit risk and sales data, then ship the results as fast, secure, readable dashboards.',
      protoHeader: 'WHAT I WORK ON',
      protoTitle: 'From data pipeline to decision dashboard',
      protoMetrics: [
        { label: 'Data Layer', value: 'SQL + Python' },
        { label: 'Web Stack', value: 'Next.js 15 SSG' },
        { label: 'Hardening', value: 'CSP + Validated' },
      ],
    },
    process: {
      scrollHint: 'Scroll to complete the sentence',
    },
    tools: {
      ledText: 'MY TOOLKIT // 23 TOOLS',
      heading: 'My toolkit, and what each tool is for.',
      sub: 'Pick one to see what it is and where I actually use it.',
      whatLabel: 'WHAT IS IT?',
      whyLabel: 'HOW I USE IT',
    },
    difference: {
      heading: 'We all have AI. The difference is what you ask.',
      sliderHeading: 'Template site vs. this site',
      sliderHint: 'Drag handle',
      ordinaryTitle: 'One-prompt site',
      ordinaryPoints: [
        'Same template as everyone, no clear audience',
        'Never tried on a phone, code never read',
      ],
      ourTitle: 'This site',
      ourPoints: [
        'Clear about who it speaks to',
        'Fast static pages, code that was read and tested',
      ],
    },
    projects: {
      ledText: 'MY PROJECTS // 3 OPEN SOURCE',
      heading: 'Learned in class. Tested here.',
      sub: 'Each project starts with a question, answers it with data, and keeps the code open.',
      btnCaseStudy: 'How I Built It',
      btnQuickView: 'Summary',
      btnGithub: 'Code',
    },
    footer: {
      tagline: 'Computer engineering student. Likes data, questions assumptions, shares the lessons.',
      istanbulLabel: 'ISTANBUL LOCAL TIME',
      backToTop: 'Back to top',
      rights: '© 2026 Efe Fevzi Türkel · Istanbul Nişantaşı University Computer Engineering.',
    },
    finale: {
      ledText: 'YOUR TURN // CV & CONTACT',
      heading: 'Shall we talk?',
      sub: 'If your data, risk, or software team has room for an intern who is ready to learn, let’s talk. Project ideas are welcome too.',
      cvOpen: 'Open CV PDF',
      cvDownload: 'Download',
      cvSummary: 'CV Summary',
      faqBtn: 'FAQ',
      backToStart: 'Back to top',
      istanbulLabel: 'ISTANBUL LOCAL TIME',
      rights: '© 2026 Efe Fevzi Türkel · Designed and coded in Istanbul.',
    },
  },
} as const;
