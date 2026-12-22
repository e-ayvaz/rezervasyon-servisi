import { useId } from 'react';
import type { ReactNode } from 'react';

type FieldProps = { id: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined; className: string };

/** Bütün form alanlarının ortak metinleri. Hata varsa ipucunun yerine o gösterilir. */
export type FieldTexts = { label: string; hint?: string | undefined; error?: string | undefined };

type Props = FieldTexts & { children: (fieldProps: FieldProps) => ReactNode };

/** Etiket, ipucu ve hatayı form alanına erişilebilir biçimde bağlar. */
export function FormField({ label, hint, error, children }: Props) {
  const id = useId();
  const description = error ?? hint;
  return (
    <div>
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': description ? `${id}-description` : undefined,
        className:
          'mt-1.5 h-12 w-full rounded-md border border-field bg-white px-3 text-lg tabular-nums outline-primary focus-visible:outline-3 aria-invalid:border-2 aria-invalid:border-danger',
      })}
      {description && (
        <p id={`${id}-description`} className={`mt-1.5 text-sm ${error ? 'font-semibold text-danger' : 'text-muted'}`}>
          {description}
        </p>
      )}
    </div>
  );
}
