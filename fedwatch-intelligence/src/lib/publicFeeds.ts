import { isSafeHttpsUrl, sanitizeText } from './economics';

export interface TreasuryProbeResult {
  ok: boolean;
  checkedAt: string;
  recordDate: string | null;
  rates: Array<{ securityType: string; ratePct: number }>;
  errorMessage: string | null;
}

const TREASURY_AVG_RATES_URL =
  'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates?sort=-record_date&page[size]=8';

/**
 * Queries the official U.S. Treasury Fiscal Data API (CORS-enabled, no API key required).
 * Strictly validates JSON structure and never fabricates fallback numbers.
 */
export async function probeTreasuryFiscalApi(signal?: AbortSignal): Promise<TreasuryProbeResult> {
  const checkedAt = new Date().toISOString();
  try {
    const response = await fetch(TREASURY_AVG_RATES_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });
    if (!response.ok) {
      return {
        ok: false,
        checkedAt,
        recordDate: null,
        rates: [],
        errorMessage: `HTTP ${response.status} from U.S. Treasury Fiscal Data API`,
      };
    }

    const json = (await response.json()) as unknown;
    if (!json || typeof json !== 'object' || !Array.isArray((json as Record<string, unknown>).data)) {
      return {
        ok: false,
        checkedAt,
        recordDate: null,
        rates: [],
        errorMessage: 'Unexpected payload structure from Treasury API.',
      };
    }

    const rows = (json as { data: Array<Record<string, unknown>> }).data;
    if (rows.length === 0) {
      return {
        ok: false,
        checkedAt,
        recordDate: null,
        rates: [],
        errorMessage: 'Treasury API returned zero rows.',
      };
    }

    const latestDate = sanitizeText(rows[0].record_date, 20);
    const rates = rows
      .filter((r) => sanitizeText(r.record_date, 20) === latestDate)
      .map((r) => ({
        securityType: sanitizeText(r.security_desc, 64),
        ratePct: Number(r.avg_interest_rate_amt),
      }))
      .filter((item) => item.securityType && Number.isFinite(item.ratePct))
      .slice(0, 5);

    if (rates.length === 0) {
      return {
        ok: false,
        checkedAt,
        recordDate: null,
        rates: [],
        errorMessage: 'No valid numeric interest rate entries found in Treasury response.',
      };
    }

    return {
      ok: true,
      checkedAt,
      recordDate: latestDate,
      rates,
      errorMessage: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network or CORS error';
    return {
      ok: false,
      checkedAt,
      recordDate: null,
      rates: [],
      errorMessage: `Unable to reach U.S. Treasury API (${sanitizeText(message, 120)}).`,
    };
  }
}

/**
 * Allows the user to fetch a custom CORS-enabled HTTPS JSON calendar feed URL.
 */
export async function fetchCustomPublicFeed(url: string): Promise<{
  ok: boolean;
  rawText: string;
  errorMessage: string | null;
}> {
  if (!isSafeHttpsUrl(url)) {
    return {
      ok: false,
      rawText: '',
      errorMessage: 'Feed URL must use HTTPS (e.g., https://...).',
    };
  }
  try {
    const response = await fetch(url.trim(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return {
        ok: false,
        rawText: '',
        errorMessage: `HTTP ${response.status} while fetching custom feed.`,
      };
    }
    const text = await response.text();
    return { ok: true, rawText: text, errorMessage: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'CORS or network failure';
    return {
      ok: false,
      rawText: '',
      errorMessage: `Browser could not access feed (${sanitizeText(msg, 120)}). Verify CORS headers on the target endpoint or paste JSON manually.`,
    };
  }
}
