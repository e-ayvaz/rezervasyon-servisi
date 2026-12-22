import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { DEFAULT_LOCALE, toLocale } from '../core/locale.ts';
import type { Locale } from '../core/locale.ts';

const STORAGE_KEY = 'locale';
const LocaleContext = createContext<{ locale: Locale; setLocale: (locale: Locale) => void }>({ locale: DEFAULT_LOCALE, setLocale: () => {} });

export const useLocale = () => useContext(LocaleContext);

function readStoredLocale(): Locale {
  try {
    return toLocale(localStorage.getItem(STORAGE_KEY));
  } catch {
    // Tarayıcı depolamayı kapatmış olabilir; tercih yalnız bu sayfa açıkken geçerli olur.
    return DEFAULT_LOCALE;
  }
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState(readStoredLocale);
  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Yukarıdaki durum.
    }
  }, [locale]);
  return <LocaleContext value={{ locale, setLocale }}>{children}</LocaleContext>;
}
