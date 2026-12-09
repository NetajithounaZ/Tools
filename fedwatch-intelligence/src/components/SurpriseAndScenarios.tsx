import { useMemo, useState } from 'react';
import type { BullishDirection, EconomicEvent } from '../types/terminal';
import {
  calculateSurprise,
  generateAssetScenarios,
  parseNumericValue,
} from '../lib/economics';

interface SurpriseAndScenariosProps {
  events: EconomicEvent[];
}

export function SurpriseAndScenarios({ events }: SurpriseAndScenariosProps) {
  const [indicatorName, setIndicatorName] = useState('U.S. Core CPI (m/m)');
  const [directionRule, setDirectionRule] = useState<BullishDirection>('higher_bullish');
  const [actualInput, setActualInput] = useState('');
  const [forecastInput, setForecastInput] = useState('');
  const [previousInput, setPreviousInput] = useState('');
  const [unit, setUnit] = useState('%');

  function handleLoadFromEvent(eventId: string) {
    const found = events.find((e) => e.id === eventId);
    if (!found) return;
    setIndicatorName(found.title);
    setDirectionRule(found.expectedDirection);
    setUnit(found.unit || '%');
    setActualInput(found.actual ? String(parseNumericValue(found.actual) ?? '') : '');
    setForecastInput(found.forecast ? String(parseNumericValue(found.forecast) ?? '') : '');
    setPreviousInput(found.previous ? String(parseNumericValue(found.previous) ?? '') : '');
  }

  const surprise = useMemo(() => {
    const actual = actualInput.trim() !== '' && Number.isFinite(Number(actualInput)) ? Number(actualInput) : null;
    const forecast = forecastInput.trim() !== '' && Number.isFinite(Number(forecastInput)) ? Number(forecastInput) : null;
    const previous = previousInput.trim() !== '' && Number.isFinite(Number(previousInput)) ? Number(previousInput) : null;
    return calculateSurprise({
      indicatorName,
      actual,
      forecast,
      previous,
      unit,
      directionRule,
    });
  }, [indicatorName, actualInput, forecastInput, previousInput, unit, directionRule]);

  const scenarios = useMemo(() => generateAssetScenarios(surprise), [surprise]);

  const formatSpread = (val: number | null) => {
    if (val === null) return '--';
    return `${val > 0 ? '+' : ''}${val}${unit}`;
  };

  const classificationTone =
    surprise.classification === 'Positive Surprise'
      ? 'text-emerald-400'
      : surprise.classification === 'Negative Surprise'
      ? 'text-red-400'
      : surprise.classification === 'In Line with Expectations'
      ? 'text-blue-400'
      : 'text-amber-400';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-100">
          Surprise Calculator &amp; Conditional Asset Scenarios
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Compare Actual vs. Forecast vs. Previous with user-configured directional sensitivity. All market scenarios are analytical interpretations, not trading signals or price predictions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Inputs */}
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-100">
              Release Parameters &amp; Directionality
            </h2>
            <select
              aria-label="Load parameters from calendar event"
              defaultValue=""
              onChange={(e) => handleLoadFromEvent(e.target.value)}
              className="rounded-md border border-slate-700 bg-[#0b1220] px-2.5 py-1.5 text-xs text-slate-200 max-w-[230px]"
            >
              <option value="" disabled>
                Load from calendar event...
              </option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.currency} · {ev.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="calc-indicator" className="block text-xs text-slate-400 mb-1">
                Economic Indicator
              </label>
              <input
                id="calc-indicator"
                type="text"
                value={indicatorName}
                onChange={(e) => setIndicatorName(e.target.value)}
                className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="calc-direction" className="block text-xs text-slate-400 mb-1">
                Expected Market Direction Rule (Configurable per Indicator)
              </label>
              <select
                id="calc-direction"
                value={directionRule}
                onChange={(e) => setDirectionRule(e.target.value as BullishDirection)}
                className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100"
              >
                <option value="higher_bullish">
                  Higher Reading = Positive / Bullish USD (e.g., CPI, NFP, GDP)
                </option>
                <option value="lower_bullish">
                  Lower Reading = Positive / Bullish USD (e.g., Unemployment, Claims)
                </option>
                <option value="neutral">
                  Neutral / Two-Way Context Dependent
                </option>
              </select>
            </div>

            <div>
              <label htmlFor="calc-actual" className="block text-xs text-slate-400 mb-1">
                Actual Print
              </label>
              <input
                id="calc-actual"
                type="number"
                step="any"
                placeholder="e.g. 0.4"
                value={actualInput}
                onChange={(e) => setActualInput(e.target.value)}
                className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100 font-mono"
              />
            </div>

            <div>
              <label htmlFor="calc-forecast" className="block text-xs text-slate-400 mb-1">
                Consensus Forecast
              </label>
              <input
                id="calc-forecast"
                type="number"
                step="any"
                placeholder="e.g. 0.3"
                value={forecastInput}
                onChange={(e) => setForecastInput(e.target.value)}
                className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100 font-mono"
              />
            </div>

            <div>
              <label htmlFor="calc-previous" className="block text-xs text-slate-400 mb-1">
                Previous Reading
              </label>
              <input
                id="calc-previous"
                type="number"
                step="any"
                placeholder="e.g. 0.2"
                value={previousInput}
                onChange={(e) => setPreviousInput(e.target.value)}
                className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100 font-mono"
              />
            </div>

            <div>
              <label htmlFor="calc-unit" className="block text-xs text-slate-400 mb-1">
                Unit
              </label>
              <input
                id="calc-unit"
                type="text"
                maxLength={10}
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full rounded-md border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-slate-100 font-mono"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setIndicatorName('U.S. Core CPI (m/m)');
                setDirectionRule('higher_bullish');
                setActualInput('0.4');
                setForecastInput('0.3');
                setPreviousInput('0.3');
                setUnit('%');
              }}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
            >
              Sample: Hot CPI
            </button>
            <button
              type="button"
              onClick={() => {
                setIndicatorName('U.S. Initial Jobless Claims');
                setDirectionRule('lower_bullish');
                setActualInput('208');
                setForecastInput('225');
                setPreviousInput('222');
                setUnit('K');
              }}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
            >
              Sample: Tight Claims
            </button>
            <button
              type="button"
              onClick={() => {
                setActualInput('');
                setForecastInput('');
                setPreviousInput('');
              }}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-700 text-slate-400 hover:text-white cursor-pointer"
            >
              Clear Numbers
            </button>
          </div>
        </div>

        {/* Computed Output */}
        <div className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100 mb-4">
              Computed Spread &amp; Impact Interpretation
            </h2>
            <div className="divide-y divide-slate-800/80 text-sm">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-400">Surprise Classification</span>
                <span className={`font-semibold ${classificationTone}`}>
                  {surprise.classification}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-400">Directional USD Bias</span>
                <span className="font-mono font-semibold text-slate-100">
                  {surprise.marketBiasForUsd}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-400">Actual vs. Forecast</span>
                <span className="font-mono tabular-nums font-semibold text-slate-100">
                  {formatSpread(surprise.actualVsForecast)}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-400">Actual vs. Previous</span>
                <span className="font-mono tabular-nums font-semibold text-slate-100">
                  {formatSpread(surprise.actualVsPrevious)}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-400">Forecast vs. Previous</span>
                <span className="font-mono tabular-nums font-semibold text-slate-100">
                  {formatSpread(surprise.forecastVsPrevious)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-md border border-slate-800 bg-[#0b1220] p-3.5 text-xs text-slate-300 leading-relaxed">
            {surprise.interpretation}
          </div>
        </div>
      </div>

      {/* 4 Asset Conditional Scenarios */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-slate-100">
            Conditional Cross-Asset Scenarios (Analytical Interpretations Only)
          </h2>
          <span className="text-xs text-amber-400">
            Not guaranteed price predictions or trading signals
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scenarios.map((sc) => (
            <div
              key={sc.asset}
              className="rounded-lg border border-slate-800 bg-[#0f172a] p-5 space-y-3"
            >
              <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-slate-800">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-100">
                    {sc.asset} <span className="font-normal text-slate-400">· {sc.assetName}</span>
                  </h3>
                </div>
                <span className="text-xs font-mono text-blue-400">{sc.regime}</span>
              </div>

              <div className="divide-y divide-slate-800/80">
                {sc.drivers.map((d) => (
                  <div key={d.factor} className="py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-200">{d.factor}</span>
                      <span className="text-xs font-mono text-slate-300">{d.analyticalBias}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">{d.condition}</p>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-slate-500">{sc.disclaimer}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
