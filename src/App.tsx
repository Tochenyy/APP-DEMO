import { ArrowRight, ChevronDown, Scale, Table2, Grid2X2, ListChecks } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ActiveView,
  AnalysisFormat,
  CriterionKey,
  CriterionWeights,
  DecisionAnalysis,
} from './types';
import { analyzeDecision, extractOptionsFromQuestion } from './engine/analyzer';
import { DEFAULT_WEIGHTS, SAMPLE_DECISIONS } from './engine/samples';
import {
  clearAllDecisions,
  deleteDecision,
  loadSavedDecisions,
  saveDecision,
} from './engine/storage';
import { AnalysisOutput } from './components/AnalysisOutput';
import { HistoryView } from './components/HistoryView';
import { MethodologyView } from './components/MethodologyView';
import { TopBar } from './components/TopBar';

const FORMAT_OPTIONS: {
  id: AnalysisFormat;
  label: string;
  description: string;
  Icon: typeof ListChecks;
}[] = [
  {
    id: 'pros-cons',
    label: 'Pros and Cons List',
    description: 'Side-by-side strengths and trade-offs with impact levels.',
    Icon: ListChecks,
  },
  {
    id: 'comparison-table',
    label: 'Comparison Table',
    description: 'Structured six-criteria matrix showing which option leads.',
    Icon: Table2,
  },
  {
    id: 'swot',
    label: 'SWOT Analysis',
    description: 'Strengths, weaknesses, opportunities, and threats grid.',
    Icon: Grid2X2,
  },
];

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('workbench');
  const [question, setQuestion] = useState('');
  const [format, setFormat] = useState<AnalysisFormat>('comparison-table');
  const [includeScoring, setIncludeScoring] = useState(true);
  const [showCustomOptions, setShowCustomOptions] = useState(false);
  const [customOptionA, setCustomOptionA] = useState('');
  const [customOptionB, setCustomOptionB] = useState('');
  const [weights, setWeights] = useState<CriterionWeights>({ ...DEFAULT_WEIGHTS });
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<DecisionAnalysis | null>(null);
  const [savedDecisions, setSavedDecisions] = useState<DecisionAnalysis[]>([]);

  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setSavedDecisions(loadSavedDecisions());
  }, []);

  const parsedPreview = question.trim()
    ? extractOptionsFromQuestion(question, customOptionA, customOptionB)
    : null;

  const isCurrentSaved = analysis
    ? savedDecisions.some((item) => item.id === analysis.id)
    : false;

  const runAnalysis = (
    overrideQuestion?: string,
    overrideFormat?: AnalysisFormat
  ) => {
    const targetQuestion = (overrideQuestion ?? question).trim();
    const targetFormat = overrideFormat ?? format;

    if (targetQuestion.length < 4) {
      setError('Enter a short decision question or two options to compare.');
      inputRef.current?.focus();
      return;
    }

    setError(null);
    const result = analyzeDecision({
      question: targetQuestion,
      format: targetFormat,
      includeScoring,
      weights,
      customOptionA: showCustomOptions ? customOptionA : undefined,
      customOptionB: showCustomOptions ? customOptionB : undefined,
    });
    setAnalysis(result);

    window.requestAnimationFrame(() => {
      const el = document.getElementById('analysis-result');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runAnalysis();
  };

  const handleUseSample = (sampleQuestion: string, sampleFormat: AnalysisFormat) => {
    setQuestion(sampleQuestion);
    setFormat(sampleFormat);
    setCustomOptionA('');
    setCustomOptionB('');
    setShowCustomOptions(false);
    setError(null);
    runAnalysis(sampleQuestion, sampleFormat);
  };

  const handleNewDecision = () => {
    setActiveView('workbench');
    setQuestion('');
    setCustomOptionA('');
    setCustomOptionB('');
    setShowCustomOptions(false);
    setError(null);
    setAnalysis(null);
    setWeights({ ...DEFAULT_WEIGHTS });
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleSaveCurrent = () => {
    if (!analysis) return;
    if (isCurrentSaved) {
      setSavedDecisions(deleteDecision(analysis.id));
    } else {
      const snapshot: DecisionAnalysis = {
        ...analysis,
        weights: { ...weights },
      };
      setAnalysis(snapshot);
      setSavedDecisions(saveDecision(snapshot));
    }
  };

  const handleOpenSaved = (item: DecisionAnalysis) => {
    setQuestion(item.question);
    setFormat(item.format);
    setIncludeScoring(item.includeScoring);
    setWeights({ ...item.weights });
    setAnalysis(item);
    setActiveView('workbench');
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleDeleteSaved = (id: string) => {
    setSavedDecisions(deleteDecision(id));
  };

  const handleClearAllSaved = () => {
    setSavedDecisions(clearAllDecisions());
  };

  const handleChangeWeight = (key: CriterionKey, value: number) => {
    setWeights((prev) => {
      const next = { ...prev, [key]: value };
      return next;
    });
  };

  const handleResetWeights = () => {
    setWeights({ ...DEFAULT_WEIGHTS });
  };

  const handleChangeResultFormat = (nextFormat: AnalysisFormat) => {
    setFormat(nextFormat);
    setAnalysis((prev) => (prev ? { ...prev, format: nextFormat } : prev));
  };

  const handleToggleResultScoring = () => {
    setIncludeScoring((prev) => {
      const next = !prev;
      setAnalysis((curr) => (curr ? { ...curr, includeScoring: next } : curr));
      return next;
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9fb] text-slate-900">
      <TopBar
        activeView={activeView}
        savedCount={savedDecisions.length}
        onSelectView={setActiveView}
        onNewDecision={handleNewDecision}
      />

      <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {activeView === 'workbench' && (
          <div className="space-y-10">
            {/* Editorial intro */}
            <section className="no-print max-w-2xl">
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
                Turn a tough decision into a clear call.
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Compare options with structured Pros &amp; Cons, Comparison Tables, or SWOT matrices—plus optional weighted scoring. Everything runs locally with zero accounts or API keys.
              </p>
              <p className="mt-3 text-xs text-slate-500">
                Client-side rule engine · Zero external API calls · Saves locally in your browser
              </p>
            </section>

            {/* Primary Workbench Input Card */}
            <form
              onSubmit={handleSubmit}
              className="no-print rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
                {/* Left Column: Decision Input */}
                <div className="flex flex-col lg:col-span-7">
                  <label
                    htmlFor="decision-input"
                    className="text-sm font-semibold text-slate-900"
                  >
                    Decision to make
                  </label>
                  <p className="mt-1 text-xs text-slate-500">
                    Write two options with &ldquo;vs&rdquo; or &ldquo;or&rdquo;, or ask a &ldquo;Should I...&rdquo; question.
                  </p>

                  <textarea
                    ref={inputRef}
                    id="decision-input"
                    rows={4}
                    value={question}
                    onChange={(e) => {
                      setQuestion(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Example: Should I join an early-stage remote startup or stay in my stable corporate role?"
                    className={`mt-3 w-full resize-none rounded-lg border bg-slate-50/50 p-4 text-base leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none ${
                      error
                        ? 'border-red-400 focus:border-red-600'
                        : 'border-slate-300 focus:border-blue-700'
                    }`}
                  />

                  {error && (
                    <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                      {error}
                    </p>
                  )}

                  {/* Live detected options preview */}
                  {parsedPreview && !showCustomOptions && (
                    <p className="mt-2.5 text-xs text-slate-600">
                      Detected comparison:{' '}
                      <span className="font-medium text-slate-900">
                        {parsedPreview.optionA}
                      </span>{' '}
                      <span className="text-slate-400">vs.</span>{' '}
                      <span className="font-medium text-slate-900">
                        {parsedPreview.optionB}
                      </span>
                    </p>
                  )}

                  {/* Optional custom option overrides */}
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => {
                        if (!showCustomOptions && parsedPreview) {
                          if (!customOptionA) setCustomOptionA(parsedPreview.optionA);
                          if (!customOptionB) setCustomOptionB(parsedPreview.optionB);
                        }
                        setShowCustomOptions((prev) => !prev);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900"
                    >
                      <span>Customize option labels</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-150 ${
                          showCustomOptions ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {showCustomOptions && (
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="option-a-input"
                            className="block text-xs font-medium text-slate-600"
                          >
                            Option A
                          </label>
                          <input
                            id="option-a-input"
                            type="text"
                            value={customOptionA}
                            onChange={(e) => setCustomOptionA(e.target.value)}
                            placeholder="First option"
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="option-b-input"
                            className="block text-xs font-medium text-slate-600"
                          >
                            Option B
                          </label>
                          <input
                            id="option-b-input"
                            type="text"
                            value={customOptionB}
                            onChange={(e) => setCustomOptionB(e.target.value)}
                            placeholder="Second option"
                            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Quick sample prompts */}
                  <div className="mt-6 border-t border-slate-100 pt-4">
                    <p className="text-xs text-slate-500">Try a sample decision:</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                      {SAMPLE_DECISIONS.map((sample) => (
                        <button
                          key={sample.id}
                          type="button"
                          onClick={() =>
                            handleUseSample(sample.question, sample.recommendedFormat)
                          }
                          className="text-left text-xs font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-blue-700 hover:decoration-blue-700"
                        >
                          {sample.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column: Format Selector & Action */}
                <div className="flex flex-col justify-between lg:col-span-5">
                  <div>
                    <fieldset>
                      <legend className="text-sm font-semibold text-slate-900">
                        Analysis format
                      </legend>
                      <div className="mt-3 divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200">
                        {FORMAT_OPTIONS.map(({ id, label, description, Icon }) => {
                          const selected = format === id;
                          return (
                            <label
                              key={id}
                              className={`flex cursor-pointer items-start gap-3 p-3.5 transition-colors ${
                                selected
                                  ? 'bg-blue-50/60'
                                  : 'bg-white hover:bg-slate-50'
                              }`}
                            >
                              <input
                                type="radio"
                                name="analysis-format"
                                value={id}
                                checked={selected}
                                onChange={() => setFormat(id)}
                                className="mt-1 h-4 w-4 accent-blue-700"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <Icon
                                    className={`h-4 w-4 shrink-0 ${
                                      selected ? 'text-blue-700' : 'text-slate-500'
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span className="text-sm font-semibold text-slate-900">
                                    {label}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                                  {description}
                                </p>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    <label className="mt-5 flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={includeScoring}
                        onChange={(e) => setIncludeScoring(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-blue-700"
                      />
                      <div>
                        <span className="block text-sm font-medium text-slate-900">
                          Include local heuristic scoring
                        </span>
                        <span className="block text-xs text-slate-500">
                          Weighted 1–10 scores with adjustable priority sliders.
                        </span>
                      </div>
                    </label>
                  </div>

                  <div className="mt-6">
                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                    >
                      <span>Get Analysis</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </form>

            {/* Output Section or Clean Empty State */}
            {analysis ? (
              <AnalysisOutput
                analysis={analysis}
                weights={weights}
                isSaved={isCurrentSaved}
                onChangeFormat={handleChangeResultFormat}
                onToggleScoring={handleToggleResultScoring}
                onChangeWeight={handleChangeWeight}
                onResetWeights={handleResetWeights}
                onSave={handleSaveCurrent}
              />
            ) : (
              <section className="rounded-xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center">
                <Scale
                  className="mx-auto h-6 w-6 text-slate-400"
                  aria-hidden="true"
                />
                <h2 className="font-display mt-3 text-base font-semibold text-slate-900">
                  Ready when you are
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                  Type a decision above or click one of the sample prompts to generate a structured breakdown instantaneously.
                </p>
              </section>
            )}
          </div>
        )}

        {activeView === 'history' && (
          <HistoryView
            items={savedDecisions}
            onOpen={handleOpenSaved}
            onDelete={handleDeleteSaved}
            onClearAll={handleClearAllSaved}
            onGoToWorkbench={() => setActiveView('workbench')}
          />
        )}

        {activeView === 'methodology' && (
          <MethodologyView onGoToWorkbench={() => setActiveView('workbench')} />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-[1160px] flex-col items-start justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <span>The Tiebreaker · Standalone client-side decision workbench</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveView('history')}
              className="hover:text-slate-900"
            >
              Saved Decisions
            </button>
            <button
              type="button"
              onClick={() => setActiveView('methodology')}
              className="hover:text-slate-900"
            >
              How It Works
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
