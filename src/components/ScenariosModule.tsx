import React, { useMemo } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import {
  calculateRetirementPlan,
  REALISTIC_SCENARIOS,
  RetirementProfile,
} from '../math/retirementEngine';
import {
  CurrencyCode,
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
} from '../utils/formatters';
import { ScenarioComparisonBarChart } from './Charts';

interface ScenariosModuleProps {
  currentProfile: RetirementProfile;
  onLoadScenario: (p: RetirementProfile) => void;
  currency: CurrencyCode;
}

export const ScenariosModule: React.FC<ScenariosModuleProps> = ({
  currentProfile,
  onLoadScenario,
  currency,
}) => {
  const computedScenarios = useMemo(
    () =>
      REALISTIC_SCENARIOS.map((sc) => ({
        ...sc,
        result: calculateRetirementPlan(sc.profile),
      })),
    []
  );

  const chartData = computedScenarios.map((s) => ({
    name: s.title,
    totalContributed: s.result.totalPersonalContribution,
    investmentGrowth: s.result.investmentGrowth,
    projectedCorpus: s.result.estimatedRetirementSavings,
  }));

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Realistic Testing Scenarios & Comparative Analysis
        </h2>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
          All three benchmark profiles below are evaluated dynamically using the same mathematical engine
          (assuming 10% expected annual return, 6% annual inflation, 8% post-retirement return, lifespan 80,
          and baseline monthly living expenses of {formatCurrency(50_000, currency)} in today’s money).
          These are illustrative test cases, not guaranteed financial projections.
        </p>
      </div>

      {/* 3 Scenario Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {computedScenarios.map(({ id, title, subtitle, description, profile, result }) => {
          const isLoaded =
            currentProfile.currentAge === profile.currentAge &&
            currentProfile.retirementAge === profile.retirementAge &&
            currentProfile.currentSavings === profile.currentSavings &&
            currentProfile.monthlyContribution === profile.monthlyContribution;

          return (
            <div
              key={id}
              className={`rounded-xl border p-5 flex flex-col justify-between transition-colors ${
                isLoaded
                  ? 'bg-sky-50/40 border-sky-400'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-medium text-sky-700">{subtitle}</div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">{title}</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{description}</p>
                </div>

                {/* Input Assumptions */}
                <div className="border-t border-b border-slate-100 py-3 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Current Savings (PV)</span>
                    <span className="font-mono font-medium text-slate-900 tabular-nums">
                      {formatCurrency(profile.currentSavings, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Monthly Contribution (PMT)</span>
                    <span className="font-mono font-medium text-slate-900 tabular-nums">
                      {formatCurrency(profile.monthlyContribution, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Horizon (n months)</span>
                    <span className="font-mono font-medium text-slate-900 tabular-nums">
                      {result.remainingYears} yrs ({formatNumber(result.totalMonths)} mos)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Return / Inflation</span>
                    <span className="font-mono font-medium text-slate-900 tabular-nums">
                      {profile.annualReturnRate}% / {profile.annualInflationRate}%
                    </span>
                  </div>
                </div>

                {/* Calculated Results */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-baseline">
                    <span className="text-slate-500">Total Personal Capital</span>
                    <span className="font-mono font-semibold text-slate-800 tabular-nums">
                      {formatCurrency(result.totalPersonalContribution, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-slate-500">Investment Growth</span>
                    <span className="font-mono font-semibold text-sky-700 tabular-nums">
                      {formatCurrency(result.investmentGrowth, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-1 border-t border-slate-100">
                    <span className="font-semibold text-slate-900">Estimated Corpus</span>
                    <span className="font-mono text-sm font-bold text-[#0a2540] tabular-nums">
                      {formatCurrency(result.estimatedRetirementSavings, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-slate-500">Real Purchasing Power</span>
                    <span className="font-mono font-medium text-slate-700 tabular-nums">
                      {formatCurrency(result.purchasingPowerOfCorpus, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-slate-500">Growth Multiple</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {result.growthMultiple.toFixed(2)}×
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onLoadScenario(profile)}
                className={`mt-5 w-full py-2.5 px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                  isLoaded
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#0a2540] hover:bg-sky-800 text-white'
                }`}
              >
                {isLoaded ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Loaded in Active Calculator
                  </>
                ) : (
                  <>
                    Load Scenario into Calculator
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Visual Comparison Chart */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <h3 className="text-sm font-semibold text-slate-900">
          Visual Corpus Comparison: The Mathematical Advantage of Early Compounding
        </h3>
        <p className="text-xs text-slate-500 mt-0.5 mb-4">
          Notice how Scenario 1 contributes only{' '}
          {formatCompactCurrency(computedScenarios[0].result.totalPersonalContribution, currency)} out-of-pocket
          but achieves{' '}
          {formatCurrency(computedScenarios[0].result.estimatedRetirementSavings, currency)} — far exceeding
          Scenario 3 despite contributing 4× less per month.
        </p>
        <ScenarioComparisonBarChart scenarios={chartData} currency={currency} />
      </div>

      {/* Comprehensive Side-by-Side Comparison Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-3">
          Side-by-Side Calculated Output Comparison Table
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-3">Metric</th>
                {computedScenarios.map((sc) => (
                  <th key={sc.id} className="py-2.5 px-3 text-right">
                    {sc.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-700">
                  Age Window & Months (n)
                </td>
                {computedScenarios.map((sc) => (
                  <td key={sc.id} className="py-2.5 px-3 text-right text-slate-800">
                    {sc.profile.currentAge}→{sc.profile.retirementAge} ({sc.result.totalMonths} mos)
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-700">
                  Initial Savings (PV)
                </td>
                {computedScenarios.map((sc) => (
                  <td key={sc.id} className="py-2.5 px-3 text-right text-slate-800">
                    {formatCurrency(sc.profile.currentSavings, currency)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-700">
                  Monthly Contribution (PMT)
                </td>
                {computedScenarios.map((sc) => (
                  <td key={sc.id} className="py-2.5 px-3 text-right text-slate-800">
                    {formatCurrency(sc.profile.monthlyContribution, currency)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-700">
                  Total Personally Contributed
                </td>
                {computedScenarios.map((sc) => (
                  <td key={sc.id} className="py-2.5 px-3 text-right text-slate-800">
                    {formatCurrency(sc.result.totalPersonalContribution, currency)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-700">
                  Existing Savings FV
                </td>
                {computedScenarios.map((sc) => (
                  <td key={sc.id} className="py-2.5 px-3 text-right text-slate-700">
                    {formatCurrency(sc.result.existingSavingsFV, currency)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-700">
                  Monthly Contributions FV (Geometric Sum)
                </td>
                {computedScenarios.map((sc) => (
                  <td key={sc.id} className="py-2.5 px-3 text-right text-slate-700">
                    {formatCurrency(sc.result.contributionsFV, currency)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-700">
                  Investment Growth Earned
                </td>
                {computedScenarios.map((sc) => (
                  <td key={sc.id} className="py-2.5 px-3 text-right text-sky-700 font-semibold">
                    {formatCurrency(sc.result.investmentGrowth, currency)}
                  </td>
                ))}
              </tr>
              <tr className="bg-slate-50 font-semibold">
                <td className="py-2.5 px-3 font-sans text-slate-900">
                  Estimated Retirement Savings (Total FV)
                </td>
                {computedScenarios.map((sc) => (
                  <td key={sc.id} className="py-2.5 px-3 text-right text-[#0a2540]">
                    {formatCurrency(sc.result.estimatedRetirementSavings, currency)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-700">
                  Purchasing Power (Today's {currency})
                </td>
                {computedScenarios.map((sc) => (
                  <td key={sc.id} className="py-2.5 px-3 text-right text-slate-800">
                    {formatCurrency(sc.result.purchasingPowerOfCorpus, currency)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-700">
                  Growth Multiple (FV / Principal)
                </td>
                {computedScenarios.map((sc) => (
                  <td key={sc.id} className="py-2.5 px-3 text-right font-semibold text-slate-900">
                    {sc.result.growthMultiple.toFixed(2)}×
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
