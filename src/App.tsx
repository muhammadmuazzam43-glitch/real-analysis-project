import React, { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Calculator,
  Compass,
  Download,
  FileText,
  Layers,
  Menu,
  Palette,
  PlayCircle,
  ShieldAlert,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  calculateRetirementPlan,
  DEFAULT_PROFILE,
  RetirementProfile,
} from './math/retirementEngine';
import {
  CurrencyCode,
  CURRENCIES,
  formatCompactCurrency,
  formatCurrency,
} from './utils/formatters';
import {
  DEFAULT_REPORT_METADATA,
  downloadStandaloneHtml,
  ReportMetadata,
} from './utils/htmlExporter';
import { OverviewModule } from './components/OverviewModule';
import { InflationModule } from './components/InflationModule';
import { PensionSavingsModule } from './components/PensionSavingsModule';
import { VisualizationDashboard } from './components/VisualizationDashboard';
import { RealAnalysisModule } from './components/RealAnalysisModule';
import { ScenariosModule } from './components/ScenariosModule';
import { AcademicReportModule } from './components/AcademicReportModule';
import { LiveDemoModule } from './components/LiveDemoModule';
import { ConvergenceLabModule } from './components/ConvergenceLabModule';

type ModuleId =
  | 'overview'
  | 'inflation'
  | 'pension'
  | 'visualizations'
  | 'real-analysis'
  | 'convergence-lab'
  | 'scenarios'
  | 'live-demo'
  | 'report';

type ThemeId = 'sapphire-teal' | 'emerald-slate' | 'royal-indigo';

interface ThemePalette {
  id: ThemeId;
  label: string;
  sidebarBg: string;
  sidebarFooterBg: string;
  activeNavBg: string;
  accentText: string;
  primaryBtnBg: string;
  primaryBtnHover: string;
}

const THEMES: Record<ThemeId, ThemePalette> = {
  'sapphire-teal': {
    id: 'sapphire-teal',
    label: 'Sapphire & Teal',
    sidebarBg: 'bg-gradient-to-b from-[#172554] via-[#1e3a8a] to-[#134e4a]',
    sidebarFooterBg: 'bg-[#0f172a]/50',
    activeNavBg: 'bg-teal-600 text-white',
    accentText: 'text-teal-200',
    primaryBtnBg: 'bg-[#1e3a8a]',
    primaryBtnHover: 'hover:bg-[#172554]',
  },
  'emerald-slate': {
    id: 'emerald-slate',
    label: 'Emerald & Slate',
    sidebarBg: 'bg-gradient-to-b from-[#064e3b] via-[#065f46] to-[#0f172a]',
    sidebarFooterBg: 'bg-[#022c22]/60',
    activeNavBg: 'bg-emerald-600 text-white',
    accentText: 'text-emerald-200',
    primaryBtnBg: 'bg-[#065f46]',
    primaryBtnHover: 'hover:bg-[#064e3b]',
  },
  'royal-indigo': {
    id: 'royal-indigo',
    label: 'Royal Indigo & Amber',
    sidebarBg: 'bg-gradient-to-b from-[#1e1b4b] via-[#312e81] to-[#1e293b]',
    sidebarFooterBg: 'bg-[#0f172a]/60',
    activeNavBg: 'bg-indigo-500 text-white',
    accentText: 'text-amber-200',
    primaryBtnBg: 'bg-[#312e81]',
    primaryBtnHover: 'hover:bg-[#1e1b4b]',
  },
};

interface NavItem {
  id: ModuleId;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'overview',
    label: 'Calculator & Profile',
    sublabel: 'Modules 1 & 2',
    icon: Calculator,
  },
  {
    id: 'inflation',
    label: 'Inflation Analyzer',
    sublabel: 'Module 3',
    icon: TrendingUp,
  },
  {
    id: 'pension',
    label: 'Pension & Savings Plan',
    sublabel: 'Modules 4 & 5',
    icon: Compass,
  },
  {
    id: 'visualizations',
    label: 'Visualization Suite',
    sublabel: 'Module 6 (6 Charts)',
    icon: BarChart3,
  },
  {
    id: 'real-analysis',
    label: 'Bartle Real Analysis',
    sublabel: 'Ch. 2–4.1 Proofs & Viva Guide',
    icon: BookOpen,
  },
  {
    id: 'convergence-lab',
    label: 'Convergence & Stress Lab',
    sublabel: 'Ratio Test, Step-Up & Stress',
    icon: Activity,
  },
  {
    id: 'scenarios',
    label: 'Test Scenarios',
    sublabel: 'Early, Mid & Late Career',
    icon: Layers,
  },
  {
    id: 'live-demo',
    label: 'Live Demo & Link',
    sublabel: 'Live Link & Presentation',
    icon: PlayCircle,
  },
  {
    id: 'report',
    label: 'Report & Digital Artifact',
    sublabel: 'Names, Report & HTML Export',
    icon: FileText,
  },
];

