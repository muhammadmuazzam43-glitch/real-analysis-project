export interface RetirementProfile {
  currentAge: number;
  retirementAge: number;
  expectedLifespan: number;
  currentSavings: number;
  monthlyContribution: number;
  annualReturnRate: number; // percentage e.g. 10 = 10%
  annualInflationRate: number; // percentage e.g. 6 = 6%
  currentMonthlyExpenses: number;
  postRetirementReturnRate: number; // percentage e.g. 8 = 8%
}

export interface ValidationIssue {
  field: keyof RetirementProfile | 'general';
  message: string;
}

export interface AccumulationYearPoint {
  yearIndex: number;
  age: number;
  monthIndex: number;
  totalContributions: number; // cumulative personal capital put in (PV + PMT*n)
  monthlyContributionsOnly: number;
  investmentGrowth: number;
  nominalBalance: number;
  realBalance: number; // inflation-adjusted purchasing power
  nominalMonthlyExpense: number;
  purchasingPowerOfUnit: number; // value of 100 currency units in constant today terms
}

export interface RetirementYearPoint {
  yearInRetirement: number;
  age: number;
  startingBalance: number;
  annualReturnEarned: number;
  annualWithdrawn: number;
  endingBalance: number;
  monthlyExpenseNominal: number;
  monthlyExpenseReal: number;
}

export interface RetirementCalculationResult {
  isValid: boolean;
  errors: ValidationIssue[];

  // Time horizons
  remainingYears: number;
  totalMonths: number;
  retirementDurationYears: number;
  retirementMonths: number;

  // Rates
  effectiveMonthlyReturn: number; // decimal i
  effectiveMonthlyInflation: number; // decimal pi_m
  effectiveMonthlyPostReturn: number; // decimal i_post
  realAnnualReturnPercent: number; // Fisher equation %

  // Module 2: Accumulation
  existingSavingsFV: number;
  contributionsFV: number;
  estimatedRetirementSavings: number;
  totalMonthlyContributionsPaid: number;
  totalPersonalContribution: number;
  investmentGrowth: number;
  growthMultiple: number;

  // Module 3: Inflation Impact
  inflationMultiplier: number;
  estimatedMonthlyExpenseAtRetirement: number;
  estimatedAnnualExpenseAtRetirement: number;
  purchasingPowerOfCorpus: number;
  purchasingPowerRetentionPercent: number;

  // Module 4: Pension & Retirement Income
  requiredRetirementCorpus: number;
  surplusOrShortfall: number;
  isSurplus: boolean;
  estimatedSustainabilityYears: number;
  sustainsFullLifespan: boolean;
  sustainsBeyondHorizon: boolean;
  depletionAge: number | null;
  balanceAtExpectedLifespan: number;

  // Module 5: Monthly Savings Recommendation
  savingsGap: number;
  suggestedMonthlyContribution: number;
  additionalMonthlySavingsRequired: number;

  // Trajectories for Module 6 Charts & Tables
  accumulationSchedule: AccumulationYearPoint[];
  retirementSchedule: RetirementYearPoint[];
}

export interface SequenceRow {
  n: number;
  years: number;
  balance: number;
  deltaS: number;
  interestPart: number;
  contributionPart: number;
  ratio: number | null;
}

export interface GeometricTermRow {
  k: number; // exponent 0..n-1
  contributionMonth: number;
  compoundingPeriodsRemaining: number;
  termValue: number;
  partialSum: number;
}

export interface LimitComparisonRow {
  label: string;
  m: number; // compounding frequency per year
  annualFactor: number; // (1 + r/m)^m
  effectiveAnnualRatePercent: number;
  absoluteErrorFromExp: number;
  corpusWithFrequency: number;
}

export interface RealAnalysisInsights {
  sequenceSample: SequenceRow[];
  geometricSeriesTerms: GeometricTermRow[];
  geometricSeriesClosedFormSum: number;
  limitComparison: LimitComparisonRow[];
  continuousAnnualFactor: number; // e^r
  continuousCorpusDiscretePMT: number;
  continuousCorpusContinuousStream: number;
  discreteMonthlyCorpus: number;
  doublingTimeYears: number | null;
  instantaneousGrowthAtRetirementPerYear: number;
  sensitivityMatrix: {
    returnRate: number;
    horizons: { years: number; corpus: number }[];
  }[];
}

