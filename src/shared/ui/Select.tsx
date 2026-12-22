import type { ComponentProps } from 'react';

export type SelectOption<Value extends string = string> = { value: Value; label: string };
export type SelectGroup<Value extends string = string> = { label: string; options: readonly SelectOption<Value>[] };

type Props<Value extends string> = Omit<ComponentProps<'select'>, 'value' | 'onChange' | 'children'> & {
  value: Value;
  /** Düz seçenekler, başlıklı gruplar veya ikisi birlikte. */
  options: readonly (SelectOption<Value> | SelectGroup<Value>)[];
  onChange: (value: Value) => void;
};

export function Select<Value extends string>({ options, onChange, ...props }: Props<Value>) {
  return (
    <select {...props} onChange={(event) => onChange(event.target.value as Value)}>
      {options.map((item) =>
        'options' in item ? (
          <optgroup key={item.label} label={item.label}>
            {item.options.map(toOption)}
          </optgroup>
        ) : (
          toOption(item)
        ),
      )}
    </select>
  );
}

const toOption = ({ value, label }: SelectOption) => (
  <option key={value} value={value}>
    {label}
  </option>
);
