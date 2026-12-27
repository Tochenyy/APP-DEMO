import {
  AnalysisFormat,
  ComparisonRow,
  CriterionKey,
  CriterionWeights,
  DecisionAnalysis,
  DecisionDomain,
  OptionProsCons,
  ProsConsItem,
  ScoringResult,
  SwotSet,
} from '../types';
import { CRITERION_LABELS, DEFAULT_WEIGHTS } from './samples';

interface DomainDefinition {
  label: string;
  keywords: string[];
  criterionDescriptions: Record<CriterionKey, string>;
  nextStepTemplate: (a: string, b: string) => string;
  tiebreakerTemplate: (a: string, b: string) => string;
}

const DOMAIN_DEFINITIONS: Record<DecisionDomain, DomainDefinition> = {
  career: {
    label: 'Career & Work',
    keywords: [
      'job', 'role', 'career', 'startup', 'corporate', 'offer', 'salary',
      'remote', 'hybrid', 'office', 'promotion', 'freelance', 'quit', 'resign',
      'company', 'manager', 'team', 'equity', 'work', 'boss', 'hire', 'contract',
    ],
    criterionDescriptions: {
      cost: 'Compensation trade-offs, benefits, equity variance, and opportunity cost.',
      effort: 'Ramp-up intensity, weekly hours, and onboarding learning curve.',
      risk: 'Job stability, runway exposure, and ease of switching back if needed.',
      upside: 'Skill compounding, title trajectory, network expansion, and future earnings.',
      flexibility: 'Location freedom, schedule control, and autonomy over daily work.',
      alignment: 'Fit with the chapter of your career and work style you want next.',
    },
    nextStepTemplate: (a, b) =>
      `Spend 48 hours talking with one person who recently chose "${a}" and one who stayed with "${b}". Ask each for the single surprise they did not expect after six months.`,
    tiebreakerTemplate: (a, b) =>
      `If both "${a}" and "${b}" paid the exact same compensation for the next 24 months, which environment would make you prouder of your skills at the end?`,
  },
  technology: {
    label: 'Technology & Product',
    keywords: [
      'build', 'buy', 'saas', 'tool', 'software', 'platform', 'app', 'code',
      'migrate', 'migration', 'database', 'cloud', 'framework', 'api', 'stack',
      'internal', 'vendor', 'custom', 'open-source', 'self-host', 'scratch', 'system',
    ],
    criterionDescriptions: {
      cost: 'Licensing fees, infrastructure spend, and ongoing engineering payroll cost.',
      effort: 'Time to first working version, integration work, and maintenance load.',
      risk: 'Vendor lock-in, outage exposure, security scope, and rollback difficulty.',
      upside: 'Competitive differentiation, performance ceiling, and roadmap control.',
      flexibility: 'Ability to customize workflows, export data, and adapt as needs change.',
      alignment: 'Match with your team size, core competency, and delivery deadlines.',
    },
    nextStepTemplate: (a, b) =>
      `Run a two-day spike: document the three hardest integration requirements and test how "${a}" versus "${b}" handles them using real sample data before committing.`,
    tiebreakerTemplate: (a, b) =>
      `Is this capability a core differentiator that users choose you for, or supporting infrastructure where reliability and speed matter most?`,
  },
  business: {
    label: 'Business & Strategy',
    keywords: [
      'price', 'pricing', 'subscription', 'one-time', 'license', 'launch',
      'product', 'market', 'customer', 'revenue', 'growth', 'partner', 'expand',
      'outsource', 'agency', 'in-house', 'brand', 'b2b', 'b2c', 'sales', 'business',
    ],
    criterionDescriptions: {
      cost: 'Upfront investment, customer acquisition spend, and operating margin impact.',
      effort: 'Execution complexity across sales, support, operations, and billing.',
      risk: 'Churn sensitivity, demand uncertainty, and reputational or cash-flow downside.',
      upside: 'Compounding revenue durability, enterprise value, and market capture.',
      flexibility: 'Ability to iterate on packaging, pivot segments, or adjust quickly.',
      alignment: 'Consistency with how your target buyers prefer to evaluate and pay.',
    },
    nextStepTemplate: (a, b) =>
      `Present both "${a}" and "${b}" as concrete draft offers to five target buyers or existing customers this week and observe which one earns a real commitment without heavy persuasion.`,
    tiebreakerTemplate: (a, b) =>
      `Which path builds stronger trust with your best customers over the next twelve months while protecting your cash runway today?`,
  },
  finance: {
    label: 'Finance & Purchases',
    keywords: [
      'invest', 'debt', 'loan', 'mortgage', 'buy', 'rent', 'lease', 'car',
      'house', 'save', 'savings', 'fund', 'index', 'stock', 'cash', 'pay',
      'budget', 'finance', 'financial', 'money', 'refinance', 'retire', 'dollar',
    ],
    criterionDescriptions: {
      cost: 'Out-of-pocket cash outlay, fees, taxes, and interest burden.',
      effort: 'Ongoing monitoring, paperwork, maintenance, and mental overhead.',
      risk: 'Downside volatility, illiquidity, and exposure to unexpected expenses.',
      upside: 'Expected net-worth compounding, asset appreciation, or interest saved.',
      flexibility: 'How easily you can access cash or reverse the decision if plans shift.',
      alignment: 'Support for your sleep-at-night comfort level and time horizon.',
    },
    nextStepTemplate: (a, b) =>
      `Write down the exact dollar outcome of "${a}" and "${b}" across two scenarios: a baseline year and a surprise 20% income drop. Check which keeps your emergency buffer intact.`,
    tiebreakerTemplate: (a, b) =>
      `Which option gives you more peace of mind during a downturn, not just higher numbers in the best-case spreadsheet?`,
  },
  lifestyle: {
    label: 'Living & Personal',
    keywords: [
      'move', 'relocate', 'city', 'town', 'stay', 'local', 'apartment', 'home',
      'travel', 'live', 'living', 'commute', 'family', 'partner', 'pet', 'dog',
      'gym', 'routine', 'vacation', 'neighborhood', 'country', 'abroad',
    ],
    criterionDescriptions: {
      cost: 'Monthly living expenses, transition costs, and hidden recurring fees.',
      effort: 'Logistics, upheaval, habit adjustment, and energy required to execute.',
      risk: 'Social disruption, regret potential, and cost of reversing course.',
      upside: 'Daily happiness, community energy, health, and memorable experiences.',
      flexibility: 'Ease of visiting loved ones, keeping routines, or trying it temporarily.',
      alignment: 'Match with your core values, pace of life, and next three years.',
    },
    nextStepTemplate: (a, b) =>
      `Simulate the decision before locking it in: spend a focused weekend living the actual routine of "${a}" (commute, groceries, evenings) and compare how energized you feel versus "${b}".`,
    tiebreakerTemplate: (a, b) =>
      `Picture an ordinary Tuesday six months from now. Which choice makes that everyday routine feel lighter and more fulfilling?`,
  },
  education: {
    label: 'Education & Learning',
    keywords: [
      'degree', 'masters', 'mba', 'college', 'university', 'bootcamp', 'course',
      'school', 'study', 'self-taught', 'certification', 'certificate', 'learn',
      'major', 'graduate', 'tuition', 'program', 'scholarship',
    ],
    criterionDescriptions: {
      cost: 'Tuition, materials, and foregone earnings while studying.',
      effort: 'Weekly study hours, scheduling intensity, and endurance required.',
      risk: 'Credential recognition, completion risk, and ROI payback timeline.',
      upside: 'Career acceleration, structured mastery, network, and long-term leverage.',
      flexibility: 'Pacing control, ability to work concurrently, and transferable credit.',
      alignment: 'Whether you learn better with external accountability or self-direction.',
    },
    nextStepTemplate: (a, b) =>
      `Review ten job postings for the exact role you want next and check how many require "${a}" versus portfolio proof achievable through "${b}".`,
    tiebreakerTemplate: (a, b) =>
      `Are you primarily buying structured accountability and credentials, or fast, applied skills you can demonstrate immediately?`,
  },
  general: {
    label: 'General Decision',
    keywords: [],
    criterionDescriptions: {
      cost: 'Direct financial outlay, time traded, and resources consumed.',
      effort: 'Setup work, coordination, and ongoing upkeep required.',
      risk: 'Likelihood of setbacks and how reversible the outcome is.',
      upside: 'Potential payoff, learning, and momentum over the next year.',
      flexibility: 'Room to adjust, pivot, or exit gracefully if facts change.',
      alignment: 'Clarity of fit with your stated priorities and current constraints.',
    },
    nextStepTemplate: (a, b) =>
      `Design a small, reversible test within the next 48 hours that exposes one real unknown about "${a}" before you rule out "${b}".`,
    tiebreakerTemplate: (a, b) =>
      `If you had to make this decision in five minutes without overthinking, which regret would bother you more a year from now?`,
  },
};

