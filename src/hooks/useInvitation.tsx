import { createContext, useContext, useState, useEffect, useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { weddingConfig as config } from '../config/weddingConfig';
import type { Language, Localized } from '../config/weddingConfig';
import { en } from '../locales/en';
import { gu } from '../locales/gu';
import type { Translations } from '../locales/en';
interface Context {
  language: Language;
  setLanguage: (l: Language) => void;
  t: Translations;
  text: (value: Localized) => string;
  toast: (message: string) => void;
}
const InvitationContext = createContext<Context | null>(null);
export function InvitationProvider({ children }: { children: ReactNode }) {
  const [language, updateLanguage] = useState<Language>(() => {
    try {
      const l = localStorage.getItem('kankotri-language');
      return l === 'gu' || l === 'en' ? l : config.defaultLanguage;
    } catch {
      return config.defaultLanguage;
    }
  });
  const [notice, setNotice] = useState('');
  const languageScroll = useRef<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    const position = languageScroll.current;
    if (position) {
      // Apply the language's layout before restoring the guest's position.
      document.body.getBoundingClientRect();
      window.scrollTo({ left: position.x, top: position.y, behavior: 'instant' });
      languageScroll.current = null;
    }
  }, [language]);
  const setLanguage = (l: Language) => {
    languageScroll.current = { x: window.scrollX, y: window.scrollY };
    updateLanguage(l);
    try {
      localStorage.setItem('kankotri-language', l);
    } catch {
      /* Storage is optional. */
    }
  };
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = config.sharing.title[language];
  }, [language]);
  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(timeout);
  }, [notice]);
  return (
    <InvitationContext.Provider
      value={{
        language,
        setLanguage,
        t: language === 'gu' ? gu : en,
        text: (v) => v[language],
        toast: setNotice,
      }}
    >
      {children}
      <div role="status" aria-live="polite" className={`toast ${notice ? 'visible' : ''}`}>
        {notice}
      </div>
    </InvitationContext.Provider>
  );
}
export function useInvitation() {
  const value = useContext(InvitationContext);
  if (!value) throw new Error('Missing invitation provider');
  return value;
}
