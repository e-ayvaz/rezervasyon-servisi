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