function cleanPhrase(raw: string): string {
  return raw
    .trim()
    .replace(/^[“"'`]+|[”"'`.,!?;:]+$/g, '')
    .replace(/\s+/g, ' ')
    .replace(/^(should i|should we|do i|do we|would it be better to|is it better to|whether to)\s+/i, '')
    .replace(/^(to|a|an)\s+(?=[a-z]{3,})/i, (match) => match)
    .trim();
}

function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function extractOptionsFromQuestion(
  question: string,
  overrideA?: string,
  overrideB?: string
): { optionA: string; optionB: string; isBinaryChoice: boolean } {
  const customA = overrideA?.trim();
  const customB = overrideB?.trim();
  if (customA && customB) {
    return {
      optionA: capitalize(customA),
      optionB: capitalize(customB),
      isBinaryChoice: true,
    };
  }

  const normalized = question
    .trim()
    .replace(/\?+$/, '')
    .replace(/^(should i|should we|do i|do we|is it better to|would it be better to|help me decide|deciding between|choosing between|decide between)\s+/i, '')
    .trim();

  // Pattern 1: "between X and Y"
  const betweenMatch = normalized.match(/\bbetween\s+(.+?)\s+and\s+(.+)$/i);
  if (betweenMatch) {
    return {
      optionA: capitalize(cleanPhrase(customA || betweenMatch[1])),
      optionB: capitalize(cleanPhrase(customB || betweenMatch[2])),
      isBinaryChoice: true,
    };
  }

  // Pattern 2: "X vs Y" / "X vs. Y" / "X versus Y"
  const vsMatch = normalized.match(/^(.+?)\s+(?:vs\.?|versus)\s+(.+)$/i);
  if (vsMatch) {
    return {
      optionA: capitalize(cleanPhrase(customA || vsMatch[1])),
      optionB: capitalize(cleanPhrase(customB || vsMatch[2])),
      isBinaryChoice: true,
    };
  }

  // Pattern 3: "X / Y"
  const slashMatch = normalized.match(/^(.+?)\s*\/\s*(.+)$/);
  if (slashMatch && slashMatch[1].length > 2 && slashMatch[2].length > 2) {
    return {
      optionA: capitalize(cleanPhrase(customA || slashMatch[1])),
      optionB: capitalize(cleanPhrase(customB || slashMatch[2])),
      isBinaryChoice: true,
    };
  }

  // Pattern 4: "X or Y" (split on the last clear " or " clause)
  const orMatch = normalized.match(/^(.+?)\s+or\s+(.+)$/i);
  if (orMatch && orMatch[1].length > 2 && orMatch[2].length > 2) {
    return {
      optionA: capitalize(cleanPhrase(customA || orMatch[1])),
      optionB: capitalize(cleanPhrase(customB || orMatch[2])),
      isBinaryChoice: true,
    };
  }

  // Fallback: single go / no-go decision
  const cleanedAction = cleanPhrase(normalized);
  return {
    optionA: capitalize(customA || (cleanedAction ? `Move forward: ${cleanedAction}` : 'Proceed with the change')),
    optionB: capitalize(customB || 'Wait / keep current path'),
    isBinaryChoice: false,
  };
}

export function detectDomain(text: string): { domain: DecisionDomain; matchedKeywords: string[] } {
  const lower = text.toLowerCase();
  let bestDomain: DecisionDomain = 'general';
  let bestMatches: string[] = [];

  (Object.keys(DOMAIN_DEFINITIONS) as DecisionDomain[]).forEach((domain) => {
    if (domain === 'general') return;
    const def = DOMAIN_DEFINITIONS[domain];
    const matches = def.keywords.filter((kw) => {
      const regex = new RegExp(`\\b${kw.replace('-', '\\-')}\\b`, 'i');
      return regex.test(lower);
    });
    if (matches.length > bestMatches.length) {
      bestDomain = domain;
      bestMatches = matches;
    }
  });

  return { domain: bestDomain, matchedKeywords: bestMatches };
}

interface SignalProfile {
  label: string;
  patterns: RegExp[];
  deltas: Partial<Record<CriterionKey, number>>;
}

const SIGNAL_PROFILES: SignalProfile[] = [
  {
    label: 'Stability / low risk',
    patterns: [/\b(stable|safe|corporate|current|stay|keep|wait|hold off|established|fixed|proven|local)\b/i],
    deltas: { risk: 1.8, effort: 1.2, cost: 0.7, upside: -0.9, flexibility: -0.4 },
  },
  {
    label: 'High-upside / change',
    patterns: [/\b(startup|early-stage|launch|new|switch|jump|move|relocate|bigger|larger|growth|aggressive|expand|build|scratch|custom)\b/i],
    deltas: { upside: 1.9, flexibility: 0.5, risk: -1.4, effort: -1.3 },
  },
  {
    label: 'Remote / autonomy',
    patterns: [/\b(remote|flexible|freelance|independent|self-taught|part-time|hybrid|autonomous|async)\b/i],
    deltas: { flexibility: 2.0, alignment: 0.9, cost: 0.6, risk: -0.4 },
  },
  {
    label: 'Lower cost / budget-friendly',
    patterns: [/\b(cheap|cheaper|lower-cost|affordable|free|budget|save|savings|pay off|pay down|debt|open-source|in-house|less expensive)\b/i],
    deltas: { cost: 2.0, risk: 0.9, effort: -0.3 },
  },
  {
    label: 'Turnkey / fast adoption',
    patterns: [/\b(buy|saas|off-the-shelf|vendor|ready-made|managed|outsource|agency|subscription|monthly|template|turnkey)\b/i],
    deltas: { effort: 1.8, risk: 0.8, flexibility: -0.6, cost: -0.7, upside: -0.3 },
  },
  {
    label: 'Ownership / asset building',
    patterns: [/\b(own|invest|index|equity|long-term|asset|compound|custom|one-time|purchase|degree|masters|mba|certification)\b/i],
    deltas: { upside: 1.6, alignment: 0.8, cost: -0.8, effort: -0.7, flexibility: -0.5 },
  },
  {
    label: 'Recurring / subscription model',
    patterns: [/\b(subscription|recurring|monthly|retainer|saas)\b/i],
    deltas: { upside: 1.2, risk: 0.5, effort: -0.6, cost: 0.3 },
  },
  {
    label: 'One-time / upfront transaction',
    patterns: [/\b(one-time|lifetime|lump sum|upfront|single payment|license)\b/i],
    deltas: { effort: 0.9, cost: 0.4, flexibility: 0.6, upside: -0.6 },
  },
];

function clampScore(value: number): number {
  return Math.round(Math.min(9.5, Math.max(2.5, value)) * 10) / 10;
}

// Deterministic tiny offset based on option text hash so identical baseline signals
// never collapse every generic pair into meaningless 6.0 / 6.0 ties.
function subtleDeterministicBias(text: string, key: CriterionKey): number {
  let hash = 0;
  const seed = `${text.toLowerCase()}::${key}`;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  return ((hash % 11) - 5) * 0.12;
}

function scoreOption(
  optionText: string,
  baseOffset: Record<CriterionKey, number>
): { scores: Record<CriterionKey, number>; signals: string[] } {
  const scores: Record<CriterionKey, number> = {
    cost: 6.0 + baseOffset.cost,
    effort: 6.0 + baseOffset.effort,
    risk: 6.0 + baseOffset.risk,
    upside: 6.0 + baseOffset.upside,
    flexibility: 6.0 + baseOffset.flexibility,
    alignment: 6.2 + baseOffset.alignment,
  };

  const matched: string[] = [];

  SIGNAL_PROFILES.forEach((profile) => {
    if (profile.patterns.some((re) => re.test(optionText))) {
      matched.push(profile.label);
      (Object.keys(profile.deltas) as CriterionKey[]).forEach((k) => {
        scores[k] += profile.deltas[k] ?? 0;
      });
    }
  });

  (Object.keys(scores) as CriterionKey[]).forEach((k) => {
    scores[k] = clampScore(scores[k] + subtleDeterministicBias(optionText, k));
  });

  return { scores, signals: matched };
}

function buildComparisonText(
  optionName: string,
  criterion: CriterionKey,
  score: number,
  domain: DecisionDomain
): string {
  const tier = score >= 7.4 ? 'Strong' : score >= 5.6 ? 'Moderate' : 'Challenging';
  const domainTag = domain === 'general' ? 'overall' : domain;

  const phrasing: Record<CriterionKey, Record<string, string>> = {
    cost: {
      Strong: `Favorable resource profile for "${optionName}"; leaves healthy budget margin.`,
      Moderate: `Balanced ${domainTag} cost trade-off; manageable with clear budgeting.`,
      Challenging: `Higher upfront or ongoing cost commitment requires clear payback tracking.`,
    },
    effort: {
      Strong: `Lower friction to execute; easier to put in motion without major disruption.`,
      Moderate: `Requires steady focus and planning, though within normal execution range.`,
      Challenging: `Demands significant time, transition energy, and sustained upkeep.`,
    },
    risk: {
      Strong: `More predictable downside and easier to adjust if circumstances shift.`,
      Moderate: `Measured risk level; manageable with explicit checkpoints or limits.`,
      Challenging: `Higher variance or harder to unwind once committed; verify assumptions first.`,
    },
    upside: {
      Strong: `Strongest compounding potential and strategic leverage over the next 12–24 months.`,
      Moderate: `Solid, dependable return that steadily moves you forward.`,
      Challenging: `Lower ceiling for breakout growth, trading upside for stability or speed.`,
    },
    flexibility: {
      Strong: `Keeps multiple doors open and adapts well as new facts emerge.`,
      Moderate: `Reasonable agility, with a few commitments that narrow future pivots.`,
      Challenging: `Locks in structure early, reducing room for rapid course changes.`,
    },
    alignment: {
      Strong: `Closely reinforces your stated priorities and desired direction.`,
      Moderate: `Partially aligned; works well if secondary trade-offs remain acceptable.`,
      Challenging: `May pull focus away from your core goal unless reframed carefully.`,
    },
  };

  return phrasing[criterion][tier];
}

function buildOptionProsCons(
  optionName: string,
  scores: Record<CriterionKey, number>,
  otherScores: Record<CriterionKey, number>,
  domain: DecisionDomain
): OptionProsCons {
  const keys = (Object.keys(scores) as CriterionKey[]).sort(
    (a, b) => (scores[b] - otherScores[b]) - (scores[a] - otherScores[a])
  );

  const proTemplates: Record<CriterionKey, (name: string) => ProsConsItem> = {
    upside: (name) => ({
      point: 'Higher long-term upside',
      detail: `Positions you for stronger compounding results and growth if "${name}" executes as planned.`,
      impact: scores.upside >= 7.5 ? 'High' : 'Medium',
      criterion: 'upside',
    }),
    risk: (name) => ({
      point: 'Lower downside exposure',
      detail: `"${name}" offers more predictability and makes it easier to recover if assumptions change.`,
      impact: scores.risk >= 7.5 ? 'High' : 'Medium',
      criterion: 'risk',
    }),
    cost: (name) => ({
      point: 'Stronger resource efficiency',
      detail: `Preserves more cash, margin, or spare capacity compared with heavier alternatives.`,
      impact: scores.cost >= 7.5 ? 'High' : 'Medium',
      criterion: 'cost',
    }),
    effort: (name) => ({
      point: 'Faster path to momentum',
      detail: `Reduces setup drag so you can realize practical value from "${name}" sooner.`,
      impact: scores.effort >= 7.5 ? 'High' : 'Medium',
      criterion: 'effort',
    }),
    flexibility: (name) => ({
      point: 'Preserves optionality',
      detail: `Keeps your schedule, commitments, or roadmap adaptable as new facts appear.`,
      impact: scores.flexibility >= 7.5 ? 'High' : 'Medium',
      criterion: 'flexibility',
    }),
    alignment: (name) => ({
      point: `Fits ${DOMAIN_DEFINITIONS[domain].label.toLowerCase()} priorities`,
      detail: `Directly supports the outcomes most people optimize for when weighing "${name}".`,
      impact: scores.alignment >= 7.2 ? 'High' : 'Medium',
      criterion: 'alignment',
    }),
  };

  const conTemplates: Record<CriterionKey, (name: string) => ProsConsItem> = {
    upside: (name) => ({
      point: 'Modest growth ceiling',
      detail: `Choosing "${name}" may mean accepting slower compounding or smaller long-term leaps.`,
      impact: scores.upside <= 4.8 ? 'High' : 'Medium',
      criterion: 'upside',
    }),
    risk: (name) => ({
      point: 'Higher uncertainty or lock-in',
      detail: `Downside swings or reversal costs are steeper; build a clear fallback plan upfront.`,
      impact: scores.risk <= 4.8 ? 'High' : 'Medium',
      criterion: 'risk',
    }),
    cost: (name) => ({
      point: 'Heavier budget commitment',
      detail: `Pushes more money or finite capacity into "${name}", leaving less cushion for surprises.`,
      impact: scores.cost <= 4.8 ? 'High' : 'Medium',
      criterion: 'cost',
    }),
    effort: (name) => ({
      point: 'Steeper transition effort',
      detail: `Expect higher short-term workload, coordination, or learning curve before routines settle.`,
      impact: scores.effort <= 4.8 ? 'High' : 'Medium',
      criterion: 'effort',
    }),
    flexibility: (name) => ({
      point: 'Narrower room to pivot',
      detail: `Commits you more tightly to one path, raising the cost of switching later.`,
      impact: scores.flexibility <= 4.8 ? 'High' : 'Medium',
      criterion: 'flexibility',
    }),
    alignment: (name) => ({
      point: 'Trade-off against comfort or habits',
      detail: `May require deliberate compromises in pace, familiarity, or secondary goals.`,
      impact: scores.alignment <= 5.2 ? 'Medium' : 'Low',
      criterion: 'alignment',
    }),
  };

  const proKeys = keys.slice(0, 4);
  const conKeys = [...keys].reverse().slice(0, 4);

  const strongest = CRITERION_LABELS[proKeys[0]].toLowerCase();
  const mainTradeoff = CRITERION_LABELS[conKeys[0]].toLowerCase();

  return {
    optionName,
    summary: `Leads on ${strongest}, with its primary trade-off in ${mainTradeoff}.`,
    pros: proKeys.map((k) => proTemplates[k](optionName)),
    cons: conKeys.map((k) => conTemplates[k](optionName)),
  };
}

function buildSwot(
  label: string,
  scores: Record<CriterionKey, number>,
  signals: string[],
  domain: DecisionDomain,
  otherName?: string
): SwotSet {
  const signalText = signals.length > 0 ? signals[0].toLowerCase() : 'clear structure';
  const contrastNote = otherName ? ` compared with "${otherName}"` : '';

  const strengths = [
    scores.upside >= scores.risk
      ? `Stronger upside lever: favors long-term payoff and momentum${contrastNote}.`
      : `Predictable stability: protects baseline outcomes and keeps variance contained${contrastNote}.`,
    `Reflects ${signalText}, creating a clear rationale you can explain and commit to.`,
    scores.cost >= 6
      ? 'Resource profile stays sustainable without straining your core budget.'
      : 'Clear investment focus directs resources toward an explicit target outcome.',
  ];

  const weaknesses = [
    scores.effort < 6
      ? 'Requires meaningful upfront effort, coordination, or adjustment period.'
      : 'Simpler execution may still tempt complacency if success milestones are vague.',
    scores.flexibility < 6
      ? 'Reduces short-term optionality once committed to key terms or timelines.'
      : 'Broad flexibility can invite scope creep unless clear guardrails are set.',
    scores.cost < 5.5
      ? 'Higher direct cost or opportunity cost narrows margin for unexpected delays.'
      : 'May under-invest in speed or polish relative to higher-spend alternatives.',
  ];

  const opportunities = [
    `Creates a focused proof point in ${DOMAIN_DEFINITIONS[domain].label.toLowerCase()} within 90 days.`,
    'Pairs well with a staged rollout or 30-day check-in to capture upside early.',
    otherName
      ? `Lets you borrow the strongest single habit from "${otherName}" as a safeguard.`
      : 'Opens space to revisit the decision with real feedback instead of speculation.',
  ];

  const threats = [
    'Hidden second-order costs (energy, attention, maintenance) often emerge in month three.',
    'External shifts in priorities, markets, or timing could alter the original assumptions.',
    'Sunk-cost bias makes it harder to pause even when early evidence turns weak.',
  ];

  return { label, strengths, weaknesses, opportunities, threats };
}

export function computeScoring(
  comparisonRows: ComparisonRow[],
  weights: CriterionWeights,
  optionA: string,
  optionB: string
): ScoringResult {
  const totalWeight = (Object.values(weights) as number[]).reduce((sum, w) => sum + w, 0) || 1;

  const breakdown = comparisonRows.map((row) => {
    const weight = weights[row.criterionKey];
    const weightedA = row.scoreA * weight;
    const weightedB = row.scoreB * weight;
    return {
      key: row.criterionKey,
      label: row.criterion,
      weight,
      rawA: row.scoreA,
      rawB: row.scoreB,
      weightedA,
      weightedB,
    };
  });

  const sumA = breakdown.reduce((s, item) => s + item.weightedA, 0);
  const sumB = breakdown.reduce((s, item) => s + item.weightedB, 0);

  const scoreA = Math.round((sumA / totalWeight) * 10) / 10;
  const scoreB = Math.round((sumB / totalWeight) * 10) / 10;
  const margin = Math.round(Math.abs(scoreA - scoreB) * 10) / 10;

  let winner: 'A' | 'B' | 'tie' = 'tie';
  let winnerLabel = 'Evenly matched';
  if (margin >= 0.2) {
    winner = scoreA > scoreB ? 'A' : 'B';
    winnerLabel = winner === 'A' ? optionA : optionB;
  }

  let confidenceLabel: ScoringResult['confidenceLabel'] = 'Dead heat';
  if (margin >= 1.2) confidenceLabel = 'Clear edge';
  else if (margin >= 0.6) confidenceLabel = 'Moderate edge';
  else if (margin >= 0.2) confidenceLabel = 'Narrow edge';

  return {
    scoreA,
    scoreB,
    maxPossible: 10,
    margin,
    winner,
    winnerLabel,
    confidenceLabel,
    breakdown,
  };
}

export function analyzeDecision(params: {
  question: string;
  format: AnalysisFormat;
  includeScoring: boolean;
  weights?: CriterionWeights;
  customOptionA?: string;
  customOptionB?: string;
}): DecisionAnalysis {
  const question = params.question.trim();
  const weights: CriterionWeights = { ...(params.weights ?? DEFAULT_WEIGHTS) };
  const { optionA, optionB, isBinaryChoice } = extractOptionsFromQuestion(
    question,
    params.customOptionA,
    params.customOptionB
  );

  const { domain, matchedKeywords } = detectDomain(question);
  const domainDef = DOMAIN_DEFINITIONS[domain];

  const baseA: Record<CriterionKey, number> = {
    cost: 0,
    effort: 0,
    risk: 0,
    upside: 0.2,
    flexibility: 0,
    alignment: 0.1,
  };

  const baseB: Record<CriterionKey, number> = {
    cost: 0.1,
    effort: 0.15,
    risk: 0.2,
    upside: -0.1,
    flexibility: 0.1,
    alignment: 0,
  };

  const scoredA = scoreOption(optionA, baseA);
  const scoredB = scoreOption(optionB, baseB);

  const criterionOrder: CriterionKey[] = [
    'cost',
    'effort',
    'risk',
    'upside',
    'flexibility',
    'alignment',
  ];

  const comparisonRows: ComparisonRow[] = criterionOrder.map((key) => ({
    criterionKey: key,
    criterion: CRITERION_LABELS[key],
    description: domainDef.criterionDescriptions[key],
    optionAText: buildComparisonText(optionA, key, scoredA.scores[key], domain),
    optionBText: buildComparisonText(optionB, key, scoredB.scores[key], domain),
    scoreA: scoredA.scores[key],
    scoreB: scoredB.scores[key],
  }));

  const scoringPreview = computeScoring(comparisonRows, weights, optionA, optionB);

  const executiveSummary =
    scoringPreview.winner === 'tie'
      ? `Both "${optionA}" and "${optionB}" land in a statistical tie under your current weights. Adjusting risk tolerance or long-term upside priority below will reveal which direction actually fits you better.`
      : `Under a ${domainDef.label.toLowerCase()} lens, "${scoringPreview.winnerLabel}" edges ahead (${scoringPreview.confidenceLabel.toLowerCase()}, ${scoringPreview.margin.toFixed(1)} pt gap on a 10-point scale). Treat the score as a structured starting point and test its sharpest trade-off before deciding.`;

  const combinedScores: Record<CriterionKey, number> = {
    cost: (scoredA.scores.cost + scoredB.scores.cost) / 2,
    effort: (scoredA.scores.effort + scoredB.scores.effort) / 2,
    risk: (scoredA.scores.risk + scoredB.scores.risk) / 2,
    upside: (scoredA.scores.upside + scoredB.scores.upside) / 2,
    flexibility: (scoredA.scores.flexibility + scoredB.scores.flexibility) / 2,
    alignment: (scoredA.scores.alignment + scoredB.scores.alignment) / 2,
  };

  return {
    id: `dec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    question,
    optionA,
    optionB,
    isBinaryChoice,
    domain,
    domainLabel: domainDef.label,
    format: params.format,
    includeScoring: params.includeScoring,
    weights,
    executiveSummary,
    prosCons: {
      optionA: buildOptionProsCons(optionA, scoredA.scores, scoredB.scores, domain),
      optionB: buildOptionProsCons(optionB, scoredB.scores, scoredA.scores, domain),
    },
    comparisonRows,
    swot: {
      combined: buildSwot(
        'Combined Decision Framing',
        combinedScores,
        [...new Set([...scoredA.signals, ...scoredB.signals])],
        domain
      ),
      optionA: buildSwot(optionA, scoredA.scores, scoredA.signals, domain, optionB),
      optionB: buildSwot(optionB, scoredB.scores, scoredB.signals, domain, optionA),
    },
    nextStepExperiment: domainDef.nextStepTemplate(optionA, optionB),
    tiebreakerQuestion: domainDef.tiebreakerTemplate(optionA, optionB),
    matchedSignals: {
      domainKeywords: matchedKeywords,
      optionASignals: scoredA.signals,
      optionBSignals: scoredB.signals,
    },
  };
}
