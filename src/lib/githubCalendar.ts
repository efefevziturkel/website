/**
 * GitHub katkı takvimi, site derlenirken bir kez okunur. Ziyaretçinin tarayıcısı GitHub'a
 * istek atmaz; sayfa statik kalır ve CSP'de dış kaynak açmak gerekmez.
 */

export const GITHUB_USER = 'efefevziturkel';
export const GITHUB_PROFILE = `https://github.com/${GITHUB_USER}`;

export interface ContributionDay {
  /** YYYY-MM-DD */
  date: string;
  /** 0 (yok) … 4 (en yoğun), GitHub'ın kendi ölçeği */
  level: number;
  count: number;
}

export interface ContributionCalendar {
  /** Haftalar soldan sağa, her hafta pazardan cumartesiye; ilk haftanın baştaki günleri boş olabilir */
  weeks: (ContributionDay | null)[][];
  total: number;
}

const DAY = /<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*id="contribution-day-component-(\d)-(\d+)"[^>]*data-level="(\d)"/g;
const TIP = /<tool-tip[^>]*for="contribution-day-component-(\d)-(\d+)"[^>]*>([^<]*)<\/tool-tip>/g;

export function parseContributions(html: string): ContributionCalendar | null {
  const counts = new Map<string, number>();
  for (const [, row, col, text] of html.matchAll(TIP)) {
    const n = /^(\d[\d,]*) contribution/.exec(text.trim());
    counts.set(`${row}-${col}`, n ? Number(n[1].replace(/,/g, '')) : 0);
  }
  const weeks: (ContributionDay | null)[][] = [];
  let total = 0;
  for (const [, date, row, col, level] of html.matchAll(DAY)) {
    const w = Number(col);
    const d = Number(row);
    while (weeks.length <= w) weeks.push(Array(7).fill(null));
    const count = counts.get(`${row}-${col}`) ?? 0;
    weeks[w][d] = { date, level: Number(level), count };
    total += count;
  }
  return weeks.length > 0 ? { weeks, total } : null;
}

export async function getContributions(): Promise<ContributionCalendar | null> {
  try {
    const res = await fetch(`https://github.com/users/${GITHUB_USER}/contributions`, {
      headers: { Accept: 'text/html' },
      // Derlemede bir kez; geliştirme sunucusunda da her açılışta GitHub'a gitmesin
      cache: 'force-cache',
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;
    return parseContributions(await res.text());
  } catch {
    // Ağ yoksa derleme bozulmasın: takvim yerine yalnızca profil bağlantısı görünür
    return null;
  }
}
