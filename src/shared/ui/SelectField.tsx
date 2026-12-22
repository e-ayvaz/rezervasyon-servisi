import { FormField } from './FormField.tsx';
import type { FieldTexts } from './FormField.tsx';
import { Select } from './Select.tsx';
import type { SelectGroup, SelectOption } from './Select.tsx';

type Props<Value extends string> = FieldTexts & {
  value: Value;
  options: readonly (SelectOption<Value> | SelectGroup<Value>)[];
  onChange: (value: Value) => void;
};

/** Etiketli açılır liste. */
export function SelectField<Value extends string>({ value, options, onChange, ...texts }: Props<Value>) {
  return (
    <FormField {...texts}>
      {(field) => <Select {...field} className={`${field.className} pr-9`} value={value} options={options} onChange={onChange} />}
    </FormField>
  );
}
