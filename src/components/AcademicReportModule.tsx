import React, { useMemo } from 'react';
import { Download, Presentation, Printer, UserCheck } from 'lucide-react';
import {
  calculateRetirementPlan,
  REALISTIC_SCENARIOS,
  RetirementCalculationResult,
  RetirementProfile,
} from '../math/retirementEngine';
import { CurrencyCode, formatCurrency } from '../utils/formatters';
import { downloadStandaloneHtml, ReportMetadata } from '../utils/htmlExporter';
import { downloadPresentationHtml } from '../utils/presentationExporter';
import { MathFormula } from './MathFormula';

interface AcademicReportModuleProps {
  profile: RetirementProfile;
  result: RetirementCalculationResult;
  currency: CurrencyCode;
  reportMeta: ReportMetadata;
  onReportMetaChange: (meta: ReportMetadata) => void;
}

export const AcademicReportModule: React.FC<AcademicReportModuleProps> = ({
  profile,
  result,
  currency,
  reportMeta,
  onReportMetaChange,
}) => {
  const scenarioResults = useMemo(
    () =>
      REALISTIC_SCENARIOS.map((sc) => ({
        ...sc,
        res: calculateRetirementPlan(sc.profile),
      })),
    []
  );

  const updateMeta = (key: keyof ReportMetadata, value: string) => {
    onReportMetaChange({
      ...reportMeta,
      [key]: value,
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto print-full">
      {/* Personalize Report Name & Export HTML Panel */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-teal-700" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Personalize Name &amp; Export Standalone HTML File
              </h3>
              <p className="text-xs text-slate-500">
                Enter your name, roll number, and teacher’s name. Downloading creates an offline HTML
                file with your details, equations, and charts.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => downloadPresentationHtml(profile, result, currency, reportMeta)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Presentation className="w-4 h-4" />
              Download Presentation Slides
            </button>
            <button
              type="button"
              onClick={() => downloadStandaloneHtml(profile, result, currency, reportMeta)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              Download Digital Artifact (.html)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1e3a8a] hover:bg-[#172554] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
          <div>
            <label htmlFor="meta-student" className="block font-medium text-slate-700 mb-1">
              Your Name / Student Name(s)
            </label>
            <input
              id="meta-student"
              type="text"
              value={reportMeta.studentName}
              onChange={(e) => updateMeta('studentName', e.target.value)}
              placeholder="e.g., Muhammad Muazzam"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
          <div>
            <label htmlFor="meta-roll" className="block font-medium text-slate-700 mb-1">
              Roll Number / ID
            </label>
            <input
              id="meta-roll"
              type="text"
              value={reportMeta.rollNumber}
              onChange={(e) => updateMeta('rollNumber', e.target.value)}
              placeholder="e.g., BS-MATH-04"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
          <div>
            <label htmlFor="meta-group" className="block font-medium text-slate-700 mb-1">
              Group Name
            </label>
            <input
              id="meta-group"
              type="text"
              value={reportMeta.groupName}
              onChange={(e) => updateMeta('groupName', e.target.value)}
              placeholder="e.g., Group 4"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
          <div>
            <label htmlFor="meta-instructor" className="block font-medium text-slate-700 mb-1">
              Submitted To (Sir / Instructor Name)
            </label>
            <input
              id="meta-instructor"
              type="text"
              value={reportMeta.instructorName}
              onChange={(e) => updateMeta('instructorName', e.target.value)}
              placeholder="e.g., Prof. Dr. ..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
          <div>
            <label htmlFor="meta-course" className="block font-medium text-slate-700 mb-1">
              Course Code &amp; Title
            </label>
            <input
              id="meta-course"
              type="text"
              value={reportMeta.courseTitle}
              onChange={(e) => updateMeta('courseTitle', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
          <div>
            <label htmlFor="meta-inst" className="block font-medium text-slate-700 mb-1">
              Department / University
            </label>
            <input
              id="meta-inst"
              type="text"
              value={reportMeta.institution}
              onChange={(e) => updateMeta('institution', e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
        </div>
      </div>

      {/* Report Title Bar (Includes Personalized Student & Instructor Details) */}
      <div className="bg-gradient-to-r from-[#172554] via-[#1e3a8a] to-[#0f766e] text-white rounded-xl p-6 sm:p-8">
        <div className="text-xs font-mono text-teal-200 font-semibold">
          {reportMeta.courseTitle} · {reportMeta.groupName} · {reportMeta.institution}
        </div>
        <h2 className="text-2xl font-bold mt-1.5 text-balance">
          Retirement &amp; Pension Planning Application: A Mathematical Approach Using Real Analysis
        </h2>
        <p className="text-xs text-indigo-100 mt-2">
          Primary Textbook Reference: R. G. Bartle &amp; D. R. Sherbert,{' '}
          <em>Introduction to Real Analysis</em> (4th Edition), Chapter 2 to Section 4.1
        </p>
        <div className="mt-4 pt-4 border-t border-white/20 flex flex-wrap gap-x-8 gap-y-2 text-xs">
          <div>
            <span className="text-indigo-200">Prepared By: </span>
            <strong className="text-white">{reportMeta.studentName || 'Student'}</strong>
          </div>
          <div>
            <span className="text-indigo-200">Roll No: </span>
            <strong className="text-white font-mono">{reportMeta.rollNumber || '—'}</strong>
          </div>
          <div>
            <span className="text-indigo-200">Submitted To: </span>
            <strong className="text-white">{reportMeta.instructorName || 'Instructor'}</strong>
          </div>
        </div>
      </div>

      {/* Report Body (13 Required Sections) */}
      <article className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8 text-sm text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h3 className="text-base font-bold text-[#1e3a8a]">1. Project Introduction</h3>
          <p>
            Long-term financial security after active employment requires systematic capital accumulation
            and disciplined post-retirement drawdown planning. This digital artifact bridges mathematical
            theorems from <strong>Bartle &amp; Sherbert’s <em>Introduction to Real Analysis</em> (4th Edition)</strong>{' '}
            with practical financial engineering. By formulating retirement accumulation as a monotone
            sequence (Chapter 3, Section 3.3), monthly deposits as a finite geometric series (Section
            3.7), compounding frequency as Euler’s limit (Example 3.3.6), and inflation-adjusted wealth as
            competing exponential trajectories, the application demonstrates how Real Analysis directly
            solves real-world pension planning.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-[#1e3a8a]">2. Problem Statement</h3>
          <p>
            Individuals often underestimate two compounding forces: (1) the opportunity cost of delayed
            investing due to exponential time dependence, and (2) the silent erosion of purchasing power
            caused by sustained inflation. Without a mathematically transparent tool, savers cannot
            reliably determine how much corpus they will accumulate by retirement, what real standard of
            living that corpus buys, how long their pension fund will survive inflation-indexed
            withdrawals, or what monthly contribution closes a funding shortfall.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-[#1e3a8a]">3. Objectives</h3>
          <ul className="list-disc list-inside space-y-1">
            <li>
              Design an interactive retirement and pension planning calculator incorporating age, savings,
              contributions, expected returns, inflation, living expenses, and lifespan.
            </li>
            <li>
              Implement exact compound accumulation, inflation discounting, growing-annuity pension
              sustainability, and monthly savings gap solvers, including zero-interest edge cases.
            </li>
            <li>
              Prove and visualize Real Analysis theorems from Bartle &amp; Sherbert (4th Ed.)—monotone
              sequences, geometric series, Euler’s limit <MathFormula tex="e^r" />, and exponential
              growth—using live user-configurable parameters.
            </li>
            <li>
              Evaluate three benchmark career profiles (Early, Mid, and Late Career) in PKR to interpret
              compounding horizon effects empirically.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-[#1e3a8a]">4. Practical Applications</h3>
          <p>
            The model serves individual savers calibrating monthly pension contributions, university
            mathematics students studying applied sequences and series from Bartle (4th Ed.), financial
            educators illustrating the Fisher real return equation, and HR/benefit planners demonstrating
            early-enrollment compounding advantages.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-[#1e3a8a]">5. Mathematical Model</h3>
          <p>
            The planning lifecycle is partitioned into an <em>accumulation phase</em> over{' '}
            <MathFormula tex="n = 12(\text{Retirement Age} - \text{Current Age})" /> months, and a{' '}
            <em>distribution (pension) phase</em> over{' '}
            <MathFormula tex="m = 12(\text{Lifespan} - \text{Retirement Age})" /> months. Annual nominal
            rates <MathFormula tex="r" /> (pre-retirement return), <MathFormula tex="\pi" /> (inflation),
            and <MathFormula tex="r_{\text{post}}" /> (post-retirement return) are converted to effective
            monthly rates via <MathFormula tex="i = (1+r)^{1/12}-1" />,{' '}
            <MathFormula tex="\pi_m = (1+\pi)^{1/12}-1" />, and{' '}
            <MathFormula tex="i_{\text{post}} = (1+r_{\text{post}})^{1/12}-1" />.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-[#1e3a8a]">
            6. Real Analysis Concepts (Bartle &amp; Sherbert, 4th Edition, Ch. 2 – Sec 4.1)
          </h3>
          <ul className="list-disc list-inside space-y-1.5">
            <li>
              <strong>Chapter 2 (Order, Completeness &amp; Archimedean Property):</strong> Bernoulli’s
              Inequality <MathFormula tex="(1+i)^n \ge 1 + ni" /> proves compound growth exceeds simple
              interest; the Completeness Axiom guarantees <MathFormula tex="\sup\{(1+r/m)^m\} = e^r" />;
              and the Archimedean Property guarantees any finite corpus goal is reachable in finite
              months <MathFormula tex="n" />.
            </li>
            <li>
              <strong>Chapter 3 (Monotone Sequences, Sec 3.1, 3.3 &amp; 3.6):</strong> Monthly wealth{' '}
              <MathFormula tex="(x_n)_{n=0}^N" /> satisfies <MathFormula tex="x_n - x_{n-1} = i\,x_{n-1} + PMT > 0" />,
              making it strictly monotone increasing and properly divergent to{' '}
              <MathFormula tex="+\infty" /> as <MathFormula tex="n\to\infty" />.
            </li>
            <li>
              <strong>Chapter 3 (Euler’s Limit &amp; Geometric Series, Ex 3.3.6 &amp; Sec 3.7):</strong>{' '}
              <MathFormula tex="(1 + r/m)^m \to e^r" /> by Theorem 3.3.2; deposits form the partial sum{' '}
              <MathFormula tex="s_n = \sum_{k=0}^{n-1} PMT(1+i)^k" />; discounted pension payouts form a
              geometric series converging infinitely iff <MathFormula tex="|q| < 1" />.
            </li>
            <li>
              <strong>Chapter 4 (Limits of Functions, Section 4.1 &amp; Theorem 4.1.8):</strong>{' '}
              At cluster point <MathFormula tex="i = 0" />, <MathFormula tex="\lim_{i\to 0^+} PMT\frac{(1+i)^n-1}{i} = n\cdot PMT" />{' '}
              justifies our zero-interest continuity branch.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h3 className="text-base font-bold text-[#1e3a8a]">
            7. Mathematical Equations and Derivations
          </h3>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 overflow-x-auto">
            <div>
              <div className="text-xs font-semibold text-slate-600 mb-1">
                (a) Accumulation Recurrence &amp; Closed-Form Future Value (Bartle Sec 3.1 &amp; 3.7):
              </div>
              <MathFormula
                tex="x_n = (1+i)x_{n-1} + PMT \implies x_n = PV(1+i)^n + PMT\sum_{k=0}^{n-1}(1+i)^k = PV(1+i)^n + PMT\,\frac{(1+i)^n - 1}{i}"
                displayMode
              />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-600 mb-1">
                (b) Zero-Interest Limiting Case (<MathFormula tex="i \to 0" />) &amp; Euler Limit (Example 3.3.6):
              </div>
              <MathFormula
                tex="\lim_{i \to 0}\left[PV(1+i)^n + PMT\frac{(1+i)^n - 1}{i}\right] = PV + n\cdot PMT, \qquad \lim_{m\to\infty}\left(1 + \frac{r}{m}\right)^m = e^r"
                displayMode
              />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-600 mb-1">
                (c) Inflation Adjustment &amp; Fisher Real Return:
              </div>
              <MathFormula
                tex="W_0 = E_0(1+\pi)^t, \qquad \text{Real Corpus} = \frac{x_n}{(1+\pi)^t}, \qquad r_{\text{real}} = \frac{1+r}{1+\pi}-1"
                displayMode
              />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-600 mb-1">
                (d) Required Corpus (Growing Annuity) &amp; Optimal Monthly Contribution:
              </div>
              <MathFormula
                tex="PV_{\text{req}} = \sum_{k=1}^{m}\frac{W_0(1+\pi_m)^{k-1}}{(1+i_{\text{post}})^k} = W_0\frac{1 - \left(\frac{1+\pi_m}{1+i_{\text{post}}}\right)^m}{i_{\text{post}}-\pi_m}, \qquad PMT^* = \frac{\max\big(0,\, PV_{\text{req}} - PV(1+i)^n\big)}{\frac{(1+i)^n-1}{i}}"
                displayMode
              />
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-[#1e3a8a]">8. Technology Stack</h3>
          <p>
            Built as a modular client-side analytical web application using <strong>TypeScript</strong>{' '}
            for deterministic, reproducible numerical computation, <strong>React 19</strong> for reactive
            state synchronization, <strong>Tailwind CSS</strong> for responsive dashboard layout,{' '}
            <strong>KaTeX</strong> for mathematical typesetting, interactive <strong>SVG</strong>{' '}
            charting engines, and a standalone <strong>HTML5 Exporter</strong>.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-[#1e3a8a]">9. Application Modules</h3>
          <ol className="list-decimal list-inside space-y-1">
            <li>
              <strong>Module 1 – Personal Retirement Profile:</strong> Validated interactive inputs and
              multi-currency selector (PKR default).
            </li>
            <li>
              <strong>Module 2 – Retirement Savings Calculator:</strong> Computes horizon, monthly
              contributions, principal, investment growth, nominal FV, real purchasing power, target
              corpus, and surplus/shortfall.
            </li>
            <li>
              <strong>Module 3 – Inflation Impact Analyzer:</strong> Tracks exponential expense inflation
              and currency purchasing power decay.
            </li>
            <li>
              <strong>Module 4 – Pension &amp; Retirement Income Simulator:</strong> Simulates month-by-month
              post-retirement balances under inflation-indexed withdrawals.
            </li>
            <li>
              <strong>Module 5 – Monthly Savings Recommendation:</strong> Solves for optimal monthly
              contribution <MathFormula tex="PMT^*" /> to bridge any funding gap.
            </li>
            <li>
              <strong>Module 6 – Mathematical Visualization Dashboard &amp; Bartle Real Analysis Core:</strong>{' '}
              Six interactive financial charts plus color-coded Bartle &amp; Sherbert (4th Ed.) proofs
              and presentation guides.
            </li>
          </ol>
        </section>

        <section className="space-y-3">
          <h3 className="text-base font-bold text-[#1e3a8a]">10. Three Testing Scenarios</h3>
          <p className="text-xs text-slate-500">
            Baseline assumptions: 10% pre-retirement return, 6% annual inflation, 8% post-retirement
            return, lifespan 80, and current monthly living expenses of {formatCurrency(50_000, currency)}.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse border border-slate-200">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="py-2 px-3">Scenario</th>
                  <th className="py-2 px-3 text-right">Age (n)</th>
                  <th className="py-2 px-3 text-right">Initial PV</th>
                  <th className="py-2 px-3 text-right">Monthly PMT</th>
                  <th className="py-2 px-3 text-right">Total Contributed</th>
                  <th className="py-2 px-3 text-right">Projected Corpus</th>
                  <th className="py-2 px-3 text-right">Real Value (Today)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                {scenarioResults.map(({ id, title, profile: p, res }) => (
                  <tr key={id}>
                    <td className="py-2 px-3 font-sans font-semibold text-slate-900">{title}</td>
                    <td className="py-2 px-3 text-right">
                      {p.currentAge}→{p.retirementAge} ({res.totalMonths})
                    </td>
                    <td className="py-2 px-3 text-right">
                      {formatCurrency(p.currentSavings, currency)}
                    </td>
                    <td className="py-2 px-3 text-right">
                      {formatCurrency(p.monthlyContribution, currency)}
                    </td>
                    <td className="py-2 px-3 text-right">
                      {formatCurrency(res.totalPersonalContribution, currency)}
                    </td>
                    <td className="py-2 px-3 text-right font-semibold text-[#1e3a8a]">
                      {formatCurrency(res.estimatedRetirementSavings, currency)}
                    </td>
                    <td className="py-2 px-3 text-right text-teal-700">
                      {formatCurrency(res.purchasingPowerOfCorpus, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-[#1e3a8a]">11. Results and Interpretation</h3>
          <p>
            Comparing the three scenarios reveals the exponential dominance of <MathFormula tex="n" />{' '}
            over <MathFormula tex="PMT" />. In <strong>Scenario 1 (Early Career)</strong>, contributing{' '}
            {formatCurrency(scenarioResults[0].profile.monthlyContribution, currency)}/month over 35 years
            ({scenarioResults[0].res.totalMonths} periods) yields{' '}
            <strong>{formatCurrency(scenarioResults[0].res.estimatedRetirementSavings, currency)}</strong>{' '}
            ({scenarioResults[0].res.growthMultiple.toFixed(2)}× personal capital). In contrast,{' '}
            <strong>Scenario 3 (Late Career)</strong> contributes 4× more monthly (
            {formatCurrency(scenarioResults[2].profile.monthlyContribution, currency)}) and 10× more initial
            capital, yet accumulates only{' '}
            <strong>{formatCurrency(scenarioResults[2].res.estimatedRetirementSavings, currency)}</strong>{' '}
            over 10 years because <MathFormula tex="(1+i)^{120}" /> cannot match{' '}
            <MathFormula tex="(1+i)^{420}" />.
          </p>
        </section>

        <section className="space-y-2 border border-amber-200 bg-amber-50/50 rounded-xl p-5">
          <h3 className="text-base font-bold text-slate-900">
            12. Limitations, Assumptions &amp; Financial Disclaimer
          </h3>
          <ul className="list-disc list-inside space-y-1 text-slate-700">
            <li>
              <strong>Hypothetical Returns:</strong> Assumed annual investment returns are deterministic
              and hypothetical; actual market returns fluctuate and may be negative.
            </li>
            <li>
              <strong>Variable Inflation:</strong> Real-world inflation rates vary over multi-decade
              horizons and can diverge from constant <MathFormula tex="\pi" /> assumptions.
            </li>
            <li>
              <strong>Omitted Frictions:</strong> Capital gains taxes, fund management fees, and
              unexpected shocks are excluded.
            </li>
            <li>
              <strong>Educational Purpose Only:</strong> This application is an academic mathematical
              artifact for {reportMeta.courseTitle}. It does not constitute professional financial advice
              or represent any official government pension scheme.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-[#1e3a8a]">13. Conclusion</h3>
          <p>
            This project demonstrates that Real Analysis theorems from Bartle &amp; Sherbert (4th
            Edition)—monotone sequences, geometric series, Euler’s limit, and exponential growth—are not
            abstract formalities; they form the exact quantitative foundation for lifelong retirement
            and pension planning.
          </p>
        </section>
      </article>
    </div>
  );
};
