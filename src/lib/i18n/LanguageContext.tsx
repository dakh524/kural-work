'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { LanguageCode, translations, SUPPORTED_LANGUAGES, LanguageInfo } from './translations';

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (typeof translations)['en'];
  supportedLanguages: LanguageInfo[];
  currentLangInfo: LanguageInfo;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>('en'); // Default to English for universal judging, with instant Tamil and Hindi switching

  useEffect(() => {
    const saved = localStorage.getItem('kural_preferred_lang') as LanguageCode;
    if (saved && (translations as any)[saved]) {
      setLanguageState(saved);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = saved;
      }
    }
  }, []);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('kural_preferred_lang', lang);
      document.documentElement.lang = lang;
      // Dispatch custom event for any listeners
      window.dispatchEvent(new CustomEvent('kural:language-changed', { detail: { language: lang } }));
    }
  };

  const currentTranslations = (translations as any)[language] || translations.en;
  const currentLangInfo = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: currentTranslations,
        supportedLanguages: SUPPORTED_LANGUAGES,
        currentLangInfo,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