function getInitialStateFromUrl(): {
  profile: RetirementProfile;
  currency: CurrencyCode;
  meta: ReportMetadata;
} {
  if (typeof window === 'undefined') {
    return {
      profile: DEFAULT_PROFILE,
      currency: 'PKR',
      meta: DEFAULT_REPORT_METADATA,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const num = (key: string, fallback: number) => {
    const raw = params.get(key);
    if (raw === null) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  };
  const curParam = params.get('cur') as CurrencyCode | null;
  const currency: CurrencyCode =
    curParam && curParam in CURRENCIES ? curParam : 'PKR';

  return {
    profile: {
      currentAge: num('age', DEFAULT_PROFILE.currentAge),
      retirementAge: num('ret', DEFAULT_PROFILE.retirementAge),
      expectedLifespan: num('life', DEFAULT_PROFILE.expectedLifespan),
      currentSavings: num('pv', DEFAULT_PROFILE.currentSavings),
      monthlyContribution: num('pmt', DEFAULT_PROFILE.monthlyContribution),
      annualReturnRate: num('r', DEFAULT_PROFILE.annualReturnRate),
      annualInflationRate: num('inf', DEFAULT_PROFILE.annualInflationRate),
      currentMonthlyExpenses: num('exp', DEFAULT_PROFILE.currentMonthlyExpenses),
      postRetirementReturnRate: num('post', DEFAULT_PROFILE.postRetirementReturnRate),
    },
    currency,
    meta: {
      ...DEFAULT_REPORT_METADATA,
      studentName: params.get('name') || DEFAULT_REPORT_METADATA.studentName,
      rollNumber: params.get('roll') || DEFAULT_REPORT_METADATA.rollNumber,
      instructorName: params.get('sir') || DEFAULT_REPORT_METADATA.instructorName,
    },
  };
}

export default function App() {
  const initial = useMemo(() => getInitialStateFromUrl(), []);
  const [profile, setProfile] = useState<RetirementProfile>(initial.profile);
  const [currency, setCurrency] = useState<CurrencyCode>(initial.currency);
  const [activeModule, setActiveModule] = useState<ModuleId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [themeId, setThemeId] = useState<ThemeId>('sapphire-teal');
  const [reportMeta, setReportMeta] = useState<ReportMetadata>(initial.meta);

  const theme = THEMES[themeId];
  const result = useMemo(() => calculateRetirementPlan(profile), [profile]);
  const activeNav = NAV_ITEMS.find((n) => n.id === activeModule) ?? NAV_ITEMS[0];

  const handleLoadScenario = (scenarioProfile: RetirementProfile) => {
    setProfile(scenarioProfile);
    setActiveModule('overview');
  };

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={`no-print hidden lg:flex lg:flex-col w-64 shrink-0 text-white border-r border-slate-800 sticky top-0 h-screen ${theme.sidebarBg}`}
      >
        {/* Brand */}
        <div className="px-5 py-5 border-b border-white/10">
          <div className="text-base font-bold tracking-tight text-white">
            Actuarial Analysis
          </div>
          <div className={`text-[11px] mt-0.5 ${theme.accentText}`}>
            {reportMeta.courseTitle} · {reportMeta.groupName}
          </div>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Application Modules" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectModule(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                  active
                    ? theme.activeNavBg
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : theme.accentText}`} />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{item.label}</div>
                  <div
                    className={`text-[10.5px] truncate ${
                      active ? 'text-white/85' : 'text-slate-300/80'
                    }`}
                  >
                    {item.sublabel}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Color Theme Selector + Live Snapshot in Sidebar Footer */}
        <div className={`p-4 border-t border-white/10 space-y-3 text-xs ${theme.sidebarFooterBg}`}>
          <div className="space-y-1.5">
            <label
              htmlFor="theme-select"
              className={`flex items-center gap-1.5 text-[11px] font-medium ${theme.accentText}`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Color Palette</span>
            </label>
            <select
              id="theme-select"
              value={themeId}
              onChange={(e) => setThemeId(e.target.value as ThemeId)}
              className="w-full text-xs bg-white/10 border border-white/20 text-white rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-300"
            >
              {Object.values(THEMES).map((t) => (
                <option key={t.id} value={t.id} className="text-slate-900 bg-white">
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2 border-t border-white/10 space-y-1.5">
            <div className="flex justify-between items-baseline">
              <span className="text-slate-300">Presenter</span>
              <span className="font-medium text-white truncate max-w-[130px]">
                {reportMeta.studentName || 'Student'}
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-slate-300">Projected Corpus</span>
              <span className={`font-mono font-semibold tabular-nums ${theme.accentText}`}>
                {formatCompactCurrency(result.estimatedRetirementSavings, currency)}
              </span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-slate-300">Status</span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  result.isSurplus ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {result.isSurplus ? 'SURPLUS' : 'SHORTFALL'}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Slide-Out Sidebar */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className={`relative z-10 w-72 max-w-[85vw] text-white flex flex-col h-full ${theme.sidebarBg}`}>
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <div className="text-base font-bold">Actuarial Analysis</div>
                <div className={`text-[11px] ${theme.accentText}`}>{reportMeta.courseTitle}</div>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectModule(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                      active
                        ? theme.activeNavBg
                        : 'text-slate-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold">{item.label}</div>
                      <div className="text-[10.5px] text-slate-300">{item.sublabel}</div>
                    </div>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (Clean 3-Zone Header) */}
        <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Context / Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-700 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {activeNav.label}
              </h1>
              <div className="text-[11px] text-slate-500 truncate hidden sm:block">
                {reportMeta.studentName || 'Student'} · {reportMeta.courseTitle}
              </div>
            </div>
          </div>

          {/* Zone 2: Quick Currency Selector & Live Corpus */}
          <div className="hidden md:flex items-center gap-5 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-500">Projected Corpus:</span>
              <span className="font-mono font-bold text-[#1e3a8a] tabular-nums">
                {formatCurrency(result.estimatedRetirementSavings, currency)}
              </span>
            </div>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <div className="flex items-center gap-1.5">
              <label htmlFor="header-currency" className="text-slate-500">
                Currency:
              </label>
              <select
                id="header-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="font-mono font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-teal-400"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Zone 3: Download HTML Artifact Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => downloadStandaloneHtml(profile, result, currency, reportMeta)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-lg transition-colors whitespace-nowrap shrink-0 ${theme.primaryBtnBg} ${theme.primaryBtnHover}`}
              title="Download standalone interactive HTML Digital Artifact"
            >
              <Download className="w-3.5 h-3.5" />
              Download Artifact
            </button>
          </div>
        </header>

        {/* Active Module Workspace */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1280px] w-full mx-auto">
          {activeModule === 'overview' && (
            <OverviewModule
              profile={profile}
              onProfileChange={setProfile}
              result={result}
              currency={currency}
              onCurrencyChange={setCurrency}
              errors={result.errors}
              reportMeta={reportMeta}
              onNavigateModule={(id) => handleSelectModule(id)}
            />
          )}

          {activeModule === 'inflation' && (
            <InflationModule profile={profile} result={result} currency={currency} />
          )}

          {activeModule === 'pension' && (
            <PensionSavingsModule
              profile={profile}
              onProfileChange={setProfile}
              result={result}
              currency={currency}
            />
          )}

          {activeModule === 'visualizations' && (
            <VisualizationDashboard profile={profile} result={result} currency={currency} />
          )}

          {activeModule === 'real-analysis' && (
            <RealAnalysisModule profile={profile} result={result} currency={currency} />
          )}

          {activeModule === 'convergence-lab' && (
            <ConvergenceLabModule
              profile={profile}
              onProfileChange={setProfile}
              result={result}
              currency={currency}
            />
          )}

          {activeModule === 'scenarios' && (
            <ScenariosModule
              currentProfile={profile}
              onLoadScenario={handleLoadScenario}
              currency={currency}
            />
          )}

          {activeModule === 'live-demo' && (
            <LiveDemoModule
              profile={profile}
              onProfileChange={setProfile}
              result={result}
              currency={currency}
              reportMeta={reportMeta}
            />
          )}

          {activeModule === 'report' && (
            <AcademicReportModule
              profile={profile}
              result={result}
              currency={currency}
              reportMeta={reportMeta}
              onReportMetaChange={setReportMeta}
            />
          )}
        </main>

        {/* Academic Limitations & Financial Disclaimer Footer */}
        <footer className="no-print border-t border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-5 mt-8">
          <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-start gap-2.5 max-w-4xl">
              <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-slate-700">Academic &amp; Financial Disclaimer:</strong>{' '}
                Projections assume hypothetical deterministic investment returns and inflation rates
                that may vary in real markets. Built as an educational artifact for{' '}
                <strong className="text-slate-700">{reportMeta.courseTitle}</strong> referencing{' '}
                <em>Bartle &amp; Sherbert (4th Ed.)</em>; not professional financial advice.
              </p>
            </div>
            <div className="font-mono text-[11px] text-slate-400 whitespace-nowrap shrink-0">
              {reportMeta.studentName || 'Group 4'} · MATH 303
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
