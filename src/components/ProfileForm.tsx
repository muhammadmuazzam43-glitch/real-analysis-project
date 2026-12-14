import React from 'react';
import { RotateCcw, AlertTriangle } from 'lucide-react';
import {
  DEFAULT_PROFILE,
  REALISTIC_SCENARIOS,
  RetirementProfile,
  ValidationIssue,
} from '../math/retirementEngine';
import { CurrencyCode, CURRENCIES } from '../utils/formatters';

interface ProfileFormProps {
  profile: RetirementProfile;
  onChange: (updated: RetirementProfile) => void;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  errors: ValidationIssue[];
  compact?: boolean;
}

interface FieldConfig {
  key: keyof RetirementProfile;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  sliderMax?: number;
  helper?: string;
}

export const ProfileForm: React.FC<ProfileFormProps> = ({
  profile,
  onChange,
  currency,
  onCurrencyChange,
  errors,
  compact = false,
}) => {
  const currSymbol = CURRENCIES[currency].symbol;

  const updateField = (key: keyof RetirementProfile, raw: string) => {
    const num = raw === '' ? 0 : Number(raw);
    onChange({
      ...profile,
      [key]: Number.isFinite(num) ? num : 0,
    });
  };

  const getFieldError = (key: keyof RetirementProfile) =>
    errors.find((e) => e.field === key)?.message;

  const fields: FieldConfig[] = [
    {
      key: 'currentAge',
      label: 'Current Age',
      unit: 'yrs',
      min: 18,
      max: 85,
      step: 1,
    },
    {
      key: 'retirementAge',
      label: 'Expected Retirement Age',
      unit: 'yrs',
      min: 25,
      max: 90,
      step: 1,
    },
    {
      key: 'expectedLifespan',
      label: 'Expected Lifespan',
      unit: 'yrs',
      min: 45,
      max: 110,
      step: 1,
    },
    {
      key: 'currentSavings',
      label: 'Current Savings (PV)',
      unit: currSymbol,
      min: 0,
      max: 50_000_000,
      sliderMax: 5_000_000,
      step: 10_000,
    },
    {
      key: 'monthlyContribution',
      label: 'Monthly Contribution (PMT)',
      unit: currSymbol,
      min: 0,
      max: 5_000_000,
      sliderMax: 200_000,
      step: 1_000,
    },
    {
      key: 'currentMonthlyExpenses',
      label: 'Current Monthly Expenses',
      unit: currSymbol,
      min: 0,
      max: 5_000_000,
      sliderMax: 300_000,
      step: 1_000,
    },
    {
      key: 'annualReturnRate',
      label: 'Expected Annual Return (r)',
      unit: '%',
      min: 0,
      max: 30,
      step: 0.5,
      helper: 'Set to 0% to inspect zero-interest linear accumulation.',
    },
    {
      key: 'annualInflationRate',
      label: 'Annual Inflation Rate (π)',
      unit: '%',
      min: 0,
      max: 25,
      step: 0.5,
    },
    {
      key: 'postRetirementReturnRate',
      label: 'Post-Retirement Return',
      unit: '%',
      min: 0,
      max: 25,
      step: 0.5,
      helper: 'Conservative portfolio return during pension withdrawal phase.',
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Personal Retirement Profile
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Adjust any parameter to recompute all projections, charts, and Real Analysis proofs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="currency-select" className="text-xs font-medium text-slate-600">
            Currency
          </label>
          <select
            id="currency-select"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            className="text-xs font-mono font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            {Object.values(CURRENCIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.name})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onChange(DEFAULT_PROFILE)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            title="Reset to default Early Career profile"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Quick Scenario Presets */}
      <div className="flex flex-wrap items-center gap-2 py-3 border-b border-slate-100">
        <span className="text-xs font-medium text-slate-500 mr-1">Load Test Scenario:</span>
        {REALISTIC_SCENARIOS.map((sc) => {
          const isMatch =
            profile.currentAge === sc.profile.currentAge &&
            profile.retirementAge === sc.profile.retirementAge &&
            profile.currentSavings === sc.profile.currentSavings &&
            profile.monthlyContribution === sc.profile.monthlyContribution;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => onChange(sc.profile)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                isMatch
                  ? 'bg-[#0a2540] text-white border-[#0a2540]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-sky-400 hover:text-sky-900'
              }`}
            >
              {sc.title}
            </button>
          );
        })}
      </div>

      {errors.length > 0 && (
        <div
          role="alert"
          className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-semibold">Input Validation Warning</div>
            <ul className="list-disc list-inside space-y-0.5">
              {errors.map((err, i) => (
                <li key={i}>{err.message}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div
        className={`mt-5 grid gap-x-6 gap-y-4 ${
          compact ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 md:grid-cols-3'
        }`}
      >
        {fields.map((f) => {
          const val = profile[f.key];
          const err = getFieldError(f.key);
          const sliderMax = f.sliderMax ?? f.max;

          return (
            <div key={f.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`field-${f.key}`}
                  className="text-xs font-medium text-slate-700"
                >
                  {f.label}
                </label>
                <span className="text-[11px] font-mono text-slate-400">{f.unit}</span>
              </div>

              <input
                id={`field-${f.key}`}
                type="number"
                min={f.min}
                max={f.max}
                step={f.step}
                value={Number.isFinite(val) ? val : 0}
                onChange={(e) => updateField(f.key, e.target.value)}
                className={`w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border bg-white focus:outline-none focus:ring-2 transition-shadow ${
                  err
                    ? 'border-red-400 focus:ring-red-200 text-red-900'
                    : 'border-slate-200 focus:ring-sky-200 focus:border-sky-500 text-slate-900'
                }`}
              />

              <input
                type="range"
                aria-label={`${f.label} slider`}
                min={f.min}
                max={sliderMax}
                step={f.step}
                value={Math.min(sliderMax, Math.max(f.min, val || 0))}
                onChange={(e) => updateField(f.key, e.target.value)}
                className="navy-slider"
              />

              {err ? (
                <p className="text-[11px] text-red-600">{err}</p>
              ) : f.helper ? (
                <p className="text-[11px] text-slate-500">{f.helper}</p>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};
