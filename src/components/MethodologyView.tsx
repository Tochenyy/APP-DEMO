interface MethodologyViewProps {
  onGoToWorkbench: () => void;
}

export function MethodologyView({ onGoToWorkbench }: MethodologyViewProps) {
  const steps = [
    {
      index: '01.',
      title: 'Option Extraction',
      body: 'The parser inspects phrasing patterns such as "X vs Y", "X or Y", "between X and Y", and "X / Y" to isolate the two choices cleanly. For single-action questions like "Should I launch a podcast?", it frames the comparison as moving forward versus holding off. You can always override either option label manually.',
    },
    {
      index: '02.',
      title: 'Domain Classification',
      body: 'Keyword rules map your question to one of seven structured decision domains: Career & Work, Technology & Product, Business & Strategy, Finance & Purchases, Living & Personal, Education & Learning, or General Decision. Each domain supplies tailored evaluation descriptions, next-step experiments, and tiebreaker questions.',
    },
    {
      index: '03.',
      title: 'Deterministic Signal Scoring',
      body: 'Optional local heuristic scoring evaluates six core dimensions — Cost & Resources, Time & Effort, Risk & Reversibility, Long-Term Upside, Flexibility & Options, and Goal Alignment — by scanning each option for real-world trade-off cues (stability, growth, cost, turnaround speed, ownership, and autonomy).',
    },
    {
      index: '04.',
      title: 'Interactive Weighting',
      body: 'When scores are close, your personal priorities decide the call. Adjusting the 1–5 importance sliders immediately recomputes the weighted average out of 10 and updates the leading option margin using a transparent linear formula.',
    },
  ];

  return (
    <section className="space-y-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
          Transparent, local analysis without external APIs
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          The Tiebreaker runs entirely in your browser using deterministic TypeScript rules and structured templates. No API keys, no usage billing, no accounts, and no outbound requests.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 md:grid-cols-2">
        {steps.map((step) => (
          <div key={step.index} className="bg-white p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {step.index} {step.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              {step.body}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Privacy guarantee
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Every calculation executes client-side. Saved decisions are stored exclusively in browser localStorage and can be exported as Markdown or cleared anytime.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToWorkbench}
          className="shrink-0 whitespace-nowrap rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800"
        >
          Back to Workbench
        </button>
      </div>
    </section>
  );
}
