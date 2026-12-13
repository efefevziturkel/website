'use client';

import React, { useState, useRef, useEffect } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { IconGrid, IconShuffle } from './Icons';

type SkillCategory = 'all' | 'analysis' | 'ml' | 'sql' | 'bi' | 'webai' | 'tools';

interface SkillArtifact {
  id: string;
  code: string;
  category: Exclude<SkillCategory, 'all'>;
  title: string;
  sub: string;
  tags: string[];
  messyX: number;
  messyY: number;
  messyRot: number;
}

export function SkillsPlayground() {
  const { lang, t } = usePortfolio();
  const isEn = lang === 'en';

  const [activeFilter, setActiveFilter] = useState<SkillCategory>('all');
  const [canvasMode, setCanvasMode] = useState<'tidy' | 'messy'>('tidy');
  const [selectedId, setSelectedId] = useState<string>('python');
  const [pointerCoords, setPointerCoords] = useState<{ x: number; y: number }>({ x: 320, y: 144 });

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [positions, setPositions] = useState<Record<string, { x: number; y: number; rot: number }>>({});
  const dragStateRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const artifacts: SkillArtifact[] = [
    {
      id: 'python',
      code: 'PY_01',
      category: 'analysis',
      title: 'Python (Pandas & NumPy)',
      sub: t.skill1Sub,
      tags: [t.skill1Tag1, t.skill1Tag2, t.skill1Tag3],
      messyX: 24,
      messyY: 18,
      messyRot: -2.0,
    },
    {
      id: 'sql',
      code: 'SQL_02',
      category: 'sql',
      title: 'SQL (PostgreSQL & MySQL)',
      sub: t.skill2Sub,
      tags: [t.skill2Tag1, t.skill2Tag2, t.skill2Tag3],
      messyX: 296,
      messyY: 26,
      messyRot: 1.5,
    },
    {
      id: 'ml',
      code: 'ML_03',
      category: 'ml',
      title: t.skill3Title,
      sub: t.skill3Sub,
      tags: [t.skill3Tag1, t.skill3Tag2, t.skill3Tag3],
      messyX: 576,
      messyY: 16,
      messyRot: -1.4,
    },
    {
      id: 'bi',
      code: 'BI_04',
      category: 'bi',
      title: t.skill4Title,
      sub: t.skill4Sub,
      tags: [t.skill4Tag1, t.skill4Tag2, t.skill4Tag3],
      messyX: 846,
      messyY: 32,
      messyRot: 2.1,
    },
    {
      id: 'viz',
      code: 'VZ_05',
      category: 'bi',
      title: t.skill5Title,
      sub: t.skill5Sub,
      tags: [t.skill5Tag1, t.skill5Tag2, t.skill5Tag3],
      messyX: 64,
      messyY: 148,
      messyRot: 1.7,
    },
    {
      id: 'eda',
      code: 'ED_06',
      category: 'analysis',
      title: t.skill6Title,
      sub: t.skill6Sub,
      tags: [t.skill6Tag1, t.skill6Tag2, t.skill6Tag3],
      messyX: 344,
      messyY: 156,
      messyRot: -2.2,
    },
    {
      id: 'excel',
      code: 'XL_07',
      category: 'analysis',
      title: t.skill9Title,
      sub: t.skill9Sub,
      tags: [t.skill9Tag1, t.skill9Tag2, t.skill9Tag3],
      messyX: 626,
      messyY: 144,
      messyRot: 1.2,
    },
    {
      id: 'web',
      code: 'NX_08',
      category: 'webai',
      title: t.skill10Title,
      sub: t.skill10Sub,
      tags: [t.skill10Tag1, t.skill10Tag2, t.skill10Tag3],
      messyX: 884,
      messyY: 160,
      messyRot: -1.6,
    },
    {
      id: 'uiux',
      code: 'UX_09',
      category: 'webai',
      title: t.skill11Title,
      sub: t.skill11Sub,
      tags: [t.skill11Tag1, t.skill11Tag2, t.skill11Tag3],
      messyX: 34,
      messyY: 274,
      messyRot: -1.1,
    },
    {
      id: 'ai',
      code: 'AI_10',
      category: 'webai',
      title: t.skill12Title,
      sub: t.skill12Sub,
      tags: [t.skill12Tag1, t.skill12Tag2, t.skill12Tag3],
      messyX: 316,
      messyY: 280,
      messyRot: 1.9,
    },
    {
      id: 'jupyter',
      code: 'NB_11',
      category: 'tools',
      title: 'Jupyter & Google Colab',
      sub: t.skill7Sub,
      tags: [t.skill7Tag1, t.skill7Tag2, t.skill7Tag3],
      messyX: 604,
      messyY: 270,
      messyRot: -1.5,
    },
    {
      id: 'git',
      code: 'GT_12',
      category: 'tools',
      title: 'Git & GitHub',
      sub: t.skill8Sub,
      tags: [t.skill8Tag1, t.skill8Tag2, t.skill8Tag3],
      messyX: 866,
      messyY: 282,
      messyRot: 1.3,
    },
  ];

  const tabs: { id: SkillCategory; label: string }[] = [
    { id: 'all', label: t.skillTabAll },
    { id: 'analysis', label: t.skillTabAnalysis },
    { id: 'ml', label: t.skillTabMl },
    { id: 'sql', label: t.skillTabSql },
    { id: 'bi', label: t.skillTabBi },
    { id: 'webai', label: t.skillTabWebAi },
    { id: 'tools', label: t.skillTabTools },
  ];

  const visibleArtifacts = artifacts.filter(
    (a) => activeFilter === 'all' || a.category === activeFilter
  );

  const selectedArtifact =
    visibleArtifacts.find((a) => a.id === selectedId) || visibleArtifacts[0] || artifacts[0];

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1080px)');
    const syncMode = () => {
      if (mq.matches) setCanvasMode('tidy');
    };
    syncMode();
    mq.addEventListener('change', syncMode);
    return () => mq.removeEventListener('change', syncMode);
  }, []);

  const getArtifactPos = (a: SkillArtifact) =>
    positions[a.id] || { x: a.messyX, y: a.messyY, rot: a.messyRot };

  const handleScatter = () => {
    setCanvasMode('messy');
    const stageWidth = canvasRef.current?.clientWidth || 1140;
    const next: Record<string, { x: number; y: number; rot: number }> = {};
    artifacts.forEach((a, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const usableW = Math.max(260, stageWidth - 265);
      const colStep = usableW / 3;
      const jitterX = ((i * 37) % 30) - 15;
      const jitterY = ((i * 29) % 22) - 11;
      next[a.id] = {
        x: Math.max(14, Math.min(stageWidth - 250, Math.round(col * colStep + 14 + jitterX))),
        y: Math.max(12, Math.min(256, Math.round(row * 116 + 14 + jitterY))),
        rot: a.messyRot,
      };
    });
    setPositions(next);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      setPointerCoords({
        x: Math.max(0, Math.round(e.clientX - rect.left)),
        y: Math.max(0, Math.round(e.clientY - rect.top)),
      });
    }

    const drag = dragStateRef.current;
    if (!drag || canvasMode !== 'messy' || !rect) return;
    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;
    const nextX = Math.max(10, Math.min(rect.width - 246, drag.origX + dx));
    const nextY = Math.max(10, Math.min(rect.height - 172, drag.origY + dy));

    setPositions((prev) => ({
      ...prev,
      [drag.id]: {
        x: Math.round(nextX),
        y: Math.round(nextY),
        rot: 0,
      },
    }));
  };

  const handlePointerUp = () => {
    dragStateRef.current = null;
    setDraggingId(null);
  };

  return (
    <section className="room-inner room-skills">
      <div className="room-stage-bar">
        <h2 className="stage-heading tabular">
          <span className="stage-heading-num">STAGE 03</span>
          {isEn ? '— CAPABILITIES & FIGMA WORKBENCH' : '— YETKİNLİK & FİGMA ÇALIŞMA ALANI'}
        </h2>

        <div className="tidy-toggle-group" role="group" aria-label="Canvas layout mode">
          <button
            type="button"
            aria-pressed={canvasMode === 'tidy'}
            className={`tidy-btn ${canvasMode === 'tidy' ? 'active' : ''}`}
            onClick={() => setCanvasMode('tidy')}
          >
            <IconGrid size={14} />
            <span>{isEn ? 'Tidy' : 'Hizala'}</span>
          </button>
          <button
            type="button"
            aria-pressed={canvasMode === 'messy'}
            className={`tidy-btn ${canvasMode === 'messy' ? 'active' : ''}`}
            onClick={handleScatter}
          >
            <IconShuffle size={14} />
            <span>{isEn ? 'Messy / Drag' : 'Dağıt / Sürükle'}</span>
          </button>
        </div>
      </div>

      <div className="figma-toolbar-row" style={{ marginTop: '14px' }}>
        <div className="stage-filter-group" role="tablist" aria-label="Skill filters">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === tab.id}
              className={`stage-filter-btn ${activeFilter === tab.id ? 'active' : ''}`}
              onClick={() => setActiveFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Figma Dotted Canvas with Pixel Rulers */}
      <div className="figma-canvas-shell">
        <div className="figma-ruler-top tabular">
          <span>{isEn ? 'CANVAS // STACK_MATRIX' : 'TUVAL // YETKİNLİK_MATRİSİ'}</span>
          <div className="ruler-ticks" aria-hidden="true">
            <span>000</span>
            <span>200</span>
            <span>400</span>
            <span>600</span>
            <span>800</span>
            <span>1000</span>
          </div>
          <span>
            X:{String(pointerCoords.x).padStart(4, '0')} · Y:
            {String(pointerCoords.y).padStart(4, '0')}
          </span>
        </div>

        <div
          ref={canvasRef}
          className={`figma-canvas-stage ${canvasMode === 'messy' ? 'mode-messy' : 'mode-tidy'}`}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {visibleArtifacts.map((artifact) => {
            const isSelected = selectedArtifact.id === artifact.id;
            const isMessy = canvasMode === 'messy';
            const pos = getArtifactPos(artifact);

            return (
              <div
                key={artifact.id}
                role="button"
                tabIndex={0}
                className={`skill-node ${isSelected ? 'is-selected' : ''} ${
                  isMessy ? 'is-messy' : ''
                } ${draggingId === artifact.id ? 'is-dragging' : ''}`}
                style={
                  isMessy
                    ? {
                        left: `${pos.x}px`,
                        top: `${pos.y}px`,
                        transform: `rotate(${pos.rot}deg)`,
                      }
                    : undefined
                }
                onClick={() => setSelectedId(artifact.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(artifact.id);
                  }
                }}
                onPointerDown={(e) => {
                  setSelectedId(artifact.id);
                  if (!isMessy) return;
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {
                    // Optional on synthetic events
                  }
                  dragStateRef.current = {
                    id: artifact.id,
                    startClientX: e.clientX,
                    startClientY: e.clientY,
                    origX: pos.x,
                    origY: pos.y,
                  };
                  setDraggingId(artifact.id);
                }}
              >
                {isSelected && (
                  <>
                    <span className="figma-handle tl" aria-hidden="true" />
                    <span className="figma-handle tr" aria-hidden="true" />
                    <span className="figma-handle bl" aria-hidden="true" />
                    <span className="figma-handle br" aria-hidden="true" />
                  </>
                )}
                <div className="skill-node-head tabular">
                  <span>{artifact.code}</span>
                  <span>{artifact.category}</span>
                </div>
                <div className="skill-node-title">{artifact.title}</div>
                <div className="skill-node-sub">{artifact.sub}</div>
                <div className="skill-node-tags">
                  {artifact.tags.map((tag, idx) => (
                    <span key={idx} className="skill-node-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="figma-inspector-bar tabular">
          <span className="inspector-prop">
            <span className="inspector-key">{isEn ? 'SELECTED:' : 'SEÇİLİ:'}</span>
            <span className="inspector-val accent">{selectedArtifact.title}</span>
          </span>
          <span className="inspector-prop">
            <span className="inspector-key">{isEn ? 'FOCUS:' : 'ODAK:'}</span>
            <span className="inspector-val">{selectedArtifact.sub}</span>
          </span>
          <span className="inspector-prop">
            <span className="inspector-key">{isEn ? 'TOKENS:' : 'ARAÇLAR:'}</span>
            <span className="inspector-val">{selectedArtifact.tags.join(' · ')}</span>
          </span>
        </div>
      </div>
    </section>
  );
}
