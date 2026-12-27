import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { CriterionKey, CriterionWeights, ScoringResult } from '../types';
import { CRITERION_LABELS, DEFAULT_WEIGHTS } from '../engine/samples';

interface HeuristicScorePanelProps {
  optionA: string;
  optionB: string;
  scoring: ScoringResult;
  weights: CriterionWeights;
  onChangeWeight: (key: CriterionKey, value: number) => void;
  onResetWeights: () => void;
}

export function HeuristicScorePanel({
  optionA,
  optionB,
  scoring,
  weights,
  onChangeWeight,
  onResetWeights,
}: HeuristicScorePanelProps) {
  const [showTuner, setShowTuner] = useState(false);

  const isDefaultWeights = (Object.keys(DEFAULT_WEIGHTS) as CriterionKey[]).every(
    (k) => weights[k] === DEFAULT_WEIGHTS[k]
  );

  const pctA = Math.round((scoring.scoreA / scoring.maxPossible) * 100);
  const pctB = Math.round((scoring.scoreB / scoring.maxPossible) * 100);

  return (
    <section
      aria-label="Local heuristic scoring"
      className="border-b border-slate-200 pb-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Local Heuristic Score · Weighted average out of 10
          </p>
          <h3 className="font-display mt-1 text-xl font-semibold text-slate-900">
            {scoring.winner === 'tie'
              ? 'Evenly matched under current weights'
              : `${scoring.winnerLabel} leads (${scoring.confidenceLabel.toLowerCase()})`}
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            {scoring.winner === 'tie'
              ? 'Both options are within 0.1 points. Adjust the criterion weights below to break the tie based on what matters most to you.'
              : `Margin of ${scoring.margin.toFixed(1)} points across six weighted criteria.`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowTuner((prev) => !prev)}
          className="no-print inline-flex shrink-0 items-center justify-center gap-2 self-start whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:self-auto"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>{showTuner ? 'Hide Weight Tuner' : 'Adjust Weights'}</span>
        </button>
      </div>

      {/* Horizontal comparison bars */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="truncate text-sm font-semibold text-slate-900" title={optionA}>
              {optionA}
              {scoring.winner === 'A' && (
                <span className="ml-2 text-xs font-medium text-blue-700">
                  Leading
                </span>
              )}
            </span>
            <span className="font-mono shrink-0 text-lg font-semibold tabular-nums text-slate-900">
              {scoring.scoreA.toFixed(1)}
              <span className="text-xs font-normal text-slate-500"> / 10</span>
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-transform duration-300 ease-out origin-left ${
                scoring.winner === 'A' ? 'bg-blue-700' : 'bg-slate-500'
              }`}
              style={{ transform: `scaleX(${Math.max(0.05, pctA / 100)})` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="truncate text-sm font-semibold text-slate-900" title={optionB}>
              {optionB}
              {scoring.winner === 'B' && (
                <span className="ml-2 text-xs font-medium text-blue-700">
                  Leading
                </span>
              )}
            </span>
            <span className="font-mono shrink-0 text-lg font-semibold tabular-nums text-slate-900">
              {scoring.scoreB.toFixed(1)}
              <span className="text-xs font-normal text-slate-500"> / 10</span>
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-transform duration-300 ease-out origin-left ${
                scoring.winner === 'B' ? 'bg-blue-700' : 'bg-slate-500'
              }`}
              style={{ transform: `scaleX(${Math.max(0.05, pctB / 100)})` }}
            />
          </div>
        </div>
      </div>

      {/* Interactive weight tuner */}
      {showTuner && (
        <div className="no-print mt-6 border-t border-slate-100 pt-6">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-medium text-slate-800">
              Set importance for each criterion (1 = minor, 5 = critical)
            </p>
            {!isDefaultWeights && (
              <button
                type="button"
                onClick={onResetWeights}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-slate-600 transition-colors hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset defaults</span>
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(CRITERION_LABELS) as CriterionKey[]).map((key) => (
              <label key={key} className="block">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">
                    {CRITERION_LABELS[key]}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900">
                    {weights[key]} / 5
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={weights[key]}
                  onChange={(e) => onChangeWeight(key, Number(e.target.value))}
                  className="weight-slider mt-2 w-full"
                />
              </label>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
