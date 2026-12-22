import { useId } from 'react';
import type { SelectOption } from './Select.tsx';

type Props<Value extends string> = {
  label: string;
  value: Value;
  options: readonly SelectOption<Value>[];
  onChange: (value: Value) => void;
};

/** Yan yana düğme görünümlü tek seçim. İki, üç kısa seçenek içindir; fazlası için SelectField kullanın. */
export function RadioGroup<Value extends string>({ label, value, options, onChange }: Props<Value>) {
  const name = useId();
  return (
    <fieldset>
      <legend className="font-semibold">{label}</legend>
      <div className="mt-1.5 grid auto-cols-fr grid-flow-col gap-3">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex h-12 cursor-pointer items-center gap-2.5 rounded-md border border-field bg-white px-3 text-lg outline-primary hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:font-semibold has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2"
          >
            <input
              type="radio"
              name={name}
              className="size-4 appearance-none rounded-full border-2 border-muted outline-none checked:border-5 checked:border-white"
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
