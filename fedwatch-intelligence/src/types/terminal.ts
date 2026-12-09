export type ImpactLevel = 'High' | 'Medium' | 'Low';

export type EventCategory =
  | 'Central Bank'
  | 'Inflation'
  | 'Labor'
  | 'Growth'
  | 'Consumption'
  | 'Manufacturing'
  | 'Housing'
  | 'Trade'
  | 'Other';

export type DataOrigin = 'manual' | 'live_public' | 'scheduled_reference' | 'unavailable';

export type BullishDirection = 'higher_bullish' | 'lower_bullish' | 'neutral';

export type DateRangeFilter = 'today' | 'tomorrow' | 'week' | 'next7days' | 'all';

export type SortField = 'timestamp' | 'impact' | 'currency' | 'title';
export type SortDirection = 'asc' | 'desc';

export interface EconomicEvent {
  id: string;
  title: string;
  currency: string;
  country: string;
  impact: ImpactLevel;
  category: EventCategory;
  /** ISO-8601 UTC timestamp */
  timestampUtc: string;
  forecast: string;
  previous: string;
  actual: string;
  unit: string;
  expectedDirection: BullishDirection;
  source: string;
  origin: DataOrigin;
  completed: boolean;
  notes: string;
  updatedAt: string;
}

export interface DataSourceStatus {
  id: string;
  name: string;
  providerUrl: string;
  corsSupported: boolean;
  requiresApiKey: boolean;
  status: 'verified' | 'unavailable' | 'cors_blocked' | 'error' | 'idle';
  lastChecked: string | null;
  lastUpdatedData: string | null;
  summary: string;
  limitationNote: string;
}

export interface VerifiedMacroSnapshot {
  fedPolicyRateLower: number | null;
  fedPolicyRateUpper: number | null;
  fedPolicyRateSource: string | null;
  fedPolicyRateUpdatedAt: string | null;
  fedOutlookLabel: string | null;
  usdOutlookLabel: string | null;
  riskSentimentLabel: string | null;
  treasuryAvgRateDate: string | null;
  treasuryAvgRates: Array<{
    securityType: string;
    ratePct: number;
  }>;
  lastManualVerification: string | null;
}

export interface FomcMeeting {
  id: string;
  dateRangeLabel: string;
  decisionTimestampUtc: string;
  hasSep: boolean;
  statementUrl: string;
  status: 'upcoming' | 'completed';
  decisionRateRange: string | null;
  decisionSummary: string | null;
  origin: DataOrigin;
}

export interface SurpriseCalculationInput {
  indicatorName: string;
  actual: number | null;
  forecast: number | null;
  previous: number | null;
  unit: string;
  directionRule: BullishDirection;
  tolerance?: number;
}

export type SurpriseClassification =
  | 'Positive Surprise'
  | 'Negative Surprise'
  | 'In Line with Expectations'
  | 'Awaiting Actual Release';

export interface SurpriseResult {
  actualVsForecast: number | null;
  actualVsPrevious: number | null;
  forecastVsPrevious: number | null;
  classification: SurpriseClassification;
  marketBiasForUsd: 'Bullish USD' | 'Bearish USD' | 'Neutral / Mixed' | 'Pending';
  interpretation: string;
}

export interface AssetScenario {
  asset: 'XAUUSD' | 'DXY' | 'BTCUSD' | 'ETHUSD';
  assetName: string;
  regime: string;
  drivers: Array<{
    factor: string;
    condition: string;
    analyticalBias: string;
  }>;
  disclaimer: string;
}

export interface NotificationConfig {
  enabled: boolean;
  reminderMinutes: number;
  impacts: ImpactLevel[];
  watchedEventIds: string[];
  lastTriggeredIds: string[];
}

export interface ForecastRecord {
  id: string;
  eventTitle: string;
  currency: string;
  dateUtc: string;
  forecastValue: number;
  actualValue: number;
  previousValue: number | null;
  expectedDirection: 'above_previous' | 'below_previous' | 'inline';
  actualDirection: 'above_previous' | 'below_previous' | 'inline';
  isCorrect: boolean;
  notes: string;
}

export interface AccuracySummary {
  totalRecorded: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPercent: number | null;
}

export interface XmlValidationReport {
  validXml: boolean;
  bloggerCompatible: boolean;
  httpsOnly: boolean;
  noPrivateKeys: boolean;
  errors: string[];
  warnings: string[];
  checks: Array<{
    name: string;
    passed: boolean;
    detail: string;
  }>;
}
