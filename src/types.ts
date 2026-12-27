export type AnalysisFormat = 'pros-cons' | 'comparison-table' | 'swot';

export type DecisionDomain =
  | 'career'
  | 'technology'
  | 'business'
  | 'finance'
  | 'lifestyle'
  | 'education'
  | 'general';

export type CriterionKey =
  | 'cost'
  | 'effort'
  | 'risk'
  | 'upside'
  | 'flexibility'
  | 'alignment';

export interface CriterionWeights {
  cost: number;
  effort: number;
  risk: number;
  upside: number;
  flexibility: number;
  alignment: number;
}

export interface ProsConsItem {
  point: string;
  detail: string;
  impact: 'High' | 'Medium' | 'Low';
  criterion: CriterionKey;
}

export interface OptionProsCons {
  optionName: string;
  summary: string;
  pros: ProsConsItem[];
  cons: ProsConsItem[];
}

export interface ComparisonRow {
  criterionKey: CriterionKey;
  criterion: string;
  description: string;
  optionAText: string;
  optionBText: string;
  scoreA: number;
  scoreB: number;
}

export interface SwotSet {
  label: string;
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface DecisionAnalysis {
  id: string;
  createdAt: string;
  question: string;
  optionA: string;
  optionB: string;
  isBinaryChoice: boolean;
  domain: DecisionDomain;
  domainLabel: string;
  format: AnalysisFormat;
  includeScoring: boolean;
  weights: CriterionWeights;
  executiveSummary: string;
  prosCons: {
    optionA: OptionProsCons;
    optionB: OptionProsCons;
  };
  comparisonRows: ComparisonRow[];
  swot: {
    combined: SwotSet;
    optionA: SwotSet;
    optionB: SwotSet;
  };
  nextStepExperiment: string;
  tiebreakerQuestion: string;
  matchedSignals: {
    domainKeywords: string[];
    optionASignals: string[];
    optionBSignals: string[];
  };
}

export interface ScoringResult {
  scoreA: number;
  scoreB: number;
  maxPossible: number;
  margin: number;
  winner: 'A' | 'B' | 'tie';
  winnerLabel: string;
  confidenceLabel: 'Clear edge' | 'Moderate edge' | 'Narrow edge' | 'Dead heat';
  breakdown: {
    key: CriterionKey;
    label: string;
    weight: number;
    rawA: number;
    rawB: number;
    weightedA: number;
    weightedB: number;
  }[];
}

export interface SampleDecision {
  id: string;
  label: string;
  domain: DecisionDomain;
  question: string;
  recommendedFormat: AnalysisFormat;
}

export type ActiveView = 'workbench' | 'history' | 'methodology';
