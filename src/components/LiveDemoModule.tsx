import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Link2,
  Play,
  Pause,
  Presentation,
  RotateCcw,
} from 'lucide-react';
import {
  calculateRetirementPlan,
  computeRealAnalysisInsights,
  REALISTIC_SCENARIOS,
  RetirementCalculationResult,
  RetirementProfile,
} from '../math/retirementEngine';
import { CurrencyCode, formatCompactCurrency, formatCurrency, formatPercent } from '../utils/formatters';
import { ReportMetadata } from '../utils/htmlExporter';
import { downloadPresentationHtml } from '../utils/presentationExporter';
import { MathFormula } from './MathFormula';

interface LiveDemoModuleProps {
  profile: RetirementProfile;
  onProfileChange: (p: RetirementProfile) => void;
  result: RetirementCalculationResult;
  currency: CurrencyCode;
  reportMeta: ReportMetadata;
}

export const SHARED_LIVE_APP_URL =
  'https://ais-pre-2xh2l23nwhqbftpdrvuky5-598218777770.asia-southeast1.run.app';

export function buildShareableUrl(
  profile: RetirementProfile,
  currency: CurrencyCode,
  meta: ReportMetadata
): string {
  const base =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : SHARED_LIVE_APP_URL;

  const params = new URLSearchParams({
    age: String(profile.currentAge),
    ret: String(profile.retirementAge),
    life: String(profile.expectedLifespan),
    pv: String(profile.currentSavings),
    pmt: String(profile.monthlyContribution),
    r: String(profile.annualReturnRate),
    inf: String(profile.annualInflationRate),
    exp: String(profile.currentMonthlyExpenses),
    post: String(profile.postRetirementReturnRate),
    cur: currency,
    name: meta.studentName,
    roll: meta.rollNumber,
    sir: meta.instructorName,
  });

  return `${base}/?${params.toString()}`;
}

