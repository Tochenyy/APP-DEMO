import { useState } from 'react';
import { SwotSet } from '../types';

interface SwotViewProps {
  optionAName: string;
  optionBName: string;
  optionA: SwotSet;
  optionB: SwotSet;
  combined: SwotSet;
}

type SwotTab = 'optionA' | 'optionB' | 'combined';

export function SwotView({
  optionAName,
  optionBName,
  optionA,
  optionB,
  combined,
}: SwotViewProps) {
  const [activeTab, setActiveTab] = useState<SwotTab>('optionA');

  const currentSet =
    activeTab === 'optionA' ? optionA : activeTab === 'optionB' ? optionB : combined;

  const quadrants = [
    {
      key: 'strengths',
      title: 'Strengths',
      meta: 'Internal · Positive',
      headingClass: 'text-emerald-800',
      surfaceClass: 'bg-emerald-50/40',
      items: currentSet.strengths,
    },
    {
      key: 'weaknesses',
      title: 'Weaknesses',
      meta: 'Internal · Friction',
      headingClass: 'text-amber-800',
      surfaceClass: 'bg-amber-50/40',
      items: currentSet.weaknesses,
    },
    {
      key: 'opportunities',
      title: 'Opportunities',
      meta: 'External · Upside',
      headingClass: 'text-blue-800',
      surfaceClass: 'bg-blue-50/40',
      items: currentSet.opportunities,
    },
    {
      key: 'threats',
      title: 'Threats',
      meta: 'External · Downside',
      headingClass: 'text-red-800',
      surfaceClass: 'bg-red-50/40',
      items: currentSet.threats,
    },
  ];

  return (
    <div>
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-600">
          Inspecting SWOT matrix for{' '}
          <span className="font-semibold text-slate-900">{currentSet.label}</span>
        </p>

        <div
          role="tablist"
          aria-label="SWOT focus option"
          className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'optionA'}
            onClick={() => setActiveTab('optionA')}
            className={`max-w-[180px] truncate whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'optionA'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            title={optionAName}
          >
            Option A
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'optionB'}
            onClick={() => setActiveTab('optionB')}
            className={`max-w-[180px] truncate whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'optionB'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            title={optionBName}
          >
            Option B
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'combined'}
            onClick={() => setActiveTab('combined')}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'combined'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Combined
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 md:grid-cols-2">
        {quadrants.map((q) => (
          <div key={q.key} className={`${q.surfaceClass} bg-white p-6`}>
            <div className="flex items-baseline justify-between gap-2 border-b border-slate-200/70 pb-3">
              <h3 className={`font-display text-base font-semibold ${q.headingClass}`}>
                {q.title}
              </h3>
              <span className="text-xs text-slate-500">{q.meta}</span>
            </div>
            <ul className="mt-4 space-y-3">
              {q.items.map((item, i) => (
                <li
                  key={`${q.key}-${i}`}
                  className="text-sm leading-relaxed text-slate-700"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
