/**
 * Lodos: portfolyodaki "Süreç" panelinin örnek veri kümesi.
 * Mağaza hayalidir, satırlar sabit tohumla üretilir; her çalıştırma aynı dosyayı verir.
 *
 *   node scripts/generate-demo-data.mjs
 *
 * 1) Ham sipariş tablosunu (bilerek hatalı) üretir  → public/data/lodos-siparisler-ham.csv
 * 2) Sadece ham tabloya bakarak temizler            → public/data/lodos-siparisler.csv
 * 3) Paneldeki bütün sayıları temiz tablodan hesaplar → src/data/demoDataset.json
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// --- Tekrarlanabilir rastgelelik (mulberry32) ---
let seed = 20251210;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (pairs) => {
  const total = pairs.reduce((s, [, w]) => s + w, 0);
  let r = rnd() * total;
  for (const [v, w] of pairs) if ((r -= w) < 0) return v;
  return pairs[pairs.length - 1][0];
};
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));

// --- Mağazanın kuralları ---
const PRODUCTS = {
  Elektronik: [['Kulaklık', 1290], ['Powerbank', 890], ['Klavye', 1650]],
  Giyim: [['Sweatshirt', 740], ['Mont', 2150], ['Sneaker', 1890]],
  'Ev & Yaşam': [['Masa Lambası', 620], ['Nevresim', 980], ['Kahve Seti', 1120]],
  Kozmetik: [['Parfüm', 1380], ['Cilt Seti', 790], ['Saç Bakım', 460]],
  Kitap: [['Roman Seti', 540], ['Ajanda', 310], ['Çizgi Roman', 420]],
};
const PRICE = Object.fromEntries(Object.values(PRODUCTS).flat());
const CITY = { İstanbul: [38, 2], Ankara: [20, 2.6], İzmir: [16, 2.8], Bursa: [10, 3], Antalya: [9, 3.7], Gaziantep: [7, 5.1] };
const CHANNEL = { Instagram: [38, 0.36], Google: [28, 0.55], 'E-posta': [18, 0.7], Tavsiye: [16, 0.78] };
const MONTH_WEIGHT = [0.72, 0.7, 0.8, 0.84, 0.92, 0.94, 0.9, 0.96, 1.04, 1.1, 1.75, 1.3];
const CUSTOMERS = 1150;

const customers = Array.from({ length: CUSTOMERS }, (_, i) => ({
  id: `M${String(i + 1).padStart(4, '0')}`,
  city: pick(Object.entries(CITY).map(([k, v]) => [k, v[0]])),
  channel: pick(Object.entries(CHANNEL).map(([k, v]) => [k, v[0]])),
}));

const dateOf = (dayIdx) => new Date(Date.UTC(2025, 0, 1 + dayIdx)).toISOString().slice(0, 10);
const monthOf = (iso) => Number(iso.slice(5, 7)) - 1;
const dayIdxOf = (iso) => Math.round((Date.parse(iso) - Date.UTC(2025, 0, 1)) / 864e5);

const orders = [];
for (const c of customers) {
  const stay = CHANNEL[c.channel][1];
  let m = pick(MONTH_WEIGHT.map((w, i) => [i, w]));
  let day = dayIdxOf(`2025-${String(m + 1).padStart(2, '0')}-01`) + int(0, 27);
  let n = 0;
  while (day < 365 && n < 9) {
    const date = dateOf(day);
    m = monthOf(date);
    const category = pick([['Elektronik', 24], ['Giyim', 28], ['Ev & Yaşam', 19], ['Kozmetik', 18], ['Kitap', 11]]);
    const [product, price] = PRODUCTS[category][int(0, 2)];
    // Yıl ilerledikçe mağaza daha sık ve daha derin indirim yapıyor
    const push = m / 11;
    const discount = pick([[0, 60 - 34 * push], [10, 22], [20, 12 + 12 * push], [30, 5 + 23 * push]]);
    const qty = pick([[1, 72], [2, 22], [3, 6]]);
    const days = Math.max(1, Math.min(8, Math.round(CITY[c.city][1] + (rnd() + rnd() - 1) * 2.1 + (m === 10 ? 0.6 : 0))));
    const pReturn = 0.035 + (days >= 5 ? 0.15 : days === 4 ? 0.055 : 0) + (category === 'Giyim' ? 0.05 : 0);
    orders.push({ date, customer: c.id, city: c.city, channel: c.channel, category, product, qty, price, discount, days, returned: rnd() < pReturn ? 1 : 0 });
    n++;
    if (rnd() > stay) break;
    day += int(18, 95);
  }
}
orders.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.customer < b.customer ? -1 : 1));
orders.forEach((o, i) => { o.id = `L${String(i + 1).padStart(5, '0')}`; });

// --- 1) Ham tablo: gerçek hayattaki gibi hatalı ---
const CITY_TYPOS = {
  İstanbul: ['istanbul', 'ISTANBUL', 'Istanbul '], Ankara: ['ankara', 'ANKARA'], İzmir: ['izmir', 'IZMIR'],
  Bursa: ['bursa', 'Bursa '], Antalya: ['antalya', 'ANTALYA'], Gaziantep: ['gaziantep', 'G.Antep'],
};
const ordersOf = {};
orders.forEach((o) => { ordersOf[o.customer] = (ordersOf[o.customer] || 0) + 1; });
const raw = [];
for (const o of orders) {
  const r = { ...o };
  const x = rnd();
  if (x < 0.031) r.city = CITY_TYPOS[o.city][int(0, CITY_TYPOS[o.city].length - 1)];
  else if (x < 0.047 && ordersOf[o.customer] > 1) r.city = '';
  else if (x < 0.053) r.price = o.price * 100;
  raw.push(r);
  if (rnd() < 0.015) raw.push({ ...r });
}

// --- 2) Temizlik: yalnızca ham tabloya bakar ---
const CITY_FIX = {};
Object.entries(CITY_TYPOS).forEach(([ok, list]) => list.forEach((t) => { CITY_FIX[t.trim()] = ok; }));
const median = (arr) => [...arr].sort((a, b) => a - b)[Math.floor(arr.length / 2)];
const medianPrice = {};
Object.keys(PRICE).forEach((p) => { medianPrice[p] = median(raw.filter((r) => r.product === p).map((r) => r.price)); });

const report = { raw: raw.length, duplicate: 0, city: 0, missing: 0, price: 0 };
const seen = new Set();
const stage1 = [];
for (const r of raw) {
  if (seen.has(r.id)) { report.duplicate++; continue; }
  seen.add(r.id);
  const o = { ...r };
  if (o.city && CITY_FIX[o.city.trim()] && o.city !== CITY_FIX[o.city.trim()]) { o.city = CITY_FIX[o.city.trim()]; report.city++; }
  if (o.price > medianPrice[o.product] * 20) { o.price /= 100; report.price++; }
  stage1.push(o);
}
const knownCity = {};
stage1.forEach((o) => { if (o.city) knownCity[o.customer] = o.city; });
const clean = [];
let dropped = 0;
for (const o of stage1) {
  if (!o.city) {
    if (!knownCity[o.customer]) { dropped++; continue; }
    o.city = knownCity[o.customer];
    report.missing++;
  }
  o.revenue = Math.round(o.price * o.qty * (1 - o.discount / 100));
  o.profit = Math.round(o.revenue - o.price * o.qty * 0.58 - 45);
  clean.push(o);
}
report.dropped = dropped;
report.clean = clean.length;

// Temizlik doğru mu? Üretilen gerçek değerlerle birebir karşılaştır.
const truth = Object.fromEntries(orders.map((o) => [o.id, o]));
for (const o of clean) {
  if (o.city !== truth[o.id].city || o.price !== truth[o.id].price) throw new Error(`Temizlik hatası: ${o.id}`);
}

// --- 3) Panel sayıları ---
const sum = (arr, k) => arr.reduce((s, o) => s + o[k], 0);
const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;
const pct = (a, b) => (b ? round((a / b) * 100) : 0);

function summarize(rows) {
  const byCust = {};
  rows.forEach((o) => { (byCust[o.customer] ||= []).push(o); });
  const cust = Object.values(byCust);
  const last = cust.map((list) => 364 - Math.max(...list.map((o) => dayIdxOf(o.date))));
  const revenue = sum(rows, 'revenue');
  const late = rows.filter((o) => o.days >= 5);
  const onTime = rows.filter((o) => o.days <= 3);
  return {
    kpi: {
      revenue, orders: rows.length, basket: Math.round(revenue / rows.length), margin: pct(sum(rows, 'profit'), revenue),
      customers: cust.length, repeat: pct(cust.filter((l) => l.length > 1).length, cust.length),
      silent: last.filter((d) => d > 90).length,
      days: round(sum(rows, 'days') / rows.length), returned: pct(sum(rows, 'returned'), rows.length), onTime: pct(onTime.length, rows.length),
    },
    monthly: Array.from({ length: 12 }, (_, m) => {
      const r = rows.filter((o) => monthOf(o.date) === m);
      return { revenue: sum(r, 'revenue'), profit: sum(r, 'profit'), orders: r.length };
    }),
    discount: [0, 10, 20, 30].map((d) => {
      const r = rows.filter((o) => o.discount === d);
      return { key: d, value: pct(sum(r, 'profit'), sum(r, 'revenue')), n: r.length };
    }),
    channel: Object.keys(CHANNEL).map((ch) => {
      const l = cust.filter((x) => x[0].channel === ch);
      return { key: ch, value: pct(l.filter((x) => x.length > 1).length, l.length), n: l.length };
    }).sort((a, b) => b.value - a.value),
    recency: [['0-30', 0, 30], ['31-60', 31, 60], ['61-90', 61, 90], ['90+', 91, 999]].map(([key, a, b]) => {
      const n = last.filter((d) => d >= a && d <= b).length;
      return { key, value: n, n };
    }),
    returns: [['1', 1, 1], ['2', 2, 2], ['3', 3, 3], ['4', 4, 4], ['5+', 5, 99]].map(([key, a, b]) => {
      const r = rows.filter((o) => o.days >= a && o.days <= b);
      return { key, value: pct(sum(r, 'returned'), r.length), n: r.length };
    }),
    city: Object.keys(CITY).map((c) => {
      const r = rows.filter((o) => o.city === c);
      return { key: c, value: round(sum(r, 'days') / Math.max(1, r.length)), n: r.length };
    }).sort((a, b) => b.value - a.value),
    _lateReturn: pct(sum(late, 'returned'), late.length),
    _fastReturn: pct(sum(onTime, 'returned'), onTime.length),
  };
}

const slices = { all: summarize(clean) };
Object.keys(PRODUCTS).forEach((c) => { slices[c] = summarize(clean.filter((o) => o.category === c)); });

const a = slices.all;
const half = (from, to) => a.monthly.slice(from, to).reduce((s, m) => ({ r: s.r + m.revenue, p: s.p + m.profit }), { r: 0, p: 0 });
const h1 = half(0, 6); const h2 = half(6, 12);
const avgMonth = a.kpi.revenue / 12;
const custRows = {};
clean.forEach((o) => { (custRows[o.customer] ||= []).push(o); });
const loyalSilent = Object.values(custRows).filter((l) => l.length >= 3 && 364 - Math.max(...l.map((o) => dayIdxOf(o.date))) > 90).length;

const answers = {
  marginFull: a.discount[0].value, marginDeep: a.discount[3].value,
  revenueGrowth: Math.round((h2.r / h1.r - 1) * 100), profitGrowth: Math.round((h2.p / h1.p - 1) * 100),
  novemberX: round(a.monthly[10].revenue / avgMonth),
  bestChannel: a.channel[0].key, bestRepeat: a.channel[0].value, worstChannel: a.channel.at(-1).key, worstRepeat: a.channel.at(-1).value,
  loyalSilent,
  lateReturn: a._lateReturn, fastReturn: a._fastReturn, returnX: round(a._lateReturn / a._fastReturn),
  slowCity: a.city[0].key, slowDays: a.city[0].value, avgDays: a.kpi.days,
};
Object.values(slices).forEach((s) => { delete s._lateReturn; delete s._fastReturn; });

// Temizlik adımında gösterilecek gerçek satırlar
const issueOf = (r, i) => (raw.slice(0, i).some((x) => x.id === r.id) ? 'duplicate' : r.city === '' ? 'missing' : r.price > medianPrice[r.product] * 20 ? 'price' : CITY_FIX[r.city.trim()] && CITY_FIX[r.city.trim()] !== r.city ? 'city' : null);
const want = ['city', 'price', null, 'missing', 'duplicate', 'city', null];
const sample = [];
let from = 300;
for (const w of want) {
  for (let i = from; i < raw.length; i++) {
    if (issueOf(raw[i], i) !== w) continue;
    if (w === 'missing' && !knownCity[raw[i].customer]) continue;
    const r = raw[i];
    // Tekrarı, kopyası olduğu satırla birlikte göster
    if (w === 'duplicate') sample.push(row(raw[i - 1], null));
    sample.push(row(r, w));
    from = i + 1;
    break;
  }
}
function row(r, issue) {
  const t = truth[r.id];
  return { id: r.id, date: r.date, city: r.city, cityFix: t.city, product: r.product, price: r.price, priceFix: t.price, issue };
}

// --- Yaz ---
const COLS = [['siparis_no', 'id'], ['tarih', 'date'], ['musteri_no', 'customer'], ['sehir', 'city'], ['kanal', 'channel'], ['kategori', 'category'], ['urun', 'product'], ['adet', 'qty'], ['birim_fiyat', 'price'], ['indirim_yuzde', 'discount'], ['teslim_gun', 'days'], ['iade', 'returned']];
const csv = (rows, cols) => '﻿' + [cols.map((c) => c[0]).join(','), ...rows.map((r) => cols.map((c) => r[c[1]]).join(','))].join('\n') + '\n';
mkdirSync(join(ROOT, 'public/data'), { recursive: true });
writeFileSync(join(ROOT, 'public/data/lodos-siparisler-ham.csv'), csv(raw, COLS));
writeFileSync(join(ROOT, 'public/data/lodos-siparisler.csv'), csv(clean, [...COLS, ['ciro', 'revenue'], ['kar', 'profit']]));
writeFileSync(join(ROOT, 'src/data/demoDataset.json'), JSON.stringify({ report, answers, sample, slices }, null, 1) + '\n');

console.log(report, answers);
console.log(JSON.stringify(a, null, 0));
console.table(sample);