export interface ScenarioDefinition {
  id: 'early' | 'mid' | 'late';
  title: string;
  subtitle: string;
  description: string;
  profile: RetirementProfile;
}

export const DEFAULT_PROFILE: RetirementProfile = {
  currentAge: 25,
  retirementAge: 60,
  expectedLifespan: 80,
  currentSavings: 100_000,
  monthlyContribution: 10_000,
  annualReturnRate: 10,
  annualInflationRate: 6,
  currentMonthlyExpenses: 50_000,
  postRetirementReturnRate: 8,
};

export const REALISTIC_SCENARIOS: ScenarioDefinition[] = [
  {
    id: 'early',
    title: 'Scenario 1: Early Career',
    subtitle: 'Age 25 → 60 · 35-Year Exponential Runway',
    description:
      'Starts at age 25 with modest capital (PKR 100,000) and PKR 10,000/month. Demonstrates the compounding power of large n in (1 + i)^n.',
    profile: {
      currentAge: 25,
      retirementAge: 60,
      expectedLifespan: 80,
      currentSavings: 100_000,
      monthlyContribution: 10_000,
      annualReturnRate: 10,
      annualInflationRate: 6,
      currentMonthlyExpenses: 50_000,
      postRetirementReturnRate: 8,
    },
  },
  {
    id: 'mid',
    title: 'Scenario 2: Mid-Career',
    subtitle: 'Age 40 → 60 · 20-Year Accumulation Window',
    description:
      'Starts at age 40 with PKR 500,000 saved and 2.5× higher monthly savings (PKR 25,000/month), testing whether higher PMT offsets shorter n.',
    profile: {
      currentAge: 40,
      retirementAge: 60,
      expectedLifespan: 80,
      currentSavings: 500_000,
      monthlyContribution: 25_000,
      annualReturnRate: 10,
      annualInflationRate: 6,
      currentMonthlyExpenses: 50_000,
      postRetirementReturnRate: 8,
    },
  },
  {
    id: 'late',
    title: 'Scenario 3: Late Career',
    subtitle: 'Age 50 → 60 · 10-Year Accelerated Catch-Up',
    description:
      'Starts at age 50 with PKR 1,000,000 and PKR 40,000/month. Illustrates linear contribution dominance when n is small relative to compounding horizon.',
    profile: {
      currentAge: 50,
      retirementAge: 60,
      expectedLifespan: 80,
      currentSavings: 1_000_000,
      monthlyContribution: 40_000,
      annualReturnRate: 10,
      annualInflationRate: 6,
      currentMonthlyExpenses: 50_000,
      postRetirementReturnRate: 8,
    },
  },
];

export function validateProfile(profile: RetirementProfile): ValidationIssue[] {
  const errors: ValidationIssue[] = [];

  if (!Number.isFinite(profile.currentAge) || profile.currentAge < 18 || profile.currentAge > 85) {
    errors.push({ field: 'currentAge', message: 'Current age must be between 18 and 85.' });
  }
  if (!Number.isFinite(profile.retirementAge) || profile.retirementAge <= profile.currentAge) {
    errors.push({
      field: 'retirementAge',
      message: 'Retirement age must be strictly greater than current age.',
    });
  }
  if (profile.retirementAge > 95) {
    errors.push({ field: 'retirementAge', message: 'Retirement age cannot exceed 95.' });
  }
  if (!Number.isFinite(profile.expectedLifespan) || profile.expectedLifespan <= profile.retirementAge) {
    errors.push({
      field: 'expectedLifespan',
      message: 'Expected lifespan must exceed retirement age.',
    });
  }
  if (profile.expectedLifespan > 115) {
    errors.push({ field: 'expectedLifespan', message: 'Expected lifespan cannot exceed 115.' });
  }
  if (!Number.isFinite(profile.currentSavings) || profile.currentSavings < 0) {
    errors.push({ field: 'currentSavings', message: 'Current savings cannot be negative.' });
  }
  if (!Number.isFinite(profile.monthlyContribution) || profile.monthlyContribution < 0) {
    errors.push({
      field: 'monthlyContribution',
      message: 'Monthly contribution cannot be negative.',
    });
  }
  if (!Number.isFinite(profile.currentMonthlyExpenses) || profile.currentMonthlyExpenses < 0) {
    errors.push({
      field: 'currentMonthlyExpenses',
      message: 'Monthly living expenses cannot be negative.',
    });
  }
  if (
    !Number.isFinite(profile.annualReturnRate) ||
    profile.annualReturnRate < 0 ||
    profile.annualReturnRate > 35
  ) {
    errors.push({
      field: 'annualReturnRate',
      message: 'Expected annual return must be between 0% and 35%.',
    });
  }
  if (
    !Number.isFinite(profile.annualInflationRate) ||
    profile.annualInflationRate < 0 ||
    profile.annualInflationRate > 30
  ) {
    errors.push({
      field: 'annualInflationRate',
      message: 'Annual inflation rate must be between 0% and 30%.',
    });
  }
  if (
    !Number.isFinite(profile.postRetirementReturnRate) ||
    profile.postRetirementReturnRate < 0 ||
    profile.postRetirementReturnRate > 35
  ) {
    errors.push({
      field: 'postRetirementReturnRate',
      message: 'Post-retirement annual return must be between 0% and 35%.',
    });
  }

  return errors;
}

