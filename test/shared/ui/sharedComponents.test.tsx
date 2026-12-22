import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { Button } from '../../../src/shared/ui/Button.tsx';
import { ErrorBoundary } from '../../../src/shared/ui/ErrorBoundary.tsx';
import { ErrorMessage } from '../../../src/shared/ui/ErrorMessage.tsx';
import { LocaleProvider, useLocale } from '../../../src/shared/ui/LocaleProvider.tsx';
import { LocaleSwitch } from '../../../src/shared/ui/LocaleSwitch.tsx';
import { RadioGroup } from '../../../src/shared/ui/RadioGroup.tsx';
import { Select } from '../../../src/shared/ui/Select.tsx';
import { SelectField } from '../../../src/shared/ui/SelectField.tsx';
import { TextField, TextFieldWithUnit } from '../../../src/shared/ui/TextField.tsx';

const noop = () => {};
const units = [{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }] as const;

const components = {
  Button: <Button type="submit">Save</Button>,
  'Button, kapalı': <Button disabled>Save</Button>,
  ErrorMessage: <ErrorMessage>Something failed</ErrorMessage>,
  LocaleSwitch: <LocaleSwitch locale="en" onChange={noop} />,
  RadioGroup: <RadioGroup label="Unit" value="kg" options={units} onChange={noop} />,
  'Select, gruplu': <Select aria-label="Unit" value="kg" options={[units[0], { label: 'Other', options: [units[1]] }]} onChange={noop} />,
  SelectField: <SelectField label="Unit" value="kg" options={units} onChange={noop} />,
  'TextField, ipuçlu': <TextField label="Name" hint="As on the ticket" value="Ada" onChange={noop} />,
  'TextField, hatalı': <TextField label="Name" hint="As on the ticket" error="Required" value="" onChange={noop} />,
  TextFieldWithUnit: <TextFieldWithUnit label="Weight" value="5" onChange={noop} unit="kg" units={units} unitLabel="Weight unit" onUnitChange={noop} />,
};
for (const [name, component] of Object.entries(components)) {
  test(`snapshot: ${name}`, () => {
    expect(render(component).container.firstChild).toMatchSnapshot();
  });
}

test('Button: tıklanınca çalışır, kapalıyken çalışmaz', async () => {
  const onClick = vi.fn();
  const { rerender } = render(<Button onClick={onClick}>Save</Button>);
  await userEvent.click(screen.getByRole('button'));
  rerender(<Button onClick={onClick} disabled>Save</Button>);
  await userEvent.click(screen.getByRole('button'));
  expect(onClick).toHaveBeenCalledTimes(1);
});

test('TextField: yazılanı bildirir; hata varsa ipucunun yerine o okunur', async () => {
  const onChange = vi.fn();
  const { rerender } = render(<TextField label="Name" hint="As on the ticket" value="" onChange={onChange} />);
  const input = screen.getByLabelText('Name');
  await userEvent.type(input, 'A');
  expect(onChange).toHaveBeenCalledWith('A');
  const description = () => document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent;
  expect([input.getAttribute('aria-invalid'), description()]).toEqual(['false', 'As on the ticket']);
  rerender(<TextField label="Name" hint="As on the ticket" error="Required" value="" onChange={onChange} />);
  expect([input.getAttribute('aria-invalid'), description()]).toEqual(['true', 'Required']);
});

test('TextFieldWithUnit: değer ve birim ayrı bildirilir', async () => {
  const onChange = vi.fn();
  const onUnitChange = vi.fn();
  render(<TextFieldWithUnit label="Weight" value="" onChange={onChange} unit="kg" units={units} unitLabel="Weight unit" onUnitChange={onUnitChange} />);
  await userEvent.type(screen.getByLabelText('Weight'), '7');
  await userEvent.selectOptions(screen.getByLabelText('Weight unit'), 'lb');
  expect([onChange.mock.calls, onUnitChange.mock.calls]).toEqual([[['7']], [['lb']]]);
});

test('RadioGroup ve SelectField: seçilen değeri bildirir', async () => {
  const onRadio = vi.fn();
  const onSelect = vi.fn();
  render(
    <>
      <RadioGroup label="Unit" value="kg" options={units} onChange={onRadio} />
      <SelectField label="List" value="kg" options={units} onChange={onSelect} />
    </>,
  );
  expect(screen.getByRole<HTMLInputElement>('radio', { name: 'kg' }).checked).toBe(true);
  await userEvent.click(screen.getByRole('radio', { name: 'lb' }));
  await userEvent.selectOptions(screen.getByLabelText('List'), 'lb');
  expect([onRadio.mock.calls, onSelect.mock.calls]).toEqual([[['lb']], [['lb']]]);
});

test('ErrorBoundary: çöken ekranın yerine yedeği gösterir', () => {
  vi.spyOn(console, 'error').mockImplementation(noop);
  const Broken = () => {
    throw new Error('broken');
  };
  render(<ErrorBoundary fallback={<p>Reload</p>}><Broken /></ErrorBoundary>);
  expect(screen.getByText('Reload')).toBeTruthy();
});

test('Dil: İngilizce açılır, seçim saklanır ve yeniden açılınca korunur', async () => {
  const Page = () => {
    const { locale, setLocale } = useLocale();
    return <LocaleSwitch locale={locale} onChange={setLocale} />;
  };
  const isPressed = (name: string) => screen.getByRole('button', { name }).getAttribute('aria-pressed');
  const first = render(<LocaleProvider><Page /></LocaleProvider>);
  expect(isPressed('English')).toBe('true');
  await userEvent.click(screen.getByRole('button', { name: 'Türkçe' }));
  expect(document.documentElement.lang).toBe('tr');
  first.unmount();
  render(<LocaleProvider><Page /></LocaleProvider>);
  expect(isPressed('Türkçe')).toBe('true');
});