export const LiveDemoModule: React.FC<LiveDemoModuleProps> = ({
  profile,
  onProfileChange,
  result,
  currency,
  reportMeta,
}) => {
  const [step, setStep] = useState(0);
  const [copiedBase, setCopiedBase] = useState(false);
  const [copiedCustom, setCopiedCustom] = useState(false);

  // Interactive month stepper for Step 2 (Bartle Sequence live animation)
  const [simMonth, setSimMonth] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const insights = useMemo(() => computeRealAnalysisInsights(profile), [profile]);
  const customShareUrl = useMemo(
    () => buildShareableUrl(profile, currency, reportMeta),
    [profile, currency, reportMeta]
  );

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSimMonth((prev) => {
        if (prev >= result.totalMonths) {
          setIsPlaying(false);
          return result.totalMonths;
        }
        const jump = Math.max(1, Math.ceil(result.totalMonths / 35));
        return Math.min(result.totalMonths, prev + jump);
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [isPlaying, result.totalMonths]);

  const evalSequenceAt = (n: number) => {
    const i = result.effectiveMonthlyReturn;
    const pv = profile.currentSavings;
    const pmt = profile.monthlyContribution;
    if (i === 0) return pv + pmt * n;
    return pv * Math.pow(1 + i, n) + pmt * ((Math.pow(1 + i, n) - 1) / i);
  };

  const currentSimBalance = evalSequenceAt(simMonth);
  const prevSimBalance = simMonth > 0 ? evalSequenceAt(simMonth - 1) : 0;
  const currentStepIncrease = simMonth > 0 ? currentSimBalance - prevSimBalance : 0;

  const copyText = async (text: string, which: 'base' | 'custom') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'base') {
        setCopiedBase(true);
        setTimeout(() => setCopiedBase(false), 2000);
      } else {
        setCopiedCustom(true);
        setTimeout(() => setCopiedCustom(false), 2000);
      }
    } catch {
      // Fallback ignored if clipboard permission blocked
    }
  };

  const slides = [
    {
      title: 'Step 1: Live Profile & Financial Problem',
      badge: 'Introduction',
    },
    {
      title: 'Step 2: Bartle Sec 3.1 & 3.3 Sequence Simulator',
      badge: 'Monotone Sequence',
    },
    {
      title: 'Step 3: Bartle Sec 3.7 Geometric Series & Scenarios',
      badge: 'Series & Time',
    },
    {
      title: 'Step 4: Bartle Ex 3.3.6 Euler Limit (1 + r/m)^m → e^r',
      badge: 'Limits',
    },
    {
      title: 'Step 5: Inflation, Pension Duration & Recommendation',
      badge: 'Conclusion',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Live App Link & Shareable Digital Artifact URL Card */}
      <div className="bg-gradient-to-br from-[#172554] via-[#1e3a8a] to-[#0f766e] text-white rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-teal-200">
              <Link2 className="w-4 h-4" />
              <span>Live Digital Artifact Link &amp; Interactive Class Presentation Mode</span>
            </div>
            <h2 className="text-xl font-bold mt-1">
              Live Demo &amp; Permanent Shareable Links
            </h2>
            <p className="text-xs text-indigo-100 mt-1 max-w-2xl leading-relaxed">
              Open this digital artifact live anytime using the permanent link below, copy
              your personalized link, or download the 12-slide presentation deck to present in front
              of {reportMeta.instructorName || 'Dr Asif Sahb'}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadPresentationHtml(profile, result, currency, reportMeta)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-teal-400 hover:bg-teal-300 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Presentation className="w-4 h-4" />
            Download Presentation Slides (12 Slides)
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Permanent Live URL */}
          <div className="bg-white/10 border border-white/20 rounded-xl p-4 space-y-2.5">
            <div className="text-xs font-semibold text-teal-200">
              1. Permanent Live Digital Artifact Link
            </div>
            <div className="font-mono text-xs bg-slate-950/40 border border-white/15 rounded-lg px-3 py-2 text-slate-100 truncate">
              {SHARED_LIVE_APP_URL}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => copyText(SHARED_LIVE_APP_URL, 'base')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white text-[#172554] hover:bg-teal-50 rounded-lg transition-colors whitespace-nowrap"
              >
                {copiedBase ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedBase ? 'Copied Link' : 'Copy Live Link'}
              </button>
              <a
                href={SHARED_LIVE_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Live Artifact
              </a>
            </div>
          </div>

          {/* Personalized State Link */}
          <div className="bg-white/10 border border-white/20 rounded-xl p-4 space-y-2.5">
            <div className="text-xs font-semibold text-teal-200">
              2. Personalized State Link (Includes {reportMeta.studentName || 'Your Name'} &amp; Active Inputs)
            </div>
            <div className="font-mono text-xs bg-slate-950/40 border border-white/15 rounded-lg px-3 py-2 text-slate-100 truncate">
              {customShareUrl}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => copyText(customShareUrl, 'custom')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white text-[#172554] hover:bg-teal-50 rounded-lg transition-colors whitespace-nowrap"
              >
                {copiedCustom ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedCustom ? 'Copied Custom URL' : 'Copy Personalized Link'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive 5-Step Presentation Walkthrough */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="text-xs font-semibold text-teal-700">
              Live Classroom Presentation Mode · {reportMeta.studentName} ({reportMeta.groupName})
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              {slides[step].title}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <span className="text-xs font-mono font-semibold text-slate-600 px-2 tabular-nums">
              {step + 1} / {slides.length}
            </span>
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(slides.length - 1, s + 1))}
              disabled={step === slides.length - 1}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#1e3a8a] text-white hover:bg-[#172554] disabled:opacity-40 whitespace-nowrap"
            >
              Next Step
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Slide Tabs */}
        <div className="flex flex-wrap gap-2">
          {slides.map((sl, idx) => (
            <button
              key={sl.title}
              type="button"
              onClick={() => setStep(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                step === idx
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {idx + 1}. {sl.badge}
            </button>
          ))}
        </div>

        {/* Step 1 Content */}
        {step === 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            <div className="space-y-4">
              <p className="text-sm text-slate-700 leading-relaxed">
                Welcome {reportMeta.instructorName || 'Sir'}! In this live demonstration, we show how{' '}
                <strong>Real Analysis (Bartle &amp; Sherbert, 4th Edition)</strong> answers a real-life
                question: <em>“If I start saving today, how much money will I have at retirement, and
                will it beat inflation?”</em>
              </p>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="text-xs font-semibold text-slate-800">
                  Test Live Controls During Demo:
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Monthly Contribution (PMT):</span>
                    <span className="font-mono font-bold text-[#1e3a8a]">
                      {formatCurrency(profile.monthlyContribution, currency)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100_000}
                    step={2_500}
                    value={Math.min(100_000, profile.monthlyContribution)}
                    onChange={(e) =>
                      onProfileChange({ ...profile, monthlyContribution: Number(e.target.value) })
                    }
                    className="navy-slider"
                  />
                  <div className="flex justify-between pt-2">
                    <span className="text-slate-600">Expected Annual Return (r):</span>
                    <span className="font-mono font-bold text-teal-700">
                      {profile.annualReturnRate}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={0.5}
                    value={Math.min(20, profile.annualReturnRate)}
                    onChange={(e) =>
                      onProfileChange({ ...profile, annualReturnRate: Number(e.target.value) })
                    }
                    className="navy-slider"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-[#1e3a8a] text-white">
                <div className="text-teal-200">Estimated Final Corpus</div>
                <div className="text-xl font-bold font-mono mt-1 tabular-nums">
                  {formatCompactCurrency(result.estimatedRetirementSavings, currency)}
                </div>
                <div className="text-indigo-200 mt-1">{result.totalMonths} monthly periods</div>
              </div>
              <div className="p-4 rounded-xl bg-teal-50 border border-teal-200">
                <div className="text-teal-800">Real Purchasing Power</div>
                <div className="text-xl font-bold font-mono text-teal-950 mt-1 tabular-nums">
                  {formatCompactCurrency(result.purchasingPowerOfCorpus, currency)}
                </div>
                <div className="text-teal-700 mt-1">Adjusted for {profile.annualInflationRate}% inflation</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500">Total Personally Saved</div>
                <div className="text-lg font-bold font-mono text-slate-900 mt-1 tabular-nums">
                  {formatCompactCurrency(result.totalPersonalContribution, currency)}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500">Compound Interest Profit</div>
                <div className="text-lg font-bold font-mono text-teal-700 mt-1 tabular-nums">
                  {formatCompactCurrency(result.investmentGrowth, currency)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2 Content: Animated Monotone Sequence */}
        {step === 1 && (
          <div className="space-y-4 pt-2">
            <p className="text-sm text-slate-700">
              Press <strong>Play Sequence</strong> to watch Bartle’s monotone sequence{' '}
              <MathFormula tex="x_n = (1+i)x_{n-1} + PMT" /> grow month by month from{' '}
              <MathFormula tex="n = 0" /> to <MathFormula tex={`n = ${result.totalMonths}`} />.
            </p>

            <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  if (simMonth >= result.totalMonths) setSimMonth(0);
                  setIsPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white rounded-lg"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause' : 'Play Sequence'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setSimMonth(0);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset n=0
              </button>
              <div className="flex-1 min-w-[200px]">
                <input
                  type="range"
                  min={0}
                  max={result.totalMonths}
                  step={1}
                  value={simMonth}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setSimMonth(Number(e.target.value));
                  }}
                  className="navy-slider"
                />
              </div>
              <span className="font-mono text-xs font-bold text-[#1e3a8a] tabular-nums">
                n = {simMonth} / {result.totalMonths} (Age {(profile.currentAge + simMonth / 12).toFixed(1)})
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[#1e3a8a] text-white">
                <div className="text-teal-200">Current Term x({simMonth})</div>
                <div className="text-xl font-bold font-mono mt-1 tabular-nums">
                  {formatCurrency(currentSimBalance, currency)}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-teal-50 border border-teal-200">
                <div className="text-teal-800">Step Difference Δxₙ = xₙ − xₙ₋₁</div>
                <div className="text-xl font-bold font-mono text-teal-950 mt-1 tabular-nums">
                  +{formatCurrency(currentStepIncrease, currency)}
                </div>
                <div className="text-teal-700 mt-0.5">Always &gt; 0 (Monotone Increasing)</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500">Effective Monthly Rate i</div>
                <div className="text-xl font-bold font-mono text-slate-900 mt-1 tabular-nums">
                  {formatPercent(result.effectiveMonthlyReturn * 100, 4)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3 Content */}
        {step === 2 && (
          <div className="space-y-4 pt-2">
            <p className="text-sm text-slate-700">
              In Bartle Sec 3.7, summing <MathFormula tex="n" /> deposits gives the geometric series{' '}
              <MathFormula tex="s_n = PMT \frac{(1+i)^n - 1}{i}" />. Compare how starting age{' '}
              <MathFormula tex="n" /> beats higher monthly deposits:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {REALISTIC_SCENARIOS.map((sc) => {
                const r = calculateRetirementPlan(sc.profile);
                return (
                  <div key={sc.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 text-xs space-y-2">
                    <div className="font-bold text-sm text-[#1e3a8a]">{sc.title}</div>
                    <div className="text-slate-500">
                      Age {sc.profile.currentAge}→{sc.profile.retirementAge} ({r.totalMonths} months) ·{' '}
                      {formatCurrency(sc.profile.monthlyContribution, currency)}/mo
                    </div>
                    <div className="pt-2 border-t border-slate-200 flex justify-between">
                      <span>Final Corpus:</span>
                      <strong className="font-mono text-slate-900">
                        {formatCurrency(r.estimatedRetirementSavings, currency)}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Growth Multiple:</span>
                      <strong className="font-mono text-teal-700">{r.growthMultiple.toFixed(2)}×</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 4 Content */}
        {step === 3 && (
          <div className="space-y-4 pt-2">
            <p className="text-sm text-slate-700">
              By Bartle’s <strong>Monotone Convergence Theorem (Theorem 3.3.2 &amp; Example 3.3.6)</strong>,
              increasing compounding frequency <MathFormula tex="m" /> approaches the finite ceiling{' '}
              <MathFormula tex={`e^{r} = ${insights.continuousAnnualFactor.toFixed(6)}`} />:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
              {insights.limitComparison
                .filter((row) => [1, 12, 365, 525600].includes(row.m))
                .map((row) => (
                  <div key={row.m} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-sans font-semibold text-slate-600">{row.label}</div>
                    <div className="text-base font-bold text-[#1e3a8a] mt-1">
                      {row.annualFactor.toFixed(6)}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      err: {row.absoluteErrorFromExp.toExponential(2)}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Step 5 Content */}
        {step === 4 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-sm text-slate-900">Inflation &amp; Pension Sustainability</div>
              <p className="text-slate-600 leading-relaxed">
                At {profile.annualInflationRate}% inflation, monthly living costs of{' '}
                {formatCurrency(profile.currentMonthlyExpenses, currency)} grow to{' '}
                <strong>{formatCurrency(result.estimatedMonthlyExpenseAtRetirement, currency)}</strong> at
                age {profile.retirementAge}. Your corpus sustains retirement for{' '}
                <strong>
                  {result.sustainsBeyondHorizon
                    ? '60+ years (Perpetual)'
                    : `${result.estimatedSustainabilityYears.toFixed(1)} years`}
                </strong>
                .
              </p>
            </div>
            <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 space-y-2">
              <div className="font-bold text-sm text-teal-950">Recommended Action</div>
              <p className="text-teal-900 leading-relaxed">
                Target Required Corpus:{' '}
                <strong className="font-mono">
                  {formatCurrency(result.requiredRetirementCorpus, currency)}
                </strong>
                . Suggested Monthly Contribution:{' '}
                <strong className="font-mono">
                  {formatCurrency(result.suggestedMonthlyContribution, currency)}/mo
                </strong>
                .
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
