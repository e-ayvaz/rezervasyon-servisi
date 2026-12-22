import type { ReactNode } from 'react';
import { lampColor, projectRunway } from '../logic/runwayProjection.ts';

const LAMPS_PER_SEGMENT = 8;
const CENTER_LAMPS = LAMPS_PER_SEGMENT * 3;
const EDGE_LAMPS = 15;
const LAMP_STYLES = { white: 'lamp bg-lamp text-lamp', red: 'lamp bg-lamp-end text-lamp-end', off: 'bg-lamp-off' };

const near = projectRunway(0);
const far = projectRunway(1);
/** Zemin yakın uçtan bu kadar aşağı uzar; panelin alt kenarında kesilince pist bakanın altından geçer. */
const OVERRUN = 0.25;
const overrunWidth = (near.right - far.right) * OVERRUN;
const SURFACE = `polygon(${near.left - overrunWidth}% 100%, ${far.left}% 0, ${far.right}% 0, ${near.right + overrunWidth}% 100%)`;

type Props = {
  /** Her bölümde iade edilen ücret yüzdesi; sonuç yokken boş ve ışıklar sönük. */
  farePercents: number[];
  /** Şu anın yeri; geride kalan ışıklar söner. */
  position: number;
  children?: ReactNode;
};

/** Kalkışa giden pist: önde uzun süre, uzakta kalkış. Işıklar iade oranını gösterir. */
export function Runway({ farePercents, position, children }: Props) {
  const lit = (at: number) => farePercents.length > 0 && at >= position;
  return (
    <div className="relative min-h-80 sm:min-h-84 flex-1">
      <div aria-hidden="true">
        <div className="absolute inset-x-0 top-0 bg-runway" style={{ height: `${(1 + OVERRUN) * 100}%`, clipPath: SURFACE }} />
        {Array.from({ length: EDGE_LAMPS }, (_, index) => {
          const at = index / (EDGE_LAMPS - 1);
          const { left, right } = projectRunway(at);
          return [left, right].map((x) => <Lamp key={`${index}-${x}`} at={at} x={x} size={7} color={lit(at) ? 'white' : 'off'} />);
        })}
        {Array.from({ length: CENTER_LAMPS }, (_, index) => {
          const at = (index + 0.5) / CENTER_LAMPS;
          const segment = Math.floor(at * farePercents.length);
          return <Lamp key={index} at={at} x={near.center} size={12} color={lit(at) ? lampColor(farePercents[segment] ?? 0, segment, index) : 'off'} />;
        })}
      </div>
      {children}
    </div>
  );
}

function Lamp({ at, x, size, color }: { at: number; x: number; size: number; color: keyof typeof LAMP_STYLES }) {
  const { scale, bottom } = projectRunway(at);
  return (
    <span
      className={`absolute -translate-x-1/2 translate-y-1/2 rounded-full ${LAMP_STYLES[color]}`}
      style={{ left: `${x}%`, bottom: `${bottom}%`, width: size * scale, height: size * scale, animationDelay: `${Math.round(at * 700)}ms` }}
    />
  );
}
