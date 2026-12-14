import React, { useState } from 'react';
import { CurrencyCode, formatCompactCurrency, formatCurrency, formatNumber } from '../utils/formatters';
import {
  AccumulationYearPoint,
  LimitComparisonRow,
  RetirementYearPoint,
} from '../math/retirementEngine';

interface ChartSeries {
  key: string;
  label: string;
  color: string;
  dashed?: boolean;
  fillArea?: boolean;
}

interface LineChartProps<T> {
  data: T[];
  xKey: keyof T;
  xLabelFormatter?: (val: number) => string;
  yFormatter: (val: number) => string;
  tooltipValueFormatter: (val: number) => string;
  series: {
    key: keyof T;
    label: string;
    color: string;
    dashed?: boolean;
    fill?: boolean;
  }[];
  referenceLine?: {
    value: number;
    label: string;
    color: string;
  };
  height?: number;
  xAxisTitle?: string;
}

export function InteractiveLineChart<T extends Record<string, any>>({
  data,
  xKey,
  xLabelFormatter = (v) => String(v),
  yFormatter,
  tooltipValueFormatter,
  series,
  referenceLine,
  height = 280,
  xAxisTitle,
}: LineChartProps<T>) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-sm text-slate-500 border border-slate-200 rounded-lg bg-slate-50">
        No data available for current parameters.
      </div>
    );
  }

  const width = 680;
  const padLeft = 78;
  const padRight = 24;
  const padTop = 20;
  const padBottom = xAxisTitle ? 46 : 32;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  let maxVal = 0;
  for (const row of data) {
    for (const s of series) {
      const v = Number(row[s.key]) || 0;
      if (v > maxVal) maxVal = v;
    }
  }
  if (referenceLine && referenceLine.value > maxVal) {
    maxVal = referenceLine.value;
  }
  if (maxVal <= 0) maxVal = 100;
  maxVal = maxVal * 1.08;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => maxVal * t);

  const getX = (idx: number) => {
    if (data.length === 1) return padLeft + plotW / 2;
    return padLeft + (idx / (data.length - 1)) * plotW;
  };

  const getY = (val: number) => {
    const clamped = Math.max(0, val);
    return padTop + plotH - (clamped / maxVal) * plotH;
  };

  const xTickStep = Math.max(1, Math.floor(data.length / 6));
  const xTickIndices: number[] = [];
  for (let idx = 0; idx < data.length; idx += xTickStep) {
    xTickIndices.push(idx);
  }
  if (xTickIndices[xTickIndices.length - 1] !== data.length - 1) {
    xTickIndices.push(data.length - 1);
  }

  const activeIdx = hoverIdx !== null && hoverIdx < data.length ? hoverIdx : null;
  const activePoint = activeIdx !== null ? data[activeIdx] : null;

  return (
    <div className="w-full select-none">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mb-3 text-xs text-slate-600">
        {series.map((s) => (
          <div key={String(s.key)} className="flex items-center gap-2">
            <span
              className="inline-block w-3.5 h-0.5 rounded-full"
              style={{
                backgroundColor: s.color,
                borderTop: s.dashed ? `2px dashed ${s.color}` : undefined,
              }}
            />
            <span className="font-medium text-slate-700">{s.label}</span>
          </div>
        ))}
        {referenceLine && (
          <div className="flex items-center gap-2">
            <span
              className="inline-block w-3.5 h-0 border-t-2 border-dashed"
              style={{ borderColor: referenceLine.color }}
            />
            <span className="font-medium text-slate-700">{referenceLine.label}</span>
          </div>
        )}
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Horizontal gridlines */}
          {yTicks.map((tickVal, i) => {
            const y = getY(tickVal);
            return (
              <g key={i}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeWidth={1}
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10.5px] font-mono tabular-nums"
                >
                  {yFormatter(tickVal)}
                </text>
              </g>
            );
          })}

          {/* X Axis line */}
          <line
            x1={padLeft}
            y1={padTop + plotH}
            x2={width - padRight}
            y2={padTop + plotH}
            stroke="#cbd5e1"
            strokeWidth={1}
          />

          {/* X ticks */}
          {xTickIndices.map((idx) => {
            const x = getX(idx);
            const rawX = Number(data[idx][xKey]);
            return (
              <text
                key={idx}
                x={x}
                y={padTop + plotH + 18}
                textAnchor="middle"
                className="fill-slate-500 text-[10.5px] font-mono tabular-nums"
              >
                {xLabelFormatter(rawX)}
              </text>
            );
          })}

          {xAxisTitle && (
            <text
              x={padLeft + plotW / 2}
              y={height - 4}
              textAnchor="middle"
              className="fill-slate-500 text-[11px] font-medium"
            >
              {xAxisTitle}
            </text>
          )}

          {/* Reference line */}
          {referenceLine && referenceLine.value <= maxVal && (
            <g>
              <line
                x1={padLeft}
                y1={getY(referenceLine.value)}
                x2={width - padRight}
                y2={getY(referenceLine.value)}
                stroke={referenceLine.color}
                strokeWidth={1.5}
                strokeDasharray="6 4"
              />
              <text
                x={width - padRight}
                y={getY(referenceLine.value) - 6}
                textAnchor="end"
                className="text-[10.5px] font-mono font-medium tabular-nums"
                fill={referenceLine.color}
              >
                {referenceLine.label}: {yFormatter(referenceLine.value)}
              </text>
            </g>
          )}

          {/* Area fills first */}
          {series.map((s) => {
            if (!s.fill) return null;
            const pathPts = data.map((row, idx) => `${getX(idx)},${getY(Number(row[s.key]) || 0)}`);
            const areaD = `M ${getX(0)},${padTop + plotH} L ${pathPts.join(' L ')} L ${getX(
              data.length - 1
            )},${padTop + plotH} Z`;
            return (
              <path
                key={`${String(s.key)}-area`}
                d={areaD}
                fill={s.color}
                fillOpacity={0.09}
              />
            );
          })}

          {/* Line paths */}
          {series.map((s) => {
            const pathD = data
              .map((row, idx) => {
                const cmd = idx === 0 ? 'M' : 'L';
                return `${cmd} ${getX(idx)} ${getY(Number(row[s.key]) || 0)}`;
              })
              .join(' ');
            return (
              <path
                key={String(s.key)}
                d={pathD}
                fill="none"
                stroke={s.color}
                strokeWidth={2.25}
                strokeDasharray={s.dashed ? '5 4' : undefined}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            );
          })}

          {/* Hover vertical guideline & active points */}
          {activeIdx !== null && activePoint && (
            <g>
              <line
                x1={getX(activeIdx)}
                y1={padTop}
                x2={getX(activeIdx)}
                y2={padTop + plotH}
                stroke="#0a2540"
                strokeOpacity={0.25}
                strokeWidth={1}
                strokeDasharray="3 3"
              />
              {series.map((s) => (
                <circle
                  key={`${String(s.key)}-dot`}
                  cx={getX(activeIdx)}
                  cy={getY(Number(activePoint[s.key]) || 0)}
                  r={4}
                  fill="#ffffff"
                  stroke={s.color}
                  strokeWidth={2.5}
                />
              ))}
            </g>
          )}

          {/* Invisible hover columns */}
          {data.map((_, idx) => {
            const colW = data.length > 1 ? plotW / (data.length - 1) : plotW;
            const xStart = Math.max(padLeft, getX(idx) - colW / 2);
            const xEnd = Math.min(width - padRight, getX(idx) + colW / 2);
            return (
              <rect
                key={`hover-${idx}`}
                x={xStart}
                y={padTop}
                width={Math.max(4, xEnd - xStart)}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(idx)}
              />
            );
          })}
        </svg>

        {/* Interactive Hover Readout Bar (fixed geometry, zero overlap) */}
        <div className="mt-2 min-h-[36px] px-3 py-1.5 rounded-md bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          {activePoint ? (
            <>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {xLabelFormatter(Number(activePoint[xKey]))}
              </span>
              <div className="flex flex-wrap items-center gap-4">
                {series.map((s) => (
                  <span key={String(s.key)} className="flex items-center gap-1.5 tabular-nums">
                    <span
                      className="w-2 h-2 rounded-full inline-block"
                      style={{ backgroundColor: s.color }}
                    />
                    <span className="text-slate-600">{s.label}:</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {tooltipValueFormatter(Number(activePoint[s.key]) || 0)}
                    </span>
                  </span>
                ))}
              </div>
            </>
          ) : (
            <span className="text-slate-500">
              Hover over the chart trajectory to inspect exact period-by-period calculated values.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

interface ContributionBreakdownChartProps {
  schedule: AccumulationYearPoint[];
  currency: CurrencyCode;
}

export const ContributionVsGrowthChart: React.FC<ContributionBreakdownChartProps> = ({
  schedule,
  currency,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (schedule.length <= 1) return null;

  // Sample ~7–10 evenly spaced bars including final year
  const step = Math.max(1, Math.ceil((schedule.length - 1) / 8));
  const bars: AccumulationYearPoint[] = [];
  for (let i = step; i < schedule.length; i += step) {
    bars.push(schedule[i]);
  }
  const last = schedule[schedule.length - 1];
  if (bars[bars.length - 1]?.yearIndex !== last.yearIndex) {
    bars.push(last);
  }

  const width = 680;
  const height = 270;
  const padLeft = 78;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxTotal = Math.max(...bars.map((b) => b.nominalBalance), 100) * 1.08;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => maxTotal * t);
  const slotW = plotW / bars.length;
  const barW = Math.min(44, slotW * 0.58);

  const active = hoverIdx !== null ? bars[hoverIdx] : bars[bars.length - 1];

  return (
    <div className="w-full select-none">
      <div className="flex flex-wrap items-center gap-5 mb-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm inline-block bg-[#1e3a8a]" />
          <span className="font-medium text-slate-700">Personal Contributions (PV + PMT)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm inline-block bg-[#0d9488]" />
          <span className="font-medium text-slate-700">Compound Investment Growth</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        onMouseLeave={() => setHoverIdx(null)}
      >
        {yTicks.map((val, i) => {
          const y = padTop + plotH - (val / maxTotal) * plotH;
          return (
            <g key={i}>
              <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#e2e8f0" strokeWidth={1} />
              <text
                x={padLeft - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-500 text-[10.5px] font-mono tabular-nums"
              >
                {formatCompactCurrency(val, currency)}
              </text>
            </g>
          );
        })}

        {bars.map((b, idx) => {
          const cx = padLeft + idx * slotW + slotW / 2;
          const x = cx - barW / 2;
          const contribH = (b.totalContributions / maxTotal) * plotH;
          const growthH = (Math.max(0, b.investmentGrowth) / maxTotal) * plotH;
          const yContrib = padTop + plotH - contribH;
          const yGrowth = yContrib - growthH;
          const isHovered = hoverIdx === idx;

          return (
            <g
              key={b.yearIndex}
              onMouseEnter={() => setHoverIdx(idx)}
              className="cursor-pointer"
            >
              <rect
                x={x}
                y={yContrib}
                width={barW}
                height={Math.max(0, contribH)}
                fill="#1e3a8a"
                opacity={isHovered ? 1 : 0.9}
              />
              <rect
                x={x}
                y={yGrowth}
                width={barW}
                height={Math.max(0, growthH)}
                fill="#0d9488"
                rx={3}
                opacity={isHovered ? 1 : 0.9}
              />
              <text
                x={cx}
                y={padTop + plotH + 18}
                textAnchor="middle"
                className="fill-slate-600 text-[10.5px] font-mono tabular-nums"
              >
                Age {b.age}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-2 px-3 py-1.5 rounded-md bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
        <span className="font-mono font-semibold text-slate-900">
          Age {active.age} (Year {active.yearIndex})
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <span>
            <span className="text-slate-600">Principal: </span>
            <span className="font-mono font-semibold text-slate-900">
              {formatCurrency(active.totalContributions, currency)}
            </span>
          </span>
          <span>
            <span className="text-slate-600">Growth: </span>
            <span className="font-mono font-semibold text-sky-700">
              {formatCurrency(active.investmentGrowth, currency)}
            </span>
          </span>
          <span>
            <span className="text-slate-600">Total: </span>
            <span className="font-mono font-semibold text-slate-900">
              {formatCurrency(active.nominalBalance, currency)}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};

interface CorpusComparisonChartProps {
  projectedCorpus: number;
  requiredCorpus: number;
  realPurchasingPower: number;
  currency: CurrencyCode;
}

export const CorpusComparisonBarChart: React.FC<CorpusComparisonChartProps> = ({
  projectedCorpus,
  requiredCorpus,
  realPurchasingPower,
  currency,
}) => {
  const items = [
    {
      label: 'Projected Corpus (Nominal)',
      value: projectedCorpus,
      color: '#1e3a8a',
      sublabel: 'Accumulated FV at retirement age',
    },
    {
      label: 'Required Corpus (Target)',
      value: requiredCorpus,
      color: '#0d9488',
      sublabel: 'Growing annuity PV for full lifespan',
    },
    {
      label: 'Real Purchasing Power',
      value: realPurchasingPower,
      color: '#6366f1',
      sublabel: 'Projected corpus in today’s constant money',
    },
  ];

  const maxVal = Math.max(...items.map((x) => x.value), 100);

  return (
    <div className="space-y-4 py-2">
      {items.map((item) => {
        const pct = Math.min(100, (item.value / maxVal) * 100);
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-900">{item.label}</div>
                <div className="text-xs text-slate-500">{item.sublabel}</div>
              </div>
              <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                {formatCurrency(item.value, currency)}
              </div>
            </div>
            <div className="w-full h-3.5 bg-slate-100 rounded-md overflow-hidden border border-slate-200/70">
              <div
                className="h-full rounded-md transition-all duration-300"
                style={{
                  width: `${Math.max(2, pct)}%`,
                  backgroundColor: item.color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

interface LimitConvergenceChartProps {
  rows: LimitComparisonRow[];
  continuousFactor: number;
  annualRatePct: number;
}

export const LimitConvergenceChart: React.FC<LimitConvergenceChartProps> = ({
  rows,
  continuousFactor,
  annualRatePct,
}) => {
  const width = 640;
  const height = 240;
  const padLeft = 72;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minVal = Math.min(...rows.map((r) => r.annualFactor), continuousFactor) * 0.998;
  const maxVal = Math.max(...rows.map((r) => r.annualFactor), continuousFactor) * 1.0015;
  const span = Math.max(1e-6, maxVal - minVal);

  const getX = (idx: number) => padLeft + (idx / Math.max(1, rows.length - 1)) * plotW;
  const getY = (val: number) => padTop + plotH - ((val - minVal) / span) * plotH;

  const yLimit = getY(continuousFactor);
  const pathD = rows
    .map((r, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(idx)} ${getY(r.annualFactor)}`)
    .join(' ');

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs text-slate-600">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#0a2540] inline-block" />
            <span className="font-medium text-slate-700">Discrete (1 + r/m)^m</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0 border-t-2 border-dashed border-sky-600 inline-block" />
            <span className="font-medium text-sky-700">
              Limit e^r = {continuousFactor.toFixed(6)} (r = {annualRatePct}%)
            </span>
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        {[0, 0.5, 1].map((t, i) => {
          const v = minVal + span * t;
          const y = getY(v);
          return (
            <g key={i}>
              <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#e2e8f0" strokeWidth={1} />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-500 text-[10px] font-mono tabular-nums"
              >
                {v.toFixed(4)}
              </text>
            </g>
          );
        })}

        {/* Asymptote e^r */}
        <line
          x1={padLeft}
          y1={yLimit}
          x2={width - padRight}
          y2={yLimit}
          stroke="#0d9488"
          strokeWidth={1.75}
          strokeDasharray="6 4"
        />

        {/* Convergence curve */}
        <path d={pathD} fill="none" stroke="#1e3a8a" strokeWidth={2.5} />

        {rows.map((r, idx) => {
          const x = getX(idx);
          const y = getY(r.annualFactor);
          const shortLabel = r.m >= 1000 ? `${Math.round(r.m / 1000)}k` : String(r.m);
          return (
            <g key={r.m}>
              <circle cx={x} cy={y} r={4.2} fill="#ffffff" stroke="#1e3a8a" strokeWidth={2.2} />
              <text
                x={x}
                y={padTop + plotH + 16}
                textAnchor="middle"
                className="fill-slate-600 text-[10px] font-mono tabular-nums"
              >
                m={shortLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

interface PensionDrawdownChartProps {
  schedule: RetirementYearPoint[];
  expectedLifespan: number;
  currency: CurrencyCode;
}

export const PensionDrawdownChart: React.FC<PensionDrawdownChartProps> = ({
  schedule,
  expectedLifespan,
  currency,
}) => {
  return (
    <InteractiveLineChart
      data={schedule}
      xKey="age"
      xLabelFormatter={(age) => `Age ${age}`}
      yFormatter={(v) => formatCompactCurrency(v, currency)}
      tooltipValueFormatter={(v) => formatCurrency(v, currency)}
      xAxisTitle={`Post-Retirement Age Horizon (Target Lifespan: Age ${expectedLifespan})`}
      series={[
        {
          key: 'endingBalance',
          label: 'Remaining Pension Fund',
          color: '#1e3a8a',
          fill: true,
        },
        {
          key: 'annualWithdrawn',
          label: 'Annual Inflation-Adjusted Withdrawal',
          color: '#0d9488',
          dashed: true,
        },
      ]}
    />
  );
};

interface ScenarioComparisonChartProps {
  scenarios: {
    name: string;
    totalContributed: number;
    investmentGrowth: number;
    projectedCorpus: number;
  }[];
  currency: CurrencyCode;
}

export const ScenarioComparisonBarChart: React.FC<ScenarioComparisonChartProps> = ({
  scenarios,
  currency,
}) => {
  const maxCorpus = Math.max(...scenarios.map((s) => s.projectedCorpus), 100);

  return (
    <div className="space-y-5 py-1">
      {scenarios.map((sc) => {
        const contribPct = (sc.totalContributed / maxCorpus) * 100;
        const growthPct = (Math.max(0, sc.investmentGrowth) / maxCorpus) * 100;
        return (
          <div key={sc.name} className="space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900">{sc.name}</span>
              <div className="flex items-center gap-4 text-xs tabular-nums">
                <span className="text-slate-600">
                  Contributed:{' '}
                  <strong className="font-mono text-slate-900">
                    {formatCompactCurrency(sc.totalContributed, currency)}
                  </strong>
                </span>
                <span className="text-sky-700">
                  Growth:{' '}
                  <strong className="font-mono">
                    {formatCompactCurrency(sc.investmentGrowth, currency)}
                  </strong>
                </span>
                <span className="text-slate-900">
                  Final Corpus:{' '}
                  <strong className="font-mono">
                    {formatCurrency(sc.projectedCorpus, currency)}
                  </strong>
                </span>
              </div>
            </div>
            <div className="w-full h-5 bg-slate-100 rounded-md overflow-hidden flex border border-slate-200">
              <div
                className="h-full bg-[#1e3a8a] transition-all duration-300"
                style={{ width: `${Math.max(1, contribPct)}%` }}
                title={`Personal Contributions: ${formatNumber(sc.totalContributed)}`}
              />
              <div
                className="h-full bg-[#0d9488] transition-all duration-300"
                style={{ width: `${Math.max(0, growthPct)}%` }}
                title={`Investment Growth: ${formatNumber(sc.investmentGrowth)}`}
              />
            </div>
          </div>
        );
      })}
      <div className="flex items-center gap-5 pt-1 text-xs text-slate-600">
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#1e3a8a] inline-block" />
          Personal Contributions
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#0d9488] inline-block" />
          Compound Investment Growth
        </span>
      </div>
    </div>
  );
};
