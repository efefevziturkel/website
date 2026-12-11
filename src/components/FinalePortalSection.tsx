'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { safeStorage, usePortfolio } from '@/context/PortfolioContext';
import { useOptionalSpatial } from '@/context/SpatialContext';
import { FAQ_ITEMS, SITE_COPY } from '@/data/siteContent';
import { LedMatrixDisplay } from './LedMatrixDisplay';
import {
  IconArrowUp,
  IconArrowUpRight,
  IconClock,
  IconDownload,
  IconFile,
  IconGithub,
  IconInfo,
  IconLinkedin,
  IconMail,
  IconSend,
} from './Icons';

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/maeelbre';
const COOLDOWN_MS = 60000;
const COOLDOWN_KEY = 'efe_form_cooldown';

function validateEmail(email: string): boolean {
  return (
    typeof email === 'string' &&
    email.length >= 5 &&
    email.length <= 120 &&
    !/[\r\n\x00-\x1F\x7F]/.test(email) &&
    /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)
  );
}

function sanitizeField(val: string, singleLine: boolean): string {
  if (typeof val !== 'string') return '';
  return singleLine
    ? val.replace(/[\r\n\x00-\x1F\x7F]+/g, ' ').trim()
    : val.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/g, '').trim();
}

export function FinalePortalSection() {
  const {
    lang,
    t,
    activeCvUrl,
    activeCvDownloadName,
    openCvModal,
    showToast,
  } = usePortfolio();
  const spatial = useOptionalSpatial();
  const copy = SITE_COPY[lang];
  const isEn = lang === 'en';

  // Live Istanbul Local Time
  const [istanbulTime, setIstanbulTime] = useState<string>('--:--:--');

  useEffect(() => {
    const tickClock = () => {
      try {
        const str = new Intl.DateTimeFormat(isEn ? 'en-GB' : 'tr-TR', {
          timeZone: 'Europe/Istanbul',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setIstanbulTime(str);
      } catch {
        setIstanbulTime('UTC+3');
      }
    };
    tickClock();
    const id = setInterval(tickClock, 1000);
    return () => clearInterval(id);
  }, [isEn]);

  // Preserved Hardened Formspree State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [gotcha, setGotcha] = useState('');

  const [errors, setErrors] = useState<{
    name?: boolean;
    email?: boolean;
    subject?: boolean;
    message?: boolean;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const lastSubmitRef = useRef<number>(0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (gotcha) {
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setGotcha('');
      return;
    }

    const now = Date.now();
    const storedCooldown = Number(safeStorage.get(COOLDOWN_KEY)) || 0;
    const effectiveLastSubmit = Math.max(lastSubmitRef.current, storedCooldown);
    if (
      effectiveLastSubmit > 0 &&
      now - effectiveLastSubmit < COOLDOWN_MS &&
      now >= effectiveLastSubmit
    ) {
      showToast(
        isEn
          ? 'Please wait a moment before sending another message.'
          : 'Yeni bir mesaj göndermeden önce lütfen 1 dakika bekleyiniz.',
        'warning'
      );
      return;
    }

    const cleanName = sanitizeField(name, true);
    const cleanEmail = sanitizeField(email, true);
    const cleanSubject = sanitizeField(subject, true);
    const cleanMessage = sanitizeField(message, false);

    const newErrors: {
      name?: boolean;
      email?: boolean;
      subject?: boolean;
      message?: boolean;
    } = {};
    if (!cleanName || cleanName.length < 2 || cleanName.length > 100)
      newErrors.name = true;
    if (!cleanEmail || !validateEmail(cleanEmail)) newErrors.email = true;
    if (!cleanSubject || cleanSubject.length < 2 || cleanSubject.length > 150)
      newErrors.subject = true;
    if (!cleanMessage || cleanMessage.length < 10 || cleanMessage.length > 2000)
      newErrors.message = true;

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const cleanPayload = new FormData();
    cleanPayload.append('name', cleanName);
    cleanPayload.append('email', cleanEmail);
    cleanPayload.append('subject', cleanSubject);
    cleanPayload.append('message', cleanMessage);

    setIsSubmitting(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: cleanPayload,
        mode: 'cors',
        credentials: 'omit',
        referrerPolicy: 'strict-origin-when-cross-origin',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      if (response.ok) {
        const completedAt = Date.now();
        lastSubmitRef.current = completedAt;
        safeStorage.set(COOLDOWN_KEY, String(completedAt));
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
        setErrors({});
        showToast(t.formSuccess, 'success');
      } else {
        throw new Error('Form submission failed');
      }
    } catch {
      showToast(t.formErrorGeneral, 'warning');
    } finally {
      clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  };

  return (
    <section className="room-finale-stage">
      <div className="finale-two-col">
        {/* Left: Blue Portal Heading, Bilingual CV Strip, Istanbul Time Card & Links */}
        <div className="finale-left-col">
          <h2 className="finale-heading">{copy.finale.heading}</h2>

          <div style={{ marginTop: '12px' }}>
            <LedMatrixDisplay
              text={copy.finale.ledText}
              tone="dark"
              accent="lime"
            />
          </div>

          <p className="finale-sub">{copy.finale.sub}</p>

          {/* Preserved Bilingual CV Actions */}
          <div id="cv-section" className="finale-cv-dock">
            <a
              href={activeCvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill btn-pill-sm btn-lime"
              id="cta-open-cv-btn"
              data-cv-action="view"
            >
              <span>
                {copy.finale.cvOpen} ({lang.toUpperCase()})
              </span>
              <IconArrowUpRight size={14} />
            </a>

            <a
              href={activeCvUrl}
              download={activeCvDownloadName}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill btn-pill-sm btn-on-blue"
              id="cta-download-cv-btn"
              data-cv-action="download"
            >
              <IconDownload size={14} />
              <span>{copy.finale.cvDownload}</span>
            </a>

            <button
              type="button"
              className="btn-pill btn-pill-sm btn-on-blue"
              onClick={openCvModal}
            >
              <IconFile size={14} />
              <span>{copy.finale.cvSummary}</span>
            </button>

            {spatial && (
              <button
                type="button"
                className="btn-pill btn-pill-sm btn-on-blue"
                onClick={spatial.openFaq}
              >
                <IconInfo size={14} />
                <span>{copy.finale.faqBtn}</span>
              </button>
            )}
          </div>

          {/* Istanbul Local Time + Socials + Back to Top */}
          <div className="finale-utility-row">
            <div className="istanbul-time-card">
              <div className="istanbul-card-head">
                <span className="istanbul-live-dot" aria-hidden="true" />
                <IconClock size={13} />
                <span>{copy.finale.istanbulLabel}</span>
              </div>
              <div className="istanbul-clock-value tabular">{istanbulTime}</div>
              <div className="istanbul-tz-sub">Europe/Istanbul · UTC+3</div>
            </div>

            <div className="finale-links-cluster">
              <Link href="/hakkimda/" className="footer-link-pill">
                <IconInfo size={15} />
                <span>{copy.nav.about}</span>
              </Link>

              <a
                href="https://github.com/efefevziturkel"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link-pill"
                id="contact-gh-link"
              >
                <IconGithub size={15} />
                <span>GitHub</span>
              </a>

              <a
                href="https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link-pill"
                id="contact-li-link"
              >
                <IconLinkedin size={15} />
                <span>LinkedIn</span>
              </a>

              <a
                href={`mailto:${copy.email}`}
                className="footer-link-pill"
                id="contact-mail-link"
              >
                <IconMail size={15} />
                <span>Mail</span>
              </a>

              <button
                type="button"
                className="btn-pill btn-pill-sm btn-lime"
                onClick={() => {
                  if (spatial) spatial.flyToRoom(0);
                  else window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <span>{copy.finale.backToStart}</span>
                <IconArrowUp size={14} />
              </button>
            </div>
          </div>

          {/* Monumental Brand Name (One Letter in Lime Green #B6F23A) */}
          <div className="finale-giant-wordmark" aria-label={copy.brandFull}>
            <span>{copy.brandPre}</span>
            <span className="footer-lime-char">{copy.brandLimeChar}</span>
            <span>{copy.brandPost}</span>
          </div>
        </div>

        {/* Right: Preserved Hardened Formspree Contact Card */}
        <div className="finale-form-card assemble-layer">
          <form
            id="contact-form"
            action={FORMSPREE_ENDPOINT}
            method="POST"
            noValidate
            onSubmit={handleSubmit}
          >
            <input
              type="text"
              name="_gotcha"
              value={gotcha}
              onChange={(e) => setGotcha(e.target.value)}
              style={{ display: 'none' }}
              tabIndex={-1}
              autoComplete="off"
            />

            <div className="form-row-2">
              <div className="field-wrap-compact">
                <label htmlFor="form-name" className="field-label">
                  {t.formLabelName} <span className="field-req">*</span>
                </label>
                <input
                  type="text"
                  id="form-name"
                  name="name"
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  placeholder={t.formPlaceholderName}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`field-input-compact ${errors.name ? 'has-error' : ''}`}
                  required
                />
                {errors.name && (
                  <span className="field-error" id="name-error">
                    {t.formErrorName}
                  </span>
                )}
              </div>

              <div className="field-wrap-compact">
                <label htmlFor="form-email" className="field-label">
                  {t.formLabelEmail} <span className="field-req">*</span>
                </label>
                <input
                  type="email"
                  id="form-email"
                  name="email"
                  minLength={5}
                  maxLength={120}
                  autoComplete="email"
                  placeholder={t.formPlaceholderEmail}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`field-input-compact ${errors.email ? 'has-error' : ''}`}
                  required
                />
                {errors.email && (
                  <span className="field-error" id="email-error">
                    {t.formErrorEmail}
                  </span>
                )}
              </div>
            </div>

            <div className="field-wrap-compact">
              <label htmlFor="form-subject" className="field-label">
                {t.formLabelSubject} <span className="field-req">*</span>
              </label>
              <input
                type="text"
                id="form-subject"
                name="subject"
                minLength={2}
                maxLength={150}
                autoComplete="off"
                placeholder={t.formPlaceholderSubject}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className={`field-input-compact ${errors.subject ? 'has-error' : ''}`}
                required
              />
              {errors.subject && (
                <span className="field-error" id="subject-error">
                  {t.formErrorSubject}
                </span>
              )}
            </div>

            <div className="field-wrap-compact">
              <label htmlFor="form-message" className="field-label">
                {t.formLabelMessage} <span className="field-req">*</span>
              </label>
              <textarea
                id="form-message"
                name="message"
                rows={3}
                minLength={10}
                maxLength={2000}
                autoComplete="off"
                placeholder={t.formPlaceholderMessage}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={`field-textarea-compact ${errors.message ? 'has-error' : ''}`}
                required
              />
              {errors.message && (
                <span className="field-error" id="message-error">
                  {t.formErrorMessage}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn-pill btn-blue"
              id="submit-btn"
              disabled={isSubmitting}
              style={{ width: '100%' }}
            >
              <IconSend size={15} />
              <span id="btn-text">
                {isSubmitting ? t.formSending : t.formBtnSubmit}
              </span>
            </button>
          </form>
        </div>
      </div>

      {/* Pre-rendered semantic FAQ entries matching FAQPage JSON-LD (interactive modal opens via SSS button) */}
      <div hidden>
        {FAQ_ITEMS.map((item) => (
          <div key={item.question.tr}>
            <h3>{item.question[lang]}</h3>
            <p>{item.answer[lang]}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
