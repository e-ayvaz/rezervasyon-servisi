import type { ComponentProps } from 'react';
import { FormField } from './FormField.tsx';
import type { FieldTexts } from './FormField.tsx';
import { Select } from './Select.tsx';
import type { SelectOption } from './Select.tsx';

type InputProps = Pick<ComponentProps<'input'>, 'type' | 'inputMode' | 'autoComplete' | 'placeholder' | 'maxLength'>;
type Props = FieldTexts & InputProps & { value: string; onChange: (value: string) => void };

/** Etiketli metin, tutar veya tarih kutusu; türünü `type` ve `inputMode` belirler. */
export function TextField({ label, hint, error, onChange, ...input }: Props) {
  return (
    <FormField label={label} hint={hint} error={error}>
      {(field) => <input {...field} {...input} onChange={(event) => onChange(event.target.value)} />}
    </FormField>
  );
}

type UnitProps<Unit extends string> = Props & {
  unit: Unit;
  units: readonly SelectOption<Unit>[];
  /** Birim listesinin görünür etiketi yoktur; ekran okuyucu bu metni okur. */
  unitLabel: string;
  onUnitChange: (unit: Unit) => void;
};

/** Yanında birim seçimi olan kutu: tutar/yüzde, kg/lb gibi. */
export function TextFieldWithUnit<Unit extends string>({ label, hint, error, onChange, unit, units, unitLabel, onUnitChange, ...input }: UnitProps<Unit>) {
  return (
    <FormField label={label} hint={hint} error={error}>
      {(field) => (
        <div className="flex gap-2">
          <input {...field} {...input} onChange={(event) => onChange(event.target.value)} />
          <Select className={`${field.className} max-w-28 pr-8`} aria-label={unitLabel} value={unit} options={units} onChange={onUnitChange} />
        </div>
      )}
    </FormField>
  );
}
