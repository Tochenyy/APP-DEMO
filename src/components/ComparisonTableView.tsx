import { ComparisonRow, CriterionWeights } from '../types';

interface ComparisonTableViewProps {
  optionA: string;
  optionB: string;
  rows: ComparisonRow[];
  weights: CriterionWeights;
  showScores: boolean;
}

export function ComparisonTableView({
  optionA,
  optionB,
  rows,
  weights,
  showScores,
}: ComparisonTableViewProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
            <th scope="col" className="w-[19%] pb-3 pr-4">
              Criterion
            </th>
            {showScores && (
              <th scope="col" className="w-[9%] pb-3 pr-4 text-right">
                Weight
              </th>
            )}
            <th scope="col" className="w-[30%] pb-3 pr-4 text-slate-900">
              {optionA}
            </th>
            <th scope="col" className="w-[30%] pb-3 pr-4 text-slate-900">
              {optionB}
            </th>
            <th scope="col" className="w-[12%] pb-3 text-right">
              Edge
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {rows.map((row) => {
            const diff = Math.round((row.scoreA - row.scoreB) * 10) / 10;
            const edgeText =
              Math.abs(diff) < 0.2
                ? 'Even'
                : diff > 0
                ? 'Option A'
                : 'Option B';
            const edgeColor =
              Math.abs(diff) < 0.2
                ? 'text-slate-500'
                : diff > 0
                ? 'text-blue-700'
                : 'text-slate-900';

            return (
              <tr
                key={row.criterionKey}
                className="align-top transition-colors hover:bg-slate-50/70"
              >
                <td className="py-4 pr-4">
                  <div className="font-semibold text-slate-900">
                    {row.criterion}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {row.description}
                  </p>
                </td>
                {showScores && (
                  <td className="py-4 pr-4 text-right font-mono text-xs tabular-nums text-slate-600">
                    {weights[row.criterionKey]}/5
                  </td>
                )}
                <td className="py-4 pr-4">
                  {showScores && (
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold tabular-nums text-slate-900">
                        {row.scoreA.toFixed(1)} / 10
                      </span>
                      {diff >= 0.2 && (
                        <span className="text-xs font-medium text-blue-700">
                          +{diff.toFixed(1)}
                        </span>
                      )}
                    </div>
                  )}
                  <p className="text-sm leading-relaxed text-slate-600">
                    {row.optionAText}
                  </p>
                </td>
                <td className="py-4 pr-4">
                  {showScores && (
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold tabular-nums text-slate-900">
                        {row.scoreB.toFixed(1)} / 10
                      </span>
                      {diff <= -0.2 && (
                        <span className="text-xs font-medium text-blue-700">
                          +{Math.abs(diff).toFixed(1)}
                        </span>
                      )}
                    </div>
                  )}
                  <p className="text-sm leading-relaxed text-slate-600">
                    {row.optionBText}
                  </p>
                </td>
                <td className={`py-4 text-right text-xs font-semibold ${edgeColor}`}>
                  {edgeText}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
