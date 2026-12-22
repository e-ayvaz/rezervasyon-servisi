import type { RefundPreview } from '../refund.contract.ts';

/** Süre sunucunun saatiyle ölçülür; kullanıcının saati yanlışsa sonuç etkilenmez. Son geçerli an dahildir. */
export function isExpired({ calculatedAt, validUntil }: Pick<RefundPreview, 'calculatedAt' | 'validUntil'>, elapsedMs: number): boolean {
  return validUntil !== null && Date.parse(calculatedAt) + elapsedMs > Date.parse(validUntil);
}
