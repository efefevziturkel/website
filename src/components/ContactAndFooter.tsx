'use client';

import React, { useState, useRef } from 'react';
import { usePortfolio, safeStorage } from '@/context/PortfolioContext';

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
  const { lang, t, activeCvUrl, showToast } = usePortfolio();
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

    // Anti-spam Honeypot check
    if (gotcha) {
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setGotcha('');
      return;
    }

    // Persistent client-side rate limit (60s cooldown)
    const now = Date.now();
    const storedCooldown = Number(safeStorage.get(COOLDOWN_KEY)) || 0;
    const effectiveLastSubmit = Math.max(lastSubmitRef.current, storedCooldown);
    if (
      effectiveLastSubmit > 0 &&
      now - effectiveLastSubmit < COOLDOWN_MS &&
      now >= effectiveLastSubmit
    ) {
      const waitMsg =
        lang === 'en'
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
    <>
      {/* CONTACT SECTION */}
      <section className="section contact-section" id="contact">
        <div className="container">
          {/* Section Header */}
          <div className="section-header reveal">
            <span className="section-tag">
              <i className="fa-regular fa-paper-plane"></i> <span>{t.contactTag}</span>
            </span>
            <h2 className="section-title">
              <span>{t.contactTitlePre}</span>
              <span className="gradient-text">{t.contactTitleGrad}</span>
            </h2>
            <p className="section-subtitle">{t.contactSubtitle}</p>
          </div>

          <div className="contact-grid">
            {/* Contact Info Cards & Social Hub */}
            <div className="contact-info-panel reveal-left">
              <div className="contact-card glass-panel">
                <div className="contact-card-icon gh-color">
                  <i className="fa-brands fa-github"></i>
                </div>
                <div className="contact-card-content">
                  <span className="contact-label">GitHub</span>
                  <a
                    href="https://github.com/efefevziturkel"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-value"
                    id="contact-gh-link"
                  >
                    github.com/efefevziturkel
                  </a>
                </div>
                <i className="fa-solid fa-chevron-right contact-arrow"></i>
              </div>

              <div className="contact-card glass-panel">
                <div className="contact-card-icon li-color">
                  <i className="fa-brands fa-linkedin-in"></i>
                </div>
                <div className="contact-card-content">
                  <span className="contact-label">LinkedIn</span>
                  <a
                    href="https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-value"
                    id="contact-li-link"
                  >
                    linkedin.com/in/efe-fevzi-türkel
                  </a>
                </div>
                <i className="fa-solid fa-chevron-right contact-arrow"></i>
              </div>

              <div className="contact-card glass-panel">
                <div className="contact-card-icon mail-color">
                  <i className="fa-regular fa-envelope"></i>
                </div>
                <div className="contact-card-content">
                  <span className="contact-label">{t.contactLabelEmail}</span>
                  <a
                    href="mailto:efefturkel@gmail.com"
                    className="contact-value"
                    id="contact-mail-link"
                  >
                    efefturkel@gmail.com
                  </a>
                </div>
                <i className="fa-solid fa-chevron-right contact-arrow"></i>
              </div>
            </div>

            {/* Interactive Contact Form */}
            <div className="contact-form-panel glass-panel reveal-right">
              <h3 className="form-title">
                <i className="fa-regular fa-paper-plane text-glow"></i> <span>{t.formTitle}</span>
              </h3>
              <p className="form-desc">{t.formDesc}</p>

              <form
                id="contact-form"
                action={FORMSPREE_ENDPOINT}
                method="POST"
                noValidate
                onSubmit={handleSubmit}
              >
                {/* Anti-Spam Honeypot Field (Formspree) */}
                <input
                  type="text"
                  name="_gotcha"
                  value={gotcha}
                  onChange={(e) => setGotcha(e.target.value)}
                  style={{ display: 'none' }}
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div className="form-group">
                  <label htmlFor="form-name">
                    <span>{t.formLabelName}</span> <span className="required-star">*</span>
                  </label>
                  <div className="input-wrapper">
                    <i className="fa-regular fa-user input-icon"></i>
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
                      style={errors.name ? { borderColor: '#ff4757' } : undefined}
                      required
                    />
                  </div>
                  <span className={`input-error-msg ${errors.name ? 'show' : ''}`} id="name-error">
                    {t.formErrorName}
                  </span>
                </div>

                <div className="form-group">
                  <label htmlFor="form-email">
                    <span>{t.formLabelEmail}</span> <span className="required-star">*</span>
                  </label>
                  <div className="input-wrapper">
                    <i className="fa-regular fa-envelope input-icon"></i>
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
                      style={errors.email ? { borderColor: '#ff4757' } : undefined}
                      required
                    />
                  </div>
                  <span
                    className={`input-error-msg ${errors.email ? 'show' : ''}`}
                    id="email-error"
                  >
                    {t.formErrorEmail}
                  </span>
                </div>

                <div className="form-group">
                  <label htmlFor="form-subject">
                    <span>{t.formLabelSubject}</span> <span className="required-star">*</span>
                  </label>
                  <div className="input-wrapper">
                    <i className="fa-regular fa-bookmark input-icon"></i>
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
                      style={errors.subject ? { borderColor: '#ff4757' } : undefined}
                      required
                    />
                  </div>
                  <span
                    className={`input-error-msg ${errors.subject ? 'show' : ''}`}
                    id="subject-error"
                  >
                    {t.formErrorSubject}
                  </span>
                </div>

                <div className="form-group">
                  <label htmlFor="form-message">
                    <span>{t.formLabelMessage}</span> <span className="required-star">*</span>
                  </label>
                  <div className="input-wrapper textarea-wrapper">
                    <i className="fa-regular fa-comment-dots input-icon"></i>
                    <textarea
                      id="form-message"
                      name="message"
                      rows={4}
                      minLength={10}
                      maxLength={2000}
                      autoComplete="off"
                      placeholder={t.formPlaceholderMessage}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      style={errors.message ? { borderColor: '#ff4757' } : undefined}
                      required
                    ></textarea>
                  </div>
                  <span
                    className={`input-error-msg ${errors.message ? 'show' : ''}`}
                    id="message-error"
                  >
                    {t.formErrorMessage}
                  </span>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary-glow btn-full"
                  id="submit-btn"
                  disabled={isSubmitting}
                >
                  {!isSubmitting && <i className="fa-solid fa-paper-plane"></i>}
                  <span id="btn-text">
                    {isSubmitting ? (
                      <>
                        <i className="fa-solid fa-spinner fa-spin"></i> {t.formSending}
                      </>
                    ) : (
                      t.formBtnSubmit
                    )}
                  </span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container footer-container">
          <div className="footer-top">
            <div className="footer-brand">
              <a href="#hero" className="brand-logo">
                <span className="logo-bracket">[</span>
                <span className="logo-name">Efe</span>
                <span className="logo-dot">.</span>
                <span className="logo-suffix">data</span>
                <span className="logo-bracket">]</span>
              </a>
              <p className="footer-tagline">{t.footerTagline}</p>
            </div>

            <div className="footer-links-group">
              <a href="#hero">{t.navHome}</a>
              <a href="#about">{t.navAbout}</a>
              <a href="#skills">{t.navSkills}</a>
              <a href="#experience">{t.navExperience}</a>
              <a href="#projects">{t.navProjects}</a>
              <a
                href={activeCvUrl}
                target="_blank"
                rel="noopener noreferrer"
                id="footer-cv-btn"
                data-cv-action="view"
              >
                {t.navCvBtn}
              </a>
              <a href="#contact">{t.navContact}</a>
            </div>

            <div className="footer-socials">
              <a
                href="https://github.com/efefevziturkel"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
              >
                <i className="fa-brands fa-github"></i>
              </a>
              <a
                href="https://www.linkedin.com/in/efe-fevzi-t%C3%BCrkel"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                <i className="fa-brands fa-linkedin-in"></i>
              </a>
              <a href="mailto:efefturkel@gmail.com" aria-label="E-Posta">
                <i className="fa-regular fa-envelope"></i>
              </a>
            </div>
          </div>

          <div className="footer-bottom">
            <p>
              © <span id="current-year">2026</span> <span>{t.footerCopy}</span>
            </p>
            <p className="footer-subtext">{t.footerSubtext}</p>
          </div>
        </div>
      </footer>
    </>
  );
}
