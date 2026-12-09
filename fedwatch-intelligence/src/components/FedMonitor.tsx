import { ExternalLink } from 'lucide-react';
import type { FomcMeeting, VerifiedMacroSnapshot } from '../types/terminal';
import { computeCountdown, formatEventDate, formatEventTime } from '../lib/economics';

interface FedMonitorProps {
  macro: VerifiedMacroSnapshot;
  meetings: FomcMeeting[];
  timeZone: string;
  nowMs: number;
  onOpenVerifyModal: () => void;
  onUpdateMeetingDecision: (id: string, rateRange: string, summary: string) => void;
}

const OFFICIAL_FED_LINKS = [
  {
    label: 'FOMC Meeting Calendars, Statements & Minutes',
    url: 'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm',
  },
  {
    label: 'Federal Open Market Committee Policy Rate & Implementation',
    url: 'https://www.federalreserve.gov/monetarypolicy/openmarket.htm',
  },
  {
    label: 'H.15 Selected Interest Rates (Daily / Monthly)',
    url: 'https://www.federalreserve.gov/releases/h15/',
  },
  {
    label: 'Summary of Economic Projections (SEP) & Beige Book',
    url: 'https://www.federalreserve.gov/monetarypolicy/beige-book-default.htm',
  },
  {
    label: 'FRED Effective Federal Funds Rate (FEDFUNDS)',
    url: 'https://fred.stlouisfed.org/series/FEDFUNDS',
  },
];

export function FedMonitor({
  macro,
  meetings,
  timeZone,
  nowMs,
  onOpenVerifyModal,
  onUpdateMeetingDecision,
}: FedMonitorProps) {
  const rateDisplay =
    macro.fedPolicyRateLower !== null && macro.fedPolicyRateUpper !== null
      ? `${macro.fedPolicyRateLower.toFixed(2)}% – ${macro.fedPolicyRateUpper.toFixed(2)}%`
      : 'DATA UNAVAILABLE';

  const nextMeeting = meetings.find((m) => m.status === 'upcoming') ?? meetings[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100">
            Federal Reserve &amp; FOMC Monitoring Center
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Official FOMC schedule, rate decision history, policy scenarios, and strict source verification.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenVerifyModal}
          className="px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-500 cursor-pointer"
        >
          Verify Current Policy Rate
        </button>
      </div>

      {/* Top Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5">
          <p className="text-xs text-slate-400">Current Fed Policy Target Range</p>
          <p
            className={`mt-2 font-mono text-xl font-semibold tabular-nums ${
              macro.fedPolicyRateLower !== null ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {rateDisplay}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            {macro.fedPolicyRateLower !== null
              ? `Verified manually (${macro.fedPolicyRateSource ?? 'federalreserve.gov'})`
              : 'Direct browser fetch blocked by CORS; verify from official Fed statement.'}
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5">
          <p className="text-xs text-slate-400">FOMC Implied Rate Probabilities</p>
          <p className="mt-2 font-mono text-xl font-semibold text-amber-400">
            CONNECT DATA SOURCE
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Probability futures pricing is never invented. Connect a licensed or CORS-permitted feed to populate live odds.
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5">
          <p className="text-xs text-slate-400">Next Scheduled FOMC Decision</p>
          <p className="mt-2 font-mono text-xl font-semibold text-slate-100">
            {nextMeeting ? nextMeeting.dateRangeLabel : 'DATA UNAVAILABLE'}
          </p>
          <p className="mt-2 text-xs text-slate-400 font-mono tabular-nums">
            {nextMeeting
              ? `${formatEventDate(nextMeeting.decisionTimestampUtc, timeZone)} ${formatEventTime(
                  nextMeeting.decisionTimestampUtc,
                  timeZone
                )} · ${computeCountdown(nextMeeting.decisionTimestampUtc, nowMs)}`
              : '--'}
          </p>
        </div>
      </div>

      {/* Policy Scenarios */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-2">
          <h2 className="font-display text-base font-semibold text-red-400">
            Rate Hike Scenario
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Contingent on persistent upside inflation surprises (Core PCE / Services ex-housing) or tight labor acceleration. Typically lifts 2Y Treasury yields, strengthens DXY, and pressures rate-sensitive equities, BTCUSD, and XAUUSD.
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-2">
          <h2 className="font-display text-base font-semibold text-blue-400">
            Hold Scenario
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Committee maintains the target range while evaluating incoming inflation and payroll lags. Market focus concentrates on statement wording changes, dissenting votes, QT pace, and SEP median dot shifts.
          </p>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-2">
          <h2 className="font-display text-base font-semibold text-emerald-400">
            Rate Cut Scenario
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Contingent on sustained disinflation confidence toward 2% or rising unemployment risks. Typically compresses front-end real yields, softens USD support, and eases macro liquidity constraints for gold and digital assets.
          </p>
        </div>
      </div>

      {/* FOMC Calendar & Decision History */}
      <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-slate-100">
            FOMC Meeting Calendar &amp; Rate Decision History ({timeZone})
          </h2>
          <span className="text-xs text-slate-400">
            Click &ldquo;Record Decision&rdquo; to log verified official outcomes locally
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-3 font-semibold">Meeting Dates</th>
                <th className="py-2.5 px-3 font-semibold">Decision Timestamp</th>
                <th className="py-2.5 px-3 font-semibold">SEP / Dots</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold">Verified Rate Decision</th>
                <th className="py-2.5 px-3 font-semibold text-right">Official Statement</th>
              </tr>
            </thead>
            <tbody>
              {meetings.map((m) => (
                <tr key={m.id} className="border-b border-slate-800/70 hover:bg-slate-800/30">
                  <td className="py-3 px-3 font-medium text-slate-100 whitespace-nowrap">
                    {m.dateRangeLabel}
                  </td>
                  <td className="py-3 px-3 font-mono tabular-nums text-slate-300 whitespace-nowrap">
                    {formatEventDate(m.decisionTimestampUtc, timeZone)}{' '}
                    {formatEventTime(m.decisionTimestampUtc, timeZone)}
                  </td>
                  <td className="py-3 px-3 text-slate-300">
                    {m.hasSep ? 'Includes SEP' : 'Statement Only'}
                  </td>
                  <td className="py-3 px-3 text-slate-300 capitalize">{m.status}</td>
                  <td className="py-3 px-3 font-mono text-slate-200">
                    {m.decisionRateRange ? (
                      <span>
                        {m.decisionRateRange}
                        {m.decisionSummary ? ` · ${m.decisionSummary}` : ''}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateMeetingDecision(
                            m.id,
                            macro.fedPolicyRateLower !== null && macro.fedPolicyRateUpper !== null
                              ? `${macro.fedPolicyRateLower.toFixed(2)}%–${macro.fedPolicyRateUpper.toFixed(2)}%`
                              : 'Verified via FOMC',
                            'Manually recorded from federalreserve.gov'
                          )
                        }
                        className="text-amber-400 hover:text-amber-300 underline cursor-pointer"
                      >
                        DATA UNAVAILABLE · Record Verified
                      </button>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <a
                      href={m.statementUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300"
                    >
                      Fed Statement
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Federal Reserve Sources */}
      <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5">
        <h2 className="font-display text-base font-semibold text-slate-100 mb-3">
          Official Federal Reserve &amp; FRED Primary Sources
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {OFFICIAL_FED_LINKS.map((item) => (
            <a
              key={item.url}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-md border border-slate-800 bg-[#0b1220] px-3.5 py-2.5 text-xs text-slate-200 hover:border-blue-500/40 hover:text-blue-300 transition-colors"
            >
              <span>{item.label}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 text-blue-400" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
