import { useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Locale } from '../../../shared/core/locale.ts';
import { LocaleSwitch } from '../../../shared/ui/LocaleSwitch.tsx';
import { MESSAGES } from './messages.ts';
import { RefundResult } from './RefundResult.tsx';
import type { CalculatedRefund } from './useRefundPreview.ts';

type Props = { locale: Locale; onLocaleChange: (locale: Locale) => void; result: CalculatedRefund | null; children: ReactNode };

/** Solda başlık ve form, sağda sonuç. */
export function RefundLayout({ locale, onLocaleChange, result, children }: Props) {
  const messages = MESSAGES[locale];
  useEffect(() => {
    document.title = messages.title;
  }, [messages]);
  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(31rem,2fr)_3fr]">
      <div className="mx-auto w-full max-w-2xl px-5 pt-3 pb-8 sm:px-10 sm:pb-10 lg:px-8 xl:px-10">
        <LocaleSwitch locale={locale} onChange={onLocaleChange} />
        <h1 className="text-4xl leading-tight font-extrabold tracking-tight">{messages.title}</h1>
        <p className="mt-2 max-w-prose text-muted">
          {messages.intro}
        </p>
        {children}
      </div>
      <RefundResult result={result} locale={locale} />
    </main>
  );
}
