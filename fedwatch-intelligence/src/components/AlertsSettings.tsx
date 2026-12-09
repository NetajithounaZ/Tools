import { useState } from 'react';
import { Bell, BellOff, Info } from 'lucide-react';
import type { EconomicEvent, ImpactLevel, NotificationConfig } from '../types/terminal';
import { computeCountdown, formatEventDate, formatEventTime } from '../lib/economics';

interface AlertsSettingsProps {
  config: NotificationConfig;
  events: EconomicEvent[];
  timeZone: string;
  nowMs: number;
  onUpdateConfig: (next: NotificationConfig) => void;
  onToggleWatch: (eventId: string) => void;
}

export function AlertsSettings({
  config,
  events,
  timeZone,
  nowMs,
  onUpdateConfig,
  onToggleWatch,
}: AlertsSettingsProps) {
  const [feedback, setFeedback] = useState<string | null>(null);

  const browserPermission =
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported';

  async function handleEnable() {
    setFeedback(null);
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setFeedback('The Web Notifications API is not supported in this browser environment.');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        onUpdateConfig({ ...config, enabled: true });
        setFeedback('Notifications enabled. Countdown reminders will fire while this page remains open.');
      } else {
        onUpdateConfig({ ...config, enabled: false });
        setFeedback(`Browser notification permission is "${perm}". Update site permissions to allow alerts.`);
      }
    } catch {
      setFeedback('Unable to request notification permission in this context.');
    }
  }

  function handleDisable() {
    onUpdateConfig({ ...config, enabled: false });
    setFeedback('Browser alerts disabled.');
  }

  function handleTestNotification() {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setFeedback('Notifications API unsupported.');
      return;
    }
    if (Notification.permission !== 'granted') {
      setFeedback('Grant browser permission via "Enable Notifications" before sending a test alert.');
      return;
    }
    new Notification('FedWatch Intelligence Alert', {
      body: `Test reminder active (${config.reminderMinutes}m lead time · ${timeZone}).`,
    });
    setFeedback('Test browser notification dispatched.');
  }

  function toggleImpact(level: ImpactLevel) {
    const exists = config.impacts.includes(level);
    const nextImpacts = exists
      ? config.impacts.filter((i) => i !== level)
      : [...config.impacts, level];
    onUpdateConfig({ ...config, impacts: nextImpacts });
  }

  const upcomingEvents = events
    .filter((e) => !e.completed)
    .sort(
      (a, b) =>
        new Date(a.timestampUtc).getTime() - new Date(b.timestampUtc).getTime()
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-100">
          Browser Notifications &amp; Alert Queue
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Configure local countdown alerts for high-impact releases and watched calendar events.
        </p>
      </div>

      <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-4 flex items-start gap-3 text-xs text-blue-200">
        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-blue-100">
            Browser Permission &amp; Open-Page Requirement
          </p>
          <p className="text-blue-200/90 leading-relaxed">
            Because FedWatch Intelligence runs 100% client-side on Blogger without push servers or Workers, Web Notifications require explicit browser permission over HTTPS, and this browser tab must remain open in the background for LocalStorage countdown timers to trigger reminders.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Notification Controls */}
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-5">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Alert Engine Configuration
          </h2>

          <div className="divide-y divide-slate-800 text-xs">
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-400">Browser Permission State</span>
              <span className="font-mono font-semibold text-slate-100 capitalize">
                {browserPermission}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-400">Local Alert Scheduler</span>
              <span
                className={`font-semibold ${
                  config.enabled ? 'text-emerald-400' : 'text-slate-400'
                }`}
              >
                {config.enabled ? 'Active' : 'Disabled'}
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="alert-lead-select" className="block text-xs text-slate-400 mb-1.5">
              Reminder Lead Time Before Release
            </label>
            <select
              id="alert-lead-select"
              value={config.reminderMinutes}
              onChange={(e) =>
                onUpdateConfig({ ...config, reminderMinutes: Number(e.target.value) })
              }
              className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-slate-100"
            >
              <option value={5}>5 minutes before event</option>
              <option value={15}>15 minutes before event</option>
              <option value={30}>30 minutes before event</option>
              <option value={60}>60 minutes before event</option>
            </select>
          </div>

          <div>
            <p className="text-xs text-slate-400 mb-2">Impact Tiers to Notify Automatically</p>
            <div className="flex flex-wrap gap-4 text-xs text-slate-200">
              {(['High', 'Medium', 'Low'] as ImpactLevel[]).map((level) => (
                <label key={level} className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.impacts.includes(level)}
                    onChange={() => toggleImpact(level)}
                    className="rounded border-slate-600 bg-slate-900 text-blue-500"
                  />
                  <span>{level} Impact</span>
                </label>
              ))}
            </div>
          </div>

          {feedback && (
            <div className="rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-slate-200">
              {feedback}
            </div>
          )}

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleEnable}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-500 cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
              Enable Notifications
            </button>
            <button
              type="button"
              onClick={handleDisable}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              <BellOff className="w-3.5 h-3.5" />
              Disable
            </button>
            <button
              type="button"
              onClick={handleTestNotification}
              className="px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
            >
              Send Test Alert
            </button>
          </div>
        </div>

        {/* Event Watchlist */}
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-100">
            User-Selected Event Alerts ({config.watchedEventIds.length} watched)
          </h2>
          <p className="text-xs text-slate-400">
            Select specific calendar events to receive reminders regardless of impact filter.
          </p>
          <div className="divide-y divide-slate-800/80 max-h-80 overflow-y-auto pr-1">
            {upcomingEvents.map((ev) => {
              const watched = config.watchedEventIds.includes(ev.id);
              return (
                <label
                  key={ev.id}
                  className="py-2.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-800/20 px-1 rounded"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={watched}
                      onChange={() => onToggleWatch(ev.id)}
                      className="rounded border-slate-600 bg-slate-900 text-blue-500 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-100 truncate">
                        {ev.currency} · {ev.title}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                        {formatEventDate(ev.timestampUtc, timeZone)}{' '}
                        {formatEventTime(ev.timestampUtc, timeZone)} · {ev.impact}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-blue-400 shrink-0 tabular-nums">
                    {computeCountdown(ev.timestampUtc, nowMs)}
                  </span>
                </label>
              );
            })}
            {upcomingEvents.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-400">
                No active upcoming events available to watch.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
