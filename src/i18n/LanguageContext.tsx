import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AppLocale } from '../types/tarot';
import { TRANSLATIONS, type TranslationDict } from './translations';

const LOCALE_STORAGE_KEY = 'huyen-an-locale';

interface LanguageContextValue {
  locale: AppLocale;
  setLocale: (next: AppLocale) => void;
  t: TranslationDict;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function getInitialLocale(): AppLocale {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'en' || saved === 'vi') return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return 'vi';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<AppLocale>(getInitialLocale);

  const setLocale = useCallback((next: AppLocale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = TRANSLATIONS[locale].docTitle;
  }, [locale]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      t: TRANSLATIONS[locale],
    }),
    [locale, setLocale]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}

export const LanguageToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { locale, setLocale } = useLanguage();

  return (
    <div
      className={`inline-flex items-center gap-1.5 text-xs font-medium shrink-0 ${className}`}
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLocale('vi')}
        aria-pressed={locale === 'vi'}
        className={`pb-0.5 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border-b ${
          locale === 'vi'
            ? 'text-[#E7CB8E] border-[#D4AF6A]'
            : 'text-[#AEA596] border-transparent hover:text-[#F5F0E6]'
        }`}
      >
        VI
      </button>
      <span className="text-[#6D665B] select-none" aria-hidden="true">
        |
      </span>
      <button
        type="button"
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        className={`pb-0.5 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border-b ${
          locale === 'en'
            ? 'text-[#E7CB8E] border-[#D4AF6A]'
            : 'text-[#AEA596] border-transparent hover:text-[#F5F0E6]'
        }`}
      >
        EN
      </button>
    </div>
  );
};
