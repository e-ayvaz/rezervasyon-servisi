import { useEffect } from 'react';
import { LocaleSwitch } from '../../../shared/ui/LocaleSwitch.tsx';
import { MESSAGES } from './messages.ts';
import { RefundForm } from './RefundForm.tsx';
import { RefundResult } from './RefundResult.tsx';
import { useRefundPreview } from './useRefundPreview.ts';

export function RefundPage() {
  const { result, changeLocale, ...form } = useRefundPreview();
  const messages = MESSAGES[form.locale];
  useEffect(() => {
    document.title = messages.title;
  }, [messages]);
  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(31rem,2fr)_3fr]">
      <div className="mx-auto w-full max-w-2xl px-5 pt-3 pb-8 sm:px-10 sm:pb-10 lg:px-8 xl:px-10">
        <LocaleSwitch locale={form.locale} onChange={changeLocale} />
        <h1 className="text-4xl leading-tight font-extrabold tracking-tight">{messages.title}</h1>
        <p className="mt-2 max-w-prose text-muted">
          {messages.intro}
        </p>
        <RefundForm {...form} />
      </div>
      <RefundResult result={result} locale={form.locale} />
    </main>
  );
}
