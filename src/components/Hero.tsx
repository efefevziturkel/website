'use client';

import React, { useEffect, useState, useRef } from 'react';
import { usePortfolio } from '@/context/PortfolioContext';
import { HeroScene } from './HeroScene';

export function Hero() {
  const { t, activeCvUrl } = usePortfolio();
  const [typedText, setTypedText] = useState<string>('');
  const tiltCardRef = useRef<HTMLDivElement | null>(null);
  const tiltInnerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const roles = t.typewriterRoles;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedText(roles[0] || '');
      return;
    }
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const type = () => {
      const currentRole = roles[roleIndex] || '';
      let nextSpeed = 90;

      if (isDeleting) {
        charIndex--;
        setTypedText(currentRole.substring(0, charIndex));
        nextSpeed = 45;
      } else {
        charIndex++;
        setTypedText(currentRole.substring(0, charIndex));
        nextSpeed = 90;
      }

      if (!isDeleting && charIndex === currentRole.length) {
        nextSpeed = 2000;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        nextSpeed = 450;
      }

      timer = setTimeout(type, nextSpeed);
    };

    timer = setTimeout(type, 100);
    return () => clearTimeout(timer);
  }, [t.typewriterRoles]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(max-width: 768px), (pointer: coarse)').matches) return;
    const card = tiltCardRef.current;
    const inner = tiltInnerRef.current;
    if (!card || !inner) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -12;
    const rotateY = ((x - centerX) / centerX) * 12;

    inner.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`;
  };

  const handleMouseLeave = () => {
    const inner = tiltInnerRef.current;
    if (!inner) return;
    inner.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  };

  return (
    <section className="hero-section" id="hero">
      <div className="container hero-container">
        {/* Hero Content / Text */}
        <div className="hero-content">
          {/* Availability Badge */}
          <div className="hero-badge reveal">
            <span className="pulse-status"></span>
            <span>{t.heroBadge}</span>
          </div>

          {/* Main Headline */}
          <h1 className="hero-title reveal">
            <span>{t.heroGreeting}</span>
            <span className="gradient-text text-glow">Efe Fevzi Türkel</span>
            <br />
            <span className="typewriter-prefix">{t.typewriterPrefix}</span>
            <span className="typewriter-text" id="typewriter">
              {typedText}
            </span>
            <span className="typewriter-cursor">|</span>
          </h1>

          <p className="hero-description reveal">{t.heroDesc}</p>

          {/* Primary & Secondary Action Buttons */}
          <div className="hero-actions reveal">
            <a href="#projects" className="btn btn-primary-glow">
              <i className="fa-solid fa-chart-pie"></i>
              <span>{t.heroBtnProjects}</span>
            </a>
            <a
              href={activeCvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary-glass"
              id="hero-cv-btn"
              data-cv-action="view"
            >
              <i className="fa-regular fa-file-pdf"></i>
              <span>{t.heroBtnCv}</span>
            </a>
            <a href="#contact" className="btn btn-ghost">
              <i className="fa-regular fa-comments"></i>
              <span>{t.heroBtnContact}</span>
            </a>
          </div>

          {/* Connected Social Media Links Bar */}
          <div className="hero-social-bar reveal">
            <span className="social-label">{t.heroSocialLabel}</span>
            <div className="social-icons-wrapper">
              <a
                href="https://github.com/efefevziturkel"
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon-box github-hover"
                title="GitHub Profilim"
                id="hero-github-link"
              >
                <i className="fa-brands fa-github"></i>
                <span className="social-tooltip">GitHub</span>
              </a>
              <a
                href="https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel"
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon-box linkedin-hover"
                title="LinkedIn Profilim"
                id="hero-linkedin-link"
              >
                <i className="fa-brands fa-linkedin-in"></i>
                <span className="social-tooltip">LinkedIn</span>
              </a>
              <a
                href="mailto:efefturkel@gmail.com"
                className="social-icon-box email-hover"
                title="E-Posta Gönder"
                id="hero-email-link"
              >
                <i className="fa-regular fa-envelope"></i>
                <span className="social-tooltip">E-Posta</span>
              </a>
            </div>
          </div>
        </div>

        {/* Hero Visual / 3D Tilt Avatar Card */}
        <div className="hero-visual reveal-zoom">
          <div
            className="tilt-card-wrapper"
            id="hero-tilt-card"
            ref={tiltCardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            {/* Glassmorphism Card Frame */}
            <div className="avatar-card-inner" ref={tiltInnerRef}>
              <div className="avatar-glow-ring"></div>
              <div className="avatar-image-container">
                <HeroScene />
              </div>

              {/* Floating Experience Badge 1 */}
              <div className="floating-badge badge-top-left float-anim-1">
                <div className="badge-icon">
                  <i className="fa-solid fa-graduation-cap"></i>
                </div>
                <div className="badge-info">
                  <span className="badge-number">{t.badge1Number}</span>
                  <span className="badge-text">{t.badge1Text}</span>
                </div>
              </div>

              {/* Floating Experience Badge 2 */}
              <div className="floating-badge badge-bottom-right float-anim-2">
                <div className="badge-icon tech-color">
                  <i className="fa-solid fa-chart-line"></i>
                </div>
                <div className="badge-info">
                  <span className="badge-number">{t.badge2Number}</span>
                  <span className="badge-text">{t.badge2Text}</span>
                </div>
              </div>

              {/* Floating Experience Badge 3 */}
              <div className="floating-badge badge-bottom-left float-anim-3">
                <div className="badge-icon glow-green">
                  <i className="fa-solid fa-database"></i>
                </div>
                <div className="badge-info">
                  <span className="badge-number">{t.badge3Number}</span>
                  <span className="badge-text">{t.badge3Text}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Down Indicator */}
      <a href="#stats" className="scroll-down-indicator" aria-label={t.scrollDown}>
        <span className="mouse-icon">
          <span className="mouse-wheel"></span>
        </span>
        <span className="scroll-text">{t.scrollDown}</span>
        <i className="fa-solid fa-chevron-down"></i>
      </a>
    </section>
  );
}
