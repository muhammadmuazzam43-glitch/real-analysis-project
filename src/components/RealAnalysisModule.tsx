import React, { useMemo, useState } from 'react';
import { BookOpen, GraduationCap, Lightbulb, MessageSquareQuote } from 'lucide-react';
import {
  computeRealAnalysisInsights,
  RetirementCalculationResult,
  RetirementProfile,
} from '../math/retirementEngine';
import { CurrencyCode, formatCompactCurrency, formatCurrency, formatNumber } from '../utils/formatters';
import { LimitConvergenceChart } from './Charts';
import { MathFormula } from './MathFormula';

interface RealAnalysisModuleProps {
  profile: RetirementProfile;
  result: RetirementCalculationResult;
  currency: CurrencyCode;
}

type ConceptTab = 'ch2' | 'sequences' | 'series' | 'limits' | 'sec41';

export const RealAnalysisModule: React.FC<RealAnalysisModuleProps> = ({
  profile,
  result,
  currency,
}) => {
  const [activeConcept, setActiveConcept] = useState<ConceptTab>('ch2');
  const insights = useMemo(() => computeRealAnalysisInsights(profile), [profile]);

  const i = result.effectiveMonthlyReturn;
  const r = profile.annualReturnRate / 100;
  const n = result.totalMonths;

  const s0 = profile.currentSavings;
  const pmt = profile.monthlyContribution;
  const s1 = s0 * (1 + i) + pmt;
  const s2 = s1 * (1 + i) + pmt;
  const s3 = s2 * (1 + i) + pmt;

  // Ch 2 Bernoulli check
  const compoundFactor = Math.pow(1 + i, n);
  const simpleFactor = 1 + n * i;
  const archimedeanMonthsNeeded =
    pmt > 0 ? Math.ceil(result.requiredRetirementCorpus / pmt) : null;

  // Sec 4.1 Punctured Limit Sequence approach i_k -> 0+
  const limitSequenceSteps = [0.02, 0.01, 0.005, 0.001, 0.0001, 0.00001].map((ik) => {
    const fVal = pmt * ((Math.pow(1 + ik, n) - 1) / ik);
    const ratioToN = (Math.pow(1 + ik, n) - 1) / ik;
    return {
      ik,
      ratioToN,
      fVal,
      diffFromLimit: Math.abs(fVal - n * pmt),
    };
  });

  return (
    <div className="space-y-6">
      {/* Header referencing Bartle & Sherbert 4th Edition (Chapter 2 to Section 4.1) */}
      <div className="bg-gradient-to-br from-[#172554] via-[#1e3a8a] to-[#0f766e] text-white rounded-xl p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-teal-200">
          <BookOpen className="w-4 h-4" />
          <span>
            Bartle &amp; Sherbert — Introduction to Real Analysis (4th Edition) · Chapter 2 to Section 4.1
          </span>
        </div>
        <h2 className="text-2xl font-bold mt-2 text-balance">
          Real Analysis Behind the Digital Artifact (Ch. 2 – Sec 4.1)
        </h2>
        <p className="text-sm text-indigo-100 mt-2 max-w-3xl leading-relaxed">
          Every mathematical calculation in this retirement planner directly implements theorems from{' '}
          <strong>Chapter 2 (Real Numbers)</strong>, <strong>Chapter 3 (Sequences &amp; Series)</strong>,
          and <strong>Section 4.1 (Limits of Functions)</strong> of Bartle &amp; Sherbert (4th Ed.). Each
          tab includes a plain-English decoder, live numerical proof, and a ready-to-speak script for{' '}
          <strong>Dr Asif Sahb</strong>.
        </p>

        {/* Concept Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-white/15">
          {[
            { id: 'ch2' as ConceptTab, label: 'Ch. 2: Real Numbers & Bounds' },
            { id: 'sequences' as ConceptTab, label: 'Ch. 3 (3.1–3.6): Sequences' },
            { id: 'series' as ConceptTab, label: 'Ch. 3 (3.7): Geometric Series' },
            { id: 'limits' as ConceptTab, label: 'Ch. 3 (Ex 3.3.6): Euler Limit e^r' },
            { id: 'sec41' as ConceptTab, label: 'Ch. 4 (4.1): Limits of Functions' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveConcept(tab.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeConcept === tab.id
                  ? 'bg-teal-400 text-slate-950'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: CHAPTER 2 — REAL NUMBERS, BERNOULLI, COMPLETENESS, ARCHIMEDEAN */}
      {activeConcept === 'ch2' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <div className="text-xs font-semibold text-teal-700">
                Bartle &amp; Sherbert (4th Ed.) · Chapter 2 · Sections 2.1, 2.3 &amp; 2.4
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                Order Properties, Completeness Axiom &amp; Archimedean Property in Financial Growth
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 space-y-2">
                <div className="text-xs font-bold text-indigo-950">
                  1. Bernoulli’s Inequality (Ex 2.1.13)
                </div>
                <div className="bg-white border border-indigo-100 rounded-lg p-2.5 overflow-x-auto">
                  <MathFormula tex="(1 + i)^n \ge 1 + n \cdot i" displayMode />
                </div>
                <p className="text-xs text-indigo-900 leading-relaxed">
                  For <MathFormula tex="i > -1" />, compound interest growth factor{' '}
                  <MathFormula tex={`(1+i)^{${n}} = ${compoundFactor.toFixed(4)}`} /> strictly exceeds
                  simple interest <MathFormula tex={`1 + ni = ${simpleFactor.toFixed(4)}`} /> whenever{' '}
                  <MathFormula tex="n > 1, i > 0" />.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 space-y-2">
                <div className="text-xs font-bold text-teal-950">
                  2. Completeness Property (Axiom 2.3.6)
                </div>
                <div className="bg-white border border-teal-100 rounded-lg p-2.5 overflow-x-auto">
                  <MathFormula tex="\sup_{m \in \mathbb{N}} \left(1 + \frac{r}{m}\right)^m = e^r \in \mathbb{R}" displayMode />
                </div>
                <p className="text-xs text-teal-900 leading-relaxed">
                  Because the set of compounding factors <MathFormula tex="E" /> is non-empty and
                  bounded above in <MathFormula tex="\mathbb{R}" />, the Completeness Axiom guarantees a
                  finite least upper bound <MathFormula tex={`\\sup E = ${insights.continuousAnnualFactor.toFixed(5)}`} />.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                <div className="text-xs font-bold text-amber-950">
                  3. Archimedean Property (Theorem 2.4.3)
                </div>
                <div className="bg-white border border-amber-100 rounded-lg p-2.5 overflow-x-auto">
                  <MathFormula tex="\exists\, n \in \mathbb{N} \text{ such that } n \cdot PMT > PV_{\text{req}}" displayMode />
                </div>
                <p className="text-xs text-amber-900 leading-relaxed">
                  Even at 0% return, consistent monthly saving{' '}
                  <MathFormula tex={`PMT = ${formatCompactCurrency(pmt, currency)}`} /> reaches your target{' '}
                  {archimedeanMonthsNeeded !== null
                    ? `within at most ${formatNumber(archimedeanMonthsNeeded)} months.`
                    : 'for any positive PMT.'}
                </p>
              </div>
            </div>

            <div className="border border-teal-200 rounded-xl p-4 bg-teal-50/60 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-teal-950 text-sm">
                <MessageSquareQuote className="w-4 h-4 text-teal-700" />
                <span>How to Explain Chapter 2 to Dr Asif Sahb</span>
              </div>
              <p className="text-teal-900 leading-relaxed">
                “Sir, before even taking limits in Chapter 3, <strong>Chapter 2 of Bartle &amp; Sherbert (4th Ed.)</strong>{' '}
                gives us three foundational results in our retirement model: First,{' '}
                <strong>Bernoulli’s Inequality</strong> proves compound growth{' '}
                <MathFormula tex="(1+i)^n" /> is always at least <MathFormula tex="1 + ni" />. Second,{' '}
                <strong>the Completeness Property of ℝ (Supremum Axiom)</strong> guarantees that increasing
                compounding frequency stays bounded and has an exact supremum <MathFormula tex="e^r" />.
                Third, <strong>the Archimedean Property</strong> guarantees that any finite retirement
                target can be reached in finite months <MathFormula tex="n" />.”
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CHAPTER 3 (3.1 - 3.6) SEQUENCES */}
      {activeConcept === 'sequences' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <div className="text-xs font-semibold text-teal-700">
                Bartle &amp; Sherbert (4th Ed.) · Chapter 3 · Sections 3.1, 3.3 &amp; 3.6
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                Monthly Savings as a Monotone Sequence <MathFormula tex="(x_n)_{n=0}^{N}" />
              </h3>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="overflow-x-auto bg-white border border-slate-200 rounded-lg p-3">
                <MathFormula
                  tex="{\color{#1e3a8a} x_n} = (1 + {\color{#0d9488} i})\,{\color{#1e3a8a} x_{n-1}} + {\color{#b45309} PMT} \qquad \Longrightarrow \qquad {\color{#1e3a8a} x_n} = {\color{#6d28d9} x_0}(1+{\color{#0d9488} i})^n + {\color{#b45309} PMT}\cdot \frac{(1+{\color{#0d9488} i})^n - 1}{{\color{#0d9488} i}}"
                  displayMode
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-200">
                  <div className="font-bold text-indigo-900">xₙ (Balance at Month n)</div>
                  <div className="text-indigo-800 mt-0.5">Term n of the real sequence.</div>
                </div>
                <div className="p-3 rounded-lg bg-teal-50 border border-teal-200">
                  <div className="font-bold text-teal-900">i (Monthly Return)</div>
                  <div className="text-teal-800 mt-0.5">Rate = {(i * 100).toFixed(4)}% / mo.</div>
                </div>
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <div className="font-bold text-amber-900">PMT (Monthly Deposit)</div>
                  <div className="text-amber-800 mt-0.5">{formatCurrency(pmt, currency)} added monthly.</div>
                </div>
                <div className="p-3 rounded-lg bg-purple-50 border border-purple-200">
                  <div className="font-bold text-purple-900">x₀ (Initial Savings)</div>
                  <div className="text-purple-800 mt-0.5">Initial PV = {formatCurrency(s0, currency)}.</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 space-y-2.5 text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                  <Lightbulb className="w-4 h-4 text-amber-600" />
                  <span>Step-by-Step Numerical Proof (First 3 Months)</span>
                </div>
                <div className="space-y-1.5 font-mono tabular-nums bg-white p-3 rounded-lg border border-slate-200 text-slate-800">
                  <div>x₀ = {formatCurrency(s0, currency)}</div>
                  <div>
                    x₁ = {formatCurrency(s0, currency)} × {(1 + i).toFixed(5)} + {formatCurrency(pmt, currency)} ={' '}
                    <strong className="text-indigo-900">{formatCurrency(s1, currency)}</strong>
                  </div>
                  <div>
                    x₂ = {formatCurrency(s1, currency)} × {(1 + i).toFixed(5)} + {formatCurrency(pmt, currency)} ={' '}
                    <strong className="text-indigo-900">{formatCurrency(s2, currency)}</strong>
                  </div>
                  <div>
                    x₃ = {formatCurrency(s2, currency)} × {(1 + i).toFixed(5)} + {formatCurrency(pmt, currency)} ={' '}
                    <strong className="text-indigo-900">{formatCurrency(s3, currency)}</strong>
                  </div>
                </div>
                <p className="text-slate-600">
                  Because <MathFormula tex="x_n - x_{n-1} = i\,x_{n-1} + PMT > 0" />, <MathFormula tex="(x_n)" />{' '}
                  is strictly monotone increasing (Sec 3.3) and properly divergent to <MathFormula tex="+\infty" />{' '}
                  (Sec 3.6).
                </p>
              </div>

              <div className="border border-teal-200 rounded-xl p-4 bg-teal-50/60 space-y-2.5 text-xs">
                <div className="flex items-center gap-2 font-bold text-teal-950 text-sm">
                  <MessageSquareQuote className="w-4 h-4 text-teal-700" />
                  <span>How to Explain Sequences to Dr Asif Sahb</span>
                </div>
                <p className="text-teal-900 leading-relaxed">
                  “Sir, in <strong>Bartle &amp; Sherbert (4th Ed., Sec 3.1, 3.3 &amp; 3.6)</strong>, monthly
                  retirement wealth forms a sequence <MathFormula tex="x_n = (1+i)x_{n-1} + PMT" />. Since
                  every difference <MathFormula tex="\Delta x_n > 0" />, the sequence is strictly monotone
                  increasing and unbounded above, so as <MathFormula tex="n \to \infty" /> it is properly
                  divergent to <MathFormula tex="+\infty" />.”
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h4 className="text-sm font-semibold text-slate-900">
              Live Sequence Table: xₙ and First Difference Δxₙ
            </h4>
            <div className="overflow-x-auto mt-3">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-medium">
                    <th className="py-2.5 px-3">Month n</th>
                    <th className="py-2.5 px-3 text-right">Year</th>
                    <th className="py-2.5 px-3 text-right">Interest (i·xₙ₋₁)</th>
                    <th className="py-2.5 px-3 text-right">Deposit (PMT)</th>
                    <th className="py-2.5 px-3 text-right">Step Δxₙ</th>
                    <th className="py-2.5 px-3 text-right">Balance xₙ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {insights.sequenceSample.map((row) => (
                    <tr key={row.n} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-semibold text-slate-900">n = {row.n}</td>
                      <td className="py-2.5 px-3 text-right text-slate-500">{row.years.toFixed(1)}</td>
                      <td className="py-2.5 px-3 text-right text-teal-700">
                        {row.n === 0 ? '—' : formatCurrency(row.interestPart, currency)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-amber-700">
                        {formatCurrency(row.contributionPart, currency)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-800">
                        {row.n === 0 ? '—' : formatCurrency(row.deltaS, currency)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-indigo-900">
                        {formatCurrency(row.balance, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CHAPTER 3 (3.7) GEOMETRIC SERIES */}
      {activeConcept === 'series' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <div className="text-xs font-semibold text-teal-700">
                Bartle &amp; Sherbert (4th Ed.) · Chapter 3 · Section 3.5 (Cauchy) &amp; Section 3.7 (Series)
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                Geometric Series: Partial Sums &amp; Ratio Convergence Criterion
              </h3>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="overflow-x-auto bg-white border border-slate-200 rounded-lg p-3">
                <MathFormula
                  tex="{\color{#1e3a8a} s_n} = \sum_{k=0}^{n-1} {\color{#b45309} PMT}(1+{\color{#0d9488} i})^k = {\color{#b45309} PMT}\frac{(1+{\color{#0d9488} i})^n - 1}{{\color{#0d9488} i}}, \qquad PV_{\text{req}} = \sum_{k=1}^{m} \frac{W_0}{1+i_{\text{post}}}\left(\frac{1+\pi_m}{1+i_{\text{post}}}\right)^{k-1}"
                  displayMode
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 space-y-2.5 text-xs">
                <div className="font-bold text-slate-900 text-sm">Telescoping Partial Sum Proof</div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200 overflow-x-auto">
                  <MathFormula
                    tex="(1+i)s_n - s_n = PMT(1+i)^n - PMT \implies s_n = PMT\frac{(1+i)^n - 1}{i}"
                    displayMode
                  />
                </div>
                <div className="font-mono text-slate-800">
                  Active partial sum s({n}) ={' '}
                  <strong className="text-indigo-900">
                    {formatCurrency(insights.geometricSeriesClosedFormSum, currency)}
                  </strong>
                </div>
              </div>

              <div className="border border-teal-200 rounded-xl p-4 bg-teal-50/60 space-y-2.5 text-xs">
                <div className="flex items-center gap-2 font-bold text-teal-950 text-sm">
                  <MessageSquareQuote className="w-4 h-4 text-teal-700" />
                  <span>How to Explain Geometric Series to Dr Asif Sahb</span>
                </div>
                <p className="text-teal-900 leading-relaxed">
                  “Sir, in <strong>Bartle Sec 3.7</strong>, monthly deposits form the n-th partial sum of
                  a geometric series. Meanwhile, our pension payouts discounted by investment return form
                  a geometric series with ratio <MathFormula tex="q = (1+\pi_m)/(1+i_{\text{post}})" />. By
                  Bartle’s geometric series convergence theorem &amp; Cauchy Criterion (Sec 3.5), this
                  series converges infinitely if and only if <MathFormula tex="|q| < 1" />.”
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h4 className="text-sm font-semibold text-slate-900">
              Live Partial Sums Table (First {insights.geometricSeriesTerms.length} Terms)
            </h4>
            <div className="overflow-x-auto mt-3">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-medium">
                    <th className="py-2.5 px-3">Term Index k</th>
                    <th className="py-2.5 px-3">Term Formula</th>
                    <th className="py-2.5 px-3 text-right">Term Value aₖ</th>
                    <th className="py-2.5 px-3 text-right">Partial Sum sₖ₊₁</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {insights.geometricSeriesTerms.map((row) => (
                    <tr key={row.k} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-semibold text-slate-900">k = {row.k}</td>
                      <td className="py-2.5 px-3 font-sans text-slate-600">
                        <MathFormula tex={`PMT(1+i)^{${row.k}}`} />
                      </td>
                      <td className="py-2.5 px-3 text-right text-teal-700">
                        {formatCurrency(row.termValue, currency)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-indigo-900">
                        {formatCurrency(row.partialSum, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: EULER LIMIT (Ex 3.3.6) */}
      {activeConcept === 'limits' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <div className="text-xs font-semibold text-teal-700">
                Bartle &amp; Sherbert (4th Ed.) · Theorem 3.3.2 &amp; Example 3.3.6
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                Monotone Convergence Theorem &amp; Euler’s Limit{' '}
                <MathFormula tex="\lim_{m\to\infty}(1 + \frac{r}{m})^m = e^r" />
              </h3>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 overflow-x-auto">
              <MathFormula
                tex="\text{Bartle Example 3.3.6:}\quad e := \lim_{m\to\infty}\left(1 + \frac{1}{m}\right)^m \approx 2.7182818 \qquad\Longrightarrow\qquad \lim_{m\to\infty}\left(1 + \frac{r}{m}\right)^m = e^r"
                displayMode
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <div className="space-y-4">
                <LimitConvergenceChart
                  rows={insights.limitComparison}
                  continuousFactor={insights.continuousAnnualFactor}
                  annualRatePct={profile.annualReturnRate}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-slate-500">Discrete Monthly (m = 12)</div>
                    <div className="font-mono font-bold text-base text-slate-900 mt-1">
                      {formatCurrency(insights.discreteMonthlyCorpus, currency)}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-teal-50 border border-teal-200">
                    <div className="text-teal-800 font-medium">Continuous Limit (m → ∞)</div>
                    <div className="font-mono font-bold text-base text-teal-950 mt-1">
                      {formatCurrency(insights.continuousCorpusDiscretePMT, currency)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                    <GraduationCap className="w-4 h-4 text-indigo-700" />
                    <span>Bartle’s Proof Sketch (Example 3.3.6)</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-slate-700">
                    <li>
                      <strong>Monotone Increasing:</strong> By Binomial Theorem,{' '}
                      <MathFormula tex="e_m < e_{m+1}" />.
                    </li>
                    <li>
                      <strong>Bounded Above:</strong> <MathFormula tex="2 \le e_m < 3" /> for all{' '}
                      <MathFormula tex="m" />.
                    </li>
                    <li>
                      <strong>Monotone Convergence (Thm 3.3.2):</strong> Converges to its supremum{' '}
                      <MathFormula tex="e" /> (and <MathFormula tex="e^r" /> for rate <MathFormula tex="r" />).
                    </li>
                  </ol>
                </div>

                <div className="border border-teal-200 rounded-xl p-4 bg-teal-50/60 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-teal-950 text-sm">
                    <MessageSquareQuote className="w-4 h-4 text-teal-700" />
                    <span>How to Explain Euler’s Limit to Dr Asif Sahb</span>
                  </div>
                  <p className="text-teal-900 leading-relaxed">
                    “Sir, by <strong>Bartle Theorem 3.3.2 &amp; Example 3.3.6</strong>, compounding more
                    frequently increases returns monotonically, yet stays bounded above by{' '}
                    <MathFormula tex="e^r" />. Numerically at minute-by-minute compounding (m = 525,600),
                    the error from <MathFormula tex="e^r" /> shrinks to ~10⁻⁸!”
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h4 className="text-sm font-semibold text-slate-900">
              Convergence Table: (1 + r/m)^m → e^r
            </h4>
            <div className="overflow-x-auto mt-3">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-medium">
                    <th className="py-2.5 px-3">Compounding Frequency</th>
                    <th className="py-2.5 px-3 text-right">m / yr</th>
                    <th className="py-2.5 px-3 text-right">(1 + r/m)^m</th>
                    <th className="py-2.5 px-3 text-right">Error |e^r − (1+r/m)^m|</th>
                    <th className="py-2.5 px-3 text-right">Corpus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {insights.limitComparison.map((row) => (
                    <tr key={row.m} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-sans font-medium text-slate-800">{row.label}</td>
                      <td className="py-2.5 px-3 text-right text-slate-600">{formatNumber(row.m)}</td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-900">
                        {row.annualFactor.toFixed(7)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-500">
                        {row.absoluteErrorFromExp.toExponential(3)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-indigo-900">
                        {formatCurrency(row.corpusWithFrequency, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: CHAPTER 4 SECTION 4.1 — LIMITS OF FUNCTIONS */}
      {activeConcept === 'sec41' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <div className="text-xs font-semibold text-teal-700">
                Bartle &amp; Sherbert (4th Ed.) · Chapter 4 · Section 4.1 (Limits of Functions &amp; Theorem 4.1.8)
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                Functional Limits at a Cluster Point: Why Zero-Interest Works Seamlessly
              </h3>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
              <p className="text-sm text-slate-700 leading-relaxed">
                Consider the Future Value function of monthly contributions{' '}
                <MathFormula tex="F : (0, \infty) \to \mathbb{R}" /> defined by{' '}
                <MathFormula tex="F(i) = PMT \frac{(1+i)^n - 1}{i}" />. Notice that{' '}
                <MathFormula tex="c = 0" /> is a <strong>cluster point</strong> of the domain{' '}
                <MathFormula tex="A = (0, \infty)" /> (Bartle Definition 4.1.1), even though{' '}
                <MathFormula tex="F(0)" /> is undefined (<MathFormula tex="0/0" />). By Section 4.1 and
                the Sequential Criterion (Theorem 4.1.8):
              </p>
              <div className="overflow-x-auto bg-white border border-slate-200 rounded-lg p-3">
                <MathFormula
                  tex="\lim_{i \to 0^+} F(i) = \lim_{i \to 0^+} PMT \frac{(1+i)^n - 1}{i} = \lim_{i \to 0^+} PMT\left(n + \binom{n}{2}i + \dots + i^{n-1}\right) = n \cdot PMT"
                  displayMode
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 space-y-2 text-xs">
                <div className="font-bold text-slate-900 text-sm">
                  Sequential Criterion (Bartle Theorem 4.1.8)
                </div>
                <p className="text-slate-600 leading-relaxed">
                  For every sequence <MathFormula tex="(i_k)" /> in <MathFormula tex="(0, \infty)" />{' '}
                  converging to <MathFormula tex="0" />, <MathFormula tex="F(i_k)" /> converges to{' '}
                  <MathFormula tex={`n \\cdot PMT = ${formatCurrency(n * pmt, currency)}`} />. Look at the
                  table below as <MathFormula tex="i_k \to 0^+" /> for your current{' '}
                  <MathFormula tex={`n = ${n}`} /> and <MathFormula tex={`PMT = ${formatCurrency(pmt, currency)}`} />:
                </p>
              </div>

              <div className="border border-teal-200 rounded-xl p-4 bg-teal-50/60 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-teal-950 text-sm">
                  <MessageSquareQuote className="w-4 h-4 text-teal-700" />
                  <span>How to Explain Section 4.1 to Dr Asif Sahb</span>
                </div>
                <p className="text-teal-900 leading-relaxed">
                  “Sir, in <strong>Bartle Section 4.1</strong>, a function <MathFormula tex="F(i)" /> does
                  not need to be defined at a cluster point <MathFormula tex="c = 0" /> to have a limit
                  there. Because <MathFormula tex="\lim_{i\to 0^+} F(i) = n\cdot PMT" />, our zero-interest
                  branch <MathFormula tex="i = 0 \implies FV = PV + n\cdot PMT" /> is the exact continuous
                  extension guaranteed by Section 4.1 and Theorem 4.1.8!”
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h4 className="text-sm font-semibold text-slate-900">
              Live Section 4.1 Sequential Criterion Table: F(iₖ) → n·PMT as iₖ → 0⁺
            </h4>
            <div className="overflow-x-auto mt-3">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-medium">
                    <th className="py-2.5 px-3">Monthly Rate iₖ → 0⁺</th>
                    <th className="py-2.5 px-3 text-right">Factor [(1+iₖ)ⁿ − 1] / iₖ</th>
                    <th className="py-2.5 px-3 text-right">F(iₖ)</th>
                    <th className="py-2.5 px-3 text-right">|F(iₖ) − n·PMT|</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {limitSequenceSteps.map((row) => (
                    <tr key={row.ik} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        iₖ = {row.ik.toFixed(5)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-700">
                        {row.ratioToN.toFixed(4)} (→ {n})
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-indigo-900">
                        {formatCurrency(row.fVal, currency)}
                      </td>
                      <td className="py-2.5 px-3 text-right text-teal-700">
                        {formatCurrency(row.diffFromLimit, currency)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-teal-50/70 font-semibold">
                    <td className="py-2.5 px-3 font-sans text-teal-950">Limit i → 0⁺</td>
                    <td className="py-2.5 px-3 text-right text-teal-950">{n}.0000</td>
                    <td className="py-2.5 px-3 text-right text-teal-950">
                      {formatCurrency(n * pmt, currency)}
                    </td>
                    <td className="py-2.5 px-3 text-right text-emerald-700">0</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
