import type {
  DataSourceStatus,
  EconomicEvent,
  FomcMeeting,
  ForecastRecord,
  VerifiedMacroSnapshot,
} from '../types/terminal';

export const INITIAL_DATA_SOURCES: DataSourceStatus[] = [
  {
    id: 'treasury_fiscal',
    name: 'U.S. Treasury Fiscal Data API',
    providerUrl: 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates',
    corsSupported: true,
    requiresApiKey: false,
    status: 'idle',
    lastChecked: null,
    lastUpdatedData: null,
    summary: 'Official U.S. Treasury public JSON API (no API key required, browser CORS permitted).',
    limitationNote: 'Publishes monthly average interest rates on U.S. Treasury securities; does not publish FOMC target probabilities.',
  },
  {
    id: 'federal_reserve',
    name: 'Board of Governors of the Federal Reserve',
    providerUrl: 'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm',
    corsSupported: false,
    requiresApiKey: false,
    status: 'cors_blocked',
    lastChecked: null,
    lastUpdatedData: null,
    summary: 'Official FOMC calendar, statements, SEP dot plots, and H.15 Selected Interest Rates.',
    limitationNote: 'federalreserve.gov does not send Access-Control-Allow-Origin headers for cross-origin browser JavaScript on Blogger. Use the official links or Manual Verification / JSON Import.',
  },
  {
    id: 'fred',
    name: 'Federal Reserve Economic Data (FRED)',
    providerUrl: 'https://fred.stlouisfed.org/series/FEDFUNDS',
    corsSupported: false,
    requiresApiKey: true,
    status: 'cors_blocked',
    lastChecked: null,
    lastUpdatedData: null,
    summary: 'St. Louis Fed time-series repository (DFF, FEDFUNDS, CPIAUCSL, UNRATE).',
    limitationNote: 'FRED JSON API requires a private API key (never embed private keys in public Blogger themes), and direct CSV endpoints block browser CORS.',
  },
  {
    id: 'bls',
    name: 'U.S. Bureau of Labor Statistics (BLS)',
    providerUrl: 'https://www.bls.gov/schedule/news_release/cpi.htm',
    corsSupported: false,
    requiresApiKey: false,
    status: 'cors_blocked',
    lastChecked: null,
    lastUpdatedData: null,
    summary: 'Official CPI, PPI, Employment Situation (Non-Farm Payrolls), and JOLTS releases.',
    limitationNote: 'BLS public API v2 restricts unauthenticated cross-origin browser requests. Check official schedule links and enter verified prints manually or via JSON/CSV import.',
  },
  {
    id: 'bea',
    name: 'U.S. Bureau of Economic Analysis (BEA)',
    providerUrl: 'https://www.bea.gov/news/schedule',
    corsSupported: false,
    requiresApiKey: true,
    status: 'cors_blocked',
    lastChecked: null,
    lastUpdatedData: null,
    summary: 'Official U.S. GDP, Core PCE Price Index, and Personal Income/Outlays.',
    limitationNote: 'BEA API requires a registered UserID key and does not support key-free browser CORS requests from Blogspot.',
  },
];

export const INITIAL_MACRO_SNAPSHOT: VerifiedMacroSnapshot = {
  fedPolicyRateLower: null,
  fedPolicyRateUpper: null,
  fedPolicyRateSource: null,
  fedPolicyRateUpdatedAt: null,
  fedOutlookLabel: null,
  usdOutlookLabel: null,
  riskSentimentLabel: null,
  treasuryAvgRateDate: null,
  treasuryAvgRates: [],
  lastManualVerification: null,
};

