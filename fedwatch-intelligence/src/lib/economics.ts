import type {
  AccuracySummary,
  AssetScenario,
  BullishDirection,
  DateRangeFilter,
  EconomicEvent,
  EventCategory,
  ForecastRecord,
  ImpactLevel,
  SortDirection,
  SortField,
  SurpriseCalculationInput,
  SurpriseResult,
} from '../types/terminal';

/**
 * Strips potentially unsafe control characters and HTML angle brackets
 * from user-entered plain text while preserving standard punctuation.
 */
export function sanitizeText(input: unknown, maxLength = 500): string {
  if (typeof input !== 'string') {
    return '';
  }
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Escapes XML special characters for safe XML emission.
 */
export function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Validates that a URL uses HTTPS (or relative path). Rejects javascript: or data: URIs.
 */
export function isSafeHttpsUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function formatEventDate(timestampUtc: string, timeZone: string): string {
  const date = new Date(timestampUtc);
  if (Number.isNaN(date.getTime())) return 'Invalid Date';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function formatEventTime(timestampUtc: string, timeZone: string): string {
  const date = new Date(timestampUtc);
  if (Number.isNaN(date.getTime())) return '--:--';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return date.toISOString().slice(11, 16);
  }
}

export function formatTimestampForDisplay(timestampUtc: string | null, timeZone: string): string {
  if (!timestampUtc) return 'Never';
  const date = new Date(timestampUtc);
  if (Number.isNaN(date.getTime())) return 'Invalid timestamp';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      timeZoneName: 'short',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export function getDayKeyInTimeZone(date: Date, timeZone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const y = parts.find((p) => p.type === 'year')?.value ?? '1970';
    const m = parts.find((p) => p.type === 'month')?.value ?? '01';
    const d = parts.find((p) => p.type === 'day')?.value ?? '01';
    return `${y}-${m}-${d}`;
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function computeCountdown(timestampUtc: string, nowMs: number = Date.now()): string {
  const targetMs = new Date(timestampUtc).getTime();
  if (Number.isNaN(targetMs)) return 'Invalid';
  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    const elapsedMin = Math.floor(Math.abs(diffMs) / 60000);
    if (elapsedMin < 60) return elapsedMin === 0 ? 'Now' : `${elapsedMin}m ago`;
    const elapsedHrs = Math.floor(elapsedMin / 60);
    if (elapsedHrs < 24) return `${elapsedHrs}h ago`;
    return `${Math.floor(elapsedHrs / 24)}d ago`;
  }
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0) {
    return `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
  }
  return `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
}

export interface CalendarFilterOptions {
  range: DateRangeFilter;
  search: string;
  currency: string;
  impact: ImpactLevel | 'ALL';
  category: EventCategory | 'ALL';
  timeZone: string;
  now?: Date;
}

export function filterEvents(events: EconomicEvent[], opts: CalendarFilterOptions): EconomicEvent[] {
  const now = opts.now ?? new Date();
  const todayKey = getDayKeyInTimeZone(now, opts.timeZone);
  const tomorrowDate = new Date(now.getTime() + 86400000);
  const tomorrowKey = getDayKeyInTimeZone(tomorrowDate, opts.timeZone);
  const sevenDaysEndMs = now.getTime() + 7 * 86400000;

  // Week range: Monday 00:00 through Sunday 23:59 relative to todayKey
  const todayUtcMidnight = new Date(`${todayKey}T00:00:00Z`).getTime();
  const dayOfWeek = new Date(todayUtcMidnight).getUTCDay(); // 0=Sun..6=Sat
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const weekStartKey = new Date(todayUtcMidnight - daysSinceMonday * 86400000)
    .toISOString()
    .slice(0, 10);
  const weekEndKey = new Date(todayUtcMidnight + (6 - daysSinceMonday) * 86400000)
    .toISOString()
    .slice(0, 10);

  const searchLower = opts.search.trim().toLowerCase();

  return events.filter((ev) => {
    const evDate = new Date(ev.timestampUtc);
    if (Number.isNaN(evDate.getTime())) return false;
    const evDayKey = getDayKeyInTimeZone(evDate, opts.timeZone);

    if (opts.range === 'today' && evDayKey !== todayKey) return false;
    if (opts.range === 'tomorrow' && evDayKey !== tomorrowKey) return false;
    if (opts.range === 'week' && (evDayKey < weekStartKey || evDayKey > weekEndKey)) return false;
    if (opts.range === 'next7days') {
      const evMs = evDate.getTime();
      const startTodayMs = now.getTime() - 12 * 3600000;
      if (evMs < startTodayMs || evMs > sevenDaysEndMs) return false;
    }

    if (opts.currency !== 'ALL' && ev.currency !== opts.currency) return false;
    if (opts.impact !== 'ALL' && ev.impact !== opts.impact) return false;
    if (opts.category !== 'ALL' && ev.category !== opts.category) return false;

    if (searchLower) {
      const haystack = `${ev.title} ${ev.currency} ${ev.country} ${ev.category} ${ev.source} ${ev.notes}`.toLowerCase();
      if (!haystack.includes(searchLower)) return false;
    }

    return true;
  });
}

const IMPACT_WEIGHT: Record<ImpactLevel, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export function sortEvents(
  events: EconomicEvent[],
  field: SortField,
  direction: SortDirection
): EconomicEvent[] {
  const factor = direction === 'asc' ? 1 : -1;
  return [...events].sort((a, b) => {
    if (field === 'timestamp') {
      return (new Date(a.timestampUtc).getTime() - new Date(b.timestampUtc).getTime()) * factor;
    }
    if (field === 'impact') {
      return (IMPACT_WEIGHT[a.impact] - IMPACT_WEIGHT[b.impact]) * factor;
    }
    if (field === 'currency') {
      return a.currency.localeCompare(b.currency) * factor;
    }
    return a.title.localeCompare(b.title) * factor;
  });
}

export function normalizeEventSignature(ev: Pick<EconomicEvent, 'title' | 'currency' | 'timestampUtc'>): string {
  const datePart = ev.timestampUtc ? ev.timestampUtc.slice(0, 16) : '';
  return `${ev.currency.trim().toUpperCase()}::${ev.title.trim().toLowerCase()}::${datePart}`;
}

export function isDuplicateEvent(
  candidate: Pick<EconomicEvent, 'title' | 'currency' | 'timestampUtc'>,
  existing: EconomicEvent[],
  ignoreId?: string
): boolean {
  const sig = normalizeEventSignature(candidate);
  return existing.some((item) => item.id !== ignoreId && normalizeEventSignature(item) === sig);
}

export function mergeUniqueEvents(
  existing: EconomicEvent[],
  incoming: EconomicEvent[]
): { merged: EconomicEvent[]; addedCount: number; skippedDuplicates: number } {
  const seen = new Set(existing.map((e) => normalizeEventSignature(e)));
  const merged = [...existing];
  let addedCount = 0;
  let skippedDuplicates = 0;

  for (const item of incoming) {
    const sig = normalizeEventSignature(item);
    if (seen.has(sig)) {
      skippedDuplicates += 1;
      continue;
    }
    seen.add(sig);
    merged.push(item);
    addedCount += 1;
  }
  return { merged, addedCount, skippedDuplicates };
}

export function parseNumericValue(raw: string): number | null {
  const cleaned = raw.replace(/[%$,KkMmBbTt,\s]/g, '').trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function calculateSurprise(input: SurpriseCalculationInput): SurpriseResult {
  const { actual, forecast, previous, directionRule, unit, indicatorName } = input;
  const tolerance = input.tolerance ?? 1e-6;

  const forecastVsPrevious =
    forecast !== null && previous !== null ? Number((forecast - previous).toFixed(4)) : null;

  if (actual === null) {
    return {
      actualVsForecast: null,
      actualVsPrevious: null,
      forecastVsPrevious,
      classification: 'Awaiting Actual Release',
      marketBiasForUsd: 'Pending',
      interpretation: `Awaiting verified actual release for ${indicatorName || 'indicator'} before computing surprise spread.`,
    };
  }

  const actualVsForecast =
    forecast !== null ? Number((actual - forecast).toFixed(4)) : null;
  const actualVsPrevious =
    previous !== null ? Number((actual - previous).toFixed(4)) : null;

  const referenceDiff = actualVsForecast ?? actualVsPrevious ?? 0;

  if (Math.abs(referenceDiff) <= tolerance) {
    return {
      actualVsForecast,
      actualVsPrevious,
      forecastVsPrevious,
      classification: 'In Line with Expectations',
      marketBiasForUsd: 'Neutral / Mixed',
      interpretation: `${indicatorName || 'Release'} printed in line with consensus (${actual}${unit}). Market focus typically shifts to sub-components, revisions, and central bank guidance.`,
    };
  }

  const isHigher = referenceDiff > 0;
  let classification: SurpriseResult['classification'];
  let marketBiasForUsd: SurpriseResult['marketBiasForUsd'];

  if (directionRule === 'neutral') {
    classification = isHigher ? 'Positive Surprise' : 'Negative Surprise';
    marketBiasForUsd = 'Neutral / Mixed';
  } else if (directionRule === 'higher_bullish') {
    classification = isHigher ? 'Positive Surprise' : 'Negative Surprise';
    marketBiasForUsd = isHigher ? 'Bullish USD' : 'Bearish USD';
  } else {
    // lower_bullish (e.g., Unemployment Rate, Initial Jobless Claims)
    classification = isHigher ? 'Negative Surprise' : 'Positive Surprise';
    marketBiasForUsd = isHigher ? 'Bearish USD' : 'Bullish USD';
  }

  const diffSign = referenceDiff > 0 ? '+' : '';
  const directionContext =
    directionRule === 'higher_bullish'
      ? 'Configured rule: higher readings strengthen hawkish/USD bias.'
      : directionRule === 'lower_bullish'
      ? 'Configured rule: lower readings strengthen labor/growth & USD bias.'
      : 'Configured rule: neutral directional sensitivity.';

  return {
    actualVsForecast,
    actualVsPrevious,
    forecastVsPrevious,
    classification,
    marketBiasForUsd,
    interpretation: `${indicatorName || 'Release'} deviated by ${diffSign}${referenceDiff}${unit} vs ${
      actualVsForecast !== null ? 'forecast' : 'previous'
    }. ${directionContext}`,
  };
}

export function generateAssetScenarios(surprise: SurpriseResult): AssetScenario[] {
  const bias = surprise.marketBiasForUsd;
  const disclaimer =
    'Analytical interpretation only — not financial advice, price prediction, or a trading signal.';

  const hawkishTone =
    bias === 'Bullish USD'
      ? 'Current input skews hawkish / USD-supportive'
      : bias === 'Bearish USD'
      ? 'Current input skews dovish / USD-softening'
      : 'Current input suggests balanced / two-way macro reaction';

  return [
    {
      asset: 'XAUUSD',
      assetName: 'Gold / U.S. Dollar',
      regime: hawkishTone,
      drivers: [
        {
          factor: 'USD Strength & Weakness',
          condition:
            bias === 'Bullish USD'
              ? 'Stronger USD raises opportunity cost for non-yielding bullion.'
              : 'Softer USD typically eases dollar-denominated pricing pressure on gold.',
          analyticalBias:
            bias === 'Bullish USD' ? 'Headwind' : bias === 'Bearish USD' ? 'Tailwind' : 'Range-bound',
        },
        {
          factor: 'Interest-Rate Expectations',
          condition:
            'Higher-for-longer real yield pricing weighs on gold duration sensitivity; rate-cut repricing supports upside.',
          analyticalBias:
            bias === 'Bullish USD' ? 'Yield Pressure' : bias === 'Bearish USD' ? 'Yield Relief' : 'Balanced',
        },
        {
          factor: 'Inflation Surprises',
          condition:
            'Persistent inflation surprises cut two ways: near-term Fed hawkishness vs. longer-term purchasing-power hedging.',
          analyticalBias: 'Conditional on Real Yields',
        },
        {
          factor: 'Risk Sentiment',
          condition:
            'Risk-off stress or geopolitical shocks can override yield headwinds via safe-haven allocation.',
          analyticalBias: 'Safe-Haven Sensitive',
        },
      ],
      disclaimer,
    },
    {
      asset: 'DXY',
      assetName: 'U.S. Dollar Index',
      regime: hawkishTone,
      drivers: [
        {
          factor: 'Hawkish Fed Scenarios',
          condition:
            'Upside growth or sticky inflation prints reinforce front-end Treasury yields and widen U.S. rate differentials.',
          analyticalBias:
            bias === 'Bullish USD' ? 'Constructive' : 'Dependent on Powell/FOMC Guidance',
        },
        {
          factor: 'Dovish Fed Scenarios',
          condition:
            'Softening labor or disinflationary surprises pull forward rate-cut pricing and compress USD yield support.',
          analyticalBias:
            bias === 'Bearish USD' ? 'Softening Bias' : 'Counter-Scenario Watch',
        },
        {
          factor: 'Inflation Surprises',
          condition:
            'Core PCE / CPI surprises directly reprice FOMC dot-plot expectations and 2Y Treasury yields.',
          analyticalBias:
            bias === 'Bullish USD' ? 'Upside Rate Sensitivity' : bias === 'Bearish USD' ? 'Downside Rate Sensitivity' : 'Neutral',
        },
      ],
      disclaimer,
    },
    {
      asset: 'BTCUSD',
      assetName: 'Bitcoin / U.S. Dollar',
      regime: hawkishTone,
      drivers: [
        {
          factor: 'Liquidity Conditions',
          condition:
            'Net dollar liquidity (Fed balance sheet, TGA, RRP dynamics) remains a primary medium-term driver for digital assets.',
          analyticalBias:
            bias === 'Bearish USD' ? 'Liquidity Supportive' : bias === 'Bullish USD' ? 'Liquidity Tightening Risk' : 'Neutral',
        },
        {
          factor: 'Interest-Rate Expectations',
          condition:
            'Lower terminal rate expectations expand high-beta risk budgets; abrupt hawkish repricing compresses multiples.',
          analyticalBias:
            bias === 'Bullish USD' ? 'Rate Headwind' : bias === 'Bearish USD' ? 'Rate Tailwind' : 'Balanced',
        },
        {
          factor: 'Dollar Strength & Risk Appetite',
          condition:
            'Strong DXY rallies often coincide with equity/crypto risk reduction unless idiosyncratic ETF/spot flows dominate.',
          analyticalBias: 'Inverse DXY Correlation Watch',
        },
      ],
      disclaimer,
    },
    {
      asset: 'ETHUSD',
      assetName: 'Ethereum / U.S. Dollar',
      regime: hawkishTone,
      drivers: [
        {
          factor: 'Macro Liquidity',
          condition:
            'ETH typically exhibits higher beta to global M2 and Fed liquidity expectations than BTC during macro transitions.',
          analyticalBias:
            bias === 'Bearish USD' ? 'High-Beta Tailwind' : bias === 'Bullish USD' ? 'Tightening Sensitive' : 'Neutral',
        },
        {
          factor: 'Dollar Conditions',
          condition:
            'Sustained USD appreciation tends to tighten financial conditions across altcoin/ETH liquidity pools.',
          analyticalBias:
            bias === 'Bullish USD' ? 'Headwind' : bias === 'Bearish USD' ? 'Constructive' : 'Balanced',
        },
        {
          factor: 'Risk Appetite',
          condition:
            'Broad equity risk-on breadth supports ETH/BTC stability; risk-off deleveraging amplifies volatility.',
          analyticalBias: 'Risk-On Dependent',
        },
      ],
      disclaimer,
    },
  ];
}

export function computeAccuracySummary(records: ForecastRecord[]): AccuracySummary {
  const totalRecorded = records.length;
  if (totalRecorded === 0) {
    return {
      totalRecorded: 0,
      correctCount: 0,
      incorrectCount: 0,
      accuracyPercent: null,
    };
  }
  const correctCount = records.filter((r) => r.isCorrect).length;
  const incorrectCount = totalRecorded - correctCount;
  const accuracyPercent = Number(((correctCount / totalRecorded) * 100).toFixed(1));
  return {
    totalRecorded,
    correctCount,
    incorrectCount,
    accuracyPercent,
  };
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportForecastRecordsToCsv(records: ForecastRecord[]): string {
  const headers = [
    'id',
    'eventTitle',
    'currency',
    'dateUtc',
    'forecastValue',
    'actualValue',
    'previousValue',
    'expectedDirection',
    'actualDirection',
    'isCorrect',
    'notes',
  ];
  const rows = records.map((r) =>
    [
      r.id,
      r.eventTitle,
      r.currency,
      r.dateUtc,
      String(r.forecastValue),
      String(r.actualValue),
      r.previousValue === null ? '' : String(r.previousValue),
      r.expectedDirection,
      r.actualDirection,
      String(r.isCorrect),
      r.notes,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        cells.push(current);
        current = '';
      } else {
        current += ch;
      }
    }
  }
  cells.push(current);
  return cells;
}

export function parseForecastRecordsCsv(csvText: string): {
  records: ForecastRecord[];
  errors: string[];
} {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2) {
    return { records: [], errors: ['CSV must include a header row and at least one data row.'] };
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  const required = ['eventTitle', 'currency', 'dateUtc', 'forecastValue', 'actualValue'];
  for (const req of required) {
    if (!headers.includes(req)) {
      return { records: [], errors: [`Missing required CSV column: ${req}`] };
    }
  }

  const idx = (name: string) => headers.indexOf(name);
  const records: ForecastRecord[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 5) {
      errors.push(`Row ${i + 1}: insufficient columns.`);
      continue;
    }
    const eventTitle = sanitizeText(cols[idx('eventTitle')] ?? '', 140);
    const currency = sanitizeText(cols[idx('currency')] ?? 'USD', 8).toUpperCase();
    const dateUtc = sanitizeText(cols[idx('dateUtc')] ?? '', 40);
    const forecastValue = Number(cols[idx('forecastValue')]);
    const actualValue = Number(cols[idx('actualValue')]);
    const prevRaw = idx('previousValue') >= 0 ? cols[idx('previousValue')] : '';
    const previousValue = prevRaw !== '' && Number.isFinite(Number(prevRaw)) ? Number(prevRaw) : null;

    if (!eventTitle || !Number.isFinite(forecastValue) || !Number.isFinite(actualValue)) {
      errors.push(`Row ${i + 1}: invalid eventTitle, forecastValue, or actualValue.`);
      continue;
    }

    const expDirRaw = idx('expectedDirection') >= 0 ? cols[idx('expectedDirection')] : '';
    const actDirRaw = idx('actualDirection') >= 0 ? cols[idx('actualDirection')] : '';

    const expectedDirection: ForecastRecord['expectedDirection'] =
      expDirRaw === 'above_previous' || expDirRaw === 'below_previous' || expDirRaw === 'inline'
        ? expDirRaw
        : previousValue !== null
        ? forecastValue > previousValue
          ? 'above_previous'
          : forecastValue < previousValue
          ? 'below_previous'
          : 'inline'
        : 'inline';

    const actualDirection: ForecastRecord['actualDirection'] =
      actDirRaw === 'above_previous' || actDirRaw === 'below_previous' || actDirRaw === 'inline'
        ? actDirRaw
        : previousValue !== null
        ? actualValue > previousValue
          ? 'above_previous'
          : actualValue < previousValue
          ? 'below_previous'
          : 'inline'
        : 'inline';

    const isCorrectRaw = idx('isCorrect') >= 0 ? cols[idx('isCorrect')] : '';
    const isCorrect =
      isCorrectRaw === 'true'
        ? true
        : isCorrectRaw === 'false'
        ? false
        : expectedDirection === actualDirection;

    records.push({
      id: sanitizeText(cols[idx('id')] ?? '', 64) || `csv-${Date.now()}-${i}`,
      eventTitle,
      currency,
      dateUtc: dateUtc || new Date().toISOString().slice(0, 10),
      forecastValue,
      actualValue,
      previousValue,
      expectedDirection,
      actualDirection,
      isCorrect,
      notes: sanitizeText(idx('notes') >= 0 ? cols[idx('notes')] : '', 300),
    });
  }

  return { records, errors };
}

const VALID_IMPACTS: ImpactLevel[] = ['High', 'Medium', 'Low'];
const VALID_CATEGORIES: EventCategory[] = [
  'Central Bank',
  'Inflation',
  'Labor',
  'Growth',
  'Consumption',
  'Manufacturing',
  'Housing',
  'Trade',
  'Other',
];
const VALID_DIRECTIONS: BullishDirection[] = ['higher_bullish', 'lower_bullish', 'neutral'];

export function validateImportedJsonEvents(rawText: string): {
  events: EconomicEvent[];
  errors: string[];
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { events: [], errors: ['Invalid JSON syntax. Please check brackets, quotes, and commas.'] };
  }

  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).events)
    ? ((parsed as Record<string, unknown>).events as unknown[])
    : null;

  if (!list) {
    return {
      events: [],
      errors: ['JSON must be an array of events or an object containing an "events" array.'],
    };
  }

  const valid: EconomicEvent[] = [];
  const errors: string[] = [];

  list.forEach((item, index) => {
    if (!item || typeof item !== 'object') {
      errors.push(`Item #${index + 1}: must be a JSON object.`);
      return;
    }
    const obj = item as Record<string, unknown>;
    const title = sanitizeText(obj.title, 160);
    const currency = sanitizeText(obj.currency ?? 'USD', 6).toUpperCase();
    const timestampUtc = sanitizeText(obj.timestampUtc ?? obj.date, 40);

    if (!title || !timestampUtc || Number.isNaN(new Date(timestampUtc).getTime())) {
      errors.push(`Item #${index + 1}: missing valid "title" or ISO "timestampUtc".`);
      return;
    }

    const impactRaw = sanitizeText(obj.impact, 16) as ImpactLevel;
    const impact: ImpactLevel = VALID_IMPACTS.includes(impactRaw) ? impactRaw : 'Medium';

    const catRaw = sanitizeText(obj.category, 32) as EventCategory;
    const category: EventCategory = VALID_CATEGORIES.includes(catRaw) ? catRaw : 'Other';

    const dirRaw = sanitizeText(obj.expectedDirection, 24) as BullishDirection;
    const expectedDirection: BullishDirection = VALID_DIRECTIONS.includes(dirRaw)
      ? dirRaw
      : 'higher_bullish';

    valid.push({
      id: sanitizeText(obj.id, 64) || `imp-${Date.now()}-${index}`,
      title,
      currency: currency || 'USD',
      country: sanitizeText(obj.country ?? 'United States', 60) || 'United States',
      impact,
      category,
      timestampUtc: new Date(timestampUtc).toISOString(),
      forecast: sanitizeText(obj.forecast ?? '', 32),
      previous: sanitizeText(obj.previous ?? '', 32),
      actual: sanitizeText(obj.actual ?? '', 32),
      unit: sanitizeText(obj.unit ?? '%', 12),
      expectedDirection,
      source: sanitizeText(obj.source ?? 'Manual JSON Import', 80) || 'Manual JSON Import',
      origin: 'manual',
      completed: Boolean(obj.completed || sanitizeText(obj.actual ?? '', 32) !== ''),
      notes: sanitizeText(obj.notes ?? '', 400),
      updatedAt: new Date().toISOString(),
    });
  });

  return { events: valid, errors };
}
