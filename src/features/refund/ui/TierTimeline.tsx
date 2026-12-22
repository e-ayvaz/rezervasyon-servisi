import type { Locale } from '../../../shared/core/locale.ts';
import type { RefundPreview } from '../refund.contract.ts';
import { formatPercent } from '../../../shared/extensions/amount.ts';
import { formatShortInstant } from '../../../shared/extensions/dateTime.ts';
import { MESSAGES } from './messages.ts';
import { Runway } from './Runway.tsx';
import { projectRunway } from '../logic/runwayProjection.ts';
import { formatThreshold, scheduleTiers } from '../logic/tierSchedule.ts';
import type { ScheduledTier } from '../logic/tierSchedule.ts';
import { timelinePosition } from '../logic/timelinePosition.ts';

type Props = { preview: RefundPreview; timeZone: string; locale: Locale };

/** İade kademeleri pist üzerinde: tabelalar oranı, soldaki işaretler eşikleri, "Şimdi" bulunulan yeri gösterir. */
export function TierTimeline({ preview, timeZone, locale }: Props) {
  const messages = MESSAGES[locale];
  if (preview.remainingHours === null) {
    return (
      <Runway farePercents={[preview.farePercent]} position={0}>
        <TierSign at={0.3} percent={formatPercent(preview.farePercent, locale)} note={messages.notTimeBound} state="current" />
      </Runway>
    );
  }
  const tiers = scheduleTiers(preview);
  const position = timelinePosition(preview.remainingHours, preview.tiers);
  const now = projectRunway(position);
  return (
    <Runway farePercents={tiers.map((tier) => tier.farePercent)} position={position}>
      <ol>
        {tiers.map((tier, index) => (
          <li key={tier.minRemainingHours} aria-current={tier.state === 'current' ? 'step' : undefined}>
            <TierSign at={(index + 0.5) / tiers.length} percent={formatPercent(tier.farePercent, locale)} note={tierNote(tier, timeZone, locale)} state={tier.state} />
            <ThresholdMark at={(index + 1) / tiers.length} label={tier.minRemainingHours > 0 ? formatThreshold(tier.minRemainingHours, locale) : messages.departure} />
          </li>
        ))}
      </ol>
      <span
        aria-hidden="true"
        className="absolute -translate-x-1/2 translate-y-1/2 rounded-sm bg-sign px-2 pt-1 pb-0.5 text-sm leading-tight font-bold text-ink"
        style={{ left: `${now.center}%`, bottom: `${now.bottom}%` }}
      >
        {messages.now}
      </span>
    </Runway>
  );
}

function tierNote({ farePercent, endsAt, state }: ScheduledTier, timeZone: string, locale: Locale): string {
  const messages = MESSAGES[locale];
  if (farePercent === 0) return messages.onlyTaxes;
  const instant = formatShortInstant(endsAt, timeZone, locale);
  return state === 'past' ? messages.tierEnded(instant) : messages.tierUntil(instant);
}

function TierSign({ at, percent, note, state }: { at: number; percent: string; note: string; state: ScheduledTier['state'] }) {
  const { scale, bottom, right } = projectRunway(at);
  return (
    <div
      className={`absolute ml-3 translate-y-1/2 rounded-sm px-2 pt-1.5 pb-0.5 sm:ml-5 sm:px-3 ${state === 'current' ? 'bg-sign text-ink' : state === 'past' ? 'text-dusk-muted' : 'text-white'}`}
      style={{ left: `${right}%`, bottom: `${bottom}%` }}
    >
      <span className="block leading-none font-extrabold tabular-nums" style={{ fontSize: `${3.75 * scale}rem` }}>
        {percent}
      </span>
      <span className="block text-sm leading-tight whitespace-nowrap tabular-nums">{note}</span>
    </div>
  );
}

function ThresholdMark({ at, label }: { at: number; label: string }) {
  const { bottom, left, right } = projectRunway(at);
  return (
    <>
      <span aria-hidden="true" className="absolute h-0.5 translate-y-1/2 bg-dusk-muted" style={{ left: `${left}%`, width: `${right - left}%`, bottom: `${bottom}%` }} />
      <span className="absolute mr-2.5 translate-y-1/2 text-sm whitespace-nowrap text-dusk-muted" style={{ right: `${100 - left}%`, bottom: `${bottom}%` }}>
        {label}
      </span>
    </>
  );
}
