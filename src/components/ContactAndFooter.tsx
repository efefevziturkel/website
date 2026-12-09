'use client';

import React, { useState, useRef } from 'react';
import { usePortfolio, safeStorage } from '@/context/PortfolioContext';
import {
  IconArrowUpRight,
  IconCheck,
  IconDownload,
  IconFile,
  IconGithub,
  IconLinkedin,
  IconMail,
  IconSend,
} from './Icons';

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/maeelbre';
const COOLDOWN_MS = 60000;
const COOLDOWN_KEY = 'efe_form_cooldown';

export function validateEmail(email: string): boolean {
  return (
    typeof email === 'string' &&
    email.length >= 5 &&
    email.length <= 120 &&
    !/[\r\n\x00-\x1F\x7F]/.test(email) &&
    /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)
  );
}

export function sanitizeField(val: string, singleLine: boolean): string {
  if (typeof val !== 'string') return '';
  return singleLine
    ? val.replace(/[\r\n\x00-\x1F\x7F]+/g, ' ').trim()
    : val.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/g, '').trim();
}

export function ContactAndFooter() {
  const { lang, t, activeCvUrl, activeCvDownloadName, openCvModal, showToast } = usePortfolio();
  const isEn = lang === 'en';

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
      const waitMsg = isEn
        ? 'Please wait a moment before sending another message.'
        : 'Yeni bir mesaj göndermeden önce lütfen 1 dakika bekleyiniz.';
      showToast(waitMsg, 'warning');
      return;
    }

    const cleanName = sanitizeField(name, true);
    const cleanEmail = sanitizeField(email, true);
    const cleanSubject = sanitizeField(subject, true);
    const cleanMessage = sanitizeField(message, false);

    const newErrors: { name?: boolean; email?: boolean; subject?: boolean; message?: boolean } = {};
    if (!cleanName || cleanName.length < 2 || cleanName.length > 100) newErrors.name = true;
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
        headers: {
          Accept: 'application/json',
        },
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
    <section className="room-inner room-contact" id="cv-section">
      <div className="room-stage-bar">
        <h2 className="stage-heading tabular">
          <span className="stage-heading-num">STAGE 05</span>
          {isEn ? '— RESUME VAULT & DIRECT CONTACT' : '— ÖZGEÇMİŞ KASASI & İLETİŞİM'}
        </h2>

        <span className="tunnel-end-stamp tabular">
          © 2026 EFE FEVZİ TÜRKEL · STUDIO // EFE.DATA
        </span>
      </div>

      {/* Compact Bilingual CV Vault Strip */}
      <div className="cv-vault-bar">
        <div>
          <h3 className="cv-vault-title" style={{ marginTop: 0 }}>
            {t.cvTitlePre}
            {t.cvTitleGrad}
          </h3>
          <div className="cv-vault-file tabular" style={{ marginTop: '4px' }}>
            PDF // {activeCvDownloadName} ({lang.toUpperCase()})
          </div>
          <div className="cv-vault-checks">
            <span className="cv-check-item">
              <IconCheck size={13} />
              <span>{t.cvFeat1}</span>
            </span>
            <span className="cv-check-item">
              <IconCheck size={13} />
              <span>{t.cvFeat2}</span>
            </span>
          </div>
        </div>

        <div className="cv-vault-actions-inline">
          <a
            href={activeCvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-amber btn-compact"
            id="cta-open-cv-btn"
            data-cv-action="view"
          >
            <span>{isEn ? 'View PDF' : 'PDF Aç'}</span>
            <IconArrowUpRight size={14} />
          </a>
          <a
            href={activeCvUrl}
            download={activeCvDownloadName}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-hairline btn-compact"
            id="cta-download-cv-btn"
            data-cv-action="download"
          >
            <IconDownload size={14} />
            <span>{isEn ? 'Download' : 'İndir'}</span>
          </a>
          <button
            type="button"
            className="btn-hairline btn-compact"
            onClick={openCvModal}
          >
            <IconFile size={14} />
            <span>{isEn ? 'Summary' : 'Özet'}</span>
          </button>
        </div>
      </div>

      {/* Contact Channels + Figma-Framed Contact Form */}
      <div className="contact-studio-grid">
        <div className="dossier-card-matte">
          <h3 className="contact-headline">
            {t.contactTitlePre}
            {t.contactTitleGrad}
          </h3>
          <p className="contact-sub">{t.contactSubtitle}</p>

          <div className="channel-ledger">
            <a
              href="https://github.com/efefevziturkel"
              target="_blank"
              rel="noopener noreferrer"
              className="channel-row"
              id="contact-gh-link"
            >
              <span className="channel-row-left">
                <span className="channel-icon-cell">
                  <IconGithub size={16} />
                </span>
                <span>
                  <span className="channel-label">GitHub</span>
                  <span className="channel-val">github.com/efefevziturkel</span>
                </span>
              </span>
              <IconArrowUpRight size={15} />
            </a>

            <a
              href="https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel"
              target="_blank"
              rel="noopener noreferrer"
              className="channel-row"
              id="contact-li-link"
            >
              <span className="channel-row-left">
                <span className="channel-icon-cell">
                  <IconLinkedin size={16} />
                </span>
                <span>
                  <span className="channel-label">LinkedIn</span>
                  <span className="channel-val">linkedin.com/in/efe-fevzi-türkel</span>
                </span>
              </span>
              <IconArrowUpRight size={15} />
            </a>

            <a
              href="mailto:efefturkel@gmail.com"
              className="channel-row"
              id="contact-mail-link"
            >
              <span className="channel-row-left">
                <span className="channel-icon-cell">
                  <IconMail size={16} />
                </span>
                <span>
                  <span className="channel-label">{t.contactLabelEmail}</span>
                  <span className="channel-val">efefturkel@gmail.com</span>
                </span>
              </span>
              <IconArrowUpRight size={15} />
            </a>
          </div>
        </div>

        <div className="contact-form-wrap">
          <div className="figma-frame">
            <span className="figma-handle tl" aria-hidden="true" />
            <span className="figma-handle tr" aria-hidden="true" />
            <span className="figma-handle bl" aria-hidden="true" />
            <span className="figma-handle br" aria-hidden="true" />
            <div className="figma-tag">
              Component / Direct_Inquiry · TLS + Formspree
            </div>

            <div className="contact-form-inner">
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

                <div className="form-grid-2">
                  <div className="field-group">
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
                      className={`field-input ${errors.name ? 'has-error' : ''}`}
                      required
                    />
                    {errors.name && (
                      <span className="field-error" id="name-error">
                        {t.formErrorName}
                      </span>
                    )}
                  </div>

                  <div className="field-group">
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
                      className={`field-input ${errors.email ? 'has-error' : ''}`}
                      required
                    />
                    {errors.email && (
                      <span className="field-error" id="email-error">
                        {t.formErrorEmail}
                      </span>
                    )}
                  </div>
                </div>

                <div className="field-group">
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
                    className={`field-input ${errors.subject ? 'has-error' : ''}`}
                    required
                  />
                  {errors.subject && (
                    <span className="field-error" id="subject-error">
                      {t.formErrorSubject}
                    </span>
                  )}
                </div>

                <div className="field-group">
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
                    className={`field-textarea ${errors.message ? 'has-error' : ''}`}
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
                  className="btn-amber"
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
        </div>
      </div>
    </section>
  );
}
