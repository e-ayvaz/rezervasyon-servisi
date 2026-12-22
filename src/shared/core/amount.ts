/** Sayıyı yazıldığı gibi tam sayı ve ondalık basamağa ayırır: 999.99 → [99999n, 2] */
function toScaledInteger(input: number): [value: bigint, scale: number] {
  const [mantissa, exponent = '0'] = String(input).split('e') as [string, string?];
  const [integer, fraction = ''] = mantissa.split('.') as [string, string?];
  const scale = fraction.length - Number(exponent);
  const value = BigInt(integer + fraction);
  return scale >= 0 ? [value, scale] : [value * 10n ** BigInt(-scale), 0];
}

/**
 * fare × percent / 100 + tax; yuvarlama yapmaz ve 0.1 + 0.2 türü ondalık sayı hatası üretmez.
 * Para biriminin kaç basamaklı olduğunu varsaymaz.
 */
export function calculateTotal(fare: number, percent: number, tax: number): number {
  const [fareValue, fareScale] = toScaledInteger(fare);
  const [percentValue, percentScale] = toScaledInteger(percent);
  const [taxValue, taxScale] = toScaledInteger(tax);
  const scale = Math.max(fareScale, taxScale);
  const total = fareValue * 10n ** BigInt(scale - fareScale) * percentValue + taxValue * 10n ** BigInt(scale - taxScale + percentScale) * 100n;
  return Number(`${total}e-${scale + percentScale + 2}`);
}

/** a − b; ondalık sayı hatası üretmez. */
export const subtract = (a: number, b: number): number => calculateTotal(a, 100, -b);

const QUOTIENT_DIGITS = 12;

/** Vergi dahil fiyatın içindeki vergi: price × percent / (100 + percent). Bölüm sonsuz uzayabileceği için 12. basamakta yukarı kesilir. */
export function includedTax(price: number, percent: number): number {
  const [priceValue, priceScale] = toScaledInteger(price);
  const [percentValue, percentScale] = toScaledInteger(percent);
  const dividend = priceValue * percentValue * 10n ** BigInt(QUOTIENT_DIGITS);
  const divisor = (100n * 10n ** BigInt(percentScale) + percentValue) * 10n ** BigInt(priceScale);
  return Number(`${(dividend + divisor - 1n) / divisor}e-${QUOTIENT_DIGITS}`);
}
