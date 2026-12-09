import { useCallback, useEffect, useState } from 'react';
import { TopHeader, type ActiveTab } from './components/TopHeader';
import { SidebarNav } from './components/SidebarNav';
import { OverviewDashboard } from './components/OverviewDashboard';
import { EconomicCalendar } from './components/EconomicCalendar';
import { SurpriseAndScenarios } from './components/SurpriseAndScenarios';
import { FedMonitor } from './components/FedMonitor';
import { ForecastTracker } from './components/ForecastTracker';
import { AlertsSettings } from './components/AlertsSettings';
import { BloggerExportHub } from './components/BloggerExportHub';
import type {
  DataSourceStatus,
  EconomicEvent,
  FomcMeeting,
  ForecastRecord,
  NotificationConfig,
  VerifiedMacroSnapshot,
} from './types/terminal';
import {
  INITIAL_DATA_SOURCES,
  INITIAL_FOMC_MEETINGS,
  INITIAL_FORECAST_RECORDS,
  INITIAL_MACRO_SNAPSHOT,
  createStarterCalendarEvents,
} from './data/seedData';
import {
  getBrowserTimezone,
  mergeUniqueEvents,
  sanitizeText,
} from './lib/economics';
import { probeTreasuryFiscalApi } from './lib/publicFeeds';

