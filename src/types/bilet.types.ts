export type Bilet = {
  tur: 'tam' | 'kampanyali';
  /** `ucret` ve `vergi` aynı para birimindedir; iade de o birimde döner. */
  ucret: number;
  vergi: number;
  /** Kalkış havalimanının yerel saati, saat dilimi eki olmadan: "2027-03-10T02:30:00" */
  kalkisYerel: string;
  /** Kalkış havalimanının IANA saat dilimi, ör. "Europe/London". Verilmezse Türkiye. */
  kalkisSaatDilimi?: string;
};
