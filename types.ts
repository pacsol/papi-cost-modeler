export enum Currency {
  USD = 'USD',
  SAR = 'SAR'
}

export enum PapiType {
  TWO_UNIT = '2-Unit',
  FOUR_UNIT = '4-Unit'
}

export enum Technology {
  LED = 'LED',
  HALOGEN = 'Halogen'
}

export enum CivilComplexity {
  NORMAL = 'Normal',
  HEAVY = 'Heavy'
}

export enum CcrSharing {
  DEDICATED = 'Dedicated per End',
  SHARED = 'Shared'
}

export enum Compliance {
  CAT_I = 'CAT I',
  CAT_II = 'CAT II',
  CAT_III = 'CAT III'
}

export enum Environment {
  STANDARD = 'Standard',
  HARSH = 'Harsh'
}

export enum RunwayEnds {
  ONE = 'One End Only',
  BOTH = 'Both Ends'
}

export interface ProjectInputs {
  id: string;
  name: string;
  currency: Currency;
  fxRate: number;
  runways: number;
  endsPerRunway: RunwayEnds;
  papiType: PapiType;
  technology: Technology;
  civilComplexity: CivilComplexity;
  ccrSharing: CcrSharing;
  compliance: Compliance;
  environment: Environment;
  contingencyPct: number;
  omPct20y: number;
  updatedAt: Date;
}

export interface CostBand {
  id: string;
  component: string;
  tech: Technology | 'ANY';
  low: number;
  high: number;
  unit: 'per_unit' | 'per_end' | 'percent';
}

export interface Factors {
  unitsPerEnd4u: number;
  unitsPerEnd2u: number;
  civilNormal: number;
  civilHeavy: number;
  ccrDedicated: number;
  ccrShared: number;
  compCat1: number;
  compCat2: number;
  compCat3: number;
  heaterApplyStandard: number;
  heaterApplyHarsh: number;
  sparesDefaultPercent: number;
}

export interface CalculatedCost {
  perEnd: {
    low: number;
    high: number;
    breakdownLow: Record<string, number>;
    breakdownHigh: Record<string, number>;
  };
  projectSubtotal: {
    low: number;
    high: number;
  };
  totalWithContingency: {
    low: number;
    high: number;
  };
  lifecycleOm: {
    low: number;
    high: number;
  };
  grandTotal: {
    low: number;
    high: number;
  };
}

export interface ApiKeys {
  openai: string;
  claude: string;
  openrouter: string;
  gemini: string;
}