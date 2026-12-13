'use client';

import React from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { PROCESS_ABOUT } from '@/data/siteContent';
import { LetterScrub } from './LetterScrub';
import { PROCESS_TEXT_SPAN, ProcessBoard } from './ProcessBoard';

export function ProcessScrubSection() {
  const { lang } = usePortfolio();

  return (
    <section
      className="room-process-stage"
      aria-label={lang === 'en' ? 'How I work' : 'Nasıl çalışıyorum'}
    >
      <div className="process-intro">
        <LetterScrub segments={PROCESS_ABOUT[lang]} roomIndex={1} span={PROCESS_TEXT_SPAN} />
      </div>

      <ProcessBoard />
    </section>
  );
}
