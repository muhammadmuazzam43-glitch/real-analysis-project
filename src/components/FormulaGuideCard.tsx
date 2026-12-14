import React, { useState } from 'react';
import { BookOpen, Calculator, Lightbulb } from 'lucide-react';
import { RetirementCalculationResult, RetirementProfile } from '../math/retirementEngine';
import { CurrencyCode, formatCompactCurrency, formatCurrency, formatPercent } from '../utils/formatters';
import { MathFormula } from './MathFormula';

interface FormulaGuideCardProps {
  profile: RetirementProfile;
  result: RetirementCalculationResult;
  currency: CurrencyCode;
}

interface RealLifeAppCard {
  id: string;
  title: string;
  mathTopic: string;
  imageSrc: string;
  imageAlt: string;
  everydayIdea: string;
  realAnalysisLink: string;
  liveExample: string;
}

export const RealLifeApplicationsSection: React.FC<FormulaGuideCardProps> = ({
  profile,
  result,
  currency,
}) => {
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const markError = (id: string) => {
    setImgErrors((prev) => ({ ...prev, [id]: true }));
  };

  const monthlyToday = profile.currentMonthlyExpenses;
  const monthlyAtRetirement = result.estimatedMonthlyExpenseAtRetirement;

  const cards: RealLifeAppCard[] = [
    {
      id: 'snowball',
      title: '1. The Early-Start Snowball Effect',
      mathTopic: 'Bartle Ch. 2 & Sec 3.3 · Monotone Sequences & Exponential Exponent',
      imageSrc: '/src/assets/images/app_early_compound_snowball_1797263992311.jpg',
      imageAlt: 'Hourglass beside ascending sapphire compound growth steps',
      everydayIdea:
        'Imagine rolling a small snowball down a long snowy hill versus a giant snowball down a short hill. Starting early gives every rupee more months to multiply on top of earlier profits.',
      realAnalysisLink:
        'Each month’s balance x_n = (1+i)x_{n-1} + PMT forms a strictly increasing sequence. Because n sits in the exponent of (1+i)^n, doubling the time n multiplies final wealth far faster than doubling monthly savings.',
      liveExample: `In your profile, saving ${formatCurrency(profile.monthlyContribution, currency)}/mo over ${result.totalMonths} months grows your personal deposits of ${formatCompactCurrency(result.totalPersonalContribution, currency)} into ${formatCompactCurrency(result.estimatedRetirementSavings, currency)} (${result.growthMultiple.toFixed(2)}× multiple).`,
    },
    {
      id: 'inflation',
      title: '2. The Grocery Basket & Purchasing Power Test',
      mathTopic: 'Bartle Sec 3.7 & Geometric Decay · Real Value vs. Nominal Cash',
      imageSrc: '/src/assets/images/app_inflation_purchasing_power_1797263993449.jpg',
      imageAlt: 'Brass balance scale weighing paper currency against a fresh grocery basket',
      everydayIdea:
        'If a monthly grocery basket costs 50,000 PKR today, the exact same food will carry a much higher price tag 25 years from now. Money sitting idle in cash loses buying power every single year.',
      realAnalysisLink:
        'Future cost grows exponentially as E(t) = E₀(1 + π)^t, while real purchasing power decays geometrically by multiplying savings by (1 + π)^(-t) → 0 as t → ∞.',
      liveExample: `At ${profile.annualInflationRate}% annual inflation for ${result.remainingYears} years, your ${formatCurrency(monthlyToday, currency)}/mo household budget will cost ${formatCurrency(monthlyAtRetirement, currency)}/mo at age ${profile.retirementAge}.`,
    },
    {
      id: 'reservoir',
      title: '3. The Retirement Water Tank (Inflow vs. Outflow)',
      mathTopic: 'Bartle Sec 3.5 & 3.7 · Cauchy Partial Sums & Ratio Test',
      imageSrc: '/src/assets/images/app_pension_reservoir_1797263992588.jpg',
      imageAlt: 'Isometric sapphire pension fund reservoir tank with inflow pipe and brass valve',
      everydayIdea:
        'Think of your pension fund as a water tank during retirement: investment profit flows into the top pipe, while your inflation-adjusted monthly expenses drain out through the bottom tap.',
      realAnalysisLink:
        'The sustainability ratio q = (1 + π_m)/(1 + i_post) governs the Ratio Test: when q < 1 (returns beat inflation), the tank lasts far longer; when q ≥ 1, withdrawals outpace growth until depletion.',
      liveExample: `With ${profile.postRetirementReturnRate}% post-retirement return vs ${profile.annualInflationRate}% inflation, your projected savings last ${result.sustainsBeyondHorizon ? 'beyond 60+ years' : `${result.estimatedSustainabilityYears.toFixed(1)} years`} against your ${result.retirementDurationYears}-year target.`,
    },
  ];

  return (
    <section aria-label="Easy Real-Life Ideas and Applications" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-teal-600" />
            Easy Real-Life Ideas &amp; Practical Applications
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Everyday examples showing how Bartle &amp; Sherbert&apos;s Real Analysis (Ch. 2 – Sec 4.1) solves real family financial decisions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {cards.map((card) => (
          <article
            key={card.id}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
          >
            <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden border-b border-slate-200">
              {!imgErrors[card.id] ? (
                <img
                  src={card.imageSrc}
                  alt={card.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => markError(card.id)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#172554] to-[#0f766e] text-white p-6 text-center">
                  <BookOpen className="w-8 h-8 text-teal-200 mb-2" />
                  <div className="text-sm font-semibold">{card.title}</div>
                </div>
              )}
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div className="space-y-2.5">
                <div className="text-[11px] font-semibold text-teal-700">{card.mathTopic}</div>
                <h3 className="text-base font-bold text-slate-900 leading-snug">{card.title}</h3>
                <p className="text-xs text-slate-700 leading-relaxed">
                  <strong className="text-slate-900">Real-Life Idea:</strong> {card.everydayIdea}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong className="text-[#1e3a8a]">Real Analysis Link:</strong> {card.realAnalysisLink}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11.5px] text-slate-800 leading-relaxed">
                <strong className="text-teal-800">Your Live Numbers: </strong>
                {card.liveExample}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export const FormulaGuideCard: React.FC<FormulaGuideCardProps> = ({
  profile,
  result,
  currency,
}) => {
  const formulas = [
    {
      num: '01',
      title: 'Effective Monthly Compound Rate',
      tex: 'i = (1 + r)^{1/12} - 1',
      symbols: 'r = annual return rate as decimal · i = exact monthly growth rate',
      plainEnglish:
        'Why do we take the 12th root instead of simply dividing r by 12? Because monthly profit compounds on itself every month! Taking (1+r)^(1/12) ensures that multiplying by (1+i) twelve times equals exactly (1+r).',
      liveValue: `For r = ${profile.annualReturnRate}%, i = ${formatPercent(result.effectiveMonthlyReturn * 100, 4)} per month.`,
    },
    {
      num: '02',
      title: 'Future Value of Existing Savings (Lump Sum)',
      tex: 'FV_{PV} = PV \\cdot (1 + i)^n',
      symbols: 'PV = current savings today · n = total months until retirement',
      plainEnglish:
        'Every rupee you already have today gets multiplied by (1+i) once per month for n months straight. By Bernoulli’s Inequality (Bartle Ex 2.1.13), (1+i)^n is strictly larger than simple interest 1 + n·i.',
      liveValue: `${formatCurrency(profile.currentSavings, currency)} today grows to ${formatCurrency(result.existingSavingsFV, currency)} after ${result.totalMonths} months.`,
    },
    {
      num: '03',
      title: 'Geometric Series of Monthly Contributions',
      tex: 'FV_{PMT} = PMT \\cdot \\frac{(1+i)^n - 1}{i}, \\quad \\lim_{i \\to 0^+} FV_{PMT} = n \\cdot PMT',
      symbols: 'PMT = monthly deposit · i = monthly rate · n = number of deposits',
      plainEnglish:
        'Your first month’s deposit earns interest for n−1 months, the second for n−2 months, down to the last deposit. Adding them forms a finite Geometric Series (Bartle Sec 3.7). If interest i = 0%, Bartle Sec 4.1 functional limit smoothly replaces 0/0 with simple addition n × PMT.',
      liveValue: `${formatCurrency(profile.monthlyContribution, currency)}/mo builds ${formatCurrency(result.contributionsFV, currency)}; total corpus = ${formatCurrency(result.estimatedRetirementSavings, currency)}.`,
    },
    {
      num: '04',
      title: 'Inflation & Real Purchasing Power',
      tex: 'E(t) = E_0(1+\\pi)^t, \\quad P(t) = \\frac{FV}{(1+\\pi)^t}, \\quad r_{\\text{real}} = \\frac{1+r}{1+\\pi} - 1',
      symbols: 'E₀ = current monthly expenses · π = annual inflation · t = years to retirement',
      plainEnglish:
        'Inflation shrinks what one rupee can buy. E(t) shows how expensive your monthly bills become at retirement, while P(t) converts your huge future rupee balance back into today’s real buying power. The Fisher equation gives your true after-inflation return.',
      liveValue: `Future ${formatCompactCurrency(result.estimatedRetirementSavings, currency)} buys the same goods as ${formatCompactCurrency(result.purchasingPowerOfCorpus, currency)} today (Real return = ${result.realAnnualReturnPercent.toFixed(2)}%/yr).`,
    },
    {
      num: '05',
      title: 'Required Target Corpus (Growing Annuity) & Gap Plan',
      tex: 'PV_{\\text{req}} = \\sum_{k=1}^{m} \\frac{W_0(1+\\pi_m)^{k-1}}{(1+i_{\\text{post}})^k}, \\quad PMT^* = \\frac{(PV_{\\text{req}} - PV(1+i)^n) \\cdot i}{(1+i)^n - 1}',
      symbols: 'W₀ = monthly expense at retirement · m = retirement months · PMT* = recommended monthly saving',
      plainEnglish:
        'To retire safely for m months while expenses keep rising with inflation, we discount every future monthly bill back to retirement day. Subtracting what your current savings will grow into and dividing by the geometric series factor gives the exact monthly saving PMT* you need.',
      liveValue: `Target needed: ${formatCurrency(result.requiredRetirementCorpus, currency)} · Suggested monthly saving PMT*: ${formatCurrency(result.suggestedMonthlyContribution, currency)}/mo.`,
    },
    {
      num: '06',
      title: 'Euler’s Continuous Compounding Limit',
      tex: '\\lim_{m \\to \\infty} \\left(1 + \\frac{r}{m}\\right)^m = e^r',
      symbols: 'm = compounding frequency per year (1, 12, 365, …) · e ≈ 2.71828',
      plainEnglish:
        'Even if a bank compounds your profit daily, hourly, or every second, your annual growth never shoots to infinity! By Bartle’s Monotone Convergence Theorem (Thm 3.3.2 & Ex 3.3.6), this increasing sequence hits a finite natural ceiling equal to e^r.',
      liveValue: `At r = ${profile.annualReturnRate}%, annual factor converges cleanly to e^r = ${Math.exp(profile.annualReturnRate / 100).toFixed(6)}.`,
    },
  ];

  return (
    <section
      aria-label="Plain-Language Explanations of Formulas"
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#1e3a8a]" />
            Step-by-Step Guide: Every Formula Explained Simply
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Clear symbol meanings, plain-English intuition, and live numbers so anyone can explain every equation clearly during presentation.
          </p>
        </div>
        <div className="text-xs font-mono text-teal-800 font-semibold">
          Bartle &amp; Sherbert (4th Ed.) · Ch. 2 – Sec 4.1
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {formulas.map((f) => (
          <div
            key={f.num}
            className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-2.5 flex flex-col justify-between"
          >
            <div className="space-y-2.5">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-xs font-bold text-teal-700">{f.num}</span>
                <h3 className="text-sm font-bold text-slate-900">{f.title}</h3>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg px-3 py-2.5 overflow-x-auto">
                <MathFormula tex={f.tex} displayMode />
              </div>

              <div className="text-[11px] font-mono text-slate-500 leading-relaxed">
                {f.symbols}
              </div>

              <p className="text-xs text-slate-700 leading-relaxed">
                <strong className="text-slate-900">Why it works: </strong>
                {f.plainEnglish}
              </p>
            </div>

            <div className="bg-teal-50/80 border border-teal-200/80 rounded-lg px-3 py-2 text-[11.5px] text-teal-950 font-medium">
              <span className="font-mono font-bold text-teal-800">Active Value: </span>
              {f.liveValue}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
