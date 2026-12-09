import React from 'react';
import '@/components/template/template.css';
import { TNav } from '@/components/template/Nav';
import { THero } from '@/components/template/Hero';
import { ProcessSticky } from '@/components/template/ProcessSticky';
import { ScrollTextReveal } from '@/components/template/ScrollTextReveal';
import { SkillsDashboard } from '@/components/template/SkillsDashboard';
import { ScrollChecklist } from '@/components/template/ScrollChecklist';
import { HorizontalJourney } from '@/components/template/HorizontalJourney';
import { StackedWorks } from '@/components/template/StackedWorks';
import { Principles, Contact, TFooter } from '@/components/template/Closing';

/*
 * Akış (Bonanza ritmi):
 * Hero + kavisli şerit → Süreç (sticky) → Manifesto (scroll reveal)
 * → Yetenek paneli (animasyonlu tablo) → Checklist (sticky sayaç)
 * → Yolculuk (yatay scroll) → Projeler (üst üste binen kartlar)
 * → Prensipler (koyu) → İletişim → Footer
 * Tüm metinler: src/data/template.ts
 */
export default function HomePage() {
  return (
    <div className="t-root">
      <TNav />
      <main>
        <THero />
        <ProcessSticky />
        <ScrollTextReveal />
        <SkillsDashboard />
        <ScrollChecklist />
        <HorizontalJourney />
        <StackedWorks />
        <Principles />
        <Contact />
      </main>
      <TFooter />
    </div>
  );
}
