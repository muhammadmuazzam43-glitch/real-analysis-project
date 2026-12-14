import React, { useMemo, useState } from 'react';
import { Activity, CheckCircle2, AlertTriangle } from 'lucide-react';
import {
  calculateRetirementPlan,
  RetirementCalculationResult,
  RetirementProfile,
} from '../math/retirementEngine';
import { CurrencyCode, formatCompactCurrency, formatCurrency } from '../utils/formatters';
import { MathFormula } from './MathFormula';

interface ConvergenceLabModuleProps {
  profile: RetirementProfile;
  onProfileChange: (p: RetirementProfile) => void;
  result: RetirementCalculationResult;
  currency: CurrencyCode;
}

export const ConvergenceLabModule: React.FC<ConvergenceLabModuleProps> = ({
  profile,
  onProfileChange,
  result,
  currency,
}) => {
  const [annualStepUpPct, setAnnualStepUpPct] = useState(5);

  // Bartle Sec 3.5 & 3.7 Ratio Test for Pension Geometric Series
  const qRatio =
    (1 + result.effectiveMonthlyInflation) / (1 + result.effectiveMonthlyPostReturn);
  const satisfiesRatioTest = qRatio < 1;

  // Step-Up Contribution Simulator (PMT increases by stepUp% every year)
  const stepUpCorpus = useMemo(() => {
    const i = result.effectiveMonthlyReturn;
    let bal = profile.currentSavings;
    let currentPmt = profile.monthlyContribution;
    const stepFactor = 1 + annualStepUpPct / 100;
    for (let yr = 0; yr < result.remainingYears; yr++) {
      for (let m = 0; m < 12; m++) {
        bal = bal * (1 + i) + currentPmt;
      }
      currentPmt *= stepFactor;
    }
    return bal;
  }, [profile.currentSavings, profile.monthlyContribution, result.effectiveMonthlyReturn, result.remainingYears, annualStepUpPct]);

  // Economic Stress Scenarios
  const stressTests = useMemo(() => {
    const cases = [
      {
        name: 'Baseline Plan',
        desc: `Return ${profile.annualReturnRate}%, Inflation ${profile.annualInflationRate}%`,
        p: profile,
      },
      {
        name: 'High-Inflation Stagflation',
        desc: 'Return drops to 7%, Inflation spikes to 11%',
        p: { ...profile, annualReturnRate: 7, annualInflationRate: 11, postRetirementReturnRate: 6 },
      },
      {
        name: 'Zero-Interest Cash Hoarding',
        desc: 'Return 0% (no investment), Inflation 6%',
        p: { ...profile, annualReturnRate: 0, postRetirementReturnRate: 0 },
      },
      {
        name: 'Disciplined Growth Portfolio',
        desc: 'Return 12%, Inflation 6%, Post-Ret 9%',
        p: { ...profile, annualReturnRate: 12, annualInflationRate: 6, postRetirementReturnRate: 9 },
      },
    ];
    return cases.map((c) => ({
      ...c,
      res: calculateRetirementPlan(c.p),
    }));
  }, [profile]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
          <Activity className="w-4 h-4" />
          <span>Bartle &amp; Sherbert (4th Ed.) · Sec 3.5 Cauchy Criterion &amp; Sec 3.7 Ratio Test</span>
        </div>
        <h2 className="text-lg font-bold text-slate-900 mt-1">
          Convergence, Ratio Test &amp; Economic Stress Lab
        </h2>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
          Tests whether your pension fund satisfies the mathematical convergence criteria of Real
          Analysis, simulates annual contribution step-ups, and stress-tests your plan against
          stagflation and zero-interest cash holding.
        </p>
      </div>

      {/* Ratio Test & Cauchy Convergence Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            1. Ratio Test for Infinite Pension Sustainability (Bartle Sec 3.7)
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            In retirement, the discounted present value of month <MathFormula tex="k" />’s expense is{' '}
            <MathFormula tex="a_k = \frac{W_0}{1+i_{\text{post}}} q^{k-1}" /> where{' '}
            <MathFormula tex="q = \frac{1+\pi_m}{1+i_{\text{post}}}" />. By Bartle’s Ratio Test,{' '}
            <MathFormula tex="\lim_{k\to\infty} |a_{k+1}/a_k| = q" /> determines whether even an{' '}
            <em>infinite</em> retirement horizon converges to a finite required fund!
          </p>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500">Computed Convergence Ratio q</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#1e3a8a] mt-0.5">
                q = {qRatio.toFixed(6)}
              </div>
            </div>
            <div
              className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 border ${
                satisfiesRatioTest
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              {satisfiesRatioTest ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>q &lt; 1 · Series Converges (Cauchy)</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>q ≥ 1 · Diverges (Inflation ≥ Return)</span>
                </>
              )}
            </div>
          </div>

          <div className="text-xs text-slate-600 bg-teal-50/60 border border-teal-200 rounded-lg p-3 leading-relaxed">
            <strong>Cauchy Criterion Link (Bartle Sec 3.5):</strong> When <MathFormula tex="q < 1" />,
            the tail sum <MathFormula tex="|s_m - s_n|" /> shrinks exponentially to 0 as{' '}
            <MathFormula tex="m,n \to \infty" />, proving the partial sums form a{' '}
            <strong>Cauchy sequence</strong> and therefore converge in <MathFormula tex="\mathbb{R}" />.
          </div>
        </div>

        {/* Annual Step-Up Contribution Simulator */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            2. Annual Contribution Step-Up (Salary-Linked Growth)
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            In real life, as your salary grows each year, increasing your monthly contribution by{' '}
            <MathFormula tex="g\%" /> annually dramatically accelerates the accumulation sequence.
          </p>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">Annual Contribution Step-Up Rate:</span>
              <span className="font-mono font-bold text-[#1e3a8a]">{annualStepUpPct}% / year</span>
            </div>
            <input
              type="range"
              min={0}
              max={15}
              step={1}
              value={annualStepUpPct}
              onChange={(e) => setAnnualStepUpPct(Number(e.target.value))}
              className="navy-slider"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
              <div className="text-slate-500">Fixed Monthly PMT (0% Step-Up)</div>
              <div className="text-base font-bold font-mono text-slate-900 mt-1 tabular-nums">
                {formatCurrency(result.estimatedRetirementSavings, currency)}
              </div>
            </div>
            <div className="p-3.5 rounded-lg border border-teal-200 bg-teal-50">
              <div className="text-teal-800 font-medium">
                With {annualStepUpPct}% Annual Step-Up
              </div>
              <div className="text-base font-bold font-mono text-teal-950 mt-1 tabular-nums">
                {formatCurrency(stepUpCorpus, currency)}
              </div>
              <div className="text-[11px] text-teal-700 mt-0.5 tabular-nums">
                +{formatCompactCurrency(stepUpCorpus - result.estimatedRetirementSavings, currency)} extra
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stress Test Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              3. Macroeconomic Stress-Test Scenarios
            </h3>
            <p className="text-xs text-slate-500">
              Evaluates your current age &amp; savings under four contrasting return/inflation regimes.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-3">Stress Regime</th>
                <th className="py-2.5 px-3 text-right">Real Return</th>
                <th className="py-2.5 px-3 text-right">Nominal Corpus</th>
                <th className="py-2.5 px-3 text-right">Real Purchasing Power</th>
                <th className="py-2.5 px-3 text-right">Fund Duration</th>
                <th className="py-2.5 px-3 text-right">Test Case</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {stressTests.map((t) => (
                <tr key={t.name} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-sans">
                    <div className="font-semibold text-slate-900">{t.name}</div>
                    <div className="text-[11px] text-slate-500">{t.desc}</div>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <span
                      className={`font-semibold ${
                        t.res.realAnnualReturnPercent >= 0 ? 'text-teal-700' : 'text-red-700'
                      }`}
                    >
                      {t.res.realAnnualReturnPercent.toFixed(2)}%
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold text-[#1e3a8a]">
                    {formatCurrency(t.res.estimatedRetirementSavings, currency)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-700">
                    {formatCurrency(t.res.purchasingPowerOfCorpus, currency)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-700">
                    {t.res.sustainsBeyondHorizon
                      ? '60+ yrs'
                      : `${t.res.estimatedSustainabilityYears.toFixed(1)} yrs`}
                  </td>
                  <td className="py-2.5 px-3 text-right font-sans">
                    <button
                      type="button"
                      onClick={() => onProfileChange(t.p)}
                      className="px-2.5 py-1 text-[11px] font-semibold text-[#1e3a8a] bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors whitespace-nowrap"
                    >
                      Apply
                    </button>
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