export function calculateRetirementPlan(profile: RetirementProfile): RetirementCalculationResult {
  const errors = validateProfile(profile);

  const remainingYears = Math.max(1, Math.round(profile.retirementAge - profile.currentAge));
  const totalMonths = remainingYears * 12;
  const retirementDurationYears = Math.max(1, Math.round(profile.expectedLifespan - profile.retirementAge));
  const retirementMonths = retirementDurationYears * 12;

  const r = Math.max(0, profile.annualReturnRate) / 100;
  const pi = Math.max(0, profile.annualInflationRate) / 100;
  const rPost = Math.max(0, profile.postRetirementReturnRate) / 100;

  // Effective monthly rates: (1 + i)^12 = 1 + r
  const i = r === 0 ? 0 : Math.pow(1 + r, 1 / 12) - 1;
  const piMonth = pi === 0 ? 0 : Math.pow(1 + pi, 1 / 12) - 1;
  const iPost = rPost === 0 ? 0 : Math.pow(1 + rPost, 1 / 12) - 1;

  const realAnnualReturnPercent = ((1 + r) / (1 + pi) - 1) * 100;

  const PV = Math.max(0, profile.currentSavings);
  const PMT = Math.max(0, profile.monthlyContribution);
  const currentExpense = Math.max(0, profile.currentMonthlyExpenses);

  // Module 2: Future value with zero-interest handling
  const existingSavingsFV = i === 0 ? PV : PV * Math.pow(1 + i, totalMonths);
  const contributionsFV =
    i === 0 ? PMT * totalMonths : PMT * ((Math.pow(1 + i, totalMonths) - 1) / i);

  const estimatedRetirementSavings = existingSavingsFV + contributionsFV;
  const totalMonthlyContributionsPaid = PMT * totalMonths;
  const totalPersonalContribution = PV + totalMonthlyContributionsPaid;
  const investmentGrowth = estimatedRetirementSavings - totalPersonalContribution;
  const growthMultiple =
    totalPersonalContribution > 0 ? estimatedRetirementSavings / totalPersonalContribution : 0;

  // Module 3: Inflation Impact
  const inflationMultiplier = Math.pow(1 + pi, remainingYears);
  const estimatedMonthlyExpenseAtRetirement = currentExpense * inflationMultiplier;
  const estimatedAnnualExpenseAtRetirement = estimatedMonthlyExpenseAtRetirement * 12;
  const purchasingPowerOfCorpus = estimatedRetirementSavings / inflationMultiplier;
  const purchasingPowerRetentionPercent = (1 / inflationMultiplier) * 100;

  // Accumulation year-by-year schedule (t = 0 .. remainingYears)
  const accumulationSchedule: AccumulationYearPoint[] = [];
  for (let yr = 0; yr <= remainingYears; yr++) {
    const m = yr * 12;
    const balExisting = i === 0 ? PV : PV * Math.pow(1 + i, m);
    const balContrib = i === 0 ? PMT * m : PMT * ((Math.pow(1 + i, m) - 1) / i);
    const nominalBalance = balExisting + balContrib;
    const totalContribAtYr = PV + PMT * m;
    const infMultAtYr = Math.pow(1 + pi, yr);
    accumulationSchedule.push({
      yearIndex: yr,
      age: profile.currentAge + yr,
      monthIndex: m,
      totalContributions: totalContribAtYr,
      monthlyContributionsOnly: PMT * m,
      investmentGrowth: nominalBalance - totalContribAtYr,
      nominalBalance,
      realBalance: nominalBalance / infMultAtYr,
      nominalMonthlyExpense: currentExpense * infMultAtYr,
      purchasingPowerOfUnit: 100 / infMultAtYr,
    });
  }

  // Module 4: Required Retirement Corpus via Growing Annuity PV formula
  // Withdrawals W_k = W_0 * (1 + piMonth)^(k-1) at end of each month k = 1..retirementMonths
  const W0 = estimatedMonthlyExpenseAtRetirement;
  let requiredRetirementCorpus = 0;
  if (W0 > 0) {
    if (Math.abs(iPost - piMonth) < 1e-10) {
      requiredRetirementCorpus = (retirementMonths * W0) / (1 + iPost);
    } else {
      const q = (1 + piMonth) / (1 + iPost);
      requiredRetirementCorpus = (W0 * (1 - Math.pow(q, retirementMonths))) / (iPost - piMonth);
    }
  }

  const surplusOrShortfall = estimatedRetirementSavings - requiredRetirementCorpus;
  const isSurplus = surplusOrShortfall >= -1; // within 1 currency unit tolerance

  // Month-by-month pension cash-flow simulation
  const maxSimYears = Math.max(retirementDurationYears, 60);
  const maxSimMonths = maxSimYears * 12;
  let balance = estimatedRetirementSavings;
  let depletionMonths: number | null = null;
  let balanceAtExpectedLifespan = 0;

  const retirementSchedule: RetirementYearPoint[] = [
    {
      yearInRetirement: 0,
      age: profile.retirementAge,
      startingBalance: estimatedRetirementSavings,
      annualReturnEarned: 0,
      annualWithdrawn: 0,
      endingBalance: estimatedRetirementSavings,
      monthlyExpenseNominal: W0,
      monthlyExpenseReal: currentExpense,
    },
  ];

  let yearStartBalance = balance;
  let yearReturnSum = 0;
  let yearWithdrawnSum = 0;

  for (let k = 1; k <= maxSimMonths; k++) {
    const withdrawal = W0 * Math.pow(1 + piMonth, k - 1);
    const interest = balance > 0 ? balance * iPost : 0;
    const available = balance + interest;

    if (depletionMonths === null && W0 > 0 && available <= withdrawal) {
      const fraction = available > 0 ? available / withdrawal : 0;
      depletionMonths = k - 1 + fraction;
      yearReturnSum += interest;
      yearWithdrawnSum += Math.max(0, available);
      balance = 0;
    } else {
      yearReturnSum += interest;
      if (balance > 0) {
        yearWithdrawnSum += withdrawal;
        balance = Math.max(0, available - withdrawal);
      }
    }

    if (k === retirementMonths) {
      balanceAtExpectedLifespan = balance;
    }

    if (k % 12 === 0) {
      const yr = k / 12;
      // Record up to expected lifespan + 10 years, or at least until depletion + 2 years
      const shouldRecord =
        yr <= retirementDurationYears + 5 ||
        (depletionMonths !== null && yr <= Math.ceil(depletionMonths / 12) + 2);
      if (shouldRecord && yr <= 50) {
        const monthlyNominalEnd = W0 * Math.pow(1 + piMonth, k);
        retirementSchedule.push({
          yearInRetirement: yr,
          age: profile.retirementAge + yr,
          startingBalance: yearStartBalance,
          annualReturnEarned: yearReturnSum,
          annualWithdrawn: yearWithdrawnSum,
          endingBalance: balance,
          monthlyExpenseNominal: monthlyNominalEnd,
          monthlyExpenseReal: monthlyNominalEnd / Math.pow(1 + pi, remainingYears + yr),
        });
      }
      yearStartBalance = balance;
      yearReturnSum = 0;
      yearWithdrawnSum = 0;
    }
  }

  const sustainsBeyondHorizon = depletionMonths === null && W0 > 0;
  const estimatedSustainabilityYears =
    W0 === 0
      ? maxSimYears
      : depletionMonths !== null
        ? depletionMonths / 12
        : maxSimYears;

  const sustainsFullLifespan =
    W0 === 0 || depletionMonths === null || depletionMonths >= retirementMonths - 0.05;
  const depletionAge =
    depletionMonths !== null ? profile.retirementAge + depletionMonths / 12 : null;

  // Module 5: Monthly Savings Recommendation
  const savingsGap = Math.max(0, requiredRetirementCorpus - estimatedRetirementSavings);
  const neededFromContributions = Math.max(0, requiredRetirementCorpus - existingSavingsFV);

  let suggestedMonthlyContribution = 0;
  if (neededFromContributions > 0) {
    if (i === 0) {
      suggestedMonthlyContribution = neededFromContributions / totalMonths;
    } else {
      suggestedMonthlyContribution =
        (neededFromContributions * i) / (Math.pow(1 + i, totalMonths) - 1);
    }
  }

  const additionalMonthlySavingsRequired = Math.max(0, suggestedMonthlyContribution - PMT);

  return {
    isValid: errors.length === 0,
    errors,
    remainingYears,
    totalMonths,
    retirementDurationYears,
    retirementMonths,
    effectiveMonthlyReturn: i,
    effectiveMonthlyInflation: piMonth,
    effectiveMonthlyPostReturn: iPost,
    realAnnualReturnPercent,
    existingSavingsFV,
    contributionsFV,
    estimatedRetirementSavings,
    totalMonthlyContributionsPaid,
    totalPersonalContribution,
    investmentGrowth,
    growthMultiple,
    inflationMultiplier,
    estimatedMonthlyExpenseAtRetirement,
    estimatedAnnualExpenseAtRetirement,
    purchasingPowerOfCorpus,
    purchasingPowerRetentionPercent,
    requiredRetirementCorpus,
    surplusOrShortfall,
    isSurplus,
    estimatedSustainabilityYears,
    sustainsFullLifespan,
    sustainsBeyondHorizon,
    depletionAge,
    balanceAtExpectedLifespan,
    savingsGap,
    suggestedMonthlyContribution,
    additionalMonthlySavingsRequired,
    accumulationSchedule,
    retirementSchedule,
  };
}

