import React from 'react';
import { RetirementCalculationResult, RetirementProfile } from '../math/retirementEngine';
import { CurrencyCode, formatCompactCurrency, formatCurrency } from '../utils/formatters';
import {
  ContributionVsGrowthChart,
  CorpusComparisonBarChart,
  InteractiveLineChart,
  PensionDrawdownChart,
} from './Charts';

interface VisualizationDashboardProps {
  profile: RetirementProfile;
  result: RetirementCalculationResult;
  currency: CurrencyCode;
}

export const VisualizationDashboard: React.FC<VisualizationDashboardProps> = ({
  profile,
  result,
  currency,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Mathematical Visualization Dashboard
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          All six analytical visualizations generated directly from the live mathematical engine for Age{' '}
          {profile.currentAge} → {profile.retirementAge} → {profile.expectedLifespan} ({profile.annualReturnRate}%
          return, {profile.annualInflationRate}% inflation).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Retirement savings growth over time */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              1. Retirement Savings Growth Over Time
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Final nominal corpus reaches{' '}
              <strong className="font-mono text-slate-800">
                {formatCurrency(result.estimatedRetirementSavings, currency)}
              </strong>{' '}
              over {result.totalMonths} months.
            </p>
          </div>
          <InteractiveLineChart
            data={result.accumulationSchedule}
            xKey="age"
            xLabelFormatter={(age) => `Age ${age}`}
            yFormatter={(v) => formatCompactCurrency(v, currency)}
            tooltipValueFormatter={(v) => formatCurrency(v, currency)}
            xAxisTitle="Age (Years)"
            series={[
              {
                key: 'nominalBalance',
                label: 'Total Nominal Savings',
                color: '#0a2540',
                fill: true,
              },
              {
                key: 'totalContributions',
                label: 'Total Personal Principal',
                color: '#64748b',
                dashed: true,
              },
            ]}
          />
        </div>

        {/* Chart 2: Monthly contribution versus investment growth */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              2. Monthly Contribution vs. Investment Growth
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Personal capital ({formatCompactCurrency(result.totalPersonalContribution, currency)}) vs.
              compound interest ({formatCompactCurrency(result.investmentGrowth, currency)}).
            </p>
          </div>
          <ContributionVsGrowthChart
            schedule={result.accumulationSchedule}
            currency={currency}
          />
        </div>

        {/* Chart 3: Inflation impact on purchasing power */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              3. Inflation Impact on Purchasing Power
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              At {profile.annualInflationRate}% inflation, 100 units retain only{' '}
              <strong className="font-mono text-slate-800">
                {result.purchasingPowerRetentionPercent.toFixed(1)}%
              </strong>{' '}
              real value by retirement.
            </p>
          </div>
          <InteractiveLineChart
            data={result.accumulationSchedule}
            xKey="age"
            xLabelFormatter={(age) => `Age ${age}`}
            yFormatter={(v) => formatCompactCurrency(v, currency)}
            tooltipValueFormatter={(v) => formatCurrency(v, currency)}
            xAxisTitle="Age (Years)"
            series={[
              {
                key: 'nominalBalance',
                label: 'Nominal Corpus',
                color: '#0a2540',
              },
              {
                key: 'realBalance',
                label: 'Real Purchasing Power (Today)',
                color: '#0284c7',
                fill: true,
              },
            ]}
          />
        </div>

        {/* Chart 4: Retirement expenses over time */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              4. Monthly Living Expenses Over Time
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Current {formatCurrency(profile.currentMonthlyExpenses, currency)}/mo rises to{' '}
              <strong className="font-mono text-slate-800">
                {formatCurrency(result.estimatedMonthlyExpenseAtRetirement, currency)}/mo
              </strong>{' '}
              at retirement.
            </p>
          </div>
          <InteractiveLineChart
            data={result.accumulationSchedule}
            xKey="age"
            xLabelFormatter={(age) => `Age ${age}`}
            yFormatter={(v) => formatCompactCurrency(v, currency)}
            tooltipValueFormatter={(v) => formatCurrency(v, currency)}
            xAxisTitle="Age (Years)"
            series={[
              {
                key: 'nominalMonthlyExpense',
                label: 'Inflated Monthly Expense',
                color: '#0284c7',
                fill: true,
              },
            ]}
          />
        </div>

        {/* Chart 5: Retirement corpus versus required corpus */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              5. Projected Corpus vs. Required Corpus
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {result.isSurplus
                ? `Surplus of ${formatCurrency(result.surplusOrShortfall, currency)} above required funding target.`
                : `Shortfall of ${formatCurrency(Math.abs(result.surplusOrShortfall), currency)} below target.`}
            </p>
          </div>
          <CorpusComparisonBarChart
            projectedCorpus={result.estimatedRetirementSavings}
            requiredCorpus={result.requiredRetirementCorpus}
            realPurchasingPower={result.purchasingPowerOfCorpus}
            currency={currency}
          />
        </div>

        {/* Chart 6: Remaining pension fund throughout retirement */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              6. Remaining Pension Fund Throughout Retirement
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {result.sustainsBeyondHorizon
                ? 'Fund grows indefinitely under current return and withdrawal rates.'
                : `Fund sustains withdrawals for ${result.estimatedSustainabilityYears.toFixed(1)} years.`}
            </p>
          </div>
          <PensionDrawdownChart
            schedule={result.retirementSchedule}
            expectedLifespan={profile.expectedLifespan}
            currency={currency}
          />
        </div>
      </div>
    </div>
  );
};