const KEYS = {
  events: 'fw_studio_events_v1',
  macro: 'fw_studio_macro_v1',
  fomc: 'fw_studio_fomc_v1',
  tracker: 'fw_studio_tracker_v1',
  notif: 'fw_studio_notif_v1',
  tz: 'fw_studio_tz_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors gracefully
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [timeZone, setTimeZone] = useState<string>(() => {
    try {
      return localStorage.getItem(KEYS.tz) || getBrowserTimezone() || 'Asia/Kolkata';
    } catch {
      return 'Asia/Kolkata';
    }
  });

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [events, setEvents] = useState<EconomicEvent[]>(() =>
    readStorage<EconomicEvent[]>(KEYS.events, createStarterCalendarEvents())
  );
  const [macro, setMacro] = useState<VerifiedMacroSnapshot>(() =>
    readStorage<VerifiedMacroSnapshot>(KEYS.macro, INITIAL_MACRO_SNAPSHOT)
  );
  const [fomcMeetings, setFomcMeetings] = useState<FomcMeeting[]>(() =>
    readStorage<FomcMeeting[]>(KEYS.fomc, INITIAL_FOMC_MEETINGS)
  );
  const [trackerRecords, setTrackerRecords] = useState<ForecastRecord[]>(() =>
    readStorage<ForecastRecord[]>(KEYS.tracker, INITIAL_FORECAST_RECORDS)
  );
  const [notifConfig, setNotifConfig] = useState<NotificationConfig>(() =>
    readStorage<NotificationConfig>(KEYS.notif, {
      enabled: false,
      reminderMinutes: 15,
      impacts: ['High'],
      watchedEventIds: [],
      lastTriggeredIds: [],
    })
  );

  const [sources, setSources] = useState<DataSourceStatus[]>(INITIAL_DATA_SOURCES);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);

  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [vfLower, setVfLower] = useState('');
  const [vfUpper, setVfUpper] = useState('');
  const [vfFedOutlook, setVfFedOutlook] = useState('');
  const [vfUsdOutlook, setVfUsdOutlook] = useState('');
  const [vfRisk, setVfRisk] = useState('');

  useEffect(() => {
    writeStorage(KEYS.events, events);
  }, [events]);

  useEffect(() => {
    writeStorage(KEYS.macro, macro);
  }, [macro]);

  useEffect(() => {
    writeStorage(KEYS.fomc, fomcMeetings);
  }, [fomcMeetings]);

  useEffect(() => {
    writeStorage(KEYS.tracker, trackerRecords);
  }, [trackerRecords]);

  useEffect(() => {
    writeStorage(KEYS.notif, notifConfig);
  }, [notifConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.tz, timeZone);
    } catch {
      // ignore
    }
  }, [timeZone]);

  const handleRefreshSources = useCallback(async () => {
    setIsRefreshing(true);
    setFeedError(null);
    const result = await probeTreasuryFiscalApi();
    setIsRefreshing(false);

    setSources((prev) =>
      prev.map((src) => {
        if (src.id === 'treasury_fiscal') {
          return {
            ...src,
            status: result.ok ? 'verified' : 'error',
            lastChecked: result.checkedAt,
            lastUpdatedData: result.recordDate,
          };
        }
        return {
          ...src,
          lastChecked: result.checkedAt,
        };
      })
    );

    if (result.ok) {
      setMacro((prev) => ({
        ...prev,
        treasuryAvgRateDate: result.recordDate,
        treasuryAvgRates: result.rates,
      }));
    } else {
      setFeedError(
        result.errorMessage ??
          'U.S. Treasury public feed unreachable. Unverified metrics remain DATA UNAVAILABLE.'
      );
    }
  }, []);

  useEffect(() => {
    void handleRefreshSources();
  }, [handleRefreshSources]);

  // 1-second timer for live countdowns & browser alert scheduler
  useEffect(() => {
    const timer = window.setInterval(() => {
      const currentMs = Date.now();
      setNowMs(currentMs);

      if (
        notifConfig.enabled &&
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        const leadMs = notifConfig.reminderMinutes * 60000;
        const newlyTriggered: string[] = [];

        events.forEach((ev) => {
          if (ev.completed) return;
          const diff = new Date(ev.timestampUtc).getTime() - currentMs;
          const watched = notifConfig.watchedEventIds.includes(ev.id);
          const impactMatch = notifConfig.impacts.includes(ev.impact);
          if ((watched || impactMatch) && diff > 0 && diff <= leadMs) {
            const key = `${ev.id}::${notifConfig.reminderMinutes}`;
            if (!notifConfig.lastTriggeredIds.includes(key)) {
              newlyTriggered.push(key);
              new Notification('FedWatch Intelligence Alert', {
                body: `${ev.currency} (${ev.impact}): ${ev.title} in ${Math.ceil(
                  diff / 60000
                )} min`,
              });
            }
          }
        });

        if (newlyTriggered.length > 0) {
          setNotifConfig((prev) => ({
            ...prev,
            lastTriggeredIds: [...prev.lastTriggeredIds, ...newlyTriggered],
          }));
        }
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [events, notifConfig]);

  function openVerifyModal() {
    setVfLower(
      macro.fedPolicyRateLower !== null ? String(macro.fedPolicyRateLower) : ''
    );
    setVfUpper(
      macro.fedPolicyRateUpper !== null ? String(macro.fedPolicyRateUpper) : ''
    );
    setVfFedOutlook(macro.fedOutlookLabel ?? '');
    setVfUsdOutlook(macro.usdOutlookLabel ?? '');
    setVfRisk(macro.riskSentimentLabel ?? '');
    setVerifyModalOpen(true);
  }

  function handleSaveVerification(e: React.FormEvent) {
    e.preventDefault();
    const low = vfLower.trim() !== '' && Number.isFinite(Number(vfLower)) ? Number(vfLower) : null;
    const high = vfUpper.trim() !== '' && Number.isFinite(Number(vfUpper)) ? Number(vfUpper) : null;

    setMacro((prev) => ({
      ...prev,
      fedPolicyRateLower: low,
      fedPolicyRateUpper: high,
      fedPolicyRateSource: low !== null && high !== null ? 'Manual Verification (federalreserve.gov)' : null,
      fedPolicyRateUpdatedAt: new Date().toISOString(),
      fedOutlookLabel: sanitizeText(vfFedOutlook, 80) || null,
      usdOutlookLabel: sanitizeText(vfUsdOutlook, 80) || null,
      riskSentimentLabel: sanitizeText(vfRisk, 80) || null,
      lastManualVerification: new Date().toISOString(),
    }));
    setVerifyModalOpen(false);
  }

  function handleResetVerification() {
    setMacro((prev) => ({
      ...prev,
      fedPolicyRateLower: null,
      fedPolicyRateUpper: null,
      fedPolicyRateSource: null,
      fedPolicyRateUpdatedAt: null,
      fedOutlookLabel: null,
      usdOutlookLabel: null,
      riskSentimentLabel: null,
      lastManualVerification: null,
    }));
    setVerifyModalOpen(false);
  }

  function handleToggleWatch(eventId: string) {
    setNotifConfig((prev) => {
      const exists = prev.watchedEventIds.includes(eventId);
      return {
        ...prev,
        watchedEventIds: exists
          ? prev.watchedEventIds.filter((id) => id !== eventId)
          : [...prev.watchedEventIds, eventId],
      };
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#080d16] text-slate-100">
      <TopHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onToggleMobileNav={() => setMobileNavOpen((prev) => !prev)}
      />

      <div className="flex flex-1 min-h-0">
        <SidebarNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
          timeZone={timeZone}
          onChangeTimeZone={setTimeZone}
          nowIso={new Date(nowMs).toISOString()}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1440px]">
          {activeTab === 'overview' && (
            <OverviewDashboard
              macro={macro}
              sources={sources}
              events={events}
              fomcMeetings={fomcMeetings}
              timeZone={timeZone}
              nowMs={nowMs}
              isRefreshing={isRefreshing}
              lastError={feedError}
              onRefreshSources={handleRefreshSources}
              onOpenVerifyModal={openVerifyModal}
              onNavigateCalendar={() => setActiveTab('calendar')}
            />
          )}

          {activeTab === 'calendar' && (
            <EconomicCalendar
              events={events}
              timeZone={timeZone}
              nowMs={nowMs}
              watchedEventIds={notifConfig.watchedEventIds}
              onAddEvent={(ev) => setEvents((prev) => [...prev, ev])}
              onUpdateEvent={(ev) =>
                setEvents((prev) => prev.map((item) => (item.id === ev.id ? ev : item)))
              }
              onDeleteEvent={(id) =>
                setEvents((prev) => prev.filter((item) => item.id !== id))
              }
              onToggleComplete={(id) =>
                setEvents((prev) =>
                  prev.map((item) =>
                    item.id === id ? { ...item, completed: !item.completed } : item
                  )
                )
              }
              onToggleWatch={handleToggleWatch}
              onImportEvents={(incoming) => {
                const res = mergeUniqueEvents(events, incoming);
                setEvents(res.merged);
                return {
                  addedCount: res.addedCount,
                  skippedDuplicates: res.skippedDuplicates,
                };
              }}
            />
          )}

          {activeTab === 'calculator' && <SurpriseAndScenarios events={events} />}

          {activeTab === 'fed' && (
            <FedMonitor
              macro={macro}
              meetings={fomcMeetings}
              timeZone={timeZone}
              nowMs={nowMs}
              onOpenVerifyModal={openVerifyModal}
              onUpdateMeetingDecision={(id, rateRange, summary) =>
                setFomcMeetings((prev) =>
                  prev.map((m) =>
                    m.id === id
                      ? {
                          ...m,
                          decisionRateRange: rateRange,
                          decisionSummary: summary,
                          origin: 'manual',
                        }
                      : m
                  )
                )
              }
            />
          )}

          {activeTab === 'tracker' && (
            <ForecastTracker
              records={trackerRecords}
              onAddRecord={(rec) => setTrackerRecords((prev) => [rec, ...prev])}
              onDeleteRecord={(id) =>
                setTrackerRecords((prev) => prev.filter((r) => r.id !== id))
              }
              onImportRecords={(recs) =>
                setTrackerRecords((prev) => [...recs, ...prev])
              }
            />
          )}

          {activeTab === 'alerts' && (
            <AlertsSettings
              config={notifConfig}
              events={events}
              timeZone={timeZone}
              nowMs={nowMs}
              onUpdateConfig={setNotifConfig}
              onToggleWatch={handleToggleWatch}
            />
          )}

          {activeTab === 'blogger' && <BloggerExportHub />}
        </main>
      </div>

      <footer className="border-t border-slate-800/80 bg-[#0c1321] px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <span>FedWatch Intelligence · Institutional Economic Intelligence</span>
        <span>
          Blogger.com XML Theme Studio · Zero fabricated market rates · All user entries stored locally in browser LocalStorage.
        </span>
      </footer>

      {/* Modal: Verify / Update Macro State */}
      {verifyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="verify-macro-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
        >
          <form
            onSubmit={handleSaveVerification}
            className="w-full max-w-lg rounded-lg border border-slate-700 bg-[#0f172a] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 id="verify-macro-title" className="font-display text-lg font-semibold text-slate-100">
                Verify Federal Reserve &amp; Macro Outlook
              </h2>
              <button
                type="button"
                onClick={() => setVerifyModalOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-100 cursor-pointer"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Because federalreserve.gov blocks direct cross-origin browser reads (CORS), enter verified values from official releases or leave blank to display DATA UNAVAILABLE.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="vf-lower" className="block text-xs text-slate-400 mb-1">
                  Fed Target Lower (%)
                </label>
                <input
                  id="vf-lower"
                  type="number"
                  step="0.05"
                  value={vfLower}
                  onChange={(e) => setVfLower(e.target.value)}
                  placeholder="e.g. 4.25"
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100 font-mono"
                />
              </div>
              <div>
                <label htmlFor="vf-upper" className="block text-xs text-slate-400 mb-1">
                  Fed Target Upper (%)
                </label>
                <input
                  id="vf-upper"
                  type="number"
                  step="0.05"
                  value={vfUpper}
                  onChange={(e) => setVfUpper(e.target.value)}
                  placeholder="e.g. 4.50"
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100 font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="vf-fed-outlook" className="block text-xs text-slate-400 mb-1">
                  Federal Reserve Interest-Rate Outlook
                </label>
                <input
                  id="vf-fed-outlook"
                  type="text"
                  value={vfFedOutlook}
                  onChange={(e) => setVfFedOutlook(e.target.value)}
                  placeholder="e.g. Data-Dependent Hold"
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="vf-usd-outlook" className="block text-xs text-slate-400 mb-1">
                  USD Economic Outlook
                </label>
                <input
                  id="vf-usd-outlook"
                  type="text"
                  value={vfUsdOutlook}
                  onChange={(e) => setVfUsdOutlook(e.target.value)}
                  placeholder="e.g. Yield Supported"
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="vf-risk" className="block text-xs text-slate-400 mb-1">
                  Market Risk Sentiment
                </label>
                <input
                  id="vf-risk"
                  type="text"
                  value={vfRisk}
                  onChange={(e) => setVfRisk(e.target.value)}
                  placeholder="e.g. Balanced / Cautious"
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={handleResetVerification}
                className="px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-700 text-amber-400 hover:bg-slate-800 cursor-pointer"
              >
                Reset to DATA UNAVAILABLE
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setVerifyModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-md border border-slate-700 text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-500 cursor-pointer"
                >
                  Save Verified State
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
