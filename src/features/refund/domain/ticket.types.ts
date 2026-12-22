export type Ticket = {
  fareType: 'full' | 'promotional';
  /** `ucret` ve `vergi` aynı para birimindedir; iade de o birimde döner. */
  fare: number;
  tax: number;
  /** Kalkış havalimanının yerel saati, saat dilimi eki olmadan: "2027-03-10T02:30:00" */
  departureLocal: string;
  /** Kalkış havalimanının IANA saat dilimi, ör. "Europe/London". Verilmezse Türkiye. */
  departureTimeZone?: string;
};
