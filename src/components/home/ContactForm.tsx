'use client';

import React, { useRef, useState } from 'react';
import { safeStorage, usePortfolio } from '@/context/PortfolioContext';

// Same endpoint, limits and cooldown key as the form on the main page
const ENDPOINT = 'https://formspree.io/f/maeelbre';
const COOLDOWN_MS = 60000;
const COOLDOWN_KEY = 'efe_form_cooldown';

const FIELDS = ['name', 'email', 'subject', 'message'] as const;
type Field = (typeof FIELDS)[number];
type Values = Record<Field, string>;

const EMPTY: Values = { name: '', email: '', subject: '', message: '' };
const LIMITS: Record<Field, readonly [number, number]> = {
  name: [2, 100],
  email: [5, 120],
  subject: [2, 150],
  message: [10, 2000],
};

const clean = (field: Field, value: string) =>
  field === 'message'
    ? value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/g, '').trim()
    : value.replace(/[\x00-\x1F\x7F]+/g, ' ').trim();

const isValid = (field: Field, value: string) =>
  value.length >= LIMITS[field][0] &&
  value.length <= LIMITS[field][1] &&
  (field !== 'email' || /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value));

export function ContactForm() {
  const { lang, t } = usePortfolio();
  const [values, setValues] = useState<Values>(EMPTY);
  const [invalid, setInvalid] = useState<readonly Field[]>([]);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed' | 'wait'>('idle');
  const formRef = useRef<HTMLFormElement | null>(null);
  const trapRef = useRef<HTMLInputElement | null>(null);

  const text: Record<Field, { label: string; placeholder: string; error: string }> = {
    name: { label: t.formLabelName, placeholder: t.formPlaceholderName, error: t.formErrorName },
    email: { label: t.formLabelEmail, placeholder: t.formPlaceholderEmail, error: t.formErrorEmail },
    subject: { label: t.formLabelSubject, placeholder: t.formPlaceholderSubject, error: t.formErrorSubject },
    message: { label: t.formLabelMessage, placeholder: t.formPlaceholderMessage, error: t.formErrorMessage },
  };
  const note = {
    idle: '',
    sending: '',
    sent: t.formSuccess,
    failed: t.formErrorGeneral,
    wait: lang === 'tr' ? 'Yeni bir mesaj için lütfen 1 dakika bekleyiniz.' : 'Please wait a minute before sending another message.',
  }[status];

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    if (trapRef.current?.value) return; // bots fill the hidden field

    const data = Object.fromEntries(FIELDS.map((f) => [f, clean(f, values[f])])) as Values;
    const wrong = FIELDS.filter((f) => !isValid(f, data[f]));
    setInvalid(wrong);
    if (wrong.length) {
      setStatus('idle');
      formRef.current?.querySelector<HTMLElement>(`[name="${wrong[0]}"]`)?.focus();
      return;
    }

    const since = Date.now() - (Number(safeStorage.get(COOLDOWN_KEY)) || 0);
    if (since >= 0 && since < COOLDOWN_MS) {
      setStatus('wait');
      return;
    }

    const body = new FormData();
    FIELDS.forEach((f) => body.append(f, data[f]));
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    setStatus('sending');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        body,
        mode: 'cors',
        credentials: 'omit',
        referrerPolicy: 'strict-origin-when-cross-origin',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      if (!res.ok) throw new Error('Form submission failed');
      safeStorage.set(COOLDOWN_KEY, String(Date.now()));
      setValues(EMPTY);
      setStatus('sent');
    } catch {
      setStatus('failed');
    } finally {
      window.clearTimeout(timeout);
    }
  };

  return (
    <form className="tsl-card tsl-form" ref={formRef} action={ENDPOINT} method="POST" noValidate onSubmit={onSubmit}>
      <input ref={trapRef} type="text" name="_gotcha" tabIndex={-1} autoComplete="off" hidden />
      {FIELDS.map((field) => {
        const bad = invalid.includes(field);
        const props = {
          id: `tsl-${field}`,
          name: field,
          value: values[field],
          placeholder: text[field].placeholder,
          maxLength: LIMITS[field][1],
          required: true,
          'aria-invalid': bad,
          'aria-describedby': bad ? `tsl-${field}-hata` : undefined,
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            const { value } = e.target;
            setValues((v) => ({ ...v, [field]: value }));
            if (bad && isValid(field, clean(field, value))) setInvalid((list) => list.filter((f) => f !== field));
          },
        };
        return (
          <div key={field} className={`tsl-field tsl-field--${field}`}>
            <label htmlFor={props.id}>{text[field].label}</label>
            {field === 'message' ? (
              <textarea {...props} rows={4} />
            ) : (
              <input
                {...props}
                type={field === 'email' ? 'email' : 'text'}
                autoComplete={field === 'subject' ? 'off' : field}
              />
            )}
            {bad && (
              <p className="tsl-field-error" id={`tsl-${field}-hata`}>
                {text[field].error}
              </p>
            )}
          </div>
        );
      })}
      <button type="submit" className="tsl-cta" disabled={status === 'sending'}>
        {status === 'sending' ? t.formSending : t.formBtnSubmit}
      </button>
      <p className={`tsl-form-note ${status === 'sent' ? 'is-ok' : ''}`} role="status">
        {note}
      </p>
    </form>
  );
}
