/**
 * İçerik Güvenlik Politikası (CSP): `npm run build` bitince kendiliğinden çalışır.
 *
 * Next.js her sayfaya birkaç satır içi script koyar. Hepsine birden izin vermek yerine
 * ('unsafe-inline'), her sayfadaki script'lerin parmak izini (SHA-256) çıkarıp yalnızca
 * onlara izin veririz. Sonradan sayfaya sızan bir script listede olmadığı için çalışmaz.
 *
 * Yeni bir dış kaynak (analitik, görsel, API…) eklersen adresini aşağıdaki listeye yaz.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'out');
const CHARSET = '<meta charSet="utf-8"/>';
const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

const policy = (hashes) =>
  [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(' ')} https://static.cloudflareinsights.com`,
    "script-src-attr 'none'",
    // React stil özelliklerini satır içi yazar; stil kod çalıştıramaz
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self' https://formspree.io https://cloudflareinsights.com https://*.cloudflareinsights.com",
    "frame-src 'none'",
    "worker-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://formspree.io",
  ].join('; ');

const pages = readdirSync(OUT, { recursive: true }).filter((f) => f.endsWith('.html'));
if (pages.length === 0) throw new Error('CSP: out/ klasöründe sayfa yok');

for (const page of pages) {
  const file = join(OUT, page);
  const html = readFileSync(file, 'utf8');
  const name = relative(OUT, file);

  if (/http-equiv="Content-Security-Policy"/i.test(html)) throw new Error(`CSP: ${name} içinde zaten bir kural var`);
  if (html.split(CHARSET).length !== 2) throw new Error(`CSP: ${name} içinde kuralın yeri bulunamadı`);

  const hashes = new Set();
  for (const [, attrs, code] of html.matchAll(SCRIPT)) {
    // Dosyadan gelenler adresle, JSON-LD gibi veri blokları hiç çalışmadığı için izinsiz geçer
    if (/\ssrc=/i.test(attrs) || /type="application\/(ld\+)?json"/i.test(attrs) || !code) continue;
    hashes.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  }

  // Script'lerden önce gelsin ki hepsini kapsasın
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy([...hashes])}"/>`;
  writeFileSync(file, html.replace(CHARSET, () => CHARSET + meta));
  console.log(`CSP ✓ ${name} (${hashes.size} script)`);
}
