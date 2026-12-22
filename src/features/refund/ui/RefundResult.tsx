import { useEffect, useRef } from 'react';
import type { Locale } from '../../../shared/core/locale.ts';
import type { RefundPreview } from '../refund.contract.ts';
import { formatAmount, formatPercent } from '../../../shared/extensions/amount.ts';
import { formatInstant, formatUtcOffset } from '../../../shared/extensions/dateTime.ts';
import { formatDuration } from '../../../shared/extensions/duration.ts';
import { formatThreshold } from '../logic/tierSchedule.ts';
import { MESSAGES } from './messages.ts';
import { Runway } from './Runway.tsx';
import { TierTimeline } from './TierTimeline.tsx';
import type { CalculatedRefund } from './useRefundPreview.ts';

function validityText({ tiers, farePercent, validUntil, remainingHours }: RefundPreview, timeZone: string, locale: Locale): { main: string; deadline?: string; detail?: string } {
  const messages = MESSAGES[locale];
  if (remainingHours === null) return { main: messages.fullFareRule };
  if (remainingHours <= 0) return { main: messages.departed };
  if (!validUntil) return { main: messages.belowLastTier(formatThreshold(tiers.at(-1)?.minRemainingHours ?? 0, locale)) };
  const nextTier = tiers[tiers.findIndex((tier) => tier.farePercent === farePercent) + 1];
  return {
    main: messages.validUntil,
    deadline: formatInstant(validUntil, timeZone, locale),
    detail: messages.afterwards(formatUtcOffset(new Date(validUntil), timeZone), nextTier ? formatPercent(nextTier.farePercent, locale) : null),
  };
}

type Props = { result: CalculatedRefund | null; locale: Locale };

export function RefundResult({ result, locale }: Props) {
  const panel = useRef<HTMLElement>(null);

  // Dar ekranda sonuç formun altında kalır; hesaplanınca görünür yere getirilir.
  useEffect(() => {
    if (!result || !panel.current || panel.current.getBoundingClientRect().top < window.innerHeight / 3) return;
    const isMotionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    panel.current.scrollIntoView({ behavior: isMotionReduced ? 'auto' : 'smooth' });
  }, [result]);

  return (
    <section ref={panel} aria-live="polite" className="flex min-h-160 min-w-0 flex-col overflow-hidden bg-dusk px-5 pt-6 pb-12 text-white sm:px-10 sm:pt-10 lg:px-14">
      {result ? (
        <ResultDetails {...result} locale={locale} />
      ) : (
        <>
          <p className="max-w-md text-2xl leading-snug">{MESSAGES[locale].emptyResult}</p>
          <div className="mt-10 flex flex-1 flex-col">
            <Runway farePercents={[]} position={0} />
          </div>
        </>
      )}
    </section>
  );
}

function ResultDetails({ preview, timeZone, locale }: CalculatedRefund & { locale: Locale }) {
  const messages = MESSAGES[locale];
  const total = formatAmount(preview.total, preview.currency, locale);
  const validity = validityText(preview, timeZone, locale);
  return (
    <>
      <h2 className="text-xl">{messages.total}</h2>
      <div className="@container">
        {/* Uzun tutar bölünmez veya kısaltılmaz; tek satıra sığana kadar küçülür. */}
        <p className="mt-1 leading-tight font-extrabold tracking-tight whitespace-nowrap tabular-nums" style={{ fontSize: `min(6rem, ${160 / total.length}cqw)` }}>
          {total}
        </p>
      </div>
      <div className="mt-4 grid gap-x-12 gap-y-6 xl:grid-cols-[minmax(max-content,4fr)_5fr]">
        <dl className="grid grid-cols-[1fr_auto] content-start gap-x-4 gap-y-1 text-lg leading-snug tabular-nums">
          <dt>{preview.farePercent === 100 ? messages.fullFare : messages.fareShare(formatPercent(preview.farePercent, locale))}</dt>
          <dd className="text-right">{formatAmount(preview.fareRefund, preview.currency, locale)}</dd>
          <dt>{messages.allTaxes}</dt>
          <dd className="text-right">{formatAmount(preview.taxRefund, preview.currency, locale)}</dd>
        </dl>
        <div>
          <p className="text-lg">{validity.main}</p>
          {validity.deadline && <p className="text-2xl leading-snug font-bold tabular-nums">{validity.deadline}</p>}
          {validity.detail && <p className="mt-1 text-dusk-muted">{validity.detail}</p>}
        </div>
      </div>
      <h3 className="mt-6 mb-5 text-lg leading-snug sm:mt-8 sm:mb-7">
        {preview.remainingHours !== null && preview.remainingHours > 0 && <span className="font-bold">{messages.timeLeft(formatDuration(preview.remainingHours, locale, messages.lessThanAMinute))} </span>}
        {preview.remainingHours !== null && <span className="text-dusk-muted">{messages.signsExplained}</span>}
      </h3>
      <TierTimeline preview={preview} timeZone={timeZone} locale={locale} />
    </>
  );
}
