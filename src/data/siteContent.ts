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
      tr: 'Sayfa akışını, hiyerarşiyi ve bileşen sistemini koddan önce burada çözerim. Kararlar ucuzken alınır, geliştirme hızlı ilerler.',
      en: 'I settle page flow, hierarchy and the component system here before any code. Decisions are made while they are still cheap.',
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
      tr: 'Animasyondan form doğrulamasına kadar çoğu işi hazır kütüphane eklemeden çözerim. Sayfa hafif kalır, bakım kolaylaşır.',
      en: 'From animation to form validation, I solve most things without adding a library. Pages stay light and easy to maintain.',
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
      tr: 'Durumu öngörülebilir, bileşenleri test edilebilir arayüzler kurarım. Ürün büyüdükçe kod karmaşıklaşmaz.',
      en: 'I build interfaces with predictable state and testable components, so the code stays clear as the product grows.',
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
      tr: 'Sayfaları önceden üretir, yalnızca gereken yeri etkileşimli yaparım. Sonuç: hızlı ilk açılış ve güçlü SEO.',
      en: 'I render pages ahead of time and make only the necessary parts interactive. The result is a fast first load and strong SEO.',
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
      tr: 'Python’daki analizi ya da modeli; tipli, doğrulanan ve kendi dokümanını üreten bir servise çeviririm.',
      en: 'I turn an analysis or model written in Python into a typed, validated service that documents itself.',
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
      tr: 'Veri temizliğinden keşifsel analize, model eğitiminden doğrulamaya kadar bütün hattı tekrar çalıştırılabilir yazarım.',
      en: 'I write the whole pipeline, from cleaning and exploration to training and validation, so it can be run again at any time.',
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
      tr: 'JOIN, CTE ve pencere fonksiyonlarıyla ham tabloyu analize hazır modele çeviririm. İş kuralını tek yere yazarım; herkes aynı sayıyı görür.',
      en: 'I use joins, CTEs and window functions to turn raw tables into models ready for analysis. Business rules live in one place, so everyone sees the same number.',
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
      tr: 'Şemayı kısıtlarla korur, yavaş sorguyu EXPLAIN ile inceler, indeksi gerçekten gereken yere koyarım.',
      en: 'I protect the schema with constraints, inspect slow queries with EXPLAIN, and add indexes where they are really needed.',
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
      tr: 'İlişkisel şemayı kurar, anahtarlarla veri bütünlüğünü korur, raporlama sorgularını burada hazırlarım.',
      en: 'I design the relational schema, protect integrity with keys, and prepare reporting queries here.',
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
      tr: 'Sonucu, karar verenin tek tıkla filtreleyebildiği pivot panellere dönüştürür, hesapları hızlıca sağlarım.',
      en: 'I turn results into pivot dashboards that decision makers can filter in one click, and use it to cross-check numbers.',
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
      tr: 'Yıldız şema ve DAX ölçüleriyle “Geçen aya göre neredeyiz?” sorusunu tek ekranda yanıtlarım.',
      en: 'With a star schema and DAX measures, I answer “Where are we compared to last month?” on one screen.',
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
      tr: 'Teknik raporu; yöntemi, varsayımları ve bulgularıyla herkesin izleyebileceği bir belgeye dönüştürmek için.',
      en: 'To turn technical work into a report anyone can follow, with its method, assumptions and findings.',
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
      tr: 'Servislerin yük altında nasıl ölçeklendiğini ve kendini nasıl onardığını bilerek tasarım yapmak için.',
      en: 'To design services with a clear idea of how they scale under load and recover on their own.',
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
      tr: 'Her değişiklik küçük, açıklamalı ve geri alınabilir. GitHub Actions kodu derler ve yayına alır.',
      en: 'Every change is small, explained and reversible. GitHub Actions builds the code and releases it.',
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
    title: { tr: 'Hedefi netleştiririm', en: 'Define the goal' },
    detail: {
      tr: 'Teknolojiden önce kararı konuşuruz: ne değişecek, bunu hangi sayı gösterecek, veri buna yetiyor mu? Kapsamı, riskleri ve ilk teslimi yazılı hale getiririm. Böylece iş başladığında herkes aynı hedefe bakar.',
      en: 'We talk about the decision before the technology: what will change, which number will show it, and is the data good enough? I write down the scope, the risks and the first delivery, so everyone is looking at the same goal when work begins.',
    },
    accent: 'blue',
  },
  {
    step: '02',
    title: { tr: 'Uçtan uca kurarım', en: 'Build end to end' },
    detail: {
      tr: 'Modeli, servisi ve arayüzü ayrı ayrı değil, en küçük çalışan haliyle birlikte kurarım. İlk sürüm erkenden elinizde olur, gerçek veriyle denenir. Yanlış varsayım aylar sonra değil, ilk günlerde ortaya çıkar.',
      en: 'I build the model, the service and the interface together, as the smallest version that works. You get a first release early and try it on real data. Wrong assumptions surface in the first days, not months later.',
    },
    accent: 'lime',
  },
  {
    step: '03',
    title: { tr: 'Sınar, yayına alırım', en: 'Prove it, then ship it' },
    detail: {
      tr: 'Modeli görmediği veriyle, ürünü gerçek cihazlarda sınarım. Hız, güvenlik ve erişilebilirlik kontrolü bitmeden yayın yok. Sonrasında sayıları izler, elde edilen bilgiyle bir sonraki sürümü güçlendiririm.',
      en: 'I test the model on data it has never seen and the product on real devices. Nothing ships before speed, security and accessibility checks are done. Then I watch the numbers and use what I learn to strengthen the next version.',
    },
    accent: 'pink',
  },
];

