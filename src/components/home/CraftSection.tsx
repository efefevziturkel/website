import React from 'react';
import type { CraftCopy } from '@/data/homeCopy';
import { DotGlyph, type DotIcon } from './DotGlyph';
import { KineticText, type KineticPart } from './KineticText';
import { WordFlow } from './WordFlow';

interface CraftSectionProps {
  id: string;
  tone: 'paper' | 'night';
  icon: DotIcon;
  color: KineticPart['color'];
  copy: CraftCopy;
}

/** Long introduction of one field: heading and glyph stay in view while the details scroll past. */
export function CraftSection({ id, tone, icon, color, copy }: CraftSectionProps) {
  return (
    <section className={`tsl-${tone} tsl-craft`} id={id} aria-labelledby={`${id}-baslik`}>
      <div className="tsl-wrap">
        <h2 className="tsl-h2" id={`${id}-baslik`}>
          <KineticText parts={[{ text: copy.heading.strong }, { text: copy.heading.soft, color, line: true }]} />
        </h2>
        <WordFlow parts={copy.lead} className="tsl-craft-lead" />
        <div className="tsl-craft-body">
          <DotGlyph icon={icon} className="tsl-craft-glyph" />
          <ul>
            {copy.items.map((item) => (
              <li key={item.title}>
                <h3>
                  <KineticText parts={[{ text: item.title }]} />
                </h3>
                <WordFlow parts={[{ text: item.text }]} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
