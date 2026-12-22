import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { RefundPreview } from '../../../../src/features/refund/refund.contract.ts';
import { formatShortInstant } from '../../../../src/shared/extensions/dateTime.ts';
import { scheduleTiers } from '../../../../src/features/refund/logic/tierSchedule.ts';

// Kalkış: 10 Ocak 2027 10:00 İstanbul (07:00 UTC).
const previewAt = (calculatedAt: string, farePercent: number): RefundPreview => ({
  currency: 'TRY', farePercent, fareRefund: 0, taxRefund: 0, total: 0, validUntil: null, calculatedAt,
  remainingHours: (Date.parse('2027-01-10T07:00:00Z') - Date.parse(calculatedAt)) / 36e5,
  tiers: [{ minRemainingHours: 168, farePercent: 80 }, { minRemainingHours: 72, farePercent: 50 }],
});

const stateCases: [name: string, calculatedAt: string, farePercent: number, expected: string[]][] = [
  ['ilk kademe', '2026-12-22T15:49:45.530Z', 80, ['current', 'upcoming', 'upcoming']],
  ['ikinci kademe', '2027-01-05T07:00:00Z', 50, ['past', 'current', 'upcoming']],
  ['ücret iadesi bitti', '2027-01-09T07:00:00Z', 0, ['past', 'past', 'current']],
  ['kalkış geçti', '2027-01-11T07:00:00Z', 0, ['past', 'past', 'past']],
];
for (const [name, calculatedAt, farePercent, expected] of stateCases) {
  test(`kademelerin durumu: ${name}`, () => {
    const schedule = scheduleTiers(previewAt(calculatedAt, farePercent));
    assert.deepEqual(schedule.map((tier) => tier.state), expected);
    assert.deepEqual(schedule.map((tier) => tier.endsAt), ['2027-01-03T07:00:00.000Z', '2027-01-07T07:00:00.000Z', '2027-01-10T07:00:00.000Z']);
  });
}

test('süreye bağlı olmayan bilette kademe takvimi boştur', () => {
  assert.deepEqual(scheduleTiers({ ...previewAt('2026-12-22T00:00:00Z', 100), remainingHours: null, tiers: [] }), []);
});

test('kısa tarih kalkış yerinin saatiyle yazılır', () => {
  assert.equal(formatShortInstant('2027-01-03T07:00:00Z', 'Europe/Istanbul', 'tr'), '3 Oca 10:00');
  assert.equal(formatShortInstant('2027-01-03T07:00:00Z', 'Europe/London', 'tr'), '3 Oca 07:00');
});
