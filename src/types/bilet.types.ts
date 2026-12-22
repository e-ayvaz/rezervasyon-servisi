export type Bilet = {
  tur: 'tam' | 'kampanyali';
  ucret: number;
  vergi: number;
  /** Kalkış havalimanının yerel saati, saat dilimi eki olmadan: "2027-03-10T02:30:00" */
  kalkisYerel: string;
};