export const INITIAL_FOMC_MEETINGS: FomcMeeting[] = [
  {
    id: 'fomc-2026-12',
    dateRangeLabel: 'Dec 8–9, 2026',
    decisionTimestampUtc: '2026-12-09T19:00:00Z',
    hasSep: true,
    statementUrl: 'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm',
    status: 'upcoming',
    decisionRateRange: null,
    decisionSummary: null,
    origin: 'scheduled_reference',
  },
  {
    id: 'fomc-2027-01',
    dateRangeLabel: 'Jan 26–27, 2027',
    decisionTimestampUtc: '2027-01-27T19:00:00Z',
    hasSep: false,
    statementUrl: 'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm',
    status: 'upcoming',
    decisionRateRange: null,
    decisionSummary: null,
    origin: 'scheduled_reference',
  },
  {
    id: 'fomc-2027-03',
    dateRangeLabel: 'Mar 16–17, 2027',
    decisionTimestampUtc: '2027-03-17T18:00:00Z',
    hasSep: true,
    statementUrl: 'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm',
    status: 'upcoming',
    decisionRateRange: null,
    decisionSummary: null,
    origin: 'scheduled_reference',
  },
  {
    id: 'fomc-2027-04',
    dateRangeLabel: 'Apr 27–28, 2027',
    decisionTimestampUtc: '2027-04-28T18:00:00Z',
    hasSep: false,
    statementUrl: 'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm',
    status: 'upcoming',
    decisionRateRange: null,
    decisionSummary: null,
    origin: 'scheduled_reference',
  },
  {
    id: 'fomc-2026-10',
    dateRangeLabel: 'Oct 27–28, 2026',
    decisionTimestampUtc: '2026-10-28T18:00:00Z',
    hasSep: false,
    statementUrl: 'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm',
    status: 'completed',
    decisionRateRange: null,
    decisionSummary: 'Awaiting manual verification or imported official statement record.',
    origin: 'scheduled_reference',
  },
];

function buildUtcRelative(dayOffset: number, hourUtc: number, minuteUtc: number, now: Date): string {
  const target = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + dayOffset, hourUtc, minuteUtc, 0)
  );
  return target.toISOString();
}

