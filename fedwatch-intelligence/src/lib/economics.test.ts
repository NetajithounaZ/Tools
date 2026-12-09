import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSurprise,
  computeAccuracySummary,
  escapeXml,
  exportForecastRecordsToCsv,
  filterEvents,
  formatEventTime,
  generateAssetScenarios,
  isDuplicateEvent,
  mergeUniqueEvents,
  parseForecastRecordsCsv,
  sanitizeText,
  validateImportedJsonEvents,
} from './economics';
import type { EconomicEvent, ForecastRecord } from '../types/terminal';

test('sanitizeText strips angle brackets and control chars', () => {
  assert.equal(sanitizeText('<script>alert(1)</script>CPI'), 'scriptalert(1)/scriptCPI');
  assert.equal(sanitizeText('  Core PCE\n\t2.8%  '), 'Core PCE  2.8%');
});

test('escapeXml escapes all 5 XML entities', () => {
  assert.equal(escapeXml(`A & B <C> "D" 'E'`), 'A &amp; B &lt;C&gt; &quot;D&quot; &apos;E&apos;');
});

test('formatEventTime converts UTC timestamp accurately to Asia/Kolkata (IST +05:30)', () => {
  const istTime = formatEventTime('2026-12-09T19:00:00Z', 'Asia/Kolkata');
  assert.equal(istTime, '00:30');
  const utcTime = formatEventTime('2026-12-09T19:00:00Z', 'UTC');
  assert.equal(utcTime, '19:00');
});

test('calculateSurprise respects directional rule (higher_bullish vs lower_bullish)', () => {
  const cpiHot = calculateSurprise({
    indicatorName: 'Core CPI',
    actual: 0.4,
    forecast: 0.3,
    previous: 0.3,
    unit: '%',
    directionRule: 'higher_bullish',
  });
  assert.equal(cpiHot.actualVsForecast, 0.1);
  assert.equal(cpiHot.classification, 'Positive Surprise');
  assert.equal(cpiHot.marketBiasForUsd, 'Bullish USD');

  const claimsCool = calculateSurprise({
    indicatorName: 'Initial Jobless Claims',
    actual: 205,
    forecast: 220,
    previous: 222,
    unit: 'K',
    directionRule: 'lower_bullish',
  });
  assert.equal(claimsCool.actualVsForecast, -15);
  assert.equal(claimsCool.classification, 'Positive Surprise');
  assert.equal(claimsCool.marketBiasForUsd, 'Bullish USD');

  const pending = calculateSurprise({
    indicatorName: 'NFP',
    actual: null,
    forecast: 180,
    previous: 175,
    unit: 'K',
    directionRule: 'higher_bullish',
  });
  assert.equal(pending.classification, 'Awaiting Actual Release');
});

test('generateAssetScenarios outputs XAUUSD, DXY, BTCUSD, ETHUSD with analytical disclaimer', () => {
  const surprise = calculateSurprise({
    indicatorName: 'CPI',
    actual: 0.4,
    forecast: 0.3,
    previous: 0.3,
    unit: '%',
    directionRule: 'higher_bullish',
  });
  const scenarios = generateAssetScenarios(surprise);
  assert.deepEqual(
    scenarios.map((s) => s.asset),
    ['XAUUSD', 'DXY', 'BTCUSD', 'ETHUSD']
  );
  assert.ok(scenarios.every((s) => s.disclaimer.includes('not financial advice')));
});

test('filterEvents handles today, tomorrow, and currency/impact filters', () => {
  const now = new Date('2026-12-08T10:00:00Z');
  const events: EconomicEvent[] = [
    {
      id: '1',
      title: 'Today High USD',
      currency: 'USD',
      country: 'United States',
      impact: 'High',
      category: 'Inflation',
      timestampUtc: '2026-12-08T15:00:00Z',
      forecast: '3.0%',
      previous: '2.9%',
      actual: '',
      unit: '%',
      expectedDirection: 'higher_bullish',
      source: 'Manual',
      origin: 'manual',
      completed: false,
      notes: '',
      updatedAt: '2026-12-08T10:00:00Z',
    },
    {
      id: '2',
      title: 'Tomorrow Medium EUR',
      currency: 'EUR',
      country: 'Euro Area',
      impact: 'Medium',
      category: 'Central Bank',
      timestampUtc: '2026-12-09T12:00:00Z',
      forecast: '',
      previous: '',
      actual: '',
      unit: '%',
      expectedDirection: 'higher_bullish',
      source: 'Manual',
      origin: 'manual',
      completed: false,
      notes: '',
      updatedAt: '2026-12-08T10:00:00Z',
    },
  ];

  const todayOnly = filterEvents(events, {
    range: 'today',
    search: '',
    currency: 'ALL',
    impact: 'ALL',
    category: 'ALL',
    timeZone: 'UTC',
    now,
  });
  assert.equal(todayOnly.length, 1);
  assert.equal(todayOnly[0].id, '1');

  const tomorrowEur = filterEvents(events, {
    range: 'tomorrow',
    search: '',
    currency: 'EUR',
    impact: 'Medium',
    category: 'ALL',
    timeZone: 'UTC',
    now,
  });
  assert.equal(tomorrowEur.length, 1);
  assert.equal(tomorrowEur[0].id, '2');
});

test('mergeUniqueEvents prevents duplicates and validateImportedJsonEvents rejects bad input', () => {
  const base = validateImportedJsonEvents(
    JSON.stringify([
      {
        title: 'US CPI',
        currency: 'USD',
        impact: 'High',
        timestampUtc: '2026-12-10T13:30:00Z',
      },
    ])
  );
  assert.equal(base.events.length, 1);
  assert.equal(base.errors.length, 0);
  assert.equal(isDuplicateEvent(base.events[0], base.events), true);

  const merged = mergeUniqueEvents(base.events, base.events);
  assert.equal(merged.addedCount, 0);
  assert.equal(merged.skippedDuplicates, 1);

  const malformed = validateImportedJsonEvents('{bad json');
  assert.equal(malformed.events.length, 0);
  assert.ok(malformed.errors.length > 0);
});

test('CSV export/import roundtrip and accuracy summary', () => {
  const sample: ForecastRecord[] = [
    {
      id: 'r1',
      eventTitle: 'Core CPI m/m',
      currency: 'USD',
      dateUtc: '2026-11-13',
      forecastValue: 0.3,
      actualValue: 0.4,
      previousValue: 0.2,
      expectedDirection: 'above_previous',
      actualDirection: 'above_previous',
      isCorrect: true,
      notes: 'Upside beat',
    },
    {
      id: 'r2',
      eventTitle: 'Retail Sales m/m',
      currency: 'USD',
      dateUtc: '2026-11-15',
      forecastValue: 0.5,
      actualValue: 0.1,
      previousValue: 0.4,
      expectedDirection: 'above_previous',
      actualDirection: 'below_previous',
      isCorrect: false,
      notes: 'Miss',
    },
  ];
  const summary = computeAccuracySummary(sample);
  assert.equal(summary.totalRecorded, 2);
  assert.equal(summary.correctCount, 1);
  assert.equal(summary.incorrectCount, 1);
  assert.equal(summary.accuracyPercent, 50);

  const csv = exportForecastRecordsToCsv(sample);
  const parsed = parseForecastRecordsCsv(csv);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.records.length, 2);
  assert.equal(parsed.records[0].eventTitle, 'Core CPI m/m');
  assert.equal(parsed.records[1].isCorrect, false);
});
