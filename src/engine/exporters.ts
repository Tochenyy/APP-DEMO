import { CriterionWeights, DecisionAnalysis } from '../types';
import { computeScoring } from './analyzer';

export function formatAnalysisAsMarkdown(
  analysis: DecisionAnalysis,
  weights: CriterionWeights
): string {
  const lines: string[] = [];
  const scoring = computeScoring(analysis.comparisonRows, weights, analysis.optionA, analysis.optionB);

  lines.push(`# ${analysis.question}`);
  lines.push('');
  lines.push(`Domain: ${analysis.domainLabel} | Format: ${analysis.format} | Generated locally by The Tiebreaker`);
  lines.push('');
  lines.push(`## Summary`);
  lines.push(analysis.executiveSummary);
  lines.push('');

  if (analysis.includeScoring) {
    lines.push(`## Local Heuristic Score`);
    lines.push(`- **${analysis.optionA}**: ${scoring.scoreA.toFixed(1)} / 10`);
    lines.push(`- **${analysis.optionB}**: ${scoring.scoreB.toFixed(1)} / 10`);
    lines.push(
      scoring.winner === 'tie'
        ? `- **Result**: Dead heat (0.0–0.1 pt margin)`
        : `- **Result**: ${scoring.winnerLabel} (${scoring.confidenceLabel}, +${scoring.margin.toFixed(1)} pts)`
    );
    lines.push('');
  }

  if (analysis.format === 'pros-cons') {
    [analysis.prosCons.optionA, analysis.prosCons.optionB].forEach((side) => {
      lines.push(`## ${side.optionName}`);
      lines.push(side.summary);
      lines.push('');
      lines.push('### Pros');
      side.pros.forEach((p) => lines.push(`- **${p.point}** (${p.impact} impact): ${p.detail}`));
      lines.push('');
      lines.push('### Cons');
      side.cons.forEach((c) => lines.push(`- **${c.point}** (${c.impact} impact): ${c.detail}`));
      lines.push('');
    });
  } else if (analysis.format === 'comparison-table') {
    lines.push(`## Comparison Table`);
    lines.push(`| Criterion | Weight | ${analysis.optionA} | ${analysis.optionB} | Edge |`);
    lines.push(`| --- | ---: | --- | --- | --- |`);
    analysis.comparisonRows.forEach((row) => {
      const edge =
        Math.abs(row.scoreA - row.scoreB) < 0.2
          ? 'Even'
          : row.scoreA > row.scoreB
          ? analysis.optionA
          : analysis.optionB;
      lines.push(
        `| ${row.criterion} | ${weights[row.criterionKey]}/5 | ${row.optionAText} (${row.scoreA.toFixed(1)}) | ${row.optionBText} (${row.scoreB.toFixed(1)}) | ${edge} |`
      );
    });
    lines.push('');
  } else {
    lines.push(`## SWOT Analysis`);
    [analysis.swot.optionA, analysis.swot.optionB].forEach((set) => {
      lines.push(`### ${set.label}`);
      lines.push('**Strengths**');
      set.strengths.forEach((s) => lines.push(`- ${s}`));
      lines.push('**Weaknesses**');
      set.weaknesses.forEach((s) => lines.push(`- ${s}`));
      lines.push('**Opportunities**');
      set.opportunities.forEach((s) => lines.push(`- ${s}`));
      lines.push('**Threats**');
      set.threats.forEach((s) => lines.push(`- ${s}`));
      lines.push('');
    });
  }

  lines.push(`## Suggested 48-Hour Experiment`);
  lines.push(analysis.nextStepExperiment);
  lines.push('');
  lines.push(`## Tiebreaker Question`);
  lines.push(analysis.tiebreakerQuestion);

  return lines.join('\n');
}

export function triggerTextDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