export function createStarterCalendarEvents(now: Date = new Date()): EconomicEvent[] {
  const updated = now.toISOString();
  return [
    {
      id: 'ref-nfib-today',
      title: 'NFIB Small Business Optimism Index',
      currency: 'USD',
      country: 'United States',
      impact: 'Low',
      category: 'Manufacturing',
      timestampUtc: buildUtcRelative(0, 11, 0, now),
      forecast: '',
      previous: '',
      actual: '',
      unit: 'pts',
      expectedDirection: 'higher_bullish',
      source: 'Scheduled Reference (Manual Entry)',
      origin: 'scheduled_reference',
      completed: false,
      notes: 'Enter verified consensus forecast & actual print from official NFIB release.',
      updatedAt: updated,
    },
    {
      id: 'ref-unit-labor-today',
      title: 'U.S. Revised Nonfarm Productivity & Unit Labor Costs',
      currency: 'USD',
      country: 'United States',
      impact: 'Medium',
      category: 'Labor',
      timestampUtc: buildUtcRelative(0, 13, 30, now),
      forecast: '',
      previous: '',
      actual: '',
      unit: '%',
      expectedDirection: 'higher_bullish',
      source: 'BLS Release Schedule (Manual Entry)',
      origin: 'scheduled_reference',
      completed: false,
      notes: 'Verify directly on bls.gov before marking completed.',
      updatedAt: updated,
    },
    {
      id: 'ref-fomc-rate-tomorrow',
      title: 'FOMC Federal Funds Rate Decision & Statement',
      currency: 'USD',
      country: 'United States',
      impact: 'High',
      category: 'Central Bank',
      timestampUtc: buildUtcRelative(1, 19, 0, now),
      forecast: '',
      previous: '',
      actual: '',
      unit: '%',
      expectedDirection: 'higher_bullish',
      source: 'Federal Reserve FOMC Calendar',
      origin: 'scheduled_reference',
      completed: false,
      notes: 'Official statement released at 14:00 ET (19:00 UTC); press conference follows 30 minutes later.',
      updatedAt: updated,
    },
    {
      id: 'ref-fomc-presser-tomorrow',
      title: 'FOMC Press Conference (Chair Remarks)',
      currency: 'USD',
      country: 'United States',
      impact: 'High',
      category: 'Central Bank',
      timestampUtc: buildUtcRelative(1, 19, 30, now),
      forecast: '',
      previous: '',
      actual: '',
      unit: '',
      expectedDirection: 'neutral',
      source: 'Federal Reserve FOMC Calendar',
      origin: 'scheduled_reference',
      completed: false,
      notes: 'Monitor forward guidance on balance sheet runoff and neutral rate assumptions.',
      updatedAt: updated,
    },
    {
      id: 'ref-cpi-day2',
      title: 'U.S. Consumer Price Index (CPI m/m & Core CPI)',
      currency: 'USD',
      country: 'United States',
      impact: 'High',
      category: 'Inflation',
      timestampUtc: buildUtcRelative(2, 13, 30, now),
      forecast: '',
      previous: '',
      actual: '',
      unit: '%',
      expectedDirection: 'higher_bullish',
      source: 'BLS Schedule (Manual Entry)',
      origin: 'scheduled_reference',
      completed: false,
      notes: 'Higher-than-forecast inflation typically tightens Fed rate expectations (bullish USD, headwind for rate-sensitive duration).',
      updatedAt: updated,
    },
    {
      id: 'ref-claims-day2',
      title: 'U.S. Initial Jobless Claims',
      currency: 'USD',
      country: 'United States',
      impact: 'Medium',
      category: 'Labor',
      timestampUtc: buildUtcRelative(2, 13, 30, now),
      forecast: '',
      previous: '',
      actual: '',
      unit: 'K',
      expectedDirection: 'lower_bullish',
      source: 'U.S. Dept. of Labor (Manual Entry)',
      origin: 'scheduled_reference',
      completed: false,
      notes: 'Lower claims indicate tighter labor conditions (configured Lower = Bullish USD).',
      updatedAt: updated,
    },
    {
      id: 'ref-ecb-day3',
      title: 'ECB Main Refinancing Rate & Monetary Policy Statement',
      currency: 'EUR',
      country: 'Euro Area',
      impact: 'High',
      category: 'Central Bank',
      timestampUtc: buildUtcRelative(3, 13, 15, now),
      forecast: '',
      previous: '',
      actual: '',
      unit: '%',
      expectedDirection: 'higher_bullish',
      source: 'ECB Official Schedule (Manual Entry)',
      origin: 'scheduled_reference',
      completed: false,
      notes: 'Cross-check EUR/USD rate differential impacts on DXY.',
      updatedAt: updated,
    },
    {
      id: 'ref-ppi-day4',
      title: 'U.S. Producer Price Index (PPI m/m)',
      currency: 'USD',
      country: 'United States',
      impact: 'Medium',
      category: 'Inflation',
      timestampUtc: buildUtcRelative(4, 13, 30, now),
      forecast: '',
      previous: '',
      actual: '',
      unit: '%',
      expectedDirection: 'higher_bullish',
      source: 'BLS Schedule (Manual Entry)',
      origin: 'scheduled_reference',
      completed: false,
      notes: 'Upstream wholesale price inputs feeding Core PCE components.',
      updatedAt: updated,
    },
    {
      id: 'ref-retail-day6',
      title: 'U.S. Advance Monthly Retail Sales (m/m)',
      currency: 'USD',
      country: 'United States',
      impact: 'High',
      category: 'Consumption',
      timestampUtc: buildUtcRelative(6, 13, 30, now),
      forecast: '',
      previous: '',
      actual: '',
      unit: '%',
      expectedDirection: 'higher_bullish',
      source: 'U.S. Census Bureau (Manual Entry)',
      origin: 'scheduled_reference',
      completed: false,
      notes: 'Control group retail sales feed directly into BEA quarterly GDP consumption.',
      updatedAt: updated,
    },
  ];
}

export const INITIAL_FORECAST_RECORDS: ForecastRecord[] = [];