// --- 3. FARK SAHNESİ KARTLARI VE ÖNCE/SONRA YER TUTUCULARI ---
export const DIFFERENCE_SCRUB_TOKENS: Record<Language, readonly ScrubWordToken[]> = {
  tr: [
    { text: 'Modeli', pill: 'lime', sticker: 'Veri bilimi', stickerColor: 'lime' },
    { text: 'kuran' },
    { text: 'ile' },
    { text: 'ürünü', pill: 'pink', sticker: 'Full-stack', stickerColor: 'pink' },
    { text: 'yazan' },
    { text: 'aynı' },
    { text: 'kişi', pill: 'blue', sticker: 'Tek muhatap', stickerColor: 'blue' },
    { text: 'olunca' },
    { text: 'fikir' },
    { text: 'yolda' },
    { text: 'kaybolmaz;' },
    { text: 'hızla', pill: 'lime', sticker: 'Yayında', stickerColor: 'lime' },
    { text: 'hayata' },
    { text: 'geçer.' },
  ],
  en: [
    { text: 'When' },
    { text: 'the' },
    { text: 'model', pill: 'lime', sticker: 'Data science', stickerColor: 'lime' },
    { text: 'and' },
    { text: 'the' },
    { text: 'product', pill: 'pink', sticker: 'Full-stack', stickerColor: 'pink' },
    { text: 'come' },
    { text: 'from' },
    { text: 'one' },
    { text: 'person,', pill: 'blue', sticker: 'One contact', stickerColor: 'blue' },
    { text: 'ideas' },
    { text: 'don’t' },
    { text: 'get' },
    { text: 'lost;' },
    { text: 'they' },
    { text: 'ship.', pill: 'lime', sticker: 'Live', stickerColor: 'lime' },
  ],
};

