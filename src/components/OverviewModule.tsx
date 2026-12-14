import React, { useState } from 'react';
import { BookOpen, Download, PlayCircle, Presentation } from 'lucide-react';
import {
  RetirementCalculationResult,
  RetirementProfile,
  ValidationIssue,
} from '../math/retirementEngine';
import {
  CurrencyCode,
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  formatPercent,
} from '../utils/formatters';
import { downloadStandaloneHtml, ReportMetadata } from '../utils/htmlExporter';
import { downloadPresentationHtml } from '../utils/presentationExporter';
import { ProfileForm } from './ProfileForm';
import { ContributionVsGrowthChart, InteractiveLineChart } from './Charts';
import { MathFormula } from './MathFormula';
import { Wealth3DVisual } from './Wealth3DVisual';
import { FormulaGuideCard, RealLifeApplicationsSection } from './FormulaGuideCard';

interface OverviewModuleProps {
  profile: RetirementProfile;
  onProfileChange: (p: RetirementProfile) => void;
  result: RetirementCalculationResult;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  errors: ValidationIssue[];
  reportMeta: ReportMetadata;
  onNavigateModule: (id: 'real-analysis' | 'live-demo' | 'report') => void;
}

export const OverviewModule: React.FC<OverviewModuleProps> = ({
  profile,
  onProfileChange,
  result,
  currency,
  onCurrencyChange,
  errors,
  reportMeta,
  onNavigateModule,
}) => {
  const [showFullSchedule, setShowFullSchedule] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const metrics = [
    {
      label: '1. Remaining Years to Retirement',
      value: `${result.remainingYears} years`,
      sub: `From age ${profile.currentAge} to ${profile.retirementAge}`,
    },
    {
      label: '2. Total Monthly Contributions',
      value: `${formatNumber(result.totalMonths)} months`,
      sub: `Effective monthly rate i = ${formatPercent(result.effectiveMonthlyReturn * 100, 4)}`,
    },
    {
      label: '3. Total Personally Contributed',
      value: formatCurrency(result.totalPersonalContribution, currency),
      sub: `Initial ${formatCompactCurrency(profile.currentSavings, currency)} + ${formatCompactCurrency(
        result.totalMonthlyContributionsPaid,
        currency
      )} monthly`,
    },
    {
      label: '4. Compound Investment Growth',
      value: formatCurrency(result.investmentGrowth, currency),
      sub: `${result.growthMultiple.toFixed(2)}× total capital multiple`,
      highlight: 'sky',
    },
    {
      label: '5. Estimated Retirement Savings',
      value: formatCurrency(result.estimatedRetirementSavings, currency),
      sub: `Existing FV ${formatCompactCurrency(result.existingSavingsFV, currency)} + Contrib FV ${formatCompactCurrency(
        result.contributionsFV,
        currency
      )}`,
      highlight: 'navy',
    },
    {
      label: '6. Inflation-Adjusted Purchasing Power',
      value: formatCurrency(result.purchasingPowerOfCorpus, currency),
      sub: `Real value in today's ${currency} at ${profile.annualInflationRate}% inflation`,
    },
    {
      label: '7. Estimated Retirement Fund Requirement',
      value: formatCurrency(result.requiredRetirementCorpus, currency),
      sub: `To sustain ${result.retirementDurationYears}-year retirement until age ${profile.expectedLifespan}`,
    },
    {
      label: '8. Projected Surplus / Shortfall',
      value: `${result.surplusOrShortfall >= 0 ? '+' : ''}${formatCurrency(
        result.surplusOrShortfall,
        currency
      )}`,
      sub: result.isSurplus
        ? 'FUNDED — Projected corpus meets or exceeds requirement'
        : 'SHORTFALL — Additional monthly savings recommended',
      status: result.isSurplus ? 'surplus' : 'shortfall',
    },
  ];

  const scheduleRows = showFullSchedule
    ? result.accumulationSchedule
    : result.accumulationSchedule.filter(
        (row, idx) =>
          idx === 0 ||
          row.yearIndex % 5 === 0 ||
          idx === result.accumulationSchedule.length - 1
      );

  return (
    <div className="space-y-6">
      {/* Executive Academic First-Impression Showcase with Editorial Visual */}
      <section className="bg-gradient-to-br from-[#172554] via-[#1e3a8a] to-[#0f766e] text-white rounded-2xl p-6 sm:p-7 border border-indigo-900/40">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="text-xs font-mono text-teal-200 tracking-wide">
              {reportMeta.courseTitle} · {reportMeta.groupName} · Digital Artifact
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Retirement &amp; Pension Planning Using Real Analysis
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed max-w-2xl">
              An interactive financial mathematical model grounded in{' '}
              <strong>Bartle &amp; Sherbert (4th Ed., Chapter 2 – Section 4.1)</strong>: turning
              abstract theorems—monotone sequences, geometric series, Euler’s limit, and functional
              limits—into easy-to-understand lifelong savings and pension planning.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-200">
              <span>
                Prepared by:{' '}
                <strong className="text-white">{reportMeta.studentName}</strong>{' '}
                <span className="font-mono text-teal-200">({reportMeta.rollNumber})</span>
              </span>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span>
                Submitted to:{' '}
                <strong className="text-white">{reportMeta.instructorName}</strong>
              </span>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigateModule('real-analysis')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-teal-400 hover:bg-teal-300 text-slate-950 rounded-lg transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Bartle Ch. 2–4.1 Proofs
              </button>
              <button
                type="button"
                onClick={() => onNavigateModule('live-demo')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white/15 hover:bg-white/25 text-white rounded-lg transition-colors whitespace-nowrap"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                Live Presentation Mode
              </button>
              <button
                type="button"
                onClick={() => downloadPresentationHtml(profile, result, currency, reportMeta)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white/15 hover:bg-white/25 text-white rounded-lg transition-colors whitespace-nowrap"
              >
                <Presentation className="w-3.5 h-3.5" />
                Download Slides
              </button>
              <button
                type="button"
                onClick={() => downloadStandaloneHtml(profile, result, currency, reportMeta)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white/15 hover:bg-white/25 text-white rounded-lg transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Download HTML Artifact
              </button>
            </div>
          </div>

          {/* Right Highlight Visual + Live Corpus Card */}
          <div className="lg:col-span-5 space-y-3">
            {!heroImgError && (
              <div className="aspect-[16/9] w-full rounded-xl overflow-hidden border border-white/20 bg-slate-900/30">
                <img
                  src="/src/assets/images/hero_real_analysis_wealth_1797263993653.jpg"
                  alt="Architectural visualization of ascending compound wealth steps and mathematical gridlines"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-3 bg-white/10 border border-white/15 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium text-teal-200">
                    Projected Corpus (Age {profile.retirementAge})
                  </div>
                  <div className="text-xl font-bold font-mono tabular-nums text-white">
                    {formatCurrency(result.estimatedRetirementSavings, currency)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-indigo-200">Real Value Today</div>
                  <div className="text-sm font-bold font-mono tabular-nums text-teal-200">
                    {formatCompactCurrency(result.purchasingPowerOfCorpus, currency)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 3D Wealth Staircase & Compounding Curve */}
      <Wealth3DVisual
        schedule={result.accumulationSchedule}
        requiredCorpus={result.requiredRetirementCorpus}
        currency={currency}
        isSurplus={result.isSurplus}
      />

      {/* Module 1: Profile Input Form */}
      <ProfileForm
        profile={profile}
        onChange={onProfileChange}
        currency={currency}
        onCurrencyChange={onCurrencyChange}
        errors={errors}
      />

      {/* Module 2: 8 Core Summary Metrics */}
      <section aria-label="Retirement Savings Calculator Outputs" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Retirement Savings Calculator Summary
            </h2>
            <p className="text-xs text-slate-500">
              All 8 core outputs computed dynamically using discrete monthly compounding{' '}
              <MathFormula tex="i = (1 + r)^{1/12} - 1" />.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-600 tabular-nums">
            <MathFormula tex={`FV = PV(1+i)^n + PMT\\frac{(1+i)^n - 1}{i}`} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {metrics.map((m) => {
            const isNavy = m.highlight === 'navy';
            const isSurplus = m.status === 'surplus';
            const isShortfall = m.status === 'shortfall';

            return (
              <div
                key={m.label}
                className={`rounded-xl p-4 border transition-colors ${
                  isNavy
                    ? 'bg-gradient-to-br from-[#172554] to-[#1e3a8a] border-[#1e3a8a] text-white'
                    : isSurplus
                      ? 'bg-emerald-50/70 border-emerald-200 text-slate-900'
                      : isShortfall
                        ? 'bg-amber-50/70 border-amber-200 text-slate-900'
                        : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <div
                  className={`text-xs font-medium ${
                    isNavy ? 'text-teal-200' : 'text-slate-500'
                  }`}
                >
                  {m.label}
                </div>
                <div
                  className={`mt-1.5 text-xl font-bold font-mono tabular-nums tracking-tight ${
                    isNavy
                      ? 'text-white'
                      : isSurplus
                        ? 'text-emerald-800'
                        : isShortfall
                          ? 'text-amber-900'
                          : m.highlight === 'sky'
                            ? 'text-teal-700'
                            : 'text-slate-900'
                  }`}
                >
                  {m.value}
                </div>
                <div
                  className={`mt-1.5 text-[11px] leading-snug ${
                    isNavy
                      ? 'text-slate-300'
                      : isSurplus
                        ? 'text-emerald-700 font-medium'
                        : isShortfall
                          ? 'text-amber-800 font-medium'
                          : 'text-slate-500'
                  }`}
                >
                  {m.sub}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Primary Charts Pair */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Accumulation Trajectory: Nominal vs. Real vs. Principal
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Compares compounding sequence <MathFormula tex="x_n" /> against personal capital and
              inflation-adjusted purchasing power.
            </p>
          </div>
          <InteractiveLineChart
            data={result.accumulationSchedule}
            xKey="age"
            xLabelFormatter={(age) => `Age ${age}`}
            yFormatter={(v) => formatCompactCurrency(v, currency)}
            tooltipValueFormatter={(v) => formatCurrency(v, currency)}
            xAxisTitle="Age (Years)"
            referenceLine={{
              value: result.requiredRetirementCorpus,
              label: 'Required Corpus',
              color: '#b45309',
            }}
            series={[
              {
                key: 'nominalBalance',
                label: 'Nominal Savings x(n)',
                color: '#1e3a8a',
                fill: true,
              },
              {
                key: 'realBalance',
                label: 'Purchasing Power (Today)',
                color: '#0d9488',
              },
              {
                key: 'totalContributions',
                label: 'Personal Contributions',
                color: '#64748b',
                dashed: true,
              },
            ]}
          />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Principal Contributions vs. Compound Growth
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Decomposes accumulated wealth into direct deposits versus exponential return{' '}
              <MathFormula tex="x_n - (PV + n \cdot PMT)" />.
            </p>
          </div>
          <ContributionVsGrowthChart
            schedule={result.accumulationSchedule}
            currency={currency}
          />
        </div>
      </div>

      {/* Easy Real-Life Ideas & Practical Applications (With Editorial Visuals) */}
      <RealLifeApplicationsSection
        profile={profile}
        result={result}
        currency={currency}
      />

      {/* Plain-Language Formula-by-Formula Explanation Guide */}
      <FormulaGuideCard
        profile={profile}
        result={result}
        currency={currency}
      />

      {/* Formula Verification & Accumulation Schedule Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Year-by-Year Accumulation Schedule
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Transparent numerical breakdown across {result.remainingYears} years (
              {result.totalMonths} monthly periods).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowFullSchedule((v) => !v)}
            className="px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg border border-teal-200 transition-colors whitespace-nowrap shrink-0"
          >
            {showFullSchedule
              ? 'Show 5-Year Milestones'
              : `Show All ${result.accumulationSchedule.length} Years`}
          </button>
        </div>

        <div className="overflow-x-auto mt-3">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-3">Year / Age</th>
                <th className="py-2.5 px-3 text-right">Month (n)</th>
                <th className="py-2.5 px-3 text-right">Personal Contributed</th>
                <th className="py-2.5 px-3 text-right">Investment Growth</th>
                <th className="py-2.5 px-3 text-right">Nominal Balance x(n)</th>
                <th className="py-2.5 px-3 text-right">Real Purchasing Power</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums font-mono">
              {scheduleRows.map((row) => (
                <tr key={row.yearIndex} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 font-sans font-medium text-slate-800">
                    Yr {row.yearIndex} <span className="text-slate-400">·</span> Age {row.age}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-600">{row.monthIndex}</td>
                  <td className="py-2.5 px-3 text-right text-slate-700">
                    {formatCurrency(row.totalContributions, currency)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-teal-700 font-medium">
                    {formatCurrency(row.investmentGrowth, currency)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-900 font-semibold">
                    {formatCurrency(row.nominalBalance, currency)}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-600">
                    {formatCurrency(row.realBalance, currency)}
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