export const DOC_INSTALLATION_GUIDE = `# FedWatch Intelligence — Blogger Installation Guide

## Prerequisites
- A Blogger.com (Blogspot) account and blog.
- No Cloudflare Workers, external backend servers, or paid API keys are required.
- Always back up your existing Blogger theme before restoring a new XML file.

## Step-by-Step Installation (Blogger -> Theme -> Restore)
1. Download \`fedwatch-intelligence-theme.xml\` (either directly or extract it from \`fedwatch-intelligence-blogger-package.zip\`).
2. Sign in to **Blogger.com** and select your target blog from the top-left dropdown.
3. In the left navigation menu, click **Theme**.
4. Click the downward arrow next to the **Customize** button and select **Backup** -> **Download** to save a copy of your current theme.
5. Click the same dropdown arrow again and select **Restore** -> **Upload**.
6. Choose \`fedwatch-intelligence-theme.xml\` from your computer.
7. Wait for the confirmation toast: *"Theme restored successfully"*.
8. Click **View blog** to verify the live terminal renders cleanly over HTTPS.

## Post-Install Blogger Settings (Recommended)
- **HTTPS Redirect**: Go to **Settings -> HTTPS** and enable **HTTPS Redirect** so the Notification API and public HTTPS feeds operate without mixed-content restrictions.
- **Mobile Theme**: In **Theme -> Mobile Settings** (dropdown arrow next to Customize), ensure **Desktop** is selected so Blogger serves your responsive custom theme on mobile devices rather than Blogger's legacy mobile wrapper.
- **Blogger Posts / Layout Widgets**: The theme includes a clean \`Blog1\` widget section below the terminal (collapsible) so your standard Blogger posts remain accessible if you publish macro commentary articles.
`;

export const DOC_DATA_SOURCES = `# Data-Source Documentation & CORS Transparency

FedWatch Intelligence strictly refuses to fabricate live financial values or embed private API keys in public client-side JavaScript.

## 1. Browser-Accessible Public Sources (CORS Supported)
- **U.S. Treasury Fiscal Data API** (\`https://api.fiscaldata.treasury.gov\`)
  - **Access**: Free, unauthenticated HTTPS JSON API with permissive CORS headers.
  - **Used For**: Official U.S. Treasury average interest rates across marketable/non-marketable securities and reference date verification.
  - **Limitation**: Publishes monthly Treasury security averages; does not provide real-time intraday FOMC probabilities.

## 2. Official Sources Restricted by CORS or Private API Keys
Because Blogger themes execute purely inside the visitor's browser without a backend proxy:
- **Federal Reserve (\`federalreserve.gov\`)**: Official HTML/XML pages do not send \`Access-Control-Allow-Origin: *\` headers. Direct browser \`fetch()\` calls from a \`blogspot.com\` domain are blocked by browser Same-Origin Policy.
- **FRED (\`fred.stlouisfed.org\`)**: Requires a personal API key for JSON queries and blocks cross-origin browser CSV fetches. Embedding a private FRED key inside Blogger XML would expose it publicly to every visitor.
- **U.S. BLS (\`bls.gov\`) & BEA (\`bea.gov\`)**: Public APIs either restrict cross-origin browser calls or require registered UserIDs.

## 3. How FedWatch Intelligence Handles Unavailable Sources
- Any unverified live value explicitly displays **DATA UNAVAILABLE** (for policy rate) or **CONNECT DATA SOURCE** (for FOMC probabilities).
- Users can verify official numbers via one-click outbound links and enter/import verified figures via **Manual Verification**, **JSON Import**, or **CSV Import**, which are stored in browser \`localStorage\` with clear \`[MANUAL / VERIFIED]\` provenance labels.
- Advanced users may optionally plug in their own CORS-enabled public JSON feed URL inside the Data Sources panel.
`;

