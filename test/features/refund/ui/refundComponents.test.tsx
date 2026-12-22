import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { PageCrash } from '../../../../src/features/refund/ui/PageCrash.tsx';
import { RefundForm } from '../../../../src/features/refund/ui/RefundForm.tsx';
import { RefundResult } from '../../../../src/features/refund/ui/RefundResult.tsx';
import { Runway } from '../../../../src/features/refund/ui/Runway.tsx';
import { TierTimeline } from '../../../../src/features/refund/ui/TierTimeline.tsx';
import type { RefundPreview } from '../../../../src/features/refund/refund.contract.ts';
import { departed, fullFare, onlyTaxes, options, promotional } from '../../../support/refundFixtures.ts';

const timeZone = 'Europe/Istanbul';
const formProps = {
  form: { fareType: 'promotional', price: '1200', taxMode: 'percent', tax: '20', currency: 'TRY', departureLocation: 'Istanbul', departureDate: '2027-03-10', departureTime: '10:00' },
  errors: {}, generalError: null, rejectedCount: 0, isPending: false, updateField: () => {}, calculate: async () => {}, locale: 'en', options,
} as const;

/** Pistin ışıkları tek tek değil, renk sırasıyla karşılaştırılır; yoksa snapshot okunamayacak kadar uzar. */
const lamps = (container: HTMLElement) =>
  [...container.querySelectorAll('[aria-hidden] > span')].map(({ className }) => (className.includes('bg-lamp-off') ? '-' : className.includes('bg-lamp-end') ? 'R' : 'W')).join('');
const withoutLamps = (container: HTMLElement) => {
  container.querySelectorAll('[aria-hidden] > span').forEach((lamp) => lamp.remove());
  return container.firstChild;
};

const components = {
  PageCrash: <PageCrash />,
  'RefundForm, dolu': <RefundForm {...formProps} />,
  'RefundForm, hatalı': <RefundForm {...formProps} errors={{ price: 'amount', departureTime: 'timeMissing' }} generalError="connection" />,
  'RefundResult, boş': <RefundResult result={null} locale="en" />,
  'RefundResult, kampanyalı': <RefundResult result={{ preview: promotional, timeZone }} locale="en" />,
  'RefundResult, tam ücretli': <RefundResult result={{ preview: fullFare, timeZone }} locale="en" />,
};
for (const [name, component] of Object.entries(components)) {
  test(`snapshot: ${name}`, () => {
    expect(withoutLamps(render(component).container)).toMatchSnapshot();
  });
}

test('snapshot: Runway ışıkları', () => {
  expect(lamps(render(<Runway farePercents={[80, 50, 0]} position={0.5} />).container)).toMatchSnapshot();
});

test('Runway: sonuç yokken bütün ışıklar sönük, geçilen ışıklar da söner', () => {
  expect(lamps(render(<Runway farePercents={[]} position={0} />).container)).toMatch(/^-+$/);
  const passed = (position: number) => lamps(render(<Runway farePercents={[80, 50, 0]} position={position} />).container).split('-').length - 1;
  expect([passed(0), passed(0.5) > 0, passed(0.9) > passed(0.5)]).toEqual([0, true, true]);
});

test('RefundForm: ilk hatalı alana odaklanır, beklerken düğme kapanır', () => {
  const { rerender } = render(<RefundForm {...formProps} />);
  rerender(<RefundForm {...formProps} errors={{ departureTime: 'timeMissing' }} rejectedCount={1} />);
  expect(document.activeElement).toBe(screen.getByLabelText('Departure time'));
  rerender(<RefundForm {...formProps} isPending />);
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Calculating' }).disabled).toBe(true);
});

// Metinler elle yazıldı.
const results: [name: string, preview: RefundPreview, texts: string[]][] = [
  ['kampanyalı', promotional, ['TRY 700.00', '50% of the fare before taxes', 'TRY 500.00', 'TRY 200.00', '7 March 2027 at 10:00', '5 days to departure.']],
  ['yalnız vergiler', onlyTaxes, ['0% of the fare before taxes', 'Less than 72 hours to departure, so only taxes are refunded.']],
  ['kalkıştan sonra', departed, ['The departure time has passed. Only taxes are refunded.']],
  ['tam ücretli', fullFare, ['TRY 1,200.00', 'Full fare tickets are refunded in full, including taxes.', 'Not time limited']],
];
for (const [name, preview, texts] of results) {
  test(`RefundResult: ${name}`, () => {
    const { container } = render(<RefundResult result={{ preview, timeZone }} locale="en" />);
    const content = container.textContent.replaceAll('\u00a0', ' ');
    for (const text of texts) expect(content).toContain(text);
  });
}

test('TierTimeline: yalnız geçerli kademe işaretlenir', () => {
  render(<TierTimeline preview={promotional} timeZone={timeZone} locale="en" />);
  const current = screen.getAllByRole('listitem').filter((item) => item.getAttribute('aria-current') === 'step');
  expect(current.map((item) => item.textContent)).toEqual([expect.stringContaining('50%')]);
});

test('RefundResult: dar ekranda sonuç görünür yere kaydırılır', () => {
  const scrollIntoView = vi.fn();
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 2000));
  // jsdom bu fonksiyonu tanımlamaz.
  HTMLElement.prototype.scrollIntoView = scrollIntoView;
  render(<RefundResult result={{ preview: promotional, timeZone }} locale="en" />);
  expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto' });
});
