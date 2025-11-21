import { CostBand, Factors, ProjectInputs, Currency, PapiType, Technology, CivilComplexity, CcrSharing, Compliance, Environment, RunwayEnds } from './types';

export const INITIAL_COST_BANDS: CostBand[] = [
  { id: '1', component: 'Equipment Supply', tech: Technology.LED, low: 10000, high: 18000, unit: 'per_unit' },
  { id: '2', component: 'Equipment Supply', tech: Technology.HALOGEN, low: 8000, high: 15000, unit: 'per_unit' },
  { id: '3', component: 'Power & Control', tech: 'ANY', low: 25000, high: 45000, unit: 'per_end' },
  { id: '4', component: 'Civil Works', tech: 'ANY', low: 20000, high: 35000, unit: 'per_end' },
  { id: '5', component: 'Installation', tech: 'ANY', low: 15000, high: 25000, unit: 'per_end' },
  { id: '6', component: 'Testing & Commissioning', tech: 'ANY', low: 8000, high: 12000, unit: 'per_end' },
  { id: '7', component: 'Spare Parts & Tools', tech: 'ANY', low: 10, high: 15, unit: 'percent' },
  { id: '8', component: 'Heater/De-icing', tech: 'ANY', low: 800, high: 1200, unit: 'per_unit' },
];

export const INITIAL_FACTORS: Factors = {
  unitsPerEnd4u: 4,
  unitsPerEnd2u: 2,
  civilNormal: 1.00,
  civilHeavy: 1.25,
  ccrDedicated: 1.00,
  ccrShared: 0.60,
  compCat1: 1.00,
  compCat2: 1.10,
  compCat3: 1.20,
  heaterApplyStandard: 0,
  heaterApplyHarsh: 1,
  sparesDefaultPercent: 10
};

export const DEFAULT_PROJECT: ProjectInputs = {
  id: 'new-project',
  name: 'New PAPI Project',
  currency: Currency.USD,
  fxRate: 1.0,
  runways: 1,
  endsPerRunway: RunwayEnds.BOTH,
  papiType: PapiType.FOUR_UNIT,
  technology: Technology.LED,
  civilComplexity: CivilComplexity.NORMAL,
  ccrSharing: CcrSharing.DEDICATED,
  compliance: Compliance.CAT_I,
  environment: Environment.STANDARD,
  contingencyPct: 12.5,
  omPct20y: 22.5,
  updatedAt: new Date()
};

export const MOCK_PROJECTS: ProjectInputs[] = [
  {
    ...DEFAULT_PROJECT,
    id: 'p1',
    name: 'DXB Runway 12L Rehab',
    runways: 2,
    technology: Technology.LED,
    compliance: Compliance.CAT_III,
    environment: Environment.HARSH,
    updatedAt: new Date('2023-10-15')
  },
  {
    ...DEFAULT_PROJECT,
    id: 'p2',
    name: 'Regional Airfield Upgrade',
    runways: 1,
    endsPerRunway: RunwayEnds.ONE,
    technology: Technology.HALOGEN,
    civilComplexity: CivilComplexity.HEAVY,
    updatedAt: new Date('2023-10-20')
  }
];