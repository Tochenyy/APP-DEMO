import { ArrowUpRight, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AnalysisFormat, DecisionAnalysis } from '../types';
import { computeScoring } from '../engine/analyzer';

interface HistoryViewProps {
  items: DecisionAnalysis[];
  onOpen: (item: DecisionAnalysis) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onGoToWorkbench: () => void;
}

const FORMAT_FILTER_OPTIONS: { id: 'all' | AnalysisFormat; label: string }[] = [
  { id: 'all', label: 'All Formats' },
  { id: 'pros-cons', label: 'Pros & Cons' },
  { id: 'comparison-table', label: 'Comparison Table' },
  { id: 'swot', label: 'SWOT' },
];

export function HistoryView({
  items,
  onOpen,
  onDelete,
  onClearAll,
  onGoToWorkbench,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'all' | AnalysisFormat>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (formatFilter !== 'all' && item.format !== formatFilter) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.optionA.toLowerCase().includes(q) ||
        item.optionB.toLowerCase().includes(q) ||
        item.domainLabel.toLowerCase().includes(q)
      );
    });
  }, [items, query, formatFilter]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Saved Decisions
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Stored strictly in your browser&apos;s local storage. Nothing leaves this device.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="shrink-0 self-start whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-red-700 transition-colors hover:border-red-200 hover:bg-red-50 sm:self-auto"
          >
            Clear All
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            No saved decisions yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Run an analysis in the workbench and click Save to keep a local record you can reopen, re-weight, or export anytime.
          </p>
          <button
            type="button"
            onClick={onGoToWorkbench}
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800"
          >
            Analyze a Decision
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search decisions or options..."
                aria-label="Search saved decisions"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
              {FORMAT_FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFormatFilter(opt.id)}
                  className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    formatFilter === opt.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              No saved decisions match your current filter.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filtered.map((item) => {
                const scoring = computeScoring(
                  item.comparisonRows,
                  item.weights,
                  item.optionA,
                  item.optionB
                );
                const dateLabel = new Intl.DateTimeFormat(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                }).format(new Date(item.createdAt));

                return (
                  <li
                    key={item.id}
                    className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                        <span>{item.domainLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{dateLabel}</span>
                        {item.includeScoring && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums text-slate-700">
                              {scoring.scoreA.toFixed(1)} vs {scoring.scoreB.toFixed(1)}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                        {item.question}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-600">
                        {item.optionA} vs. {item.optionB}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpen(item)}
                        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100"
                      >
                        <span>Open</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        aria-label={`Delete saved decision: ${item.question}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
