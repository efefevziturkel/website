/**
 * Süreç sahnesindeki pano: istek notları, adımlar ve panel metinleri.
 * Bütün sayılar demoDataset.json'dan gelir (scripts/generate-demo-data.mjs üretir).
 */
import data from './demoDataset.json';
import type { Language } from './translations';

export type BoardView = 'sales' | 'customers' | 'delivery';
export type ChartKey = 'monthly' | 'discount' | 'channel' | 'recency' | 'returns' | 'city';
export type Category = 'all' | 'Elektronik' | 'Giyim' | 'Ev & Yaşam' | 'Kozmetik' | 'Kitap';
export type Slice = (typeof data.slices)['all'];

export const SLICES = data.slices as unknown as Record<Category, Slice>;
export const CLEAN_REPORT = data.report;
export const CLEAN_SAMPLE = data.sample;
export const CATEGORIES: readonly Category[] = ['all', 'Elektronik', 'Giyim', 'Ev & Yaşam', 'Kozmetik', 'Kitap'];

const A = data.answers;

export const fmt = (n: number, lang: Language, digits = 1) =>
  n.toLocaleString(lang === 'en' ? 'en-US' : 'tr-TR', { maximumFractionDigits: digits });
export const pct = (n: number, lang: Language, digits = 1) =>
  lang === 'en' ? `${fmt(n, lang, digits)}%` : `%${fmt(n, lang, digits)}`;
export const money = (n: number, lang: Language) => `₺${fmt(n, lang, 0)}`;
/** 2767156 → ₺2,8 Mn / ₺2.8M, 373414 → ₺373 bin / ₺373K */
export const moneyShort = (n: number, lang: Language) => {
  if (n >= 1e6) return `₺${fmt(n / 1e6, lang)}${lang === 'en' ? 'M' : ' Mn'}`;
  if (n >= 1e4) return `₺${fmt(n / 1e3, lang, 0)}${lang === 'en' ? 'K' : ' bin'}`;
  return money(n, lang);
};

export interface BoardNote {
  id: string;
  from: string;
  text: string;
  /** Dağınık haldeki yeri: pencere merkezine göre, sahne genişliği/yüksekliği oranı */
  at: readonly [number, number];
  tilt: number;
  /** Sadece cevaplanacak altı soruda var */
  answer?: { view: BoardView; chart: ChartKey; value: string; detail: string };
}

const L = (lang: Language, tr: string, en: string) => (lang === 'en' ? en : tr);

