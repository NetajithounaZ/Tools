import { useMemo, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import type { ForecastRecord } from '../types/terminal';
import {
  computeAccuracySummary,
  exportForecastRecordsToCsv,
  parseForecastRecordsCsv,
  sanitizeText,
} from '../lib/economics';

interface ForecastTrackerProps {
  records: ForecastRecord[];
  onAddRecord: (rec: ForecastRecord) => void;
  onDeleteRecord: (id: string) => void;
  onImportRecords: (recs: ForecastRecord[]) => void;
}

export function ForecastTracker({
  records,
  onAddRecord,
  onDeleteRecord,
  onImportRecords,
}: ForecastTrackerProps) {
  const [title, setTitle] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [dateUtc, setDateUtc] = useState(new Date().toISOString().slice(0, 10));
  const [forecastVal, setForecastVal] = useState('');
  const [actualVal, setActualVal] = useState('');
  const [previousVal, setPreviousVal] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const summary = useMemo(() => computeAccuracySummary(records), [records]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    const cleanTitle = sanitizeText(title, 140);
    const fct = Number(forecastVal);
    const act = Number(actualVal);
    const prev = previousVal.trim() !== '' ? Number(previousVal) : null;

    if (!cleanTitle || !Number.isFinite(fct) || !Number.isFinite(act)) {
      setErrorMsg('Please provide an event title, numeric forecast, and numeric actual.');
      return;
    }

    const expectedDirection: ForecastRecord['expectedDirection'] =
      prev !== null
        ? fct > prev
          ? 'above_previous'
          : fct < prev
          ? 'below_previous'
          : 'inline'
        : 'inline';
    const actualDirection: ForecastRecord['actualDirection'] =
      prev !== null
        ? act > prev
          ? 'above_previous'
          : act < prev
          ? 'below_previous'
          : 'inline'
        : 'inline';

    const isCorrect =
      prev !== null ? expectedDirection === actualDirection : Math.abs(act - fct) <= 0.1;

    onAddRecord({
      id: `tr-${Date.now()}`,
      eventTitle: cleanTitle,
      currency: sanitizeText(currency, 6).toUpperCase() || 'USD',
      dateUtc: dateUtc || new Date().toISOString().slice(0, 10),
      forecastValue: fct,
      actualValue: act,
      previousValue: prev,
      expectedDirection,
      actualDirection,
      isCorrect,
      notes: sanitizeText(notes, 250),
    });

    setTitle('');
    setForecastVal('');
    setActualVal('');
    setPreviousVal('');
    setNotes('');
    setStatusMsg('Forecast outcome recorded in LocalStorage.');
  }

  function handleExportCsv() {
    const csv = exportForecastRecordsToCsv(records);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fedwatch-forecast-accuracy.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportCsv(e: React.ChangeEvent<HTMLInputElement>) {
    setErrorMsg(null);
    setStatusMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseForecastRecordsCsv(String(reader.result ?? ''));
      if (parsed.records.length === 0) {
        setErrorMsg(parsed.errors[0] ?? 'Unable to parse CSV records.');
        return;
      }
      onImportRecords(parsed.records);
      setStatusMsg(
        `Imported ${parsed.records.length} forecast record(s).${
          parsed.errors.length > 0 ? ` (${parsed.errors.length} skipped)` : ''
        }`
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100">
            Forecast Accuracy Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Audit manually recorded forecasts against actual economic prints with CSV export and import.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Import CSV
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleImportCsv}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-500 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* 4 Accuracy Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-4">
          <p className="text-xs text-slate-400">Total Recorded Events</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-100">
            {summary.totalRecorded}
          </p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-4">
          <p className="text-xs text-slate-400">Correct Directional Forecasts</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-emerald-400">
            {summary.correctCount}
          </p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-4">
          <p className="text-xs text-slate-400">Incorrect Directional Forecasts</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-red-400">
            {summary.incorrectCount}
          </p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-4">
          <p className="text-xs text-slate-400">Accuracy Percentage</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-blue-400">
            {summary.accuracyPercent !== null ? `${summary.accuracyPercent}%` : '--'}
          </p>
        </div>
      </div>

      {/* Record Outcome Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-4"
      >
        <h2 className="font-display text-base font-semibold text-slate-100">
          Log New Forecast vs. Actual Record
        </h2>

        {errorMsg && (
          <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {errorMsg}
          </div>
        )}
        {statusMsg && (
          <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
            {statusMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2">
            <label htmlFor="tr-title" className="block text-xs text-slate-400 mb-1">
              Event Title
            </label>
            <input
              id="tr-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. U.S. Core CPI m/m"
              className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="tr-ccy" className="block text-xs text-slate-400 mb-1">
              Currency
            </label>
            <input
              id="tr-ccy"
              type="text"
              maxLength={6}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-slate-100 uppercase"
            />
          </div>

          <div>
            <label htmlFor="tr-date" className="block text-xs text-slate-400 mb-1">
              Release Date
            </label>
            <input
              id="tr-date"
              type="date"
              value={dateUtc}
              onChange={(e) => setDateUtc(e.target.value)}
              className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-slate-100 font-mono"
            />
          </div>

          <div>
            <label htmlFor="tr-forecast" className="block text-xs text-slate-400 mb-1">
              Forecast
            </label>
            <input
              id="tr-forecast"
              type="number"
              step="any"
              required
              value={forecastVal}
              onChange={(e) => setForecastVal(e.target.value)}
              className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-slate-100 font-mono"
            />
          </div>

          <div>
            <label htmlFor="tr-actual" className="block text-xs text-slate-400 mb-1">
              Actual
            </label>
            <input
              id="tr-actual"
              type="number"
              step="any"
              required
              value={actualVal}
              onChange={(e) => setActualVal(e.target.value)}
              className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-slate-100 font-mono"
            />
          </div>

          <div>
            <label htmlFor="tr-prev" className="block text-xs text-slate-400 mb-1">
              Previous (Optional)
            </label>
            <input
              id="tr-prev"
              type="number"
              step="any"
              value={previousVal}
              onChange={(e) => setPreviousVal(e.target.value)}
              className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-slate-100 font-mono"
            />
          </div>

          <div className="lg:col-span-4">
            <label htmlFor="tr-notes" className="block text-xs text-slate-400 mb-1">
              Notes
            </label>
            <input
              id="tr-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional analyst observation..."
              className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-xs text-slate-100"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-500 cursor-pointer"
            >
              Add Record
            </button>
          </div>
        </div>
      </form>

      {/* Historical Records Table */}
      <div className="rounded-lg border border-slate-800 bg-[#0f172a] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0b1220] text-slate-400">
                <th className="py-3 px-3 font-semibold">Date</th>
                <th className="py-3 px-3 font-semibold">CCY</th>
                <th className="py-3 px-3 font-semibold">Event</th>
                <th className="py-3 px-3 font-semibold text-right">Forecast</th>
                <th className="py-3 px-3 font-semibold text-right">Actual</th>
                <th className="py-3 px-3 font-semibold text-right">Previous</th>
                <th className="py-3 px-3 font-semibold">Directional Outcome</th>
                <th className="py-3 px-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {records.map((rec) => (
                <tr key={rec.id} className="border-b border-slate-800/70 hover:bg-slate-800/30">
                  <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300">
                    {rec.dateUtc}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-slate-200">
                    {rec.currency}
                  </td>
                  <td className="py-2.5 px-3 text-slate-100">
                    <div>{rec.eventTitle}</div>
                    {rec.notes && (
                      <div className="text-[11px] text-slate-400">{rec.notes}</div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right text-slate-300">
                    {rec.forecastValue}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right font-semibold text-slate-100">
                    {rec.actualValue}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right text-slate-400">
                    {rec.previousValue ?? '--'}
                  </td>
                  <td
                    className={`py-2.5 px-3 font-semibold ${
                      rec.isCorrect ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {rec.isCorrect ? 'Correct Direction' : 'Incorrect Direction'}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(rec.id)}
                      aria-label={`Delete record ${rec.eventTitle}`}
                      className="p-1.5 rounded text-slate-400 hover:text-red-400 hover:bg-slate-800 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {records.length === 0 && (
          <div className="p-8 text-center text-xs text-slate-400">
            No forecast accuracy records logged yet. Add a release outcome above or import a CSV file.
          </div>
        )}
      </div>
    </div>
  );
}
