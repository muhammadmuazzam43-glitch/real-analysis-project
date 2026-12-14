import React from 'react';
import { CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import {
  RetirementCalculationResult,
  RetirementProfile,
} from '../math/retirementEngine';
import {
  CurrencyCode,
  formatCompactCurrency,
  formatCurrency,
  formatPercent,
} from '../utils/formatters';
import { CorpusComparisonBarChart, PensionDrawdownChart } from './Charts';
import { MathFormula } from './MathFormula';

interface PensionSavingsModuleProps {
  profile: RetirementProfile;
  onProfileChange: (p: RetirementProfile) => void;
  result: RetirementCalculationResult;
  currency: CurrencyCode;
}

export const PensionSavingsModule: React.FC<PensionSavingsModuleProps> = ({
  profile,
  onProfileChange,
  result,
  currency,
}) => {
  const applySuggestedContribution = () => {
    onProfileChange({
      ...profile,
      monthlyContribution: Math.ceil(result.suggestedMonthlyContribution),
    });
  };

  return (
    <div className="space-y-6">
      {/* Module 4: Pension & Retirement Income Simulator */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Pension & Retirement Income Simulator
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Growing annuity cash-flow model simulating inflation-indexed monthly withdrawals from age{' '}
              {profile.retirementAge} to {profile.expectedLifespan}.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label htmlFor="post-ret-rate" className="text-xs font-medium text-slate-700">
              Post-Retirement Return:
            </label>
            <input
              id="post-ret-rate"
              type="number"
              min={0}
              max={25}
              step={0.5}
              value={profile.postRetirementReturnRate}
              onChange={(e) =>
                onProfileChange({
                  ...profile,
                  postRetirementReturnRate: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-20 px-2.5 py-1.5 text-xs font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-300"
            />
            <span className="text-xs text-slate-500">% / yr</span>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-medium text-slate-500">Accumulated Corpus at {profile.retirementAge}</div>
            <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-900">
              {formatCurrency(result.estimatedRetirementSavings, currency)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">Starting balance B(0)</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-medium text-slate-500">Initial Monthly Withdrawal (Age {profile.retirementAge})</div>
            <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-sky-700">
              {formatCurrency(result.estimatedMonthlyExpenseAtRetirement, currency)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              Grows by {profile.annualInflationRate}% / yr during retirement
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#0a2540] border border-[#0a2540] text-white">
            <div className="text-xs font-medium text-sky-200">Estimated Fund Duration</div>
            <div className="mt-1.5 text-xl font-bold font-mono tabular-nums">
              {result.sustainsBeyondHorizon
                ? '60+ years (Perpetual)'
                : `${result.estimatedSustainabilityYears.toFixed(1)} years`}
            </div>
            <div className="mt-1 text-[11px] text-slate-300">
              {result.sustainsBeyondHorizon
                ? 'Real return exceeds inflation-indexed withdrawals'
                : result.depletionAge
                  ? `Depletes around age ${result.depletionAge.toFixed(1)} (Target: ${profile.expectedLifespan})`
                  : `Target duration: ${result.retirementDurationYears} years`}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-medium text-slate-500">
              Balance at Expected Lifespan (Age {profile.expectedLifespan})
            </div>
            <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-900">
              {formatCurrency(result.balanceAtExpectedLifespan, currency)}
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              {result.sustainsFullLifespan
                ? 'SUSTAINED — Covers full retirement horizon'
                : 'DEPLETED — Runs out before expected lifespan'}
            </div>
          </div>
        </div>

        {/* Drawdown Chart & Model Assumptions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-slate-900 mb-1">
              Remaining Pension Fund Throughout Retirement
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Tracks remaining balance <MathFormula tex="B(k)" /> alongside rising inflation-adjusted annual
              withdrawals.
            </p>
            <PensionDrawdownChart
              schedule={result.retirementSchedule}
              expectedLifespan={profile.expectedLifespan}
              currency={currency}
            />
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-xs text-slate-700">
            <h3 className="text-sm font-semibold text-slate-900">
              Cash-Flow Model Assumptions
            </h3>
            <div className="space-y-2 leading-relaxed">
              <p>
                <strong>1. Withdrawal Timing:</strong> Monthly expenses are withdrawn at the end of each
                month after applying monthly investment returns:{' '}
                <MathFormula tex="B_k = B_{k-1}(1 + i_{\text{post}}) - W_k" />.
              </p>
              <p>
                <strong>2. Inflation-Indexed Withdrawals:</strong> Withdrawals escalate monthly at{' '}
                <MathFormula tex="\pi_m = (1+\pi)^{1/12}-1" /> so real purchasing power remains constant:{' '}
                <MathFormula tex="W_k = W_0 (1+\pi_m)^{k-1}" />.
              </p>
              <p>
                <strong>3. Post-Retirement Return:</strong> Effective monthly return is{' '}
                <MathFormula tex={`i_{\\text{post}} = ${formatPercent(result.effectiveMonthlyPostReturn * 100, 4)}`} />{' '}
                (from {profile.postRetirementReturnRate}% annual yield).
              </p>
              <p>
                <strong>4. Growing Annuity Present Value:</strong> Exact capital required at retirement
                for <MathFormula tex={`m = ${result.retirementMonths}`} /> months is:
              </p>
              <div className="bg-white border border-slate-200 rounded-lg p-2 overflow-x-auto">
                <MathFormula
                  tex="PV_{\text{req}} = W_0 \frac{1 - \left(\frac{1+\pi_m}{1+i_{\text{post}}}\right)^m}{i_{\text{post}} - \pi_m}"
                  displayMode
                />
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed bg-teal-50/70 border border-teal-200 rounded-lg p-2.5">
                <strong>Simple Analogy:</strong> Your pension corpus acts like a water tank. Each
                month, investment profit fills the tank by <span className="font-mono">i_post</span>,
                while living expenses drain <span className="font-mono">W_k</span> (which grows with
                inflation). <span className="font-mono">PV_req</span> is the exact starting tank size
                needed so the last drop finishes at age {profile.expectedLifespan}.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Module 5: Monthly Savings Recommendation */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Monthly Savings Recommendation Engine
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Solves the geometric series inverse problem to determine the monthly contribution{' '}
              <MathFormula tex="PMT^*" /> needed to close any retirement corpus gap.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg border bg-slate-50 border-slate-200 text-slate-800">
            {result.isSurplus ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>PLAN ON TRACK · SURPLUS</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>SAVINGS GAP DETECTED</span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Left: Gap Metrics + Interactive Adjustment */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
                <div className="text-xs text-slate-500">Required Retirement Corpus</div>
                <div className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900">
                  {formatCurrency(result.requiredRetirementCorpus, currency)}
                </div>
              </div>
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
                <div className="text-xs text-slate-500">Current Projected Corpus</div>
                <div className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900">
                  {formatCurrency(result.estimatedRetirementSavings, currency)}
                </div>
              </div>
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
                <div className="text-xs text-slate-500">Savings Gap</div>
                <div
                  className={`mt-1 text-base font-bold font-mono tabular-nums ${
                    result.savingsGap > 0 ? 'text-amber-700' : 'text-emerald-700'
                  }`}
                >
                  {result.savingsGap > 0
                    ? formatCurrency(result.savingsGap, currency)
                    : 'No Gap (Surplus)'}
                </div>
              </div>
              <div className="p-3.5 rounded-lg border border-sky-200 bg-sky-50/70">
                <div className="text-xs text-sky-800 font-medium">Suggested Monthly Contribution</div>
                <div className="mt-1 text-base font-bold font-mono tabular-nums text-[#0a2540]">
                  {formatCurrency(result.suggestedMonthlyContribution, currency)}
                </div>
                <div className="text-[11px] text-sky-700 mt-0.5 tabular-nums">
                  {result.additionalMonthlySavingsRequired > 0
                    ? `+${formatCurrency(result.additionalMonthlySavingsRequired, currency)} / mo additional`
                    : 'Current contribution is sufficient'}
                </div>
              </div>
            </div>

            {/* Interactive What-If Monthly Contribution Slider */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="whatif-pmt" className="text-xs font-semibold text-slate-800">
                  Test Monthly Contribution Impact (Live Adjustment)
                </label>
                <span className="text-sm font-mono font-bold text-[#0a2540] tabular-nums">
                  {formatCurrency(profile.monthlyContribution, currency)} / month
                </span>
              </div>

              <input
                id="whatif-pmt"
                type="range"
                min={0}
                max={Math.max(
                  200_000,
                  Math.ceil(result.suggestedMonthlyContribution * 1.5),
                  profile.monthlyContribution * 1.5
                )}
                step={500}
                value={profile.monthlyContribution}
                onChange={(e) =>
                  onProfileChange({
                    ...profile,
                    monthlyContribution: Number(e.target.value),
                  })
                }
                className="navy-slider"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-[11px] text-slate-500">
                  Resulting corpus: {formatCompactCurrency(result.estimatedRetirementSavings, currency)}{' '}
                  ({result.isSurplus ? 'Meets target' : `Short by ${formatCompactCurrency(result.savingsGap, currency)}`})
                </span>
                {result.additionalMonthlySavingsRequired > 1 && (
                  <button
                    type="button"
                    onClick={applySuggestedContribution}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0a2540] hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Apply Suggested {formatCompactCurrency(Math.ceil(result.suggestedMonthlyContribution), currency)}/mo
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Corpus Comparison Visual */}
          <div className="border border-slate-200 rounded-xl p-5 bg-white">
            <h3 className="text-sm font-semibold text-slate-900 mb-1">
              Projected Corpus vs. Required Corpus
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Visualizes funding adequacy relative to inflation-adjusted target and real purchasing power.
            </p>
            <CorpusComparisonBarChart
              projectedCorpus={result.estimatedRetirementSavings}
              requiredCorpus={result.requiredRetirementCorpus}
              realPurchasingPower={result.purchasingPowerOfCorpus}
              currency={currency}
            />
          </div>
        </div>
      </section>

      {/* Post-Retirement Cash Flow Schedule */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-900">
          Post-Retirement Drawdown Schedule
        </h3>
        <p className="text-xs text-slate-500 mt-0.5 mb-3">
          Annual summary of opening balance, investment yield, inflation-adjusted withdrawals, and closing
          balance.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-3">Retirement Yr / Age</th>
                <th className="py-2.5 px-3 text-right">Starting Balance</th>
                <th className="py-2.5 px-3 text-right">Annual Yield Earned</th>
                <th className="py-2.5 px-3 text-right">Annual Withdrawals</th>
                <th className="py-2.5 px-3 text-right">Ending Balance</th>
                <th className="py-2.5 px-3 text-right">Monthly Expense (Nominal)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {result.retirementSchedule
                .filter(
                  (row, idx) =>
                    idx === 0 ||
                    row.yearInRetirement % 2 === 0 ||
                    row.age === profile.expectedLifespan ||
                    idx === result.retirementSchedule.length - 1
                )
                .map((row) => (
                  <tr
                    key={row.yearInRetirement}
                    className={`hover:bg-slate-50 ${
                      row.age === profile.expectedLifespan ? 'bg-sky-50/60' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 font-sans font-medium text-slate-800">
                      Yr {row.yearInRetirement} · Age {row.age}
                      {row.age === profile.expectedLifespan && (
                        <span className="ml-1.5 text-[10px] font-semibold text-sky-700">
                          (Target Lifespan)
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-700">
                      {formatCurrency(row.startingBalance, currency)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-sky-700">
                      {formatCurrency(row.annualReturnEarned, currency)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-700">
                      {formatCurrency(row.annualWithdrawn, currency)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-semibold ${
                        row.endingBalance <= 0 ? 'text-red-700' : 'text-slate-900'
                      }`}
                    >
                      {formatCurrency(row.endingBalance, currency)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-600">
                      {formatCurrency(row.monthlyExpenseNominal, currency)}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