/** İlk altısı panele dönüşen sorular (0-2 solda, 3-5 sağda durur), gerisi elenir. */
export function boardNotes(lang: Language): BoardNote[] {
  return [
    {
      id: 'finans', at: [-0.27, -0.3], tilt: -2.5,
      from: L(lang, 'Finans', 'Finance'),
      text: L(lang, 'Ciro büyüyor ama kâr neden aynı hızda büyümüyor?', 'Revenue is growing. Why isn’t profit keeping up?'),
      answer: {
        view: 'sales', chart: 'discount',
        value: `${pct(A.marginFull, lang)} → ${pct(A.marginDeep, lang)}`,
        detail: L(lang, '%30 indirim, kâr marjını buraya düşürüyor', 'what a 30% discount does to margin'),
      },
    },
    {
      id: 'depo', at: [0.02, 0.08], tilt: 2,
      from: L(lang, 'Depo', 'Warehouse'),
      text: L(lang, 'Stoku hangi aya göre hazırlayalım?', 'Which month should we stock up for?'),
      answer: {
        view: 'sales', chart: 'monthly',
        value: L(lang, `Kasım, ${fmt(A.novemberX, lang)} kat`, `November, ${fmt(A.novemberX, lang)}×`),
        detail: L(lang, 'aylık ortalama ciroya göre', 'vs. the average month’s revenue'),
      },
    },
    {
      id: 'pazarlama', at: [-0.3, 0.16], tilt: -1.5,
      from: L(lang, 'Pazarlama', 'Marketing'),
      text: L(lang, 'Hangi kanaldan gelen müşteri geri dönüyor?', 'Which channel brings customers who come back?'),
      answer: {
        view: 'customers', chart: 'channel',
        value: pct(A.bestRepeat, lang, 0),
        detail: L(lang, `tavsiyeyle gelende; Instagram’da ${pct(A.worstRepeat, lang, 0)}`, `for referrals, ${pct(A.worstRepeat, lang, 0)} for Instagram`),
      },
    },
    {
      id: 'crm', at: [0.29, -0.28], tilt: 2.5,
      from: L(lang, 'Müşteri ekibi', 'Customer team'),
      text: L(lang, 'Kimi geri kazanmaya çalışalım?', 'Who should we try to win back?'),
      answer: {
        view: 'customers', chart: 'recency',
        value: L(lang, `${A.loyalSilent} kişi`, `${A.loyalSilent} people`),
        detail: L(lang, 'en az 3 siparişi var, 90 gündür sessiz', '3+ orders, silent for 90 days'),
      },
    },
    {
      id: 'operasyon', at: [0.3, 0.12], tilt: -2,
      from: L(lang, 'Operasyon', 'Operations'),
      text: L(lang, 'İadeler en çok nerede artıyor?', 'Where do returns spike?'),
      answer: {
        view: 'delivery', chart: 'returns',
        value: L(lang, `${fmt(A.returnX, lang)} kat`, `${fmt(A.returnX, lang)}×`),
        detail: L(lang, '5 gün ve sonrası teslimatta; ilk 3 güne göre', 'when delivery takes 5+ days vs. up to 3'),
      },
    },
    {
      id: 'kargo', at: [-0.03, -0.16], tilt: -3,
      from: L(lang, 'Kargo', 'Shipping'),
      text: L(lang, 'En çok hangi şehirde geç kalıyoruz?', 'Which city do we reach last?'),
      answer: {
        view: 'delivery', chart: 'city',
        value: L(lang, `${fmt(A.slowDays, lang)} gün`, `${fmt(A.slowDays, lang)} days`),
        detail: L(lang, `${A.slowCity}; genel ortalama ${fmt(A.avgDays, lang)}`, `${A.slowCity}; the average is ${fmt(A.avgDays, lang)}`),
      },
    },
    { id: 'n1', at: [-0.14, -0.4], tilt: 3, from: L(lang, 'Satış', 'Sales'), text: L(lang, 'Grafik üç boyutlu olsa daha havalı durmaz mı?', 'Wouldn’t a 3D chart look cooler?') },
    { id: 'n2', at: [0.15, -0.37], tilt: -2, from: L(lang, 'Tasarım', 'Design'), text: L(lang, 'Logo biraz daha büyük olabilir mi?', 'Can the logo be a bit bigger?') },
    { id: 'n3', at: [-0.4, -0.08], tilt: 2, from: L(lang, 'Yönetim', 'Management'), text: L(lang, 'Tek sayfaya sığsın ama çok detaylı olsun.', 'One page, please. But very detailed.') },
    { id: 'n4', at: [0.16, 0.3], tilt: 2.5, from: L(lang, 'Stajyer', 'Intern'), text: L(lang, 'Pasta grafik koyalım, herkes pasta sever.', 'Let’s use a pie chart. Everyone loves pie.') },
    { id: 'n5', at: [0.4, -0.06], tilt: -2.5, from: L(lang, 'Muhasebe', 'Accounting'), text: L(lang, 'Her sabah PDF olarak atar mısın?', 'Could you email it as a PDF every morning?') },
    { id: 'n6', at: [-0.17, 0.35], tilt: -2, from: L(lang, 'Sosyal medya', 'Social media'), text: L(lang, 'Rakip mor kullanmış. Biz de mor yapalım.', 'Our rival went purple. Let’s go purple.') },
    { id: 'n7', at: [0.37, 0.36], tilt: 2, from: L(lang, 'Ortak', 'Partner'), text: L(lang, 'Kötü geçen ayı göstermesek olur mu?', 'Can we just hide the bad month?') },
    { id: 'n8', at: [-0.39, 0.38], tilt: 1.5, from: L(lang, 'BT', 'IT'), text: L(lang, 'Bunu Excel’de yapsak olmuyor mu?', 'Couldn’t this just be a spreadsheet?') },
  ];
}

