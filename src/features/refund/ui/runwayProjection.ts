/** Pistin yakın ucu 1, uzak ucu bu ölçekte görünür. */
const FAR_SCALE = 0.4;
const CENTER_X = 34;
const NEAR_HALF_WIDTH = 26;

export type RunwayPoint = { scale: number; bottom: number; left: number; center: number; right: number };

/** Pist boyunca bir yeri (0 yakın uç, 1 kalkış) perspektifle ekrana taşır. Konumlar yüzde cinsindendir. */
export function projectRunway(position: number): RunwayPoint {
  const scale = 1 / (1 + position * (1 / FAR_SCALE - 1));
  const halfWidth = NEAR_HALF_WIDTH * scale;
  return {
    scale,
    bottom: ((1 - scale) / (1 - FAR_SCALE)) * 100,
    left: CENTER_X - halfWidth,
    center: CENTER_X,
    right: CENTER_X + halfWidth,
  };
}

export type LampColor = 'white' | 'red';

/**
 * Gerçek pistlerdeki orta hat ışıklarının düzeni: önce beyaz, sona yaklaşırken kırmızı-beyaz, en sonda kırmızı.
 * Burada beyaz en yüksek iadeyi, kırmızı ücret iadesinin bittiğini gösterir.
 */
export function lampColor(farePercent: number, segmentIndex: number, lampIndex: number): LampColor {
  if (farePercent === 0) return 'red';
  return segmentIndex === 0 || lampIndex % 2 === 0 ? 'white' : 'red';
}
