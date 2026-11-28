// client/src/contexts/LanguageContext.tsx

import { createContext, useState, useContext, ReactNode, useEffect } from 'react'; // Added useEffect
import type { LanguageKey } from '../lib/translations';

interface LanguageContextType {
  language: LanguageKey;
  setLanguage: (language: LanguageKey) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<LanguageKey>('en');

  // --- NEW LOGGING: Confirm internal state of LanguageProvider ---
  useEffect(() => {
    console.log("LANGUAGE_PROVIDER_INTERNAL_STATE: Current language:", language);
  }, [language]); // This useEffect will log whenever the internal 'language' state changes

  const setLanguageAndLog = (lang: LanguageKey) => {
    console.log("LANGUAGE_CONTEXT: Attempting to set language to:", lang);
    setLanguage(lang);
    // Note: The console.log right after setLanguage(lang) won't show the *new* state immediately
    // because setState is asynchronous. The useEffect above handles logging the actual new state after re-render.
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: setLanguageAndLog }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}