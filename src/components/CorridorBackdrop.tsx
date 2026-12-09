'use client';

import React, { useEffect, useRef } from 'react';

export function CorridorBackdrop() {
  const corridorRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const corridorEl = corridorRef.current;
    const progressEl = progressFillRef.current;
    if (!corridorEl && !progressEl) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;

    let ticking = false;

    const update = () => {
      ticking = false;
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - document.documentElement.clientHeight
      );
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

      if (progressEl) {
        progressEl.style.width = `${(ratio * 100).toFixed(2)}%`;
      }

      if (corridorEl && !reduceMotion && !isMobile) {
        // Smooth continuous architectural corridor progression across all 5 studio stages
        corridorEl.style.setProperty('--corridor-p', ratio.toFixed(4));
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <>
      <div className="studio-progress-rail" aria-hidden="true">
        <div className="studio-progress-fill" ref={progressFillRef} />
      </div>

      <div className="corridor-layer" ref={corridorRef} aria-hidden="true">
        <svg
          className="corridor-svg"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          {/* Corner-to-center perspective corridor beams */}
          <g stroke="#262930" strokeWidth="1">
            <line x1="0" y1="0" x2="540" y2="320" />
            <line x1="1440" y1="0" x2="900" y2="320" />
            <line x1="0" y1="900" x2="540" y2="580" />
            <line x1="1440" y1="900" x2="900" y2="580" />
            {/* Secondary architectural ceiling & floor grid rays */}
            <line x1="280" y1="0" x2="600" y2="320" strokeOpacity="0.45" />
            <line x1="720" y1="0" x2="720" y2="320" strokeOpacity="0.38" />
            <line x1="1160" y1="0" x2="840" y2="320" strokeOpacity="0.45" />
            <line x1="280" y1="900" x2="600" y2="580" strokeOpacity="0.45" />
            <line x1="720" y1="900" x2="720" y2="580" strokeOpacity="0.38" />
            <line x1="1160" y1="900" x2="840" y2="580" strokeOpacity="0.45" />
            <line x1="0" y1="260" x2="540" y2="390" strokeOpacity="0.35" />
            <line x1="0" y1="640" x2="540" y2="510" strokeOpacity="0.35" />
            <line x1="1440" y1="260" x2="900" y2="390" strokeOpacity="0.35" />
            <line x1="1440" y1="640" x2="900" y2="510" strokeOpacity="0.35" />
          </g>

          {/* Outer Architectural Portal Frame */}
          <rect x="180" y="90" width="1080" height="720" stroke="#252830" strokeWidth="1" />

          {/* DEPTH 01 Plane */}
          <rect x="330" y="175" width="780" height="550" stroke="#2d313a" strokeWidth="1.15" />
          <text
            x="1085"
            y="163"
            fill="#5d606a"
            fontSize="10.5"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.6"
            transform="rotate(-24 1085 163)"
          >
            DEPTH 01
          </text>

          {/* DEPTH 02 Plane */}
          <rect x="445" y="245" width="550" height="410" stroke="#262930" strokeWidth="1" />
          <text
            x="964"
            y="234"
            fill="#4b4e57"
            fontSize="9.5"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.4"
            transform="rotate(-24 964 234)"
          >
            DEPTH 02
          </text>

          {/* DEPTH 03 Plane */}
          <rect x="530" y="300" width="380" height="300" stroke="#202329" strokeWidth="1" />
          <text
            x="884"
            y="292"
            fill="#3c3f47"
            fontSize="8.5"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.2"
            transform="rotate(-24 884 292)"
          >
            DEPTH 03
          </text>

          {/* Inner Vanishing Vault Chamber */}
          <rect x="595" y="346" width="250" height="208" stroke="#1b1d23" strokeWidth="0.9" />
          <rect x="645" y="382" width="150" height="136" stroke="#17191e" strokeWidth="0.8" />
        </svg>

        <div className="corridor-grain" />
        <div className="corridor-vignette" />
      </div>
    </>
  );
}
