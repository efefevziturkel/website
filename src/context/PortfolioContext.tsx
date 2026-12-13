'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations, CV_PDF_MAP, Language } from '@/data/translations';
import { SEO_TITLE } from '@/data/seo';

export type ToastType = 'success' | 'warning' | 'info' | 'error';

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
  visible: boolean;
}

interface PortfolioContextValue {
  lang: Language;
  t: (typeof translations)[Language];
  setLanguage: (newLang: Language, notify?: boolean) => void;
  toggleLanguage: () => void;
  activeCvUrl: string;
  activeCvDownloadName: string;
  activeProjectId: string | null;
  openProjectModal: (id: string) => void;
  closeProjectModal: () => void;
  isCvModalOpen: boolean;
  openCvModal: () => void;
  closeCvModal: () => void;
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastType) => void;
}

const STUDIO_PAGE_TITLES: Record<Language, string> = {
  tr: SEO_TITLE,
  en: 'Efe Fevzi Türkel | Data Scientist & Full-Stack Developer',
};

/** Alt sayfaların (projeler, hakkımda) kendi başlığı var; yalnızca ana sayfanınki değişir. */
function isHomePage(): boolean {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  return window.location.pathname.replace(base, '').replace(/\/+$/, '') === '';
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const safeStorage = {
  get(key: string): string | null {
    try {
      return typeof window !== 'undefined' && window.localStorage
        ? window.localStorage.getItem(key)
        : null;
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, String(value));
      }
    } catch {
      // Ignore storage restrictions in private/sandboxed browsing
    }
  },
};

export function isSafePdfUrl(url: string): boolean {
  return typeof url === 'string' && /^assets\/[A-Za-z0-9_.-]+\.pdf$/.test(url);
}

export function isSafeAssetImageUrl(url: string): boolean {
  return typeof url === 'string' && /^assets\/[A-Za-z0-9_.-]+\.(png|jpg|jpeg|webp|svg)$/.test(url);
}

export function isSafeRepoUrl(url: string): boolean {
  return typeof url === 'string' && /^https:\/\/github\.com\/efefevziturkel\/[A-Za-z0-9_.-]+$/.test(url);
}

export function getSafeTranslation(dict: Record<string, unknown>, key: string): string | undefined {
  if (!dict || typeof key !== 'string') return undefined;
  if (!Object.prototype.hasOwnProperty.call(dict, key)) return undefined;
  const val = dict[key];
  return typeof val === 'string' ? val : undefined;
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('tr');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isCvModalOpen, setIsCvModalOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const safeType: ToastType = ['success', 'warning', 'info', 'error'].includes(type) ? type : 'info';
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message: String(message), type: safeType, visible: false }]);

    setTimeout(() => {
      setToasts((prev) => prev.map((item) => (item.id === id ? { ...item, visible: true } : item)));
    }, 15);

    setTimeout(() => {
      setToasts((prev) => prev.map((item) => (item.id === id ? { ...item, visible: false } : item)));
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 300);
    }, 4000);
  }, []);

  useEffect(() => {
    const storedLang = safeStorage.get('efe_lang');
    const initialLang: Language = storedLang === 'en' ? 'en' : 'tr';
    setLangState(initialLang);
    document.documentElement.setAttribute('lang', initialLang);

    if (isHomePage()) {
      document.title = STUDIO_PAGE_TITLES[initialLang];
    }
  }, []);

  const setLanguage = useCallback(
    (newLang: Language, notify = false) => {
      if (newLang !== 'tr' && newLang !== 'en') return;
      const dict = translations[newLang];
      setLangState(newLang);
      safeStorage.set('efe_lang', newLang);
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('lang', newLang);
        if (isHomePage()) {
          document.title = STUDIO_PAGE_TITLES[newLang];
        }
      }
      if (notify) {
        showToast(dict.toastLangChanged || 'Language changed', 'info');
      }
    },
    [showToast]
  );

  const toggleLanguage = useCallback(() => {
    setLanguage(lang === 'tr' ? 'en' : 'tr', true);
  }, [lang, setLanguage]);

  const openProjectModal = useCallback((id: string) => {
    setActiveProjectId(String(id));
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }, []);

  const closeProjectModal = useCallback(() => {
    setActiveProjectId(null);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }, []);

  const openCvModal = useCallback(() => {
    setIsCvModalOpen(true);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }, []);

  const closeCvModal = useCallback(() => {
    setIsCvModalOpen(false);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeProjectModal();
        closeCvModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeProjectModal, closeCvModal]);

  const rawPdf = lang === 'en' ? CV_PDF_MAP.en : CV_PDF_MAP.tr;
  const activeCvUrl = isSafePdfUrl(rawPdf) ? rawPdf : 'assets/Efe_Fevzi_Turkel_CV_TR.pdf';
  const activeCvDownloadName =
    lang === 'en' ? 'Efe_Fevzi_Turkel_CV_EN.pdf' : 'Efe_Fevzi_Turkel_CV_TR.pdf';

  return (
    <PortfolioContext.Provider
      value={{
        lang,
        t: translations[lang],
        setLanguage,
        toggleLanguage,
        activeCvUrl,
        activeCvDownloadName,
        activeProjectId,
        openProjectModal,
        closeProjectModal,
        isCvModalOpen,
        openCvModal,
        closeCvModal,
        toasts,
        showToast,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return ctx;
}
