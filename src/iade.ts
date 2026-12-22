import type { Bilet } from './types/bilet.types.ts';
import { kalanSaat } from './utils/zaman.ts';

export type { Bilet };
export { kalanSaat };

export function iadeBedeli(b: Bilet, simdi: Date): number {
  if (b.tur === 'tam') return b.ucret + b.vergi;
  // TODO: kampanyalı biletler için kademeli kural
  return b.vergi;
}