export const ANSWERED_COUNT = 6;
export const NOTE_COUNT = 14;

export function boardCopy(lang: Language) {
  const n = (v: number) => fmt(v, lang, 0);
  const r = CLEAN_REPORT;
  return {
    heading: L(lang, 'On dört istekten tek ekrana', 'Fourteen requests, one screen'),
    windowTitle: L(lang, 'Lodos · hayali mağaza, örnek veri', 'Lodos · fictional shop, sample data'),
    steps: [
      { label: L(lang, 'Dinle', 'Listen'), text: L(lang, 'Herkesin veriden bir beklentisi var. Önce hepsini duyarım.', 'Everyone wants something from the data. I hear them all first.') },
      { label: L(lang, 'Ayıkla', 'Focus'), text: L(lang, 'Cevabı hiçbir kararı değiştirmeyecek istekleri elerim.', 'I drop the requests whose answer wouldn’t change a decision.') },
      { label: L(lang, 'Temizle', 'Clean'), text: L(lang, `${n(r.raw)} ham satırdan ${n(r.clean)} temiz satıra.`, `From ${n(r.raw)} raw rows to ${n(r.clean)} clean ones.`) },
      { label: L(lang, 'Kur', 'Build'), text: L(lang, 'Önce iskelet, sonra çalışan panel. Bir kategori seçin, grafikler değişsin.', 'Wireframe first, then the working dashboard. Pick a category and watch it change.') },
      { label: L(lang, 'Ölç', 'Measure'), text: L(lang, 'Her soru bir sayıyla geri döner. Nota tıklayın, panelde yerini görün.', 'Every question comes back as a number. Click a note to see where it lives.') },
    ],
    badges: [
      L(lang, `${NOTE_COUNT} istek`, `${NOTE_COUNT} requests`),
      L(lang, `${ANSWERED_COUNT} soru kaldı`, `${ANSWERED_COUNT} questions left`),
      L(lang, 'temizleniyor', 'cleaning'),
      L(lang, 'kuruluyor', 'building'),
      L(lang, `${ANSWERED_COUNT} soru, ${ANSWERED_COUNT} yanıt`, `${ANSWERED_COUNT} questions, ${ANSWERED_COUNT} answers`),
    ],
    ready: L(lang, 'yayında', 'live'),
    focusCaption: L(lang, 'istek gerçekten bir kararı değiştiriyor', 'requests actually change a decision'),
    cleanCols: lang === 'en' ? ['Order', 'Date', 'City', 'Product', 'Price', 'Status'] : ['Sipariş', 'Tarih', 'Şehir', 'Ürün', 'Fiyat', 'Durum'],
    cleanEmpty: L(lang, 'boş', 'empty'),
    cleanOk: L(lang, 'sağlam', 'fine'),
    issues: {
      city: [L(lang, 'şehir adı bozuk', 'bad city name'), L(lang, 'düzeltildi', 'fixed')],
      price: [L(lang, 'fiyat kaymış', 'price slipped'), L(lang, 'düzeltildi', 'fixed')],
      missing: [L(lang, 'şehir eksik', 'city missing'), L(lang, 'dolduruldu', 'filled in')],
      duplicate: [L(lang, 'tekrar eden kayıt', 'duplicate'), L(lang, 'silindi', 'removed')],
    } as Record<string, readonly [string, string]>,
    cleanStats: [
      { value: n(r.duplicate), label: L(lang, 'tekrar silindi', 'duplicates removed') },
      { value: n(r.city), label: L(lang, 'şehir adı düzeltildi', 'city names fixed') },
      { value: n(r.missing), label: L(lang, 'boş şehir dolduruldu', 'missing cities filled') },
      { value: n(r.price), label: L(lang, 'fiyat düzeltildi', 'prices fixed') },
    ],
    views: {
      sales: L(lang, 'Satış', 'Sales'),
      customers: L(lang, 'Müşteri', 'Customers'),
      delivery: L(lang, 'Teslimat', 'Delivery'),
    } as Record<BoardView, string>,
    categories: {
      all: L(lang, 'Tümü', 'All'),
      Elektronik: L(lang, 'Elektronik', 'Electronics'),
      Giyim: L(lang, 'Giyim', 'Clothing'),
      'Ev & Yaşam': L(lang, 'Ev & Yaşam', 'Home'),
      Kozmetik: L(lang, 'Kozmetik', 'Beauty'),
      Kitap: L(lang, 'Kitap', 'Books'),
    } as Record<Category, string>,
    filterLabel: L(lang, 'Kategori', 'Category'),
    viewsLabel: L(lang, 'Panel sayfaları', 'Dashboard pages'),
    period: L(lang, '2025, 12 ay', '2025, 12 months'),
    kpi: {
      revenue: L(lang, 'Ciro', 'Revenue'),
      margin: L(lang, 'Kâr marjı', 'Profit margin'),
      orders: L(lang, 'Sipariş', 'Orders'),
      basket: L(lang, 'Ortalama sepet', 'Average basket'),
      customers: L(lang, 'Müşteri', 'Customers'),
      repeat: L(lang, 'Tekrar alan', 'Bought again'),
      silent: L(lang, '90 gündür sessiz', 'Silent for 90 days'),
      perCustomer: L(lang, 'Kişi başı sipariş', 'Orders per customer'),
      days: L(lang, 'Ortalama teslim', 'Average delivery'),
      onTime: L(lang, '3 günde teslim', 'Within 3 days'),
      returned: L(lang, 'İade oranı', 'Return rate'),
      dayUnit: L(lang, 'gün', 'days'),
    },
    charts: {
      monthly: L(lang, 'Aylık ciro ve kâr', 'Monthly revenue and profit'),
      discount: L(lang, 'İndirime göre kâr marjı', 'Profit margin by discount'),
      channel: L(lang, 'Kanala göre tekrar alma oranı', 'Repeat purchase rate by channel'),
      recency: L(lang, 'Son siparişinden bu yana geçen gün', 'Days since last order'),
      returns: L(lang, 'Teslim gününe göre iade oranı', 'Return rate by delivery day'),
      city: L(lang, 'Şehre göre ortalama teslim günü', 'Average delivery days by city'),
    } as Record<ChartKey, string>,
    channels: {
      Tavsiye: L(lang, 'Tavsiye', 'Referral'),
      'E-posta': L(lang, 'E-posta', 'Email'),
      Google: 'Google',
      Instagram: 'Instagram',
    } as Record<string, string>,
    revenue: L(lang, 'Ciro', 'Revenue'),
    profit: L(lang, 'Kâr', 'Profit'),
    months: lang === 'en'
      ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      : ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
    monthCol: L(lang, 'Ay', 'Month'),
    nOrders: (v: number) => L(lang, `${n(v)} sipariş`, `${n(v)} orders`),
    nCustomers: (v: number) => L(lang, `${n(v)} müşteri`, `${n(v)} customers`),
    off: (d: number) => (d === 0 ? L(lang, 'İndirimsiz', 'No discount') : pct(d, lang)),
    next: L(lang, 'Sonraki adım', 'Next step'),
    restart: L(lang, 'Baştan başla', 'Start over'),
  };
}
