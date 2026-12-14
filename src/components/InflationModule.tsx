import React from 'react';
import { RetirementCalculationResult, RetirementProfile } from '../math/retirementEngine';
import { CurrencyCode, formatCompactCurrency, formatCurrency, formatPercent } from '../utils/formatters';
import { InteractiveLineChart } from './Charts';
import { MathFormula } from './MathFormula';

interface InflationModuleProps {
  profile: RetirementProfile;
  result: RetirementCalculationResult;
  currency: CurrencyCode;
}

export const InflationModule: React.FC<InflationModuleProps> = ({
  profile,
  result,
  currency,
}) => {
  const referenceSum = 100_000;
  const futureValueOf100kPurchasingPower = referenceSum / result.inflationMultiplier;

  return (
    <div className="space-y-6">
      {/* Header & Equation Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-lg font-semibold text-slate-900">
              Inflation Impact Analyzer
            </h2>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              Inflation erodes the real purchasing power of money exponentially over time. While nominal
              investment balances grow by <MathFormula tex="(1 + r)^t" />, living expenses inflate by{' '}
              <MathFormula tex="(1 + \pi)^t" />, meaning the true real return is governed by the Fisher
              equation.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-xs text-slate-800 space-y-2 max-w-md">
            <div className="font-semibold text-slate-700">Core Inflation Equations</div>
            <MathFormula
              tex={`E(t) = E_0 (1 + \\pi)^t \\qquad P(t) = \\frac{S(t)}{(1 + \\pi)^t}`}
              displayMode
            />
            <p className="text-[11px] text-slate-600 leading-relaxed border-t border-slate-200 pt-2">
              <strong>Plain-English Meaning:</strong> <span className="font-mono">E(t)</span> tells
              you how much today&apos;s monthly budget <span className="font-mono">E₀</span> will
              cost <span className="font-mono">t</span> years later when prices rise by{' '}
              <span className="font-mono">π</span> each year. <span className="font-mono">P(t)</span>{' '}
              reverses that scaling to show what your future savings <span className="font-mono">S(t)</span>{' '}
              can actually buy in today&apos;s shop prices.
            </p>
          </div>
        </div>

        {/* Key Inflation Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-medium text-slate-500">Current Monthly Expenses</div>
            <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-900">
              {formatCurrency(profile.currentMonthlyExpenses, currency)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">Baseline at age {profile.currentAge}</div>
          </div>

          <div className="p-4 rounded-xl bg-[#0a2540] border border-[#0a2540] text-white">
            <div className="text-xs font-medium text-sky-200">
              Estimated Monthly Expenses at Retirement
            </div>
            <div className="mt-1.5 text-xl font-bold font-mono tabular-nums">
              {formatCurrency(result.estimatedMonthlyExpenseAtRetirement, currency)}
            </div>
            <div className="mt-1 text-[11px] text-slate-300">
              {result.inflationMultiplier.toFixed(2)}× today’s cost after {result.remainingYears} yrs at{' '}
              {profile.annualInflationRate}%
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-medium text-slate-500">
              Real Purchasing Power of Projected Corpus
            </div>
            <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-sky-700">
              {formatCurrency(result.purchasingPowerOfCorpus, currency)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              Nominal {formatCompactCurrency(result.estimatedRetirementSavings, currency)} discounted by{' '}
              {result.inflationMultiplier.toFixed(2)}×
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-medium text-slate-500">
              Real Annual Return (Fisher Rate)
            </div>
            <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-900">
              {formatPercent(result.realAnnualReturnPercent, 2)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              Purchasing power of {formatCurrency(referenceSum, currency)} drops to{' '}
              {formatCurrency(futureValueOf100kPurchasingPower, currency)}
            </div>
          </div>
        </div>
      </div>

      {/* Dual Charts: Expenses Growth & Purchasing Power Erosion */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Monthly Living Expense Inflation Over Time
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Demonstrates exponential growth of monthly cost of living from age {profile.currentAge} to{' '}
              {profile.retirementAge}.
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
                label: 'Inflation-Adjusted Monthly Expense',
                color: '#0a2540',
                fill: true,
              },
            ]}
          />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Purchasing Power Decay of 100 Currency Units
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Shows exponential decay <MathFormula tex="100 / (1+\pi)^t \to 0" /> as <MathFormula tex="t" />{' '}
              increases.
            </p>
          </div>
          <InteractiveLineChart
            data={result.accumulationSchedule}
            xKey="yearIndex"
            xLabelFormatter={(yr) => `Year ${yr}`}
            yFormatter={(v) => `${v.toFixed(0)}%`}
            tooltipValueFormatter={(v) => `${v.toFixed(2)}% of original value`}
            xAxisTitle="Years Elapsed (t)"
            series={[
              {
                key: 'purchasingPowerOfUnit',
                label: 'Real Purchasing Power (% Remaining)',
                color: '#0284c7',
                fill: true,
              },
            ]}
          />
        </div>
      </div>

      {/* Purchasing Power Comparison Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-900">
          Purchasing Power & Expense Milestone Table
        </h3>
        <p className="text-xs text-slate-500 mt-0.5 mb-3">
          Comparison between nominal currency figures and constant-value purchasing power at key ages.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-3">Age (Year)</th>
                <th className="py-2.5 px-3 text-right">Inflation Factor (1+π)^t</th>
                <th className="py-2.5 px-3 text-right">Monthly Expense (Nominal)</th>
                <th className="py-2.5 px-3 text-right">Value of {formatCompactCurrency(referenceSum, currency)} Today</th>
                <th className="py-2.5 px-3 text-right">Nominal Savings</th>
                <th className="py-2.5 px-3 text-right">Real Savings (Today's {currency})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {result.accumulationSchedule
                .filter(
                  (row, idx) =>
                    idx === 0 ||
                    row.yearIndex % 5 === 0 ||
                    idx === result.accumulationSchedule.length - 1
                )
                .map((row) => {
                  const factor = Math.pow(1 + profile.annualInflationRate / 100, row.yearIndex);
                  return (
                    <tr key={row.yearIndex} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-sans font-medium text-slate-800">
                        Age {row.age} (Yr {row.yearIndex})
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600">{factor.toFixed(3)}×</td>
                      <td className="py-2.5 px-3 text-right text-slate-900 font-medium">
                        {formatCurrency(row.nominalMonthlyExpense, currency)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-amber-700">
                        {formatCurrency(referenceSum / factor, currency)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-700">
                        {formatCurrency(row.nominalBalance, currency)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-sky-700 font-semibold">
                        {formatCurrency(row.realBalance, currency)}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
