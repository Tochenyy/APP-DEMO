import { Check, Minus } from 'lucide-react';
import { OptionProsCons } from '../types';

interface ProsConsViewProps {
  optionA: OptionProsCons;
  optionB: OptionProsCons;
  showScores: boolean;
  scoreA: number;
  scoreB: number;
}

function OptionColumn({
  data,
  score,
  showScores,
  isLeader,
}: {
  data: OptionProsCons;
  score: number;
  showScores: boolean;
  isLeader: boolean;
}) {
  return (
    <div className="flex flex-col">
      <div className="border-b border-slate-200 pb-4">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-display text-lg font-semibold text-slate-900">
            {data.optionName}
          </h3>
          {showScores && (
            <span className="font-mono shrink-0 text-sm font-semibold tabular-nums text-slate-800">
              {score.toFixed(1)}/10
              {isLeader && (
                <span className="ml-1.5 font-sans text-xs font-medium text-blue-700">
                  Edge
                </span>
              )}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {data.summary}
        </p>
      </div>

      <div className="mt-6">
        <h4 className="text-xs font-semibold tracking-wide text-emerald-800">
          Pros ({data.pros.length})
        </h4>
        <ul className="mt-3 divide-y divide-slate-100">
          {data.pros.map((item, idx) => (
            <li key={`${item.criterion}-pro-${idx}`} className="py-3 first:pt-0">
              <div className="flex items-start gap-2.5">
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {item.point}
                    </span>
                    <span className="text-xs text-slate-500">
                      {item.impact} impact
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {item.detail}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 border-t border-slate-100 pt-6">
        <h4 className="text-xs font-semibold tracking-wide text-amber-800">
          Cons ({data.cons.length})
        </h4>
        <ul className="mt-3 divide-y divide-slate-100">
          {data.cons.map((item, idx) => (
            <li key={`${item.criterion}-con-${idx}`} className="py-3 first:pt-0">
              <div className="flex items-start gap-2.5">
                <Minus
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {item.point}
                    </span>
                    <span className="text-xs text-slate-500">
                      {item.impact} impact
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {item.detail}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ProsConsView({
  optionA,
  optionB,
  showScores,
  scoreA,
  scoreB,
}: ProsConsViewProps) {
  const leaderA = scoreA - scoreB >= 0.2;
  const leaderB = scoreB - scoreA >= 0.2;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-12">
      <OptionColumn
        data={optionA}
        score={scoreA}
        showScores={showScores}
        isLeader={leaderA}
      />
      <OptionColumn
        data={optionB}
        score={scoreB}
        showScores={showScores}
        isLeader={leaderB}
      />
    </div>
  );
}
