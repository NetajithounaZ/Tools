import { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  BullishDirection,
  DateRangeFilter,
  EconomicEvent,
  EventCategory,
  ImpactLevel,
  SortDirection,
  SortField,
} from '../types/terminal';
import {
  computeCountdown,
  filterEvents,
  formatEventDate,
  formatEventTime,
  isDuplicateEvent,
  sanitizeText,
  sortEvents,
  validateImportedJsonEvents,
} from '../lib/economics';
import { fetchCustomPublicFeed } from '../lib/publicFeeds';

interface EconomicCalendarProps {
  events: EconomicEvent[];
  timeZone: string;
  nowMs: number;
  watchedEventIds: string[];
  onAddEvent: (ev: EconomicEvent) => void;
  onUpdateEvent: (ev: EconomicEvent) => void;
  onDeleteEvent: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onToggleWatch: (id: string) => void;
  onImportEvents: (incoming: EconomicEvent[]) => { addedCount: number; skippedDuplicates: number };
}

const RANGE_TABS: Array<{ id: DateRangeFilter; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'week', label: 'This Week' },
  { id: 'next7days', label: 'Next 7 Days' },
  { id: 'all', label: 'All' },
];

function ImpactIndicator({ impact }: { impact: ImpactLevel }) {
  const bars = impact === 'High' ? 3 : impact === 'Medium' ? 2 : 1;
  const colorClass =
    impact === 'High'
      ? 'text-red-400'
      : impact === 'Medium'
      ? 'text-amber-400'
      : 'text-slate-400';
  const barColor =
    impact === 'High'
      ? 'bg-red-500'
      : impact === 'Medium'
      ? 'bg-amber-500'
      : 'bg-slate-500';
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold text-xs ${colorClass}`}>
      <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
        {[1, 2, 3].map((level) => (
          <span
            key={level}
            className={`w-1 rounded-xs ${
              level <= bars ? barColor : 'bg-slate-700'
            }`}
            style={{ height: `${level * 3 + 2}px` }}
          />
        ))}
      </span>
      <span>{impact}</span>
    </span>
  );
}

export function EconomicCalendar({
  events,
  timeZone,
  nowMs,
  watchedEventIds,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onToggleComplete,
  onToggleWatch,
  onImportEvents,
}: EconomicCalendarProps) {
  const [range, setRange] = useState<DateRangeFilter>('next7days');
  const [search, setSearch] = useState('');
  const [currency, setCurrency] = useState('ALL');
  const [impact, setImpact] = useState<ImpactLevel | 'ALL'>('ALL');
  const [category, setCategory] = useState<EventCategory | 'ALL'>('ALL');
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCurrency, setFormCurrency] = useState('USD');
  const [formImpact, setFormImpact] = useState<ImpactLevel>('High');
  const [formCategory, setFormCategory] = useState<EventCategory>('Inflation');
  const [formDateTimeUtc, setFormDateTimeUtc] = useState('');
  const [formForecast, setFormForecast] = useState('');
  const [formPrevious, setFormPrevious] = useState('');
  const [formActual, setFormActual] = useState('');
  const [formDirection, setFormDirection] = useState<BullishDirection>('higher_bullish');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [importOpen, setImportOpen] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [customFeedUrl, setCustomFeedUrl] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [isFetchingFeed, setIsFetchingFeed] = useState(false);

  const filtered = sortEvents(
    filterEvents(events, {
      range,
      search,
      currency,
      impact,
      category,
      timeZone,
      now: new Date(nowMs),
    }),
    sortField,
    sortDir
  );

  function openNewModal() {
    setEditingId(null);
    setFormTitle('');
    setFormCurrency('USD');
    setFormImpact('High');
    setFormCategory('Inflation');
    setFormDateTimeUtc(new Date(nowMs + 3600000).toISOString().slice(0, 16));
    setFormForecast('');
    setFormPrevious('');
    setFormActual('');
    setFormDirection('higher_bullish');
    setFormNotes('');
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(ev: EconomicEvent) {
    setEditingId(ev.id);
    setFormTitle(ev.title);
    setFormCurrency(ev.currency);
    setFormImpact(ev.impact);
    setFormCategory(ev.category);
    setFormDateTimeUtc(ev.timestampUtc.slice(0, 16));
    setFormForecast(ev.forecast);
    setFormPrevious(ev.previous);
    setFormActual(ev.actual);
    setFormDirection(ev.expectedDirection);
    setFormNotes(ev.notes);
    setFormError(null);
    setModalOpen(true);
  }

  function handleSaveEvent(e: React.FormEvent) {
    e.preventDefault();
    const cleanTitle = sanitizeText(formTitle, 160);
    const cleanCcy = sanitizeText(formCurrency, 6).toUpperCase();
    if (!cleanTitle) {
      setFormError('Event title is required.');
      return;
    }
    if (!cleanCcy) {
      setFormError('Currency code is required (e.g., USD, EUR).');
      return;
    }
    const parsedDate = new Date(`${formDateTimeUtc}:00Z`);
    if (Number.isNaN(parsedDate.getTime())) {
      setFormError('Please enter a valid UTC date and time.');
      return;
    }
    const iso = parsedDate.toISOString();
    const candidate = {
      title: cleanTitle,
      currency: cleanCcy,
      timestampUtc: iso,
    };
    if (isDuplicateEvent(candidate, events, editingId ?? undefined)) {
      setFormError('A matching event at the same currency and timestamp already exists.');
      return;
    }

    const cleanActual = sanitizeText(formActual, 32);
    const nextEvent: EconomicEvent = {
      id: editingId ?? `usr-${Date.now()}`,
      title: cleanTitle,
      currency: cleanCcy,
      country: cleanCcy === 'USD' ? 'United States' : cleanCcy,
      impact: formImpact,
      category: formCategory,
      timestampUtc: iso,
      forecast: sanitizeText(formForecast, 32),
      previous: sanitizeText(formPrevious, 32),
      actual: cleanActual,
      unit: '%',
      expectedDirection: formDirection,
      source: 'Manual User Entry',
      origin: 'manual',
      completed: cleanActual !== '',
      notes: sanitizeText(formNotes, 400),
      updatedAt: new Date().toISOString(),
    };

    if (editingId) {
      onUpdateEvent(nextEvent);
    } else {
      onAddEvent(nextEvent);
    }
    setModalOpen(false);
  }

  async function handleFetchCustomFeed() {
    setImportError(null);
    setImportStatus(null);
    setIsFetchingFeed(true);
    const res = await fetchCustomPublicFeed(customFeedUrl);
    setIsFetchingFeed(false);
    if (!res.ok) {
      setImportError(res.errorMessage ?? 'Unable to fetch custom URL.');
      return;
    }
    setImportJson(res.rawText);
    setImportStatus('Feed retrieved. Review JSON below and click Validate & Import.');
  }

  function handleImportSubmit(e: React.FormEvent) {
    e.preventDefault();
    setImportError(null);
    setImportStatus(null);
    const result = validateImportedJsonEvents(importJson);
    if (result.events.length === 0) {
      setImportError(result.errors[0] ?? 'No valid events found in JSON.');
      return;
    }
    const summary = onImportEvents(result.events);
    setImportStatus(
      `Imported ${summary.addedCount} event(s). Skipped ${summary.skippedDuplicates} duplicate(s).`
    );
    if (result.errors.length > 0) {
      setImportError(result.errors.slice(0, 2).join(' '));
    } else {
      setImportOpen(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100">
            Economic Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Active timezone: <span className="font-mono text-slate-200">{timeZone}</span> · Saved automatically in browser LocalStorage.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setImportError(null);
              setImportStatus(null);
              setImportOpen(true);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Import JSON / Feed
          </button>
          <button
            type="button"
            onClick={openNewModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-500 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Event
          </button>
        </div>
      </div>

      {/* Time Range Segmented Tabs & Filters */}
      <div className="space-y-3">
        <div
          role="tablist"
          aria-label="Calendar date ranges"
          className="inline-flex flex-wrap gap-1 p-1 rounded-lg border border-slate-800 bg-[#0f172a]"
        >
          {RANGE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={range === tab.id}
              onClick={() => setRange(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                range === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="Search economic calendar"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search event, source, notes..."
              className="w-full rounded-md border border-slate-800 bg-[#0f172a] pl-8 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="rounded-md border border-slate-800 bg-[#0f172a] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="ALL">All Currencies</option>
            <option value="USD">USD (United States)</option>
            <option value="EUR">EUR (Euro Area)</option>
            <option value="GBP">GBP (United Kingdom)</option>
            <option value="JPY">JPY (Japan)</option>
            <option value="INR">INR (India)</option>
          </select>

          <select
            aria-label="Filter by impact level"
            value={impact}
            onChange={(e) => setImpact(e.target.value as ImpactLevel | 'ALL')}
            className="rounded-md border border-slate-800 bg-[#0f172a] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="ALL">All Impact Levels</option>
            <option value="High">High Impact</option>
            <option value="Medium">Medium Impact</option>
            <option value="Low">Low Impact</option>
          </select>

          <select
            aria-label="Filter by event category"
            value={category}
            onChange={(e) => setCategory(e.target.value as EventCategory | 'ALL')}
            className="rounded-md border border-slate-800 bg-[#0f172a] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            <option value="Central Bank">Central Bank</option>
            <option value="Inflation">Inflation</option>
            <option value="Labor">Labor</option>
            <option value="Growth">Growth</option>
            <option value="Consumption">Consumption</option>
            <option value="Manufacturing">Manufacturing</option>
            <option value="Housing">Housing</option>
            <option value="Trade">Trade</option>
            <option value="Other">Other</option>
          </select>

          <select
            aria-label="Sort calendar events"
            value={`${sortField}:${sortDir}`}
            onChange={(e) => {
              const [f, d] = e.target.value.split(':') as [SortField, SortDirection];
              setSortField(f);
              setSortDir(d);
            }}
            className="rounded-md border border-slate-800 bg-[#0f172a] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="timestamp:asc">Sort: Date &amp; Time (Earliest)</option>
            <option value="timestamp:desc">Sort: Date &amp; Time (Latest)</option>
            <option value="impact:desc">Sort: Impact (High First)</option>
            <option value="currency:asc">Sort: Currency (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="rounded-lg border border-slate-800 bg-[#0f172a] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0b1220] text-slate-400">
                <th className="py-2.5 px-2 font-semibold whitespace-nowrap">Date</th>
                <th className="py-2.5 px-2 font-semibold whitespace-nowrap">Time</th>
                <th className="py-2.5 px-2 font-semibold whitespace-nowrap">CCY</th>
                <th className="py-2.5 px-2 font-semibold whitespace-nowrap">Impact</th>
                <th className="py-2.5 px-2 font-semibold">Event</th>
                <th className="py-2.5 px-2 font-semibold text-right whitespace-nowrap">Forecast</th>
                <th className="py-2.5 px-2 font-semibold text-right whitespace-nowrap">Previous</th>
                <th className="py-2.5 px-2 font-semibold text-right whitespace-nowrap">Actual</th>
                <th className="py-2.5 px-2 font-semibold text-right whitespace-nowrap">Countdown</th>
                <th className="py-2.5 px-2 font-semibold">Source</th>
                <th className="py-2.5 px-2 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ev) => {
                const isWatched = watchedEventIds.includes(ev.id);
                return (
                  <tr
                    key={ev.id}
                    className={`border-b border-slate-800/70 hover:bg-slate-800/35 ${
                      ev.completed ? 'opacity-60' : ''
                    }`}
                  >
                    <td className="py-2.5 px-2 font-mono tabular-nums text-slate-300 whitespace-nowrap">
                      {formatEventDate(ev.timestampUtc, timeZone)}
                    </td>
                    <td className="py-2.5 px-2 font-mono tabular-nums text-slate-300 whitespace-nowrap">
                      {formatEventTime(ev.timestampUtc, timeZone)}
                    </td>
                    <td className="py-2.5 px-2 font-mono font-semibold text-slate-100">
                      {ev.currency}
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap">
                      <ImpactIndicator impact={ev.impact} />
                    </td>
                    <td className="py-2.5 px-2 max-w-[260px]">
                      <div className="font-medium text-slate-100">{ev.title}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400 line-clamp-1" title={ev.notes}>
                        {ev.category}
                        {ev.notes ? ` · ${ev.notes}` : ''}
                      </div>
                    </td>
                    <td className="py-2.5 px-2 font-mono tabular-nums text-right text-slate-300 whitespace-nowrap">
                      {ev.forecast || '--'}
                    </td>
                    <td className="py-2.5 px-2 font-mono tabular-nums text-right text-slate-400 whitespace-nowrap">
                      {ev.previous || '--'}
                    </td>
                    <td className="py-2.5 px-2 font-mono tabular-nums text-right font-semibold text-slate-100 whitespace-nowrap">
                      {ev.actual || 'Pending'}
                    </td>
                    <td className="py-2.5 px-2 font-mono tabular-nums text-right text-blue-400 whitespace-nowrap">
                      {computeCountdown(ev.timestampUtc, nowMs)}
                    </td>
                    <td className="py-2.5 px-2 text-slate-400 max-w-[140px] truncate" title={ev.source}>
                      {ev.source}
                    </td>
                    <td className="py-2.5 px-2 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onToggleWatch(ev.id)}
                          aria-label={`${isWatched ? 'Unwatch' : 'Watch'} alert for ${ev.title}`}
                          title={isWatched ? 'Alert watched' : 'Watch for alert'}
                          className={`p-1.5 rounded hover:bg-slate-800 cursor-pointer ${
                            isWatched ? 'text-blue-400' : 'text-slate-500'
                          }`}
                        >
                          <Bell className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleComplete(ev.id)}
                          aria-label={`Mark ${ev.title} as ${ev.completed ? 'pending' : 'completed'}`}
                          title={ev.completed ? 'Reopen event' : 'Mark completed'}
                          className={`p-1.5 rounded hover:bg-slate-800 cursor-pointer ${
                            ev.completed ? 'text-emerald-400' : 'text-slate-400'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(ev)}
                          aria-label={`Edit ${ev.title}`}
                          className="p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteEvent(ev.id)}
                          aria-label={`Delete ${ev.title}`}
                          className="p-1.5 rounded text-slate-400 hover:text-red-400 hover:bg-slate-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-300">
              No economic events match your active filters.
            </p>
            <p className="text-xs text-slate-500">
              Switch date range to &ldquo;Next 7 Days&rdquo; or &ldquo;All&rdquo;, or add a custom economic event.
            </p>
            <button
              type="button"
              onClick={openNewModal}
              className="px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-500 cursor-pointer"
            >
              Add First Matching Event
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Event Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
        >
          <form
            onSubmit={handleSaveEvent}
            className="w-full max-w-xl rounded-lg border border-slate-700 bg-[#0f172a] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 id="event-modal-heading" className="font-display text-lg font-semibold text-slate-100">
                {editingId ? 'Edit Economic Event' : 'Add Economic Event'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-100 cursor-pointer"
              >
                Close
              </button>
            </div>

            {formError && (
              <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label htmlFor="ev-title" className="block text-xs text-slate-400 mb-1">
                  Event Title
                </label>
                <input
                  id="ev-title"
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. U.S. Core CPI (m/m)"
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="ev-currency" className="block text-xs text-slate-400 mb-1">
                  Currency
                </label>
                <input
                  id="ev-currency"
                  type="text"
                  maxLength={6}
                  required
                  value={formCurrency}
                  onChange={(e) => setFormCurrency(e.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100 uppercase"
                />
              </div>

              <div>
                <label htmlFor="ev-impact" className="block text-xs text-slate-400 mb-1">
                  Impact Level
                </label>
                <select
                  id="ev-impact"
                  value={formImpact}
                  onChange={(e) => setFormImpact(e.target.value as ImpactLevel)}
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div>
                <label htmlFor="ev-category" className="block text-xs text-slate-400 mb-1">
                  Category
                </label>
                <select
                  id="ev-category"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as EventCategory)}
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100"
                >
                  <option value="Central Bank">Central Bank</option>
                  <option value="Inflation">Inflation</option>
                  <option value="Labor">Labor</option>
                  <option value="Growth">Growth</option>
                  <option value="Consumption">Consumption</option>
                  <option value="Manufacturing">Manufacturing</option>
                  <option value="Housing">Housing</option>
                  <option value="Trade">Trade</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="ev-datetime" className="block text-xs text-slate-400 mb-1">
                  Release Date &amp; Time (UTC)
                </label>
                <input
                  id="ev-datetime"
                  type="datetime-local"
                  required
                  value={formDateTimeUtc}
                  onChange={(e) => setFormDateTimeUtc(e.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100 font-mono"
                />
              </div>

              <div>
                <label htmlFor="ev-forecast" className="block text-xs text-slate-400 mb-1">
                  Forecast
                </label>
                <input
                  id="ev-forecast"
                  type="text"
                  value={formForecast}
                  onChange={(e) => setFormForecast(e.target.value)}
                  placeholder="e.g. 0.3%"
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100 font-mono"
                />
              </div>

              <div>
                <label htmlFor="ev-previous" className="block text-xs text-slate-400 mb-1">
                  Previous
                </label>
                <input
                  id="ev-previous"
                  type="text"
                  value={formPrevious}
                  onChange={(e) => setFormPrevious(e.target.value)}
                  placeholder="e.g. 0.2%"
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100 font-mono"
                />
              </div>

              <div>
                <label htmlFor="ev-actual" className="block text-xs text-slate-400 mb-1">
                  Actual (Optional)
                </label>
                <input
                  id="ev-actual"
                  type="text"
                  value={formActual}
                  onChange={(e) => setFormActual(e.target.value)}
                  placeholder="Leave blank if pending"
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100 font-mono"
                />
              </div>

              <div>
                <label htmlFor="ev-direction" className="block text-xs text-slate-400 mb-1">
                  Expected Market Direction
                </label>
                <select
                  id="ev-direction"
                  value={formDirection}
                  onChange={(e) => setFormDirection(e.target.value as BullishDirection)}
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100"
                >
                  <option value="higher_bullish">Higher Reading = Bullish USD</option>
                  <option value="lower_bullish">Lower Reading = Bullish USD</option>
                  <option value="neutral">Neutral / Context Dependent</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="ev-notes" className="block text-xs text-slate-400 mb-1">
                  Analyst Notes
                </label>
                <textarea
                  id="ev-notes"
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Source verification details or release context..."
                  className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-md border border-slate-700 text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-500 cursor-pointer"
              >
                {editingId ? 'Save Changes' : 'Create Event'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Import JSON / Feed Modal */}
      {importOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="import-modal-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
        >
          <form
            onSubmit={handleImportSubmit}
            className="w-full max-w-xl rounded-lg border border-slate-700 bg-[#0f172a] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 id="import-modal-heading" className="font-display text-lg font-semibold text-slate-100">
                Import Economic Events (JSON / Public HTTPS Feed)
              </h2>
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-100 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div>
              <label htmlFor="custom-feed-url" className="block text-xs text-slate-400 mb-1">
                Optional CORS-Enabled HTTPS JSON Feed URL
              </label>
              <div className="flex gap-2">
                <input
                  id="custom-feed-url"
                  type="url"
                  value={customFeedUrl}
                  onChange={(e) => setCustomFeedUrl(e.target.value)}
                  placeholder="https://example.com/calendar.json"
                  className="flex-1 rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-slate-100 font-mono"
                />
                <button
                  type="button"
                  onClick={handleFetchCustomFeed}
                  disabled={isFetchingFeed || !customFeedUrl.trim()}
                  className="px-3 py-2 text-xs font-semibold rounded-md border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-50 cursor-pointer"
                >
                  {isFetchingFeed ? 'Loading...' : 'Fetch Feed'}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="import-json-input" className="block text-xs text-slate-400 mb-1">
                Event JSON Array (validated for schema &amp; duplicates)
              </label>
              <textarea
                id="import-json-input"
                rows={6}
                value={importJson}
                onChange={(e) => setImportJson(e.target.value)}
                placeholder='[{"title":"U.S. Core PCE Price Index m/m","currency":"USD","impact":"High","category":"Inflation","timestampUtc":"2026-12-18T13:30:00Z","forecast":"0.2%","previous":"0.3%","expectedDirection":"higher_bullish"}]'
                className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-slate-100 font-mono"
              />
            </div>

            {importStatus && (
              <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                {importStatus}
              </div>
            )}
            {importError && (
              <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {importError}
              </div>
            )}

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-md border border-slate-700 text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-500 cursor-pointer"
              >
                Validate &amp; Import
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