export function computeRealAnalysisInsights(profile: RetirementProfile): RealAnalysisInsights {
  const calc = calculateRetirementPlan(profile);
  const r = Math.max(0, profile.annualReturnRate) / 100;
  const i = calc.effectiveMonthlyReturn;
  const PV = Math.max(0, profile.currentSavings);
  const PMT = Math.max(0, profile.monthlyContribution);
  const N = calc.totalMonths;
  const T = calc.remainingYears;

  // A. Sequence S(n) inspection at key indices
  const sampleIndices = new Set<number>([0, 1, 2, 3, 6, 12, 24, 60, 120, 180, 240, 300, 360, N]);
  const sortedIndices = Array.from(sampleIndices)
    .filter((idx) => idx >= 0 && idx <= N)
    .sort((a, b) => a - b);

  const evalS = (n: number): number => {
    if (i === 0) return PV + PMT * n;
    return PV * Math.pow(1 + i, n) + PMT * ((Math.pow(1 + i, n) - 1) / i);
  };

  const sequenceSample: SequenceRow[] = sortedIndices.map((n) => {
    const balance = evalS(n);
    const prev = n > 0 ? evalS(n - 1) : 0;
    const deltaS = n > 0 ? balance - prev : 0;
    const interestPart = n > 0 ? prev * i : 0;
    const contributionPart = n > 0 ? PMT : PV;
    const ratio = n > 0 && prev > 0 ? balance / prev : null;
    return {
      n,
      years: n / 12,
      balance,
      deltaS,
      interestPart,
      contributionPart,
      ratio,
    };
  });

  // B. Geometric Series partial sum terms for first 8 terms + final term
  const maxTermsPreview = Math.min(N, 12);
  const geometricSeriesTerms: GeometricTermRow[] = [];
  let runningPartialSum = 0;
  for (let k = 0; k < maxTermsPreview; k++) {
    const termValue = PMT * Math.pow(1 + i, k);
    runningPartialSum += termValue;
    geometricSeriesTerms.push({
      k,
      contributionMonth: N - k,
      compoundingPeriodsRemaining: k,
      termValue,
      partialSum: runningPartialSum,
    });
  }

  // C. Limits: (1 + r/m)^m -> e^r
  const frequencies = [
    { label: 'Annual (m = 1)', m: 1 },
    { label: 'Semi-Annual (m = 2)', m: 2 },
    { label: 'Quarterly (m = 4)', m: 4 },
    { label: 'Monthly (m = 12)', m: 12 },
    { label: 'Weekly (m = 52)', m: 52 },
    { label: 'Daily (m = 365)', m: 365 },
    { label: 'Hourly (m = 8,760)', m: 8760 },
    { label: 'Minute-by-Minute (m = 525,600)', m: 525600 },
  ];

  const continuousAnnualFactor = Math.exp(r);

  const limitComparison: LimitComparisonRow[] = frequencies.map(({ label, m }) => {
    const annualFactor = r === 0 ? 1 : Math.pow(1 + r / m, m);
    const effectiveAnnualRatePercent = (annualFactor - 1) * 100;
    const absoluteErrorFromExp = Math.abs(continuousAnnualFactor - annualFactor);
    const effMonthlyRateForFreq = r === 0 ? 0 : Math.pow(annualFactor, 1 / 12) - 1;
    const corpusWithFrequency =
      effMonthlyRateForFreq === 0
        ? PV + PMT * N
        : PV * Math.pow(1 + effMonthlyRateForFreq, N) +
          PMT * ((Math.pow(1 + effMonthlyRateForFreq, N) - 1) / effMonthlyRateForFreq);

    return {
      label,
      m,
      annualFactor,
      effectiveAnnualRatePercent,
      absoluteErrorFromExp,
      corpusWithFrequency,
    };
  });

  // Continuous compounding corpus:
  // 1) Discrete monthly PMT compounded continuously at nominal force of interest r:
  const effContMonth = r === 0 ? 0 : Math.exp(r / 12) - 1;
  const continuousCorpusDiscretePMT =
    effContMonth === 0
      ? PV + PMT * N
      : PV * Math.exp(r * T) + PMT * ((Math.exp(r * T) - 1) / effContMonth);

  // 2) Continuous contribution stream (12*PMT per year) compounded continuously:
  const continuousCorpusContinuousStream =
    r === 0 ? PV + PMT * N : PV * Math.exp(r * T) + ((12 * PMT) / r) * (Math.exp(r * T) - 1);

  // Discrete monthly nominal (r/12) for comparison:
  const nominalMonthly = r / 12;
  const discreteMonthlyCorpus =
    nominalMonthly === 0
      ? PV + PMT * N
      : PV * Math.pow(1 + nominalMonthly, N) +
        PMT * ((Math.pow(1 + nominalMonthly, N) - 1) / nominalMonthly);

  // D. Exponential growth metrics & sensitivity matrix
  const doublingTimeYears = r > 0 ? Math.log(2) / Math.log(1 + r) : null;
  const instantaneousGrowthAtRetirementPerYear =
    r > 0 ? Math.log(1 + r) * calc.estimatedRetirementSavings : 0;

  const rateShifts = [-4, -2, 0, 2, 4];
  const horizonShifts = [-5, 0, 5, 10];
  const candidateRates = Array.from(
    new Set(rateShifts.map((d) => Math.max(0, profile.annualReturnRate + d)))
  ).sort((a, b) => a - b);
  const candidateYears = Array.from(
    new Set(horizonShifts.map((d) => Math.max(5, T + d)))
  ).sort((a, b) => a - b);

  const sensitivityMatrix = candidateRates.map((ratePct) => {
    const rateDec = ratePct / 100;
    const im = rateDec === 0 ? 0 : Math.pow(1 + rateDec, 1 / 12) - 1;
    return {
      returnRate: ratePct,
      horizons: candidateYears.map((yrs) => {
        const months = yrs * 12;
        const corpus =
          im === 0
            ? PV + PMT * months
            : PV * Math.pow(1 + im, months) + PMT * ((Math.pow(1 + im, months) - 1) / im);
        return { years: yrs, corpus };
      }),
    };
  });

  return {
    sequenceSample,
    geometricSeriesTerms,
    geometricSeriesClosedFormSum: calc.contributionsFV,
    limitComparison,
    continuousAnnualFactor,
    continuousCorpusDiscretePMT,
    continuousCorpusContinuousStream,
    discreteMonthlyCorpus,
    doublingTimeYears,
    instantaneousGrowthAtRetirementPerYear,
    sensitivityMatrix,
  };
}
