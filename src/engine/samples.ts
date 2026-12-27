import { CriterionKey, CriterionWeights, SampleDecision } from '../types';

export const DEFAULT_WEIGHTS: CriterionWeights = {
  cost: 3,
  effort: 3,
  risk: 4,
  upside: 5,
  flexibility: 3,
  alignment: 4,
};

export const CRITERION_LABELS: Record<CriterionKey, string> = {
  cost: 'Cost & Resources',
  effort: 'Time & Effort',
  risk: 'Risk & Reversibility',
  upside: 'Long-Term Upside',
  flexibility: 'Flexibility & Options',
  alignment: 'Goal Alignment',
};

export const SAMPLE_DECISIONS: SampleDecision[] = [
  {
    id: 'sample-career',
    label: 'Startup role vs. corporate job',
    domain: 'career',
    question: 'Should I join an early-stage remote startup or stay in my stable corporate role?',
    recommendedFormat: 'comparison-table',
  },
  {
    id: 'sample-tech',
    label: 'Build custom vs. buy SaaS',
    domain: 'technology',
    question: 'Should our team build an internal reporting tool from scratch vs buy an off-the-shelf SaaS platform?',
    recommendedFormat: 'swot',
  },
  {
    id: 'sample-finance',
    label: 'Pay off debt vs. invest',
    domain: 'finance',
    question: 'Should I put my extra savings toward paying down a fixed-rate loan or investing in broad index funds?',
    recommendedFormat: 'pros-cons',
  },
  {
    id: 'sample-lifestyle',
    label: 'Relocate vs. stay local',
    domain: 'lifestyle',
    question: 'Should I relocate to a larger city for new opportunities or stay in my current lower-cost town?',
    recommendedFormat: 'pros-cons',
  },
  {
    id: 'sample-business',
    label: 'Launch subscription vs. one-time price',
    domain: 'business',
    question: 'Should we price our new product as a monthly subscription vs a one-time purchase license?',
    recommendedFormat: 'comparison-table',
  },
];