export const DOC_AUTO_VS_MANUAL = `# Automatic vs. Manual Features

## Automatic Client-Side Features
- **Public Treasury Feed Probe**: Automatically queries the U.S. Treasury Fiscal Data API (on load or when clicking **Refresh Sources**), validates JSON schema, and updates the Treasury reference card with timestamp attribution.
- **Timezone Conversion & Countdowns**: Automatically converts all event UTC timestamps into the visitor's local timezone or **Asia/Kolkata (IST)**, updating live \`DDd HHh MMm SSs\` countdown timers every second.
- **Calendar Filtering & Sorting**: Real-time filtering by Today, Tomorrow, This Week, Next 7 Days, search query, currency, impact level, and category.
- **Surprise Calculator & Asset Scenarios**: Instant mathematical comparison of Actual vs Forecast, Actual vs Previous, and Forecast vs Previous, honoring indicator-specific bullish/bearish rules and generating analytical scenarios for XAUUSD, DXY, BTCUSD, and ETHUSD.
- **Browser Notifications**: Monitors upcoming watched or high-impact events while the browser tab remains open and triggers native Web Notifications at the configured reminder lead time.

## Manual & LocalStorage-Backed Features
- **Verified Policy Rate & Macro Outlook**: Enter verified FOMC target range, Fed outlook, USD bias, and risk sentiment with source attribution.
- **Economic Calendar CRUD**: Add custom events, edit forecasts/actuals/previous values, mark events completed, add analyst notes, and delete entries.
- **JSON & CSV Import/Export**: Import validated JSON event batches (with duplicate protection) and export/import Forecast Accuracy Tracker records as CSV.
`;

export const DOC_TESTING_CHECKLIST = `# Pre-Deployment Testing Checklist

1. **XML Validation**: Run the built-in XML validator (zero unescaped \`&\`, valid \`<b:skin>\`, \`<b:section>\`, and \`Blog1\` widget).
2. **Blogger Restore Test**: Upload \`fedwatch-intelligence-theme.xml\` in Blogger -> Theme -> Restore and confirm zero parse errors.
3. **HTTPS Verification**: Load the live \`https://<yourblog>.blogspot.com\` URL and confirm zero mixed-content console errors.
4. **Timezone Switching**: Toggle between Local Timezone and **Asia/Kolkata (IST)** and verify event dates/times shift accurately (+05:30 UTC).
5. **Calendar CRUD & Persistence**: Add an economic event, reload the page, and verify it persists in \`localStorage\`; edit its Actual value, mark completed, then delete it.
6. **Surprise Calculator Directionality**: Test an indicator with \`Lower = Bullish\` (e.g., Initial Jobless Claims) and verify a lower-than-forecast Actual classifies as a Positive Surprise.
7. **CSV Export / Import**: Log at least one forecast record, export CSV, clear records, and re-import the CSV file.
8. **Notification Permission**: Enable notifications, grant browser permission, and verify reminder settings save properly.
9. **Mobile Viewport**: Inspect at 390px width to confirm horizontal table scroll, readable cards, and responsive sidebar drawer.
`;

export const DOC_TROUBLESHOOTING = `# Troubleshooting Guide

## 1. Blogger Theme Restore Shows an XML Parse Error
- Ensure you uploaded \`fedwatch-intelligence-theme.xml\` directly (do not upload the \`.zip\` file to Blogger—extract the \`.xml\` file first).
- If you manually edited the XML, verify all JavaScript remains inside \`//<![CDATA[ ... //]]>\` and CSS inside \`<b:skin><![CDATA[ ... ]]></b:skin>\`.

## 2. Public Data Source Shows "CORS / Network Blocked" or "DATA UNAVAILABLE"
- This is expected behavior when an upstream government site blocks browser cross-origin requests or when running offline.
- Click the official source link on the card to read the official release, then use **Verify / Update Macro Data** or **Import JSON** to record the verified value locally.

## 3. Browser Notifications Do Not Fire
- Ensure the blog is served over **HTTPS** (required by the Web Notifications API).
- Confirm browser notification permission is set to **Allow** for your domain.
- Because Blogger themes run purely in the browser without a push server, the FedWatch Intelligence tab must remain open in the background for scheduled LocalStorage countdown alerts to trigger.

## 4. Saved Events Disappeared
- User-added events and forecast records are saved in the browser's \`localStorage\`. Clearing browser site data or opening an Incognito/Private window starts a fresh local store. Use **Export CSV / JSON** regularly to back up your custom records.
`;
