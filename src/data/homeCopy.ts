import type { KineticPart } from '@/components/home/KineticText';
import type { PortraitBubble } from '@/components/home/HeroPortrait';
import type { Language } from './translations';

/**
 * Ana sayfanın metinleri.
 * Projelerden yalnızca "projects" bölümünde söz edilir; diğer bölümler uzmanlığı anlatır.
 * Projelerdeki sayılar gerçek sonuçlardır, uydurma veri yok.
 */

export interface TwoTone {
  strong: string;
  soft: string;
}

/** Bir uzmanlığın uzun tanıtımı */
export interface CraftCopy {
  heading: TwoTone;
  /** Kaydırdıkça kelime kelime yanan giriş metni. color verilen parça renkli etikete girer. */
  lead: readonly KineticPart[];
  items: readonly { title: string; text: string }[];
}

interface HomeCopy {
  nav: {
    home: string;
    craft: string;
    process: string;
    tools: string;
    projects: string;
    faq: string;
    contact: string;
    label: string;
    langLabel: string;
  };
  /** bubbles: açılıştaki portrenin yanında sırayla değişen kısa cümleler */
  hero: { title: TwoTone; sub: string; bubbles: readonly PortraitBubble[] };
  /**
   * Koridordaki yazılar, sırayla. Kısa tut: iki üç kelime en etkilisi.
   * [] = boş yer (koridor sürer, yazı çıkmaz).
   * Örnek: [{ text: 'Düz yazı' }, { text: 'renkli kelime', color: 'blue' }]  (blue | lime | pink)
   * Satır eklersen koridor uzar, silersen kısalır. tr ve en aynı sayıda olsun.
   */
  walk: readonly (readonly KineticPart[])[];
  data: CraftCopy;
  web: CraftCopy;
  process: {
    heading: TwoTone;
    brief: { title: string; note: string; questions: readonly string[] };
    code: { file: string };
    checks: {
      switchLabel: string;
      model: { tab: string; title: string; items: readonly string[] };
      product: { tab: string; title: string; items: readonly string[] };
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
      craft: 'Uzmanlık',
      process: 'Süreç',
      tools: 'Araçlar',
      projects: 'Projeler',
      faq: 'Sorular',
      contact: 'İletişim',
      label: 'Sayfa bölümleri',
      langLabel: 'Switch to English',
    },
    hero: {
      // Başlık iki dilde de İngilizce; \u2060: telefonda "Full-Stack" satır sonunda bölünmesin
      title: { strong: 'I’m Efe Fevzi,', soft: 'Data Scientist & Full-\u2060Stack Developer.' },
      sub: 'Veriden ürüne, tek elden.',
      bubbles: [
        { text: 'Merhaba, ben Efe.', tag: 'İstanbul' },
        { text: 'Modeli de ben kurarım.', tag: 'Python · scikit-learn' },
        { text: 'Arayüzü de ben yazarım.', tag: 'React · Next.js' },
        { text: 'Yavaş sorgu mu? Bakarım.', tag: 'EXPLAIN ANALYZE' },
      ],
    },
    walk: [
      [{ text: 'Veri' }, { text: 'konuşur.', color: 'lime' }],
      [{ text: 'Model' }, { text: 'öngörür.', color: 'pink' }],
      [{ text: 'Kod' }, { text: 'ürün olur.', color: 'blue' }],
      [{ text: 'Üçünü de' }, { text: 'ben kurarım.', color: 'lime' }],
    ],
    data: {
      heading: { strong: 'Veri bilimci olarak', soft: 'belirsizliği ölçerim.' },
      lead: [
        { text: 'Veri tek başına değer üretmez. Doğru soru, temiz bir veri hattı ve sınanmış bir modelle' },
        { text: 'karara', color: 'lime' },
        { text: 'dönüşür. Ham kayıttan açıklanabilir sonuca giden yolun tamamını kurarım: toplar, temizler, modeller,' },
        { text: 'doğrular', color: 'blue' },
        { text: 've herkesin anlayacağı dilde anlatırım.' },
      ],
      items: [
        {
          title: 'Temeli sağlam veri',
          text: 'Bir modelin tavanını, beslendiği veri belirler. İlişkisel şemayı normalize eder; eksik, aykırı ve mükerrer kayıtları SQL ve Pandas ile ayıklarım. Her dönüşümü tekrar çalıştırılabilir bir adım olarak yazarım. Aynı girdi her zaman aynı sonucu verir, her sayının kaynağı bellidir.',
        },
        {
          title: 'Tesadüfü eleyen istatistik',
          text: 'Modelden önce dağılıma bakarım. Sinyali gürültüden, korelasyonu nedensellikten ayırırım. Bulgunun şans eseri olup olmadığını hipotez testi ve güven aralığıyla sınarım. Size “bence” diye başlayan bir yorum değil, hata payı belli bir cevap gelir.',
        },
        {
          title: 'Sınanmış makine öğrenmesi',
          text: 'Önce basit bir referans model kurar, karmaşıklığı ancak ölçülebilir bir kazanç getiriyorsa eklerim. Scikit-Learn hatlarında veri sızıntısını baştan engeller, çapraz doğrulama yaparım. Başarıyı tek bir doğruluk oranıyla değil; precision, recall ve ROC-AUC ile birlikte okurum.',
        },
        {
          title: 'Karara dönüşen anlatım',
          text: 'En iyi model bile not defterinde kalırsa kimsenin işine yaramaz. Sonucu Power BI’da ya da özel bir web arayüzünde, ilk bakışta ne yapılacağını gösteren bir ekrana taşırım. Varsayımları ve sınırları da gizlemem; karar veren kişi neye güvendiğini bilir.',
        },
      ],
    },
    web: {
      heading: { strong: 'Full-stack geliştirici olarak', soft: 'fikri yayına alırım.' },
      lead: [
        { text: 'İyi yazılım, kullanıcının fark etmediği yüzlerce doğru karardır. Arayüzden API’ye, veritabanından yayın hattına kadar' },
        { text: 'her katmanı', color: 'pink' },
        { text: 'birlikte tasarlarım. Parçalar birbirini beklemez; ürün hızlı açılır, güvenli çalışır ve' },
        { text: 'büyürken', color: 'lime' },
        { text: 'dağılmaz.' },
      ],
      items: [
        {
          title: 'Akıcı arayüzler',
          text: 'React 19 ve TypeScript ile tipli, yeniden kullanılabilir bileşenler yazarım. Hareketi süs olarak değil, yön göstermek için kullanırım. Klavye erişimi, kontrast ve telefondaki dokunma alanları sonradan eklenen bir madde değil, tasarımın ilk gününden beri işin parçasıdır.',
        },
        {
          title: 'Güvenilir API ve veritabanı',
          text: 'FastAPI ile gelen veriyi doğrulayan, kendi dokümanını üreten uç noktalar kurarım. PostgreSQL’de doğru indeks ve işlem bütünlüğü, Redis’te akıllı önbellek kullanırım. Python’da eğitilen bir model, arayüzün tek istekle çağırdığı bir servise dönüşür.',
        },
        {
          title: 'Ölçülen hız ve SEO',
          text: 'Hızı hisle değil, Core Web Vitals ile ölçerim: LCP, INP ve CLS. Next.js ile sayfaları önceden üretir, tarayıcıya yalnızca gereken kodu gönderirim. Semantik HTML, yapısal veri ve temiz adresler sayesinde site hem kullanıcıya hem arama motoruna aynı netlikte görünür.',
        },
        {
          title: 'Güvenli ve otomatik yayın',
          text: 'Her girdiyi şüpheli kabul eder; içerik güvenlik politikası, doğrulama ve en az yetki ilkesiyle ilerlerim. Docker ortamı sabitler, GitHub Actions her değişikliği denetleyip yayına alır. Sürümler kayıtlıdır; bir sorun çıkarsa geri dönüş bir adım uzaktadır.',
        },
      ],
    },
    process: {
      heading: { strong: 'Bir soruyla başlarım.', soft: 'Çalışan ürünle bitiririm.' },
      brief: {
        title: 'İlk görüşme',
        note: 'Kod yazmadan önce',
        questions: [
          'Bu iş bittiğinde hangi karar daha kolay verilecek?',
          'Başarıyı hangi sayı gösterecek?',
          'Veri nerede duruyor, ne kadar güvenilir?',
          'Kim, hangi cihazda, ne sıklıkla kullanacak?',
        ],
      },
      code: { file: 'model_servisi.py (örnek)' },
      checks: {
        switchLabel: 'Kontrol listesi',
        model: {
          tab: 'Model',
          title: 'Bu maddeler tamamlanmadan model yayına çıkmaz',
          items: [
            'Eğitim ve test verisi birbirine sızmıyor',
            'Referans modelden ölçülebilir biçimde iyi',
            'Hata türleri tek tek incelendi',
            'Varsayımlar ve sınırlar yazılı',
            'Sonuç baştan üretilebiliyor',
          ],
        },
        product: {
          tab: 'Ürün',
          title: 'Bu maddeler tamamlanmadan ürün yayına çıkmaz',
          items: [
            'Telefonda ve masaüstünde denendi',
            'Klavyeyle baştan sona kullanılabiliyor',
            'Core Web Vitals ölçüldü',
            'Girdiler ve yetkiler denetlendi',
            'Önceki sürüme dönüş yolu hazır',
          ],
        },
      },
    },
    tools: {
      heading: { strong: 'Her işin', soft: 'doğru aracı.' },
      count: 'araç',
      what: 'Nedir?',
      how: 'Ben nasıl kullanıyorum?',
      pick: 'Araç seç',
    },
    projects: {
      heading: { strong: 'Anlattıklarımın', soft: 'kanıtı burada.' },
      read: 'Nasıl yaptım?',
      code: 'Kodu gör',
      credit: {
        title: 'Hangi kredi sorunlu hale geliyor?',
        text: 'Üç ayrı tabloda duran müşteri, kredi ve taksit kayıtlarını SQL ile tek modelde birleştirdim. Risk kuralı tek yerde yazılı: her kredi, gecikme gününe göre üç gruptan birine düşüyor.',
        slider: 'Gecikme gününü değiştir',
        day: 'gün gecikme',
        bands: ['Normal', 'Yakın izleme', 'Takipteki kredi (NPL)'],
      },
      ecommerce: {
        title: 'Çok satmak, çok kazanmak mı?',
        text: 'Siparişleri, ürünleri ve müşterileri ilişkisel bir şemada topladım. İadelerin hangi kategoride kârı erittiğini ve cironun nereden geldiğini tek panelde gösterdim.',
        figure: '%51,6',
        label: 'ciro İstanbul’dan',
      },
      site: {
        title: 'Şu an gezdiğiniz site',
        text: 'Next.js ve TypeScript ile baştan sona yazdım. İki dilli, tamamen statik ve içerik güvenlik politikasıyla korunuyor. Her güncelleme derlenip kendiliğinden yayına çıkıyor.',
      },
    },
    approach: { heading: { strong: 'İki uzmanlık,', soft: 'tek muhatap.' } },
    faq: { heading: { strong: 'Merak edilenler.', soft: 'Net cevaplar.' } },
    contact: {
      heading: { strong: 'Fikriniz hazırsa', soft: 'başlayalım.' },
      text: 'Cevabını aradığınız bir veri sorusu, hayata geçmesini istediğiniz bir ürün ya da ekibinizde bir yer varsa birkaç cümleyle anlatın. İlk adımı birlikte netleştirelim.',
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
      craft: 'Expertise',
      process: 'Process',
      tools: 'Tools',
      projects: 'Projects',
      faq: 'Questions',
      contact: 'Contact',
      label: 'Page sections',
      langLabel: 'Türkçeye geç',
    },
    hero: {
      title: { strong: 'I’m Efe Fevzi,', soft: 'Data Scientist & Full-\u2060Stack Developer.' },
      sub: 'From data to product, end to end.',
      bubbles: [
        { text: 'Hi, I’m Efe.', tag: 'Istanbul' },
        { text: 'I build the model,', tag: 'Python · scikit-learn' },
        { text: 'and the interface.', tag: 'React · Next.js' },
        { text: 'Slow query? I’ll look.', tag: 'EXPLAIN ANALYZE' },
      ],
    },
    walk: [
      [{ text: 'Data' }, { text: 'speaks.', color: 'lime' }],
      [{ text: 'Models' }, { text: 'predict.', color: 'pink' }],
      [{ text: 'Code' }, { text: 'ships.', color: 'blue' }],
      [{ text: 'I build' }, { text: 'all three.', color: 'lime' }],
    ],
    data: {
      heading: { strong: 'As a data scientist,', soft: 'I measure uncertainty.' },
      lead: [
        { text: 'Data creates no value on its own. The right question, a clean pipeline and a tested model turn it into a' },
        { text: 'decision.', color: 'lime' },
        { text: 'I build the whole path from raw records to an explainable result: I collect, clean, model,' },
        { text: 'validate', color: 'blue' },
        { text: 'and explain it in words everyone understands.' },
      ],
      items: [
        {
          title: 'Data you can build on',
          text: 'A model is only as good as the data that feeds it. I normalise the relational schema and use SQL and Pandas to remove missing, outlying and duplicate records. Every transformation is a step that can be run again. The same input always gives the same result, and every number has a traceable source.',
        },
        {
          title: 'Statistics that rule out luck',
          text: 'I look at the distribution before I reach for a model. I separate signal from noise and correlation from causation, then use hypothesis tests and confidence intervals to check whether a finding is just chance. You get an answer with a known margin of error, not an opinion.',
        },
        {
          title: 'Machine learning that is tested',
          text: 'I start with a simple baseline and add complexity only when it brings a measurable gain. My Scikit-Learn pipelines block data leakage from the start and use cross-validation. I never judge a model by accuracy alone; I read precision, recall and ROC-AUC together.',
        },
        {
          title: 'Results that lead to action',
          text: 'Even the best model helps no one if it stays in a notebook. I bring the result to Power BI or a custom web interface, on a screen that shows what to do at first glance. I state assumptions and limits openly, so decision makers know what they are relying on.',
        },
      ],
    },
    web: {
      heading: { strong: 'As a full-stack developer,', soft: 'I take ideas live.' },
      lead: [
        { text: 'Good software is hundreds of right decisions the user never notices. From interface to API, from database to release pipeline, I design' },
        { text: 'every layer', color: 'pink' },
        { text: 'together. No part waits for another; the product opens fast, runs safely and holds together as it' },
        { text: 'grows.', color: 'lime' },
      ],
      items: [
        {
          title: 'Interfaces that flow',
          text: 'I write typed, reusable components with React 19 and TypeScript. Motion is there to guide, not to decorate. Keyboard access, contrast and comfortable touch targets are part of the design from day one, not a line added at the end.',
        },
        {
          title: 'APIs and databases you can trust',
          text: 'With FastAPI I build endpoints that validate incoming data and write their own documentation. I use the right indexes and transactions in PostgreSQL, and smart caching in Redis. A model trained in Python becomes a service the interface calls with a single request.',
        },
        {
          title: 'Speed and SEO, measured',
          text: 'I measure speed with Core Web Vitals, not with a feeling: LCP, INP and CLS. Next.js renders the pages ahead of time, and the browser gets only the code it needs. Semantic HTML, structured data and clean URLs make the site equally clear to people and search engines.',
        },
        {
          title: 'Safe, automated releases',
          text: 'I treat every input as suspect and work with a content security policy, validation and least privilege. Docker keeps the environment fixed, and GitHub Actions checks and releases each change. Versions are recorded, so if something breaks, the way back is one step.',
        },
      ],
    },
    process: {
      heading: { strong: 'I start with a question.', soft: 'I finish with a working product.' },
      brief: {
        title: 'First conversation',
        note: 'Before any code',
        questions: [
          'Which decision will be easier once this is done?',
          'Which number will show that it worked?',
          'Where does the data live, and how reliable is it?',
          'Who will use it, on what device, and how often?',
        ],
      },
      code: { file: 'model_service.py (example)' },
      checks: {
        switchLabel: 'Checklist',
        model: {
          tab: 'Model',
          title: 'No model goes live until these are done',
          items: [
            'No leakage between training and test data',
            'Measurably better than the baseline',
            'Error types reviewed one by one',
            'Assumptions and limits written down',
            'Result can be reproduced from scratch',
          ],
        },
        product: {
          tab: 'Product',
          title: 'No product goes live until these are done',
          items: [
            'Tried on phone and desktop',
            'Fully usable with a keyboard',
            'Core Web Vitals measured',
            'Inputs and permissions reviewed',
            'A way back to the previous version',
          ],
        },
      },
    },
    tools: {
      heading: { strong: 'The right tool', soft: 'for every job.' },
      count: 'tools',
      what: 'What is it?',
      how: 'How do I use it?',
      pick: 'Pick a tool',
    },
    projects: {
      heading: { strong: 'Here is', soft: 'the proof.' },
      read: 'How I built it',
      code: 'See the code',
      credit: {
        title: 'Which loan is about to go bad?',
        text: 'I used SQL to bring customer, loan and instalment records from three separate tables into one model. The risk rule lives in one place: every loan falls into one of three groups by days past due.',
        slider: 'Change the days past due',
        day: 'days past due',
        bands: ['Normal', 'Watchlist', 'Non-performing (NPL)'],
      },
      ecommerce: {
        title: 'Does selling more mean earning more?',
        text: 'I put orders, products and customers into a relational schema. One dashboard shows where returns eat the profit and where the revenue comes from.',
        figure: '51.6%',
        label: 'of revenue is from Istanbul',
      },
      site: {
        title: 'The site you are on',
        text: 'Written from start to finish with Next.js and TypeScript. It is bilingual, fully static and protected by a content security policy. Every update is built and published automatically.',
      },
    },
    approach: { heading: { strong: 'Two disciplines,', soft: 'one person to call.' } },
    faq: { heading: { strong: 'Good questions.', soft: 'Clear answers.' } },
    contact: {
      heading: { strong: 'Got an idea?', soft: 'Let’s start.' },
      text: 'A data question you need answered, a product you want to bring to life, or a place on your team: tell me in a few sentences and we will work out the first step together.',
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

/** Açılışta arka planda süzülen kod parçaları; iki dilde aynı */
export const HERO_WORDS = [
  'SELECT',
  'JOIN',
  'p < 0.05',
  'df.dropna()',
  'model.fit()',
  'useEffect',
  '200 OK',
  'git push',
  'GROUP BY',
  'ROC-AUC',
  '.tsx',
  'WITH cte AS',
] as const;

/** Süreç bölümünün ikinci adımındaki örnek: eğitilmiş bir modeli servise çevirmek */
export const SERVICE_SNIPPET = `model = make_pipeline(
    StandardScaler(),
    LogisticRegression(max_iter=1000),
)
scores = cross_val_score(
    model, X_train, y_train,
    cv=5, scoring="roc_auc",
)
model.fit(X_train, y_train)


class Features(BaseModel):
    values: list[float]


@app.post("/predict")
def predict(features: Features) -> dict[str, float]:
    p = model.predict_proba([features.values])[0, 1]
    return {"probability": round(float(p), 3)}`;
