import { InvalidInputError } from './errors.ts';

const LOCAL_TIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/;
const DAY_MS = 24 * 36e5;

/** Verilen anın o saat dilimindeki yazımı: "2027-03-10T02:30:00" */
export function formatLocal(instant: number, timeZone: string): string {
  return new Date(instant).toLocaleString('sv-SE', { timeZone }).replace(' ', 'T');
}

function isValidTimeZone(timeZone: string): boolean {
  // Intl "+05:00" gibi sabit farkı da kabul eder; sabit fark yaz saatini izlemez.
  if (/^[+-]/.test(timeZone)) return false;
  try {
    new Intl.DateTimeFormat('tr', { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** Kalkış yerindeki saati, sunucunun saat diliminden bağımsız olarak kesin bir ana çevirir (epoch ms). */
export function localToInstant(departureLocal: string, timeZone: string): number {
  if (!isValidTimeZone(timeZone)) throw new InvalidInputError('departureTimeZone', `Geçersiz saat dilimi: "${timeZone}"`);
  const local = departureLocal.length === 16 ? `${departureLocal}:00` : departureLocal;
  const asUtc = LOCAL_TIME_PATTERN.test(departureLocal) ? Date.parse(`${local}Z`) : NaN;
  if (Number.isNaN(asUtc)) throw new InvalidInputError('departureLocal', `Geçersiz kalkış saati: "${departureLocal}"`);

  // UTC farkı yaz saatiyle değişebilir: bir gün önceki ve sonraki farkı dene, yerel saati aynen veren anı seç.
  // Saat geri alınırken aynı yerel saat iki kez yaşanır; ilki seçilir.
  const candidates = [asUtc - DAY_MS, asUtc + DAY_MS]
    .map((instant) => asUtc - (Date.parse(`${formatLocal(instant, timeZone)}Z`) - instant))
    .filter((instant) => formatLocal(instant, timeZone) === local);
  if (candidates.length === 0) {
    throw new InvalidInputError('departureLocal', `Bu saat diliminde olmayan kalkış saati: "${departureLocal}" (${timeZone})`);
  }
  return Math.min(...candidates);
}
