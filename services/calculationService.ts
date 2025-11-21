import { ProjectInputs, CostBand, Factors, CalculatedCost, Technology, RunwayEnds, PapiType, CivilComplexity, CcrSharing, Compliance, Environment } from '../types';

export const calculateCosts = (
  inputs: ProjectInputs,
  bands: CostBand[],
  factors: Factors
): CalculatedCost => {
  
  const endsPerRunwayCount = inputs.endsPerRunway === RunwayEnds.BOTH ? 2 : 1;
  const totalEnds = inputs.runways * endsPerRunwayCount;
  const unitsPerEnd = inputs.papiType === PapiType.FOUR_UNIT ? factors.unitsPerEnd4u : factors.unitsPerEnd2u;
  
  const civilFactor = inputs.civilComplexity === CivilComplexity.HEAVY ? factors.civilHeavy : factors.civilNormal;
  const ccrFactor = inputs.ccrSharing === CcrSharing.SHARED ? factors.ccrShared : factors.ccrDedicated;
  
  let compFactor = factors.compCat1;
  if (inputs.compliance === Compliance.CAT_II) compFactor = factors.compCat2;
  if (inputs.compliance === Compliance.CAT_III) compFactor = factors.compCat3;

  const heaterApply = inputs.environment === Environment.HARSH ? factors.heaterApplyHarsh : factors.heaterApplyStandard;

  const getRate = (component: string, techOverride?: Technology) => {
    const techToFind = techOverride || inputs.technology;
    let band = bands.find(b => b.component === component && b.tech === techToFind);
    if (!band) {
      band = bands.find(b => b.component === component && b.tech === 'ANY');
    }
    return band || { low: 0, high: 0, unit: 'per_end' };
  };

  const equipRate = getRate('Equipment Supply');
  const powerRate = getRate('Power & Control');
  const civilRate = getRate('Civil Works');
  const installRate = getRate('Installation');
  const tcRate = getRate('Testing & Commissioning');
  const sparesRate = getRate('Spare Parts & Tools');
  const heaterRate = getRate('Heater/De-icing');

  const lowEquip = equipRate.low * unitsPerEnd;
  const lowPower = powerRate.low * ccrFactor;
  const lowCivil = civilRate.low * civilFactor;
  const lowInstall = installRate.low;
  const lowTC = tcRate.low * compFactor;
  const lowHeater = heaterRate.low * unitsPerEnd * heaterApply;
  const lowSpares = (sparesRate.low / 100) * lowEquip;

  const perEndLowBreakdown = {
    'Equipment': lowEquip,
    'Heaters': lowHeater,
    'Power & Control': lowPower,
    'Civil Works': lowCivil,
    'Installation': lowInstall,
    'T & C': lowTC,
    'Spare Parts': lowSpares
  };

  const perEndLowSubtotal = Object.values(perEndLowBreakdown).reduce((a, b) => a + b, 0);

  const highEquip = equipRate.high * unitsPerEnd;
  const highPower = powerRate.high * ccrFactor;
  const highCivil = civilRate.high * civilFactor;
  const highInstall = installRate.high;
  const highTC = tcRate.high * compFactor;
  const highHeater = heaterRate.high * unitsPerEnd * heaterApply;
  const highSpares = (sparesRate.high / 100) * highEquip;

  const perEndHighBreakdown = {
    'Equipment': highEquip,
    'Heaters': highHeater,
    'Power & Control': highPower,
    'Civil Works': highCivil,
    'Installation': highInstall,
    'T & C': highTC,
    'Spare Parts': highSpares
  };

  const perEndHighSubtotal = Object.values(perEndHighBreakdown).reduce((a, b) => a + b, 0);

  const projectLow = perEndLowSubtotal * totalEnds;
  const projectHigh = perEndHighSubtotal * totalEnds;

  const contMult = 1 + (inputs.contingencyPct / 100);
  const totalLowCtg = projectLow * contMult;
  const totalHighCtg = projectHigh * contMult;

  const omMult = inputs.omPct20y / 100;
  const lifecycleLow = totalLowCtg * omMult;
  const lifecycleHigh = totalHighCtg * omMult;

  const grandLow = totalLowCtg + lifecycleLow;
  const grandHigh = totalHighCtg + lifecycleHigh;

  return {
    perEnd: {
      low: perEndLowSubtotal,
      high: perEndHighSubtotal,
      breakdownLow: perEndLowBreakdown,
      breakdownHigh: perEndHighBreakdown
    },
    projectSubtotal: {
      low: projectLow,
      high: projectHigh
    },
    totalWithContingency: {
      low: totalLowCtg,
      high: totalHighCtg
    },
    lifecycleOm: {
      low: lifecycleLow,
      high: lifecycleHigh
    },
    grandTotal: {
      low: grandLow,
      high: grandHigh
    }
  };
};

export const formatCurrency = (amount: number, currency: string, fxRate: number = 1) => {
  const converted = amount * fxRate;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    maximumFractionDigits: 0
  }).format(converted);
};