import { ExternalLink, RefreshCw, ShieldAlert } from 'lucide-react';
import type {
  DataSourceStatus,
  EconomicEvent,
  FomcMeeting,
  VerifiedMacroSnapshot,
} from '../types/terminal';
import {
  computeCountdown,
  formatEventDate,
  formatEventTime,
  formatTimestampForDisplay,
} from '../lib/economics';

interface OverviewDashboardProps {
  macro: VerifiedMacroSnapshot;
  sources: DataSourceStatus[];
  events: EconomicEvent[];
  fomcMeetings: FomcMeeting[];
  timeZone: string;
  nowMs: number;
  isRefreshing: boolean;
  lastError: string | null;
  onRefreshSources: () => void;
  onOpenVerifyModal: () => void;
  onNavigateCalendar: () => void;
}

export function OverviewDashboard({
  macro,
  sources,
  events,
  fomcMeetings,
  timeZone,
  nowMs,
  isRefreshing,
  lastError,
  onRefreshSources,
  onOpenVerifyModal,
  onNavigateCalendar,
}: OverviewDashboardProps) {
  const upcomingHigh = events
    .filter(
      (ev) =>
        ev.impact === 'High' &&
        !ev.completed &&
        new Date(ev.timestampUtc).getTime() >= nowMs - 3600000
    )
    .sort(
      (a, b) =>
        new Date(a.timestampUtc).getTime() - new Date(b.timestampUtc).getTime()
    );

  const nextHighEvent = upcomingHigh[0] ?? null;
  const nextFomc =
    fomcMeetings.find((m) => m.status === 'upcoming') ?? fomcMeetings[0] ?? null;

  const fedPolicyRateText =
    macro.fedPolicyRateLower !== null && macro.fedPolicyRateUpper !== null
      ? `${macro.fedPolicyRateLower.toFixed(2)}% – ${macro.fedPolicyRateUpper.toFixed(2)}%`
      : 'DATA UNAVAILABLE';

  const cards = [
    {
      label: 'Federal Reserve Interest-Rate Outlook',
      value: macro.fedOutlookLabel ?? 'DATA UNAVAILABLE',
      meta: macro.fedOutlookLabel
        ? `Manual / Verified · ${formatTimestampForDisplay(macro.lastManualVerification, timeZone)}`
        : 'Unavailable via CORS · Enter verified FOMC stance',
      tone: macro.fedOutlookLabel ? 'text-blue-300' : 'text-amber-400',
    },
    {
      label: 'Next FOMC Meeting',
      value: nextFomc ? nextFomc.dateRangeLabel : 'DATA UNAVAILABLE',
      meta: nextFomc
        ? `${formatEventDate(nextFomc.decisionTimestampUtc, timeZone)} · ${computeCountdown(
            nextFomc.decisionTimestampUtc,
            nowMs
          )}${nextFomc.hasSep ? ' · Includes SEP' : ''}`
        : 'Schedule missing',
      tone: 'text-slate-100',
    },
    {
      label: 'Current Fed Policy Rate',
      value: fedPolicyRateText,
      meta:
        macro.fedPolicyRateLower !== null
          ? `${macro.fedPolicyRateSource ?? 'Manual Verification'} · Verified`
          : 'Federal Reserve CORS blocked · Verify manually',
      tone: macro.fedPolicyRateLower !== null ? 'text-emerald-400' : 'text-amber-400',
    },
    {
      label: 'Next High-Impact Economic Event',
      value: nextHighEvent ? nextHighEvent.title : 'No Upcoming Event',
      meta: nextHighEvent
        ? `${nextHighEvent.currency} · ${formatEventDate(
            nextHighEvent.timestampUtc,
            timeZone
          )} ${formatEventTime(nextHighEvent.timestampUtc, timeZone)} · ${computeCountdown(
            nextHighEvent.timestampUtc,
            nowMs
          )}`
        : 'Add events in Economic Calendar',
      tone: 'text-slate-100',
    },
    {
      label: 'High-Impact Event Count',
      value: String(upcomingHigh.length),
      meta: `Active uncompleted High-impact releases · ${timeZone}`,
      tone: upcomingHigh.length > 0 ? 'text-red-400' : 'text-slate-300',
    },
    {
      label: 'USD Economic Outlook',
      value: macro.usdOutlookLabel ?? 'DATA UNAVAILABLE',
      meta: macro.usdOutlookLabel
        ? 'Manual / Verified analyst input'
        : 'Requires manual macro verification',
      tone: macro.usdOutlookLabel ? 'text-slate-100' : 'text-amber-400',
    },
    {
      label: 'Market Risk Sentiment',
      value: macro.riskSentimentLabel ?? 'DATA UNAVAILABLE',
      meta: macro.riskSentimentLabel
        ? 'Manual / Verified macro regime'
        : 'Requires manual regime verification',
      tone: macro.riskSentimentLabel ? 'text-slate-100' : 'text-amber-400',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100">
            Macroeconomic Intelligence Overview
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Strict provenance discipline: live values show only verified public API responses or manual entries.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenVerifyModal}
            className="px-4 py-2 text-xs font-semibold rounded-md border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Verify / Update Macro State
          </button>
          <button
            type="button"
            onClick={onRefreshSources}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Refreshing Feeds...' : 'Refresh Public Feeds'}
          </button>
        </div>
      </div>

      {lastError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200"
        >
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-300">Feed Verification Notice</p>
            <p className="mt-0.5 text-amber-200/90">{lastError}</p>
          </div>
        </div>
      )}

      {/* 7 Required Intelligence Cards (3-column Fed tier + 4-column Market/Calendar tier) */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {cards.slice(0, 3).map((card) => (
            <div
              key={card.label}
              className="rounded-lg border border-slate-800 bg-[#0f172a] p-4 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-400">{card.label}</p>
                <p
                  className={`mt-2 font-mono text-lg font-semibold tabular-nums break-words ${card.tone}`}
                >
                  {card.value}
                </p>
              </div>
              <p className="mt-3 text-xs text-slate-500">{card.meta}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {cards.slice(3).map((card) => (
            <div
              key={card.label}
              className="rounded-lg border border-slate-800 bg-[#0f172a] p-4 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-400">{card.label}</p>
                <p
                  className={`mt-2 font-mono text-lg font-semibold tabular-nums break-words ${card.tone}`}
                >
                  {card.value}
                </p>
              </div>
              <p className="mt-3 text-xs text-slate-500">{card.meta}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Live Treasury Public Feed Result (if verified) */}
      <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              U.S. Treasury Average Interest Rates (Live Public API)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Source: U.S. Treasury Fiscal Data API · Record Date:{' '}
              <span className="font-mono text-slate-200">
                {macro.treasuryAvgRateDate ?? 'DATA UNAVAILABLE'}
              </span>
            </p>
          </div>
          <a
            href="https://fiscaldata.treasury.gov/datasets/average-interest-rates-treasury-securities/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300"
          >
            Official Treasury Dataset
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {isRefreshing ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-14 rounded bg-slate-800/50 animate-pulse"
              />
            ))}
          </div>
        ) : macro.treasuryAvgRates.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-800/80 pt-4">
            {macro.treasuryAvgRates.map((item) => (
              <div
                key={item.securityType}
                className="py-2 sm:py-0 sm:px-4 first:sm:pl-0 last:sm:pr-0"
              >
                <p className="text-xs text-slate-400 truncate" title={item.securityType}>
                  {item.securityType}
                </p>
                <p className="mt-1 font-mono text-base font-semibold text-emerald-400 tabular-nums">
                  {item.ratePct.toFixed(3)}%
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="pt-4 text-xs text-slate-400">
            No live Treasury rates loaded yet. Click <strong className="text-slate-200">Refresh Public Feeds</strong> to query the official CORS-enabled U.S. Treasury endpoint.
          </div>
        )}
      </div>

      {/* Data Source Provenance Grid */}
      <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Data Source Attribution &amp; Browser CORS Transparency
          </h2>
          <span className="text-xs text-slate-400">
            HTTPS-Only · Zero Private API Keys
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-5 pt-4">
          {sources.map((src) => {
            const statusText =
              src.status === 'verified'
                ? 'Live Public API Verified'
                : src.status === 'cors_blocked'
                ? 'CORS / Key Restricted'
                : src.status === 'error'
                ? 'Network / Endpoint Error'
                : 'Ready to Probe';
            const statusColor =
              src.status === 'verified'
                ? 'text-emerald-400'
                : src.status === 'cors_blocked'
                ? 'text-amber-400'
                : src.status === 'error'
                ? 'text-red-400'
                : 'text-slate-300';
            return (
              <div
                key={src.id}
                className="pb-4 border-b border-slate-800/70 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-200">{src.name}</h3>
                    <a
                      href={src.providerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${src.name}`}
                      className="text-blue-400 hover:text-blue-300 shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <p className={`mt-1 font-mono text-xs ${statusColor}`}>{statusText}</p>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                    {src.limitationNote}
                  </p>
                </div>
                <p className="mt-3 text-[11px] text-slate-500 font-mono tabular-nums">
                  Last checked: {formatTimestampForDisplay(src.lastChecked, timeZone)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming High-Impact Preview */}
      <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5">
        <div className="flex items-center justify-between gap-4 mb-3">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Upcoming High-Impact Schedule ({timeZone})
          </h2>
          <button
            type="button"
            onClick={onNavigateCalendar}
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
          >
            Open Full Calendar
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-2 font-semibold">Date</th>
                <th className="py-2.5 px-2 font-semibold">Time</th>
                <th className="py-2.5 px-2 font-semibold">CCY</th>
                <th className="py-2.5 px-2 font-semibold">Event</th>
                <th className="py-2.5 px-2 font-semibold text-right">Forecast</th>
                <th className="py-2.5 px-2 font-semibold text-right">Actual</th>
                <th className="py-2.5 px-2 font-semibold text-right">Countdown</th>
              </tr>
            </thead>
            <tbody>
              {upcomingHigh.slice(0, 5).map((ev) => (
                <tr
                  key={ev.id}
                  className="border-b border-slate-800/60 hover:bg-slate-800/30"
                >
                  <td className="py-2.5 px-2 font-mono tabular-nums text-slate-300 whitespace-nowrap">
                    {formatEventDate(ev.timestampUtc, timeZone)}
                  </td>
                  <td className="py-2.5 px-2 font-mono tabular-nums text-slate-300 whitespace-nowrap">
                    {formatEventTime(ev.timestampUtc, timeZone)}
                  </td>
                  <td className="py-2.5 px-2 font-mono font-semibold text-slate-200">
                    {ev.currency}
                  </td>
                  <td className="py-2.5 px-2 text-slate-100 font-medium">{ev.title}</td>
                  <td className="py-2.5 px-2 font-mono tabular-nums text-right text-slate-300">
                    {ev.forecast || '--'}
                  </td>
                  <td className="py-2.5 px-2 font-mono tabular-nums text-right text-slate-300">
                    {ev.actual || 'Pending'}
                  </td>
                  <td className="py-2.5 px-2 font-mono tabular-nums text-right text-blue-400 whitespace-nowrap">
                    {computeCountdown(ev.timestampUtc, nowMs)}
                  </td>
                </tr>
              ))}
              {upcomingHigh.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-400">
                    No active High-impact events scheduled. Add or import events in the Economic Calendar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
