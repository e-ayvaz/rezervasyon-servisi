import { LOCALES } from '../core/locale.ts';
import type { Locale } from '../core/locale.ts';

const NAMES: Record<Locale, string> = { en: 'English', tr: 'Türkçe' };

/** Her dil kendi adıyla yazılır; o an seçili dili bilmeyen de kendi dilini bulur. */
export function LocaleSwitch({ locale, onChange }: { locale: Locale; onChange: (locale: Locale) => void }) {
  return (
    <div className="flex justify-end gap-1">
      {LOCALES.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-pressed={option === locale}
          onClick={() => onChange(option)}
          className="h-11 rounded-md px-3 text-muted outline-primary hover:text-ink focus-visible:outline-3 aria-pressed:font-bold aria-pressed:text-ink aria-pressed:underline aria-pressed:decoration-2 aria-pressed:underline-offset-6"
        >
          {NAMES[option]}
        </button>
      ))}
    </div>
  );
}
