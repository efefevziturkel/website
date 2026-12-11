import type { Metadata } from 'next';
import Link from 'next/link';
import { IconArrowLeft } from '@/components/Icons';

export const metadata: Metadata = {
  title: 'Sayfa bulunamadı | Efe Fevzi Türkel',
};

export default function NotFound() {
  return (
    <main className="case-study-page">
      <div className="container-wide">
        <div className="case-hero-card">
          <h1 className="case-title">Bu sayfa yok.</h1>
          <p className="case-subtitle">Bağlantı eskimiş ya da adres yanlış yazılmış olabilir.</p>
          <div style={{ marginTop: '22px', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <Link href="/" className="btn-pill btn-blue">
              <IconArrowLeft size={16} />
              <span>Ana Sayfa</span>
            </Link>
            <Link href="/hakkimda/" className="btn-pill btn-ghost-light">
              <span>Hakkımda</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
