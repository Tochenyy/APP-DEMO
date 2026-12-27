import {
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  Copy,
  Download,
  Printer,
} from 'lucide-react';
import { useState } from 'react';
import {
  AnalysisFormat,
  CriterionKey,
  CriterionWeights,
  DecisionAnalysis,
} from '../types';
import { computeScoring } from '../engine/analyzer';
import { formatAnalysisAsMarkdown, triggerTextDownload } from '../engine/exporters';
import { ComparisonTableView } from './ComparisonTableView';
import { HeuristicScorePanel } from './HeuristicScorePanel';
import { ProsConsView } from './ProsConsView';
import { SwotView } from './SwotView';

interface AnalysisOutputProps {
  analysis: DecisionAnalysis;
  weights: CriterionWeights;
  isSaved: boolean;
  onChangeFormat: (format: AnalysisFormat) => void;
  onToggleScoring: () => void;
  onChangeWeight: (key: CriterionKey, value: number) => void;
  onResetWeights: () => void;
  onSave: () => void;
}

const FORMAT_LABELS: Record<AnalysisFormat, string> = {
  'pros-cons': 'Pros and Cons List',
  'comparison-table': 'Comparison Table',
  swot: 'SWOT Analysis',
};

export function AnalysisOutput({
  analysis,
  weights,
  isSaved,
  onChangeFormat,
  onToggleScoring,
  onChangeWeight,
  onResetWeights,
  onSave,
}: AnalysisOutputProps) {
  const [copied, setCopied] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const scoring = computeScoring(
    analysis.comparisonRows,
    weights,
    analysis.optionA,
    analysis.optionB
  );

  const handleCopy = async () => {
    const markdown = formatAnalysisAsMarkdown(analysis, weights);
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy via temporary textarea for restricted iframe clipboard permissions
      const area = document.createElement('textarea');
      area.value = markdown;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const markdown = formatAnalysisAsMarkdown(analysis, weights);
    const slug = analysis.question
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    triggerTextDownload(`tiebreaker-${slug || 'analysis'}.md`, markdown);
  };

  const formattedDate = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(analysis.createdAt));

  return (
    <article
      id="analysis-result"
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      {/* Result Header */}
      <div className="border-b border-slate-200 pb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span>{analysis.domainLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{FORMAT_LABELS[analysis.format]}</span>
              <span aria-hidden="true">·</span>
              <span>Local rule engine</span>
              <span aria-hidden="true">·</span>
              <span>{formattedDate}</span>
            </div>
            <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {analysis.question}
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              {analysis.optionA} <span className="text-slate-400">vs.</span>{' '}
              {analysis.optionB}
            </p>
          </div>

          {/* Action utilities */}
          <div className="no-print flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSave}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                isSaved
                  ? 'border-blue-200 bg-blue-50 text-blue-800'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {isSaved ? (
                <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export .md</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Instant view switcher & scoring toggle */}
        <div className="no-print mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Switch result format"
            className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1"
          >
            {(Object.keys(FORMAT_LABELS) as AnalysisFormat[]).map((fmt) => {
              const active = analysis.format === fmt;
              return (
                <button
                  key={fmt}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => onChangeFormat(fmt)}
                  className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {FORMAT_LABELS[fmt]}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleScoring}
            className="self-start whitespace-nowrap text-xs font-medium text-blue-700 transition-colors hover:text-blue-900 sm:self-auto"
          >
            {analysis.includeScoring
              ? 'Hide local heuristic scoring'
              : 'Show local heuristic scoring'}
          </button>
        </div>
      </div>

      {/* Optional Heuristic Score Summary */}
      {analysis.includeScoring && (
        <div className="mt-6">
          <HeuristicScorePanel
            optionA={analysis.optionA}
            optionB={analysis.optionB}
            scoring={scoring}
            weights={weights}
            onChangeWeight={onChangeWeight}
            onResetWeights={onResetWeights}
          />
        </div>
      )}

      {/* Active Format Output */}
      <div className="mt-8">
        {analysis.format === 'pros-cons' && (
          <ProsConsView
            optionA={analysis.prosCons.optionA}
            optionB={analysis.prosCons.optionB}
            showScores={analysis.includeScoring}
            scoreA={scoring.scoreA}
            scoreB={scoring.scoreB}
          />
        )}

        {analysis.format === 'comparison-table' && (
          <ComparisonTableView
            optionA={analysis.optionA}
            optionB={analysis.optionB}
            rows={analysis.comparisonRows}
            weights={weights}
            showScores={analysis.includeScoring}
          />
        )}

        {analysis.format === 'swot' && (
          <SwotView
            optionAName={analysis.optionA}
            optionBName={analysis.optionB}
            optionA={analysis.swot.optionA}
            optionB={analysis.swot.optionB}
            combined={analysis.swot.combined}
          />
        )}
      </div>

      {/* Practical closing guidance */}
      <section className="mt-10 grid grid-cols-1 gap-6 border-t border-slate-200 pt-8 md:grid-cols-2">
        <div className="rounded-lg bg-slate-50 p-5">
          <h3 className="text-xs font-semibold tracking-wide text-slate-600">
            Suggested 48-Hour Experiment
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-800">
            {analysis.nextStepExperiment}
          </p>
        </div>

        <div className="rounded-lg bg-slate-50 p-5">
          <h3 className="text-xs font-semibold tracking-wide text-slate-600">
            Tiebreaker Question
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-800">
            {analysis.tiebreakerQuestion}
          </p>
        </div>
      </section>

      {/* Transparency disclosure */}
      <div className="no-print mt-6 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-800"
        >
          <span>How this result was built locally</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-150 ${
              showDetails ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {showDetails && (
          <div className="mt-3 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-600 sm:grid-cols-3">
            <div>
              <p className="font-semibold text-slate-800">Detected domain</p>
              <p className="mt-1">{analysis.domainLabel}</p>
              <p className="mt-1 text-slate-500">
                Matched keywords:{' '}
                {analysis.matchedSignals.domainKeywords.length > 0
                  ? analysis.matchedSignals.domainKeywords.join(', ')
                  : 'none (general framework used)'}
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-800">Option A signals</p>
              <p className="mt-1 text-slate-500">
                {analysis.matchedSignals.optionASignals.length > 0
                  ? analysis.matchedSignals.optionASignals.join(', ')
                  : 'Balanced baseline profile'}
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-800">Option B signals</p>
              <p className="mt-1 text-slate-500">
                {analysis.matchedSignals.optionBSignals.length > 0
                  ? analysis.matchedSignals.optionBSignals.join(', ')
                  : 'Balanced baseline profile'}
              </p>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
