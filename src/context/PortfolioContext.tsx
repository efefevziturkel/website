'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations, CV_PDF_MAP, Language } from '@/data/translations';

export type Theme = 'dark' | 'light';
export type ToastType = 'success' | 'warning' | 'info' | 'error';

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
  visible: boolean;
}

interface PortfolioContextValue {
  lang: Language;
  theme: Theme;
  t: (typeof translations)[Language];
  setLanguage: (newLang: Language, notify?: boolean) => void;
  toggleLanguage: () => void;
  toggleTheme: () => void;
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
  const [theme, setThemeState] = useState<Theme>('dark');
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
    const storedTheme = safeStorage.get('efe_theme');
    const initialTheme: Theme = storedTheme === 'light' ? 'light' : 'dark';
    setThemeState(initialTheme);
    document.documentElement.setAttribute('data-theme', initialTheme);

    const storedLang = safeStorage.get('efe_lang');
    const initialLang: Language = storedLang === 'en' ? 'en' : 'tr';
    setLangState(initialLang);
    document.documentElement.setAttribute('lang', initialLang);
    document.documentElement.setAttribute('data-fx-lang', initialLang);
    document.documentElement.classList.add('fx-on');

    const isMobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
    if (isMobile) {
      document.documentElement.classList.add('is-mobile');
    }

    const dict = translations[initialLang];
    if (dict?.pageTitle) {
      document.title = dict.pageTitle;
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
        document.documentElement.setAttribute('data-fx-lang', newLang);
        if (dict?.pageTitle) {
          document.title = dict.pageTitle;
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

  const toggleTheme = useCallback(() => {
    const newTheme: Theme = theme === 'dark' ? 'light' : 'dark';
    setThemeState(newTheme);
    safeStorage.set('efe_theme', newTheme);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', newTheme);
    }
    const dict = translations[lang];
    const themeToast =
      newTheme === 'dark'
        ? dict?.toastThemeDark || 'Karanlık tema etkinleştirildi 🌙'
        : dict?.toastThemeLight || 'Aydınlık tema etkinleştirildi ☀️';
    showToast(themeToast, 'info');
  }, [theme, lang, showToast]);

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
        theme,
        t: translations[lang],
        setLanguage,
        toggleLanguage,
        toggleTheme,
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
