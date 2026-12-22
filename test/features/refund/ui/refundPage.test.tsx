import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { RefundPage } from '../../../../src/features/refund/ui/RefundPage.tsx';
import { LocaleProvider } from '../../../../src/shared/ui/LocaleProvider.tsx';
import { options, promotional } from '../../../support/refundFixtures.ts';

const meta = { requestId: 'request-1', timestamp: promotional.calculatedAt };
const success = (data: object) => async () => Response.json({ success: true, data, error: null, meta });
const failure = (code: string, field?: string) => async () => Response.json({ success: false, data: null, error: { code, message: '-', field }, meta }, { status: 400 });
const offline = async () => Promise.reject(new TypeError('offline'));

const api = vi.fn<typeof fetch>();
beforeEach(() => {
  api.mockReset();
  vi.stubGlobal('fetch', api);
});

const openPage = () => render(<LocaleProvider><RefundPage /></LocaleProvider>);
async function fillForm() {
  fireEvent.change(await screen.findByLabelText('Price including taxes'), { target: { value: '1,200' } });
  fireEvent.change(screen.getByLabelText('Departure date'), { target: { value: '2027-03-10' } });
  fireEvent.change(screen.getByLabelText('Departure time'), { target: { value: '10:00' } });
}
const calculate = () => userEvent.click(screen.getByRole('button', { name: 'Calculate refund' }));
const valueOf = (label: string) => screen.getByLabelText<HTMLInputElement>(label).value;
const total = () => screen.queryByText(/700[.,]00/);

test('seçenekler alınamazsa hata gösterir, yeniden deneyince form açılır', async () => {
  api.mockImplementationOnce(offline).mockImplementationOnce(success(options));
  openPage();
  expect(screen.getByRole('status').textContent).toBe('Loading the form');
  expect((await screen.findByRole('alert')).textContent).toContain('could not be reached');
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByLabelText('Price including taxes')).toBeTruthy();
});

test('form API\'nin verdiği başlangıç değerleriyle açılır; vergi önerisi olmayan yerde vergi boşalır', async () => {
  api.mockImplementation(success(options));
  openPage();
  await screen.findByLabelText('Price including taxes');
  expect(['Departure from', 'Taxes', 'Tax entry'].map(valueOf)).toEqual(['Istanbul', '20', 'percent']);
  const now = Date.parse(`${valueOf('Departure date')}T${valueOf('Departure time')}+03:00`);
  expect(Math.abs(Date.now() - now)).toBeLessThan(120_000);
  await userEvent.selectOptions(screen.getByLabelText('Departure from'), 'London');
  expect(['Taxes', 'Tax entry'].map(valueOf)).toEqual(['', 'amount']);
});

test('hesaplar: isteği tutar olarak gönderir, form değişince eski sonucu siler', async () => {
  api.mockImplementationOnce(success(options)).mockImplementationOnce(success(promotional));
  openPage();
  await fillForm();
  await calculate();
  await screen.findByText(/700\.00/);
  expect(JSON.parse(String(api.mock.lastCall?.[1]?.body))).toEqual({
    fareType: 'promotional', fare: 1000, tax: 200, currency: 'TRY', departureLocal: '2027-03-10T10:00', departureTimeZone: 'Europe/Istanbul',
  });
  fireEvent.change(screen.getByLabelText('Price including taxes'), { target: { value: '1,300' } });
  expect(total()).toBeNull();
});

test('boş form gönderilmez; ilk hatalı alana odaklanır', async () => {
  api.mockImplementation(success(options));
  openPage();
  await screen.findByLabelText('Price including taxes');
  fireEvent.change(screen.getByLabelText('Departure time'), { target: { value: '' } });
  await calculate();
  expect(document.activeElement).toBe(screen.getByLabelText('Price including taxes'));
  expect(screen.getByText('Choose the departure time.')).toBeTruthy();
  expect(api).toHaveBeenCalledTimes(1);
});

test('API hatası: alan hatası alanın altında, genel hata formun altında görünür', async () => {
  api.mockImplementationOnce(success(options)).mockImplementationOnce(failure('INPUT_INVALID', 'departureLocal')).mockImplementationOnce(failure('RATE_LIMITED'));
  openPage();
  await fillForm();
  await calculate();
  expect(await screen.findByText(/This time does not exist/)).toBeTruthy();
  await calculate();
  expect((await screen.findByRole('alert')).textContent).toContain('Too many requests');
});

test('dil değişince metin ve tutar yazımı değişir, sonuç kalır', async () => {
  api.mockImplementationOnce(success(options)).mockImplementationOnce(success(promotional));
  openPage();
  await fillForm();
  fireEvent.change(screen.getByLabelText('Price including taxes'), { target: { value: '1,200.5' } });
  await calculate();
  await screen.findByText(/700\.00/);
  await userEvent.click(screen.getByRole('button', { name: 'Türkçe' }));
  expect(valueOf('Vergi dahil fiyat')).toMatch(/^1\.?200,5$/);
  expect(total()?.textContent).toContain('700,00');
  expect(document.title).not.toBe('Ticket refund calculator');
});

test('son geçerli an geçince tutar silinir', async () => {
  // Sunucu saatine göre son geçerli ana 5 saniye var.
  const expiring = { ...promotional, calculatedAt: '2027-03-07T06:59:55.000Z' };
  api.mockImplementationOnce(success(options)).mockImplementationOnce(success(expiring));
  openPage();
  await fillForm();
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  try {
    fireEvent.click(screen.getByRole('button', { name: 'Calculate refund' }));
    await screen.findByText(/700\.00/);
    act(() => void vi.advanceTimersByTime(5000));
    expect(total()).not.toBeNull();
    act(() => void vi.advanceTimersByTime(1000));
    expect(total()).toBeNull();
    expect(screen.getByRole('alert')).toBeTruthy();
  } finally {
    vi.useRealTimers();
  }
});
