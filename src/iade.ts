export type Bilet = { tur: 'tam' | 'kampanyali'; ucret: number; vergi: number; kalkisYerel: string };

/** Kalan saat: kalkış yerel saatini Date ile okur. */
export function kalanSaat(b: Bilet, simdi: Date): number {
  return (new Date(b.kalkisYerel).getTime() - simdi.getTime()) / 36e5;
}

export function iadeBedeli(b: Bilet, simdi: Date): number {
  if (b.tur === 'tam') return b.ucret + b.vergi;
  // TODO: kampanyalı biletler için kademeli kural
  return b.vergi;
}