export const DIFFERENCE_CARDS: readonly DifferenceCardItem[] = [
  {
    id: 'problem',
    title: { tr: 'Doğru problemi çözerim', en: 'I solve the right problem' },
    description: {
      tr: 'İstenen özelliğin arkasındaki ihtiyacı ararım. Bazen cevap bir model değil, iyi yazılmış tek bir sorgudur. Bunu size en başta söylerim.',
      en: 'I look for the need behind the feature request. Sometimes the answer is not a model but one well-written query, and I will tell you so at the start.',
    },
    badge: { tr: 'Odak', en: 'Focus' },
    accent: 'blue',
  },
  {
    id: 'iterate',
    title: { tr: 'İlerlemeyi görürsünüz', en: 'You see the progress' },
    description: {
      tr: 'Küçük ve çalışan teslimlerle ilerlerim. Her adımda elinizde deneyebileceğiniz bir sürüm olur; yön değişikliği pahalıya patlamaz.',
      en: 'I work in small deliveries that run. At every step you have a version to try, so changing direction never gets expensive.',
    },
    badge: { tr: 'İterasyon', en: 'Iterate' },
    accent: 'lime',
  },
  {
    id: 'ship',
    title: { tr: 'Yarım bırakmam', en: 'I finish the job' },
    description: {
      tr: 'Bilgisayarımda çalışması yetmez. Hızı, güvenliği, dokümanı ve yayın hattıyla, sizin de devralabileceğiniz temiz bir iş teslim ederim.',
      en: 'Working on my laptop is not enough. I hand over clean work you can take on yourself, with its speed, security, documentation and release pipeline in place.',
    },
    badge: { tr: 'SEO · Hız · Güvenlik', en: 'SEO · Speed · Security' },
    accent: 'pink',
  },
  {
    id: 'measure',
    title: { tr: 'Başarıyı sayıyla gösteririm', en: 'I show success in numbers' },
    description: {
      tr: 'Hedefi en başta ölçülebilir yazarız. İş bittiğinde “güzel oldu” demek yerine, neyin ne kadar değiştiğine birlikte bakarız.',
      en: 'We write the goal as something measurable from the start. At the end we don’t just say it looks good; we look at what changed and by how much.',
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
      tr: 'Veri bilimci misin, full-stack geliştirici mi?',
      en: 'Are you a data scientist or a full-stack developer?',
    },
    answer: {
      tr: 'İkisi de. Bilgisayar mühendisliği okuyorum ve bu iki alanı bilerek birlikte geliştiriyorum. Veri tarafında soruyu, analizi ve modeli; yazılım tarafında API’yi, arayüzü ve yayını üstlenirim. Yalnızca birine ihtiyacınız varsa o kısımda da çalışırım.',
      en: 'Both. I study computer engineering and develop the two fields together on purpose. On the data side I handle the question, the analysis and the model; on the software side, the API, the interface and the release. If you only need one of them, I can work on that part alone.',
    },
  },
  {
    question: {
      tr: 'Birlikte çalışmaya nasıl başlarız?',
      en: 'How do we start working together?',
    },
    answer: {
      tr: 'Bana ihtiyacınızı birkaç cümleyle yazmanız yeterli. Önce hedefi, eldeki veriyi ve kısıtları konuşuruz. Ardından kapsamı ve ilk teslimi netleştiririm. Hazır bir teknik dokümanınız olması gerekmez.',
      en: 'Just describe what you need in a few sentences. We first talk about the goal, the data you have and the constraints. Then I define the scope and the first delivery. You do not need a technical document ready.',
    },
  },
  {
    question: {
      tr: 'Hangi teknolojilerle çalışıyorsun?',
      en: 'Which technologies do you work with?',
    },
    answer: {
      tr: 'Veri tarafında Python, Pandas, Scikit-Learn, SQL ve Power BI; yazılım tarafında TypeScript, React 19, Next.js 15, FastAPI ve PostgreSQL. Kodu Git ile yönetir, GitHub Actions ile yayınlarım. Aracı alışkanlığa göre değil, işin ihtiyacına göre seçerim.',
      en: 'Data: Python, Pandas, Scikit-Learn, SQL and Power BI. Software: TypeScript, React 19, Next.js 15, FastAPI and PostgreSQL. I manage code with Git and release through GitHub Actions. I choose tools by what the job needs, not by habit.',
    },
  },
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
      tr: 'Çalışmalarının kodunu görebilir miyim?',
      en: 'Can I see the code behind your work?',
    },
    answer: {
      tr: 'Evet, hepsi GitHub’da açık. Projeler bölümünden hem koda hem de neyi neden yaptığımı anlattığım sayfalara ulaşabilirsiniz.',
      en: 'Yes, all of it is open on GitHub. The Projects section links to the code and to pages that explain what I did and why.',
    },
  },
  {
    question: {
      tr: 'Proje veya staj için nasıl ulaşabilirim?',
      en: 'How can I reach you about a project or internship?',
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
