import {
  calculateRetirementPlan,
  computeRealAnalysisInsights,
  REALISTIC_SCENARIOS,
  RetirementCalculationResult,
  RetirementProfile,
} from '../math/retirementEngine';
import { CurrencyCode, formatCompactCurrency, formatCurrency, formatPercent } from './formatters';
import { ReportMetadata } from './htmlExporter';

const SHARED_LIVE_URL =
  'https://ais-pre-2xh2l23nwhqbftpdrvuky5-598218777770.asia-southeast1.run.app';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generatePresentationHtml(
  profile: RetirementProfile,
  result: RetirementCalculationResult,
  currency: CurrencyCode,
  meta: ReportMetadata
): string {
  const insights = computeRealAnalysisInsights(profile);
  const scenarios = REALISTIC_SCENARIOS.map((sc) => ({
    ...sc,
    res: calculateRetirementPlan(sc.profile),
  }));

  const maxScenarioCorpus = Math.max(...scenarios.map((s) => s.res.estimatedRetirementSavings), 1);
  const i = result.effectiveMonthlyReturn;
  const s0 = profile.currentSavings;
  const pmt = profile.monthlyContribution;
  const s1 = s0 * (1 + i) + pmt;
  const s2 = s1 * (1 + i) + pmt;
  const s3 = s2 * (1 + i) + pmt;

  const qRatio =
    (1 + result.effectiveMonthlyInflation) / (1 + result.effectiveMonthlyPostReturn);

  const generatedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Build SVG Growth Trajectory for Slide 9
  const data = result.accumulationSchedule;
  const w = 720;
  const h = 250;
  const pL = 78;
  const pR = 20;
  const pT = 18;
  const pB = 34;
  const pw = w - pL - pR;
  const ph = h - pT - pB;
  const maxVal = Math.max(...data.map((d) => d.nominalBalance), 100) * 1.08;
  const gx = (idx: number) => pL + (idx / Math.max(1, data.length - 1)) * pw;
  const gy = (val: number) => pT + ph - (Math.max(0, val) / maxVal) * ph;
  const nomPath = data
    .map((d, idx) => `${idx === 0 ? 'M' : 'L'} ${gx(idx).toFixed(1)} ${gy(d.nominalBalance).toFixed(1)}`)
    .join(' ');
  const realPath = data
    .map((d, idx) => `${idx === 0 ? 'M' : 'L'} ${gx(idx).toFixed(1)} ${gy(d.realBalance).toFixed(1)}`)
    .join(' ');
  const prinPath = data
    .map((d, idx) => `${idx === 0 ? 'M' : 'L'} ${gx(idx).toFixed(1)} ${gy(d.totalContributions).toFixed(1)}`)
    .join(' ');

  const gridLines = [0, 0.25, 0.5, 0.75, 1]
    .map((t) => {
      const v = maxVal * t;
      const y = gy(v).toFixed(1);
      return `<line x1="${pL}" y1="${y}" x2="${w - pR}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>
        <text x="${pL - 8}" y="${Number(y) + 4}" text-anchor="end" font-size="11" fill="#64748b" font-family="monospace">${escapeHtml(
        formatCompactCurrency(v, currency)
      )}</text>`;
    })
    .join('');

  const xStep = Math.max(1, Math.floor(data.length / 6));
  const xLabels = data
    .filter((_, idx) => idx % xStep === 0 || idx === data.length - 1)
    .map((d) => {
      const idx = data.indexOf(d);
      return `<text x="${gx(idx).toFixed(1)}" y="${pT + ph + 18}" text-anchor="middle" font-size="11" fill="#64748b" font-family="monospace">Age ${d.age}</text>`;
    })
    .join('');

  const growthChartSvg = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
    ${gridLines}
    <line x1="${pL}" y1="${pT + ph}" x2="${w - pR}" y2="${pT + ph}" stroke="#94a3b8" stroke-width="1"/>
    ${xLabels}
    <path d="${nomPath}" fill="none" stroke="#1e3a8a" stroke-width="3"/>
    <path d="${realPath}" fill="none" stroke="#0d9488" stroke-width="2.5"/>
    <path d="${prinPath}" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="6 4"/>
  </svg>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Presentation Slides — ${escapeHtml(meta.studentName)} (${escapeHtml(meta.courseTitle)})</title>
  <style>
    :root {
      --navy: #172554;
      --sapphire: #1e3a8a;
      --teal: #0d9488;
      --slate: #0f172a;
      --muted: #475569;
      --border: #e2e8f0;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: #0f172a;
      color: var(--slate);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    .toolbar {
      background: #020617;
      color: #f8fafc;
      padding: 10px 20px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      border-bottom: 1px solid #1e293b;
      font-size: 13px;
    }
    .toolbar-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .btn {
      border: 1px solid #334155;
      background: #1e293b;
      color: #f8fafc;
      padding: 7px 13px;
      border-radius: 7px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
    }
    .btn:hover { background: #334155; }
    .btn-teal { background: #0d9488; border-color: #0d9488; color: #ffffff; }
    .btn-teal:hover { background: #0f766e; }
    .stage {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 22px;
    }
    .slide {
      display: none;
      width: 100%;
      max-width: 1100px;
      min-height: 618px;
      background: #ffffff;
      border-radius: 16px;
      box-shadow: 0 24px 60px rgba(0,0,0,0.45);
      padding: 42px 48px;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
      overflow: hidden;
    }
    .slide.active { display: flex; }
    .slide.cover {
      background: linear-gradient(135deg, #172554 0%, #1e3a8a 58%, #0f766e 100%);
      color: #ffffff;
    }
    .slide-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 12px;
      margin-bottom: 20px;
    }
    .slide.cover .slide-header { border-bottom-color: rgba(255,255,255,0.2); }
    .kicker {
      font-size: 12px;
      font-weight: 700;
      color: var(--teal);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }
    .slide.cover .kicker { color: #99f6e4; }
    h1 { font-size: 36px; line-height: 1.2; margin: 12px 0; }
    h2 { font-size: 26px; color: var(--sapphire); margin: 4px 0 0; }
    .slide-body { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 16px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; align-items: start; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
    .box {
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px;
    }
    .box.navy {
      background: linear-gradient(135deg, #172554, #1e3a8a);
      color: #ffffff;
      border-color: #1e3a8a;
    }
    .box.teal {
      background: #f0fdfa;
      border-color: #99f6e4;
    }
    .box.amber {
      background: #fffbeb;
      border-color: #fde68a;
    }
    .math-display {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 14px 18px;
      font-family: "Cambria Math", "Times New Roman", Georgia, serif;
      font-size: 20px;
      text-align: center;
      color: var(--navy);
    }
    ul { margin: 0; padding-left: 20px; line-height: 1.7; font-size: 15.5px; }
    p { margin: 0; line-height: 1.6; font-size: 15.5px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
    th, td { padding: 9px 10px; border-bottom: 1px solid var(--border); text-align: left; }
    th { background: #f1f5f9; color: #334155; font-weight: 700; }
    td.num, th.num { text-align: right; font-family: ui-monospace, monospace; }
    .slide-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      color: #64748b;
      border-top: 1px solid #e2e8f0;
      padding-top: 10px;
      margin-top: 18px;
    }
    .slide.cover .slide-footer { color: #cbd5e1; border-top-color: rgba(255,255,255,0.2); }
    .speaker-notes {
      max-width: 1100px;
      margin: 0 auto 18px;
      background: #1e293b;
      color: #e2e8f0;
      border: 1px solid #334155;
      border-radius: 10px;
      padding: 12px 18px;
      font-size: 13.5px;
      line-height: 1.5;
      display: none;
    }
    .speaker-notes.visible { display: block; }
    .bar-bg { width: 100%; height: 18px; background: #e2e8f0; border-radius: 6px; overflow: hidden; }
    .bar-fill { height: 100%; background: linear-gradient(90deg, #1e3a8a, #0d9488); }
    @media (max-width: 820px) {
      .grid-2, .grid-3 { grid-template-columns: 1fr; }
      .slide { padding: 24px; min-height: auto; }
      h1 { font-size: 26px; }
      h2 { font-size: 21px; }
    }
    @media print {
      @page { size: landscape; margin: 0.35in; }
      body { background: #ffffff; }
      .toolbar, .speaker-notes { display: none !important; }
      .stage { display: block; padding: 0; }
      .slide {
        display: flex !important;
        box-shadow: none;
        border: 1px solid #cbd5e1;
        page-break-after: always;
        break-after: page;
        margin-bottom: 16px;
        min-height: 620px;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="toolbar-group">
      <strong>${escapeHtml(meta.courseTitle)} · Presentation Artifact</strong>
      <span id="slide-counter" class="mono" style="color:#5eead4;">Slide 1 / 12</span>
    </div>
    <div class="toolbar-group">
      <button class="btn" onclick="prevSlide()">&larr; Prev</button>
      <button class="btn" onclick="nextSlide()">Next &rarr;</button>
      <button class="btn" onclick="toggleNotes()">Speaker Notes (For Dr Asif Sahb)</button>
      <button class="btn" onclick="toggleFullscreen()">Fullscreen</button>
      <a class="btn btn-teal" href="${escapeHtml(SHARED_LIVE_URL)}" target="_blank" rel="noopener noreferrer">Open Live Digital Artifact</a>
      <button class="btn" onclick="window.print()">Print / Save PDF Slides</button>
    </div>
  </div>

  <div class="stage">
    <!-- SLIDE 1: COVER -->
    <section class="slide cover active" data-note="Start with confidence: 'Assalam-o-Alaikum Dr Asif Sahb, today M Muazzam (BSM-24-15) and Shahzaib (BSM-24-67) are presenting our MATH 303 Digital Artifact on Retirement & Pension Planning grounded in Bartle & Sherbert 4th Edition (Chapter 2 to Section 4.1).'">
      <div class="slide-header">
        <span class="kicker">${escapeHtml(meta.courseTitle)} · ${escapeHtml(meta.institution)} · Digital Artifact</span>
        <span class="mono" style="font-size:12px;color:#99f6e4;">${escapeHtml(generatedDate)}</span>
      </div>
      <div class="slide-body">
        <div class="kicker">Applications of Real Analysis Through Digital Innovation</div>
        <h1>Retirement &amp; Pension Planning Application:<br/>A Mathematical Approach Using Real Analysis</h1>
        <p style="color:#cbd5e1;font-size:17px;max-width:780px;">
          Grounded in <strong>Bartle &amp; Sherbert (4th Edition, Chapter 2 – Section 4.1)</strong>: Real Number Completeness, Monotone Sequences, Geometric Series, Euler’s Limit, and Limits of Functions.
        </p>
        <div class="grid-3" style="margin-top:16px;">
          <div style="background:rgba(255,255,255,0.1);padding:14px;border-radius:10px;">
            <div style="font-size:11px;color:#99f6e4;">PRESENTED BY (${escapeHtml(meta.groupName.toUpperCase())})</div>
            <div style="font-size:15px;font-weight:700;margin-top:4px;">M Muazzam (BSM-24-15)</div>
            <div style="font-size:15px;font-weight:700;margin-top:2px;">Shahzaib (BSM-24-67)</div>
          </div>
          <div style="background:rgba(255,255,255,0.1);padding:14px;border-radius:10px;">
            <div style="font-size:11px;color:#99f6e4;">SUBMITTED TO</div>
            <div style="font-size:17px;font-weight:700;margin-top:4px;">${escapeHtml(meta.instructorName)}</div>
            <div style="font-size:12px;color:#cbd5e1;">Course Instructor · MATH 303</div>
          </div>
          <div style="background:rgba(255,255,255,0.1);padding:14px;border-radius:10px;">
            <div style="font-size:11px;color:#99f6e4;">TEXTBOOK SCOPE</div>
            <div style="font-size:15px;font-weight:700;margin-top:4px;">Bartle &amp; Sherbert (4th Ed.)</div>
            <div style="font-size:12px;color:#cbd5e1;">Chapter 2 through Section 4.1</div>
          </div>
        </div>
      </div>
      <div class="slide-footer">
        <span>Use Arrow Keys (&larr; / &rarr;) to Navigate</span>
        <span>Slide 1 of 12</span>
      </div>
    </section>

    <!-- SLIDE 2: CHAPTER 2 REAL NUMBERS -->
    <section class="slide" data-note="Explain Chapter 2: Bernoulli's Inequality proves compound interest always exceeds simple interest, Completeness guarantees e^r exists as a supremum, and the Archimedean Property guarantees any retirement target can be reached.">
      <div class="slide-header">
        <div>
          <div class="kicker">01 · Bartle &amp; Sherbert (4th Ed.) · Chapter 2 (Sec 2.1, 2.3, 2.4)</div>
          <h2>Foundations in ℝ: Bernoulli, Completeness &amp; Archimedean Property</h2>
        </div>
      </div>
      <div class="slide-body">
        <div class="grid-3">
          <div class="box">
            <strong style="color:#1e3a8a;">Bernoulli’s Inequality (Ex 2.1.13)</strong>
            <div class="math-display" style="font-size:16px;margin:10px 0;">(1 + i)<sup>n</sup> &ge; 1 + n&middot;i</div>
            <p style="font-size:13.5px;">Proves mathematically that compound returns always equal or beat simple linear returns for <span class="mono">i &ge; 0</span>.</p>
          </div>
          <div class="box teal">
            <strong style="color:#0f766e;">Completeness Axiom (Sec 2.3.6)</strong>
            <div class="math-display" style="font-size:16px;margin:10px 0;">sup{(1 + r/m)<sup>m</sup>} = e<sup>r</sup></div>
            <p style="font-size:13.5px;">The set of compounding factors is non-empty and bounded above in ℝ, so its supremum exists in ℝ.</p>
          </div>
          <div class="box">
            <strong style="color:#1e3a8a;">Archimedean Property (Thm 2.4.3)</strong>
            <div class="math-display" style="font-size:16px;margin:10px 0;">&exist; n &isin; &Nopf; : n&middot;PMT &gt; Target</div>
            <p style="font-size:13.5px;">Guarantees that any finite retirement corpus goal can be surpassed in finite months <span class="mono">n</span>.</p>
          </div>
        </div>
        <div class="box navy" style="padding:14px 18px;">
          <p style="font-size:13.5px;color:#e2e8f0;line-height:1.55;">
            <strong>Real-Life Meaning &amp; Active Check:</strong> Bernoulli guarantees compound interest (<span class="mono">(1+i)<sup>${result.totalMonths}</sup> = ${Math.pow(1 + i, result.totalMonths).toFixed(4)}</span>) beats simple interest (<span class="mono">1+${result.totalMonths}i = ${(1 + result.totalMonths * i).toFixed(4)}</span>). The Archimedean Property proves even modest monthly saving eventually reaches any finite pension goal.
          </p>
        </div>
      </div>
      <div class="slide-footer">
        <span>${escapeHtml(meta.studentName)} · ${escapeHtml(meta.courseTitle)}</span>
        <span>Slide 2 of 12</span>
      </div>
    </section>

    <!-- SLIDE 3: OBJECTIVES & MODULES -->
    <section class="slide" data-note="Briefly show the 6 core modules plus our 3D interactive chart, real-life analogies, and Bartle Ch 2 to 4.1 verification labs built in this digital artifact.">
      <div class="slide-header">
        <div>
          <div class="kicker">02 · Objectives &amp; Digital Artifact Architecture</div>
          <h2>Application Modules &amp; Quantitative Scope</h2>
        </div>
      </div>
      <div class="slide-body">
        <div class="grid-3">
          <div class="box">
            <strong style="color:#1e3a8a;">1. 3D Wealth &amp; Calculator</strong>
            <p style="font-size:13.5px;margin-top:6px;">Interactive 3D compound staircase, inputs for age, lifespan, PV, PMT, return, inflation &amp; 8 outputs.</p>
          </div>
          <div class="box">
            <strong style="color:#1e3a8a;">2. Inflation Impact Analyzer</strong>
            <p style="font-size:13.5px;margin-top:6px;">Grocery-basket cost growth E(t) = E<sub>0</sub>(1+&pi;)<sup>t</sup> and Fisher real return rate.</p>
          </div>
          <div class="box">
            <strong style="color:#1e3a8a;">3. Pension Reservoir Model</strong>
            <p style="font-size:13.5px;margin-top:6px;">Month-by-month tank inflow vs. inflation-indexed withdrawals until lifespan.</p>
          </div>
          <div class="box">
            <strong style="color:#0d9488;">4. Savings Recommender</strong>
            <p style="font-size:13.5px;margin-top:6px;">Solves inverse geometric series for exact monthly PMT* needed to eliminate shortfall.</p>
          </div>
          <div class="box">
            <strong style="color:#0d9488;">5. Bartle Ch. 2–4.1 Core</strong>
            <p style="font-size:13.5px;margin-top:6px;">Order properties, monotone sequences, geometric series, Euler limit, and Sec 4.1 functional limits.</p>
          </div>
          <div class="box">
            <strong style="color:#0d9488;">6. Portable Digital Artifact</strong>
            <p style="font-size:13.5px;margin-top:6px;">Interactive SVG &amp; 3D charts, 3 career scenarios, live URL, and offline HTML export.</p>
          </div>
        </div>
      </div>
      <div class="slide-footer">
        <span>${escapeHtml(meta.studentName)} · ${escapeHtml(meta.courseTitle)}</span>
        <span>Slide 3 of 12</span>
      </div>
    </section>

    <!-- SLIDE 4: MATHEMATICAL MODEL -->
    <section class="slide" data-note="Explain the two phases in simple words: first we fill the wealth tank while working, then we draw inflation-adjusted monthly expenses in retirement.">
      <div class="slide-header">
        <div>
          <div class="kicker">03 · Financial Mathematical Model &amp; Formula Guide</div>
          <h2>Two-Phase Lifecycle &amp; Plain-English Formula Breakdown</h2>
        </div>
      </div>
      <div class="slide-body">
        <div class="grid-2">
          <div class="box navy">
            <div style="font-size:12px;color:#99f6e4;">PHASE 1: WORKING YEARS (n = ${result.totalMonths} months)</div>
            <h3 style="color:#fff;margin:6px 0;">Filling the Savings Tank</h3>
            <p style="font-size:13.5px;color:#e2e8f0;line-height:1.55;">
              Monthly rate <span class="mono">i = (1+r)<sup>1/12</sup>&minus;1 = ${formatPercent(i * 100, 4)}</span>.<br/>
              <strong>Why 12th root?</strong> Because monthly profits compound on themselves—multiplying <span class="mono">(1+i)</span> twelve times equals exactly <span class="mono">1+r</span>.
            </p>
          </div>
          <div class="box teal">
            <div style="font-size:12px;color:#0f766e;font-weight:700;">PHASE 2: RETIREMENT (m = ${result.retirementMonths} months)</div>
            <h3 style="margin:6px 0;">Draining with Inflation-Indexed Bills</h3>
            <p style="font-size:13.5px;line-height:1.55;">
              Monthly inflation <span class="mono">&pi;<sub>m</sub> = (1+&pi;)<sup>1/12</sup>&minus;1</span>.<br/>
              Each month&apos;s living bill <span class="mono">W<sub>k</sub> = W<sub>0</sub>(1+&pi;<sub>m</sub>)<sup>k&minus;1</sup></span> keeps the exact same real grocery basket affordable.
            </p>
          </div>
        </div>
        <div class="math-display" style="font-size:18px;">
          Total Corpus FV = PV(1 + i)<sup>n</sup> + PMT &middot; [(1 + i)<sup>n</sup> &minus; 1] / i
        </div>
        <div class="box" style="padding:10px 16px;font-size:13px;">
          <strong>Symbol Guide:</strong> <span class="mono">PV</span> = money you already have today · <span class="mono">PMT</span> = fixed monthly saving · <span class="mono">(1+i)<sup>n</sup></span> = snowball growth on initial savings · <span class="mono">[(1+i)<sup>n</sup>&minus;1]/i</span> = sum of geometric series of monthly deposits.
        </div>
      </div>
      <div class="slide-footer">
        <span>${escapeHtml(meta.studentName)} · ${escapeHtml(meta.courseTitle)}</span>
        <span>Slide 4 of 12</span>
      </div>
    </section>

    <!-- SLIDE 5: BARTLE TOPIC 1 - MONOTONE SEQUENCES -->
    <section class="slide" data-note="Tell Dr Asif Sahb: 'In Bartle 4th Ed. Section 3.1 & Theorem 3.3.2, a sequence is monotone increasing if x_n >= x_{n-1}. Like rolling a snowball downhill, every month adds interest i*x_{n-1} plus new savings PMT.'">
      <div class="slide-header">
        <div>
          <div class="kicker">04 · Bartle &amp; Sherbert (4th Ed.) · Sec 3.1, 3.3 &amp; 3.6</div>
          <h2>Monotone Sequences: The Compounding Snowball</h2>
        </div>
      </div>
      <div class="slide-body">
        <div class="math-display">
          x<sub>n</sub> = (1 + i)x<sub>n&minus;1</sub> + PMT &nbsp;&nbsp;&Longrightarrow;&nbsp;&nbsp; &Delta;x<sub>n</sub> = x<sub>n</sub> &minus; x<sub>n&minus;1</sub> = i&middot;x<sub>n&minus;1</sub> + PMT &gt; 0
        </div>
        <div class="grid-2">
          <div class="box">
            <h3 style="margin-top:0;">Simple Idea &amp; Bartle Proof</h3>
            <ul>
              <li><strong>Everyday Snowball Idea:</strong> Next month&apos;s balance equals this month&apos;s balance + monthly interest (<span class="mono">i&middot;x<sub>n&minus;1</sub></span>) + new deposit (<span class="mono">PMT</span>).</li>
              <li>Since <span class="mono">i &ge; 0</span> and <span class="mono">PMT &gt; 0</span>, every step <span class="mono">&Delta;x<sub>n</sub> &gt; 0</span> &rarr; <strong>strictly monotone increasing</strong> (Sec 3.3).</li>
              <li>Unbounded above (<span class="mono">i &gt; 0</span>) &rarr; <span class="mono">x<sub>n</sub> &rarr; +&infin;</span> (Sec 3.6).</li>
            </ul>
          </div>
          <div class="box teal">
            <h3 style="margin-top:0;">Live Numerical Verification</h3>
            <div class="mono" style="font-size:13px;line-height:1.8;">
              x<sub>0</sub> = ${escapeHtml(formatCurrency(s0, currency))}<br/>
              x<sub>1</sub> = ${escapeHtml(formatCurrency(s1, currency))}<br/>
              x<sub>2</sub> = ${escapeHtml(formatCurrency(s2, currency))}<br/>
              x<sub>3</sub> = ${escapeHtml(formatCurrency(s3, currency))}<br/>
              &hellip;<br/>
              <strong>x<sub>${result.totalMonths}</sub> = ${escapeHtml(formatCurrency(result.estimatedRetirementSavings, currency))}</strong>
            </div>
          </div>
        </div>
      </div>
      <div class="slide-footer">
        <span>${escapeHtml(meta.studentName)} · Bartle &amp; Sherbert 4th Edition</span>
        <span>Slide 5 of 12</span>
      </div>
    </section>

    <!-- SLIDE 6: BARTLE SEC 4.1 - LIMITS OF FUNCTIONS -->
    <section class="slide" data-note="Explain simply: What if someone keeps cash at 0% profit (e.g. a safe at home)? The fraction gives 0/0, which crashes naive formulas. Bartle Sec 4.1 proves the limit is simply n*PMT (adding cash without profit)!">
      <div class="slide-header">
        <div>
          <div class="kicker">05 · Bartle &amp; Sherbert (4th Ed.) · Chapter 4, Section 4.1</div>
          <h2>Limits of Functions: Safe Cash (0% Interest) &amp; Cluster Points</h2>
        </div>
      </div>
      <div class="slide-body">
        <div class="math-display">
          F(i) = PMT &middot; [(1 + i)<sup>n</sup> &minus; 1] / i &nbsp;&nbsp;(for i &gt; 0) &nbsp;&nbsp;&Longrightarrow;&nbsp;&nbsp; lim<sub>i&rarr;0<sup>+</sup></sub> F(i) = n &middot; PMT
        </div>
        <div class="grid-2">
          <div class="box">
            <h3 style="margin-top:0;">Real-Life Case &amp; Sec 4.1 Explanation</h3>
            <ul>
              <li><strong>Zero-Interest Cash Box:</strong> Saving <span class="mono">PMT</span> monthly at 0% profit gives <span class="mono">0/0</span> in the standard formula!</li>
              <li><span class="mono">0</span> is a <strong>cluster point</strong> of <span class="mono">A = (0, &infin;)</span> (Sec 4.1). Binomial expansion gives <span class="mono">[(1+i)<sup>n</sup> &minus; 1]/i = n + C(n,2)i + &hellip; &rarr; n</span>.</li>
              <li>So the limit equals <span class="mono">n &middot; PMT</span>—just adding your deposits with zero interest.</li>
            </ul>
          </div>
          <div class="box teal">
            <h3 style="margin-top:0;">Sequential Criterion (Theorem 4.1.8)</h3>
            <p style="font-size:13.5px;line-height:1.65;">
              For any sequence <span class="mono">i<sub>k</sub> &rarr; 0<sup>+</sup></span>, <span class="mono">F(i<sub>k</sub>) &rarr; n&middot;PMT</span>. Our engine handles <span class="mono">i = 0</span> continuously, avoiding division-by-zero crashes while preserving exact real-world intuition.
            </p>
          </div>
        </div>
      </div>
      <div class="slide-footer">
        <span>${escapeHtml(meta.studentName)} · Bartle &amp; Sherbert 4th Edition</span>
        <span>Slide 6 of 12</span>
      </div>
    </section>

    <!-- SLIDE 7: BARTLE TOPIC 3 - MONOTONE CONVERGENCE & EULER LIMIT -->
    <section class="slide" data-note="Simple analogy: Even if a bank pays profit every hour or every second instead of once a year, returns do not become infinite—Bartle Example 3.3.6 proves they hit a natural ceiling e^r.">
      <div class="slide-header">
        <div>
          <div class="kicker">06 · Bartle &amp; Sherbert (4th Ed.) · Theorem 3.3.2 &amp; Example 3.3.6</div>
          <h2>Euler’s Limit: Why Faster Compounding Has a Natural Ceiling</h2>
        </div>
      </div>
      <div class="slide-body">
        <div class="math-display">
          lim<sub>m&rarr;&infin;</sub> (1 + r/m)<sup>m</sup> = e<sup>r</sup> &nbsp;&nbsp;&nbsp;(r = ${profile.annualReturnRate}% &rArr; Ceiling e<sup>r</sup> = ${insights.continuousAnnualFactor.toFixed(6)})
        </div>
        <table>
          <thead>
            <tr>
              <th>Compounding Frequency</th>
              <th class="num">Periods m / yr</th>
              <th class="num">Growth Factor (1 + r/m)<sup>m</sup></th>
              <th class="num">Gap |e<sup>r</sup> &minus; (1+r/m)<sup>m</sup>|</th>
              <th class="num">Resulting Corpus</th>
            </tr>
          </thead>
          <tbody>
            ${insights.limitComparison
              .filter((r) => [1, 4, 12, 365, 525600].includes(r.m))
              .map(
                (r) => `<tr>
                  <td>${escapeHtml(r.label)}</td>
                  <td class="num">${r.m.toLocaleString('en-US')}</td>
                  <td class="num">${r.annualFactor.toFixed(7)}</td>
                  <td class="num">${r.absoluteErrorFromExp.toExponential(3)}</td>
                  <td class="num">${escapeHtml(formatCurrency(r.corpusWithFrequency, currency))}</td>
                </tr>`
              )
              .join('')}
            <tr style="background:#f0fdfa;font-weight:700;">
              <td>Continuous Limit (m &rarr; &infin;)</td>
              <td class="num">&infin;</td>
              <td class="num">${insights.continuousAnnualFactor.toFixed(7)}</td>
              <td class="num">0.000e+0</td>
              <td class="num">${escapeHtml(formatCurrency(insights.continuousCorpusDiscretePMT, currency))}</td>
            </tr>
          </tbody>
        </table>
        <div class="box" style="padding:10px 16px;font-size:13px;">
          <strong>Intuition:</strong> Moving from yearly to monthly adds noticeable return, but going from daily (<span class="mono">m=365</span>) to continuous (<span class="mono">m&rarr;&infin;</span>) barely changes the 4th decimal place—verified by Bartle&apos;s Monotone Convergence Theorem.
        </div>
      </div>
      <div class="slide-footer">
        <span>${escapeHtml(meta.studentName)} · Bartle &amp; Sherbert 4th Edition</span>
        <span>Slide 7 of 12</span>
      </div>
    </section>

    <!-- SLIDE 8: BARTLE TOPIC 4 - GEOMETRIC SERIES & CAUCHY/RATIO TEST -->
    <section class="slide" data-note="Use the water tank analogy: profit fills the tank (i_post) while inflation-indexed bills drain it (pi_m). The Ratio Test number q tells us immediately whether the fund holds out or runs dry.">
      <div class="slide-header">
        <div>
          <div class="kicker">07 · Bartle &amp; Sherbert (4th Ed.) · Sec 3.5 Cauchy &amp; Sec 3.7 Series</div>
          <h2>Pension Water Tank: Geometric Series &amp; Ratio Test</h2>
        </div>
      </div>
      <div class="slide-body">
        <div class="math-display">
          PV<sub>req</sub> = &Sigma;<sub>k=1..m</sub> [W<sub>0</sub>/(1+i<sub>post</sub>)] &middot; q<sup>k&minus;1</sup>, &nbsp;&nbsp; where &nbsp; q = (1 + &pi;<sub>m</sub>) / (1 + i<sub>post</sub>) = ${qRatio.toFixed(6)}
        </div>
        <div class="grid-2">
          <div class="box teal">
            <h3 style="margin-top:0;">Water Tank &amp; Ratio Test Meaning</h3>
            <ul>
              <li><strong>Formula Explained:</strong> Each future monthly bill <span class="mono">W<sub>k</sub></span> is discounted back to retirement day, forming a geometric series with ratio <span class="mono">q</span>.</li>
              <li><strong>Case q &lt; 1 (Return &gt; Inflation):</strong> By Sec 3.7, infinite sum converges; partial sums are Cauchy (Sec 3.5).</li>
              <li><strong>Case q &ge; 1 (Inflation &ge; Return):</strong> Bills outgrow yield; tank empties early.</li>
            </ul>
          </div>
          <div class="box">
            <h3 style="margin-top:0;">Active Pension Simulation</h3>
            <p style="font-size:14px;line-height:1.8;">
              Monthly Expense at Age ${profile.retirementAge}: <strong class="mono">${escapeHtml(formatCurrency(result.estimatedMonthlyExpenseAtRetirement, currency))}</strong><br/>
              Required Target Corpus: <strong class="mono">${escapeHtml(formatCurrency(result.requiredRetirementCorpus, currency))}</strong><br/>
              Estimated Fund Duration: <strong class="mono">${result.sustainsBeyondHorizon ? '60+ yrs (Perpetual)' : `${result.estimatedSustainabilityYears.toFixed(1)} years`}</strong>
            </p>
          </div>
        </div>
      </div>
      <div class="slide-footer">
        <span>${escapeHtml(meta.studentName)} · Bartle &amp; Sherbert 4th Edition</span>
        <span>Slide 8 of 12</span>
      </div>
    </section>

    <!-- SLIDE 9: INFLATION & GROWTH TRAJECTORY -->
    <section class="slide" data-note="Explain the Grocery Basket Test: the dark blue curve shows money on paper, but the teal curve shows what groceries and bills it actually buys in today's prices.">
      <div class="slide-header">
        <div>
          <div class="kicker">08 · Real-Life Grocery Basket Test &amp; Inflation</div>
          <h2>Nominal Wealth vs. Real Purchasing Power</h2>
        </div>
      </div>
      <div class="slide-body">
        <div style="display:flex;gap:18px;font-size:12.5px;font-weight:600;">
          <span><span style="display:inline-block;width:14px;height:3px;background:#1e3a8a;vertical-align:middle;margin-right:6px;"></span>Nominal Corpus (${escapeHtml(formatCompactCurrency(result.estimatedRetirementSavings, currency))})</span>
          <span><span style="display:inline-block;width:14px;height:3px;background:#0d9488;vertical-align:middle;margin-right:6px;"></span>Real Purchasing Power (${escapeHtml(formatCompactCurrency(result.purchasingPowerOfCorpus, currency))})</span>
          <span><span style="display:inline-block;width:14px;border-top:2px dashed #64748b;vertical-align:middle;margin-right:6px;"></span>Personal Principal (${escapeHtml(formatCompactCurrency(result.totalPersonalContribution, currency))})</span>
        </div>
        ${growthChartSvg}
        <div class="box" style="padding:12px 16px;font-size:13.5px;">
          <strong>Grocery Basket Meaning:</strong> At ${profile.annualInflationRate}% annual inflation over ${result.remainingYears} years, prices multiply by <strong class="mono">${result.inflationMultiplier.toFixed(2)}&times;</strong>. True after-inflation Fisher return is <span class="mono">(1+r)/(1+&pi;)&minus;1 = <strong>${result.realAnnualReturnPercent.toFixed(2)}%</strong>/yr</span>.
        </div>
      </div>
      <div class="slide-footer">
        <span>${escapeHtml(meta.studentName)} · ${escapeHtml(meta.courseTitle)}</span>
        <span>Slide 9 of 12</span>
      </div>
    </section>

    <!-- SLIDE 10: 3 TEST SCENARIOS -->
    <section class="slide" data-note="Point out the biggest lesson: Early Career saves only PKR 10,000/mo and reaches PKR 36.8M, beating Late Career (PKR 40,000/mo -> PKR 10.6M) by more than 3.4x because n=420 sits in the exponent!">
      <div class="slide-header">
        <div>
          <div class="kicker">09 · Empirical Testing Scenarios (10% Return, 6% Inflation)</div>
          <h2>Early vs. Mid vs. Late Career Comparison</h2>
        </div>
      </div>
      <div class="slide-body">
        <table>
          <thead>
            <tr>
              <th>Scenario</th>
              <th class="num">Age (n)</th>
              <th class="num">PV</th>
              <th class="num">PMT / mo</th>
              <th class="num">Personal Total</th>
              <th class="num">Final Corpus</th>
              <th class="num">Multiple</th>
            </tr>
          </thead>
          <tbody>
            ${scenarios
              .map(
                (s) => `<tr>
                  <td><strong>${escapeHtml(s.title)}</strong></td>
                  <td class="num">${s.profile.currentAge}&rarr;${s.profile.retirementAge} (${s.res.totalMonths})</td>
                  <td class="num">${escapeHtml(formatCompactCurrency(s.profile.currentSavings, currency))}</td>
                  <td class="num">${escapeHtml(formatCurrency(s.profile.monthlyContribution, currency))}</td>
                  <td class="num">${escapeHtml(formatCompactCurrency(s.res.totalPersonalContribution, currency))}</td>
                  <td class="num"><strong>${escapeHtml(formatCurrency(s.res.estimatedRetirementSavings, currency))}</strong></td>
                  <td class="num" style="color:#0d9488;font-weight:700;">${s.res.growthMultiple.toFixed(2)}&times;</td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
        <div style="margin-top:6px;">
          ${scenarios
            .map((s) => {
              const pct = (s.res.estimatedRetirementSavings / maxScenarioCorpus) * 100;
              return `<div style="margin-bottom:10px;">
                <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px;">
                  <strong>${escapeHtml(s.title)}</strong>
                  <span class="mono">${escapeHtml(formatCurrency(s.res.estimatedRetirementSavings, currency))}</span>
                </div>
                <div class="bar-bg"><div class="bar-fill" style="width:${pct.toFixed(1)}%;"></div></div>
              </div>`;
            })
            .join('')}
        </div>
      </div>
      <div class="slide-footer">
        <span>${escapeHtml(meta.studentName)} · ${escapeHtml(meta.courseTitle)}</span>
        <span>Slide 10 of 12</span>
      </div>
    </section>

    <!-- SLIDE 11: LIVE DEMO & TECHNOLOGY -->
    <section class="slide" data-note="Click the Live Digital Artifact link if internet is available in class to show the live calculator, sliders, and animated Bartle sequence!">
      <div class="slide-header">
        <div>
          <div class="kicker">10 · Digital Innovation &amp; Live Demonstration</div>
          <h2>Technology Stack &amp; Live Digital Artifact Access</h2>
        </div>
      </div>
      <div class="slide-body">
        <div class="grid-2">
          <div class="box">
            <h3 style="margin-top:0;">Engineering Architecture</h3>
            <ul>
              <li><strong>Pure Mathematical Core:</strong> Isolated TypeScript numerical engine (<span class="mono">retirementEngine.ts</span>) with zero hardcoded results.</li>
              <li><strong>Interactive UI:</strong> React 19 + Tailwind CSS + KaTeX mathematical typesetting + custom SVG charts.</li>
              <li><strong>Offline Portability:</strong> Exports standalone interactive HTML &amp; presentation digital artifacts.</li>
            </ul>
          </div>
          <div class="box navy">
            <h3 style="margin-top:0;color:#99f6e4;">Live Digital Artifact URL</h3>
            <p style="font-size:13px;color:#e2e8f0;word-break:break-all;margin-bottom:14px;">
              ${escapeHtml(SHARED_LIVE_URL)}
            </p>
            <a class="btn btn-teal" href="${escapeHtml(SHARED_LIVE_URL)}" target="_blank" rel="noopener noreferrer">Launch Live Digital Artifact</a>
          </div>
        </div>
      </div>
      <div class="slide-footer">
        <span>${escapeHtml(meta.studentName)} · ${escapeHtml(meta.courseTitle)}</span>
        <span>Slide 11 of 12</span>
      </div>
    </section>

    <!-- SLIDE 12: LIMITATIONS & CONCLUSION -->
    <section class="slide" data-note="Close politely: summarize the key mathematical takeaway, acknowledge model limitations, and invite questions from Dr Asif Sahb and classmates.">
      <div class="slide-header">
        <div>
          <div class="kicker">11 · Limitations, Disclaimer &amp; Conclusion</div>
          <h2>Key Takeaways &amp; Questions</h2>
        </div>
      </div>
      <div class="slide-body">
        <div class="box amber">
          <strong style="color:#92400e;">Limitations &amp; Financial Disclaimer</strong>
          <p style="font-size:13.5px;margin-top:6px;color:#78350f;">
            Projected returns and inflation are hypothetical deterministic assumptions; actual market returns vary. Taxes, management fees, and unexpected shocks are excluded. This is an academic digital artifact for ${escapeHtml(meta.courseTitle)}, not professional financial advice.
          </p>
        </div>
        <div class="box teal" style="text-align:center;padding:24px;">
          <h3 style="margin:0 0 8px;font-size:22px;color:#0f766e;">Conclusion</h3>
          <p style="font-size:16px;max-width:780px;margin:0 auto;">
            Real Analysis theorems from <strong>Bartle &amp; Sherbert (4th Ed., Chapter 2 – Section 4.1)</strong> provide the exact quantitative machinery for lifelong financial security. <strong>Time (n) in the exponent beats monthly deposit size (PMT).</strong>
          </p>
          <div style="margin-top:18px;font-size:18px;font-weight:700;color:#172554;">
            Thank You, ${escapeHtml(meta.instructorName)}! · Any Questions?
          </div>
        </div>
      </div>
      <div class="slide-footer">
        <span>${escapeHtml(meta.studentName)} (${escapeHtml(meta.rollNumber)}) · ${escapeHtml(meta.groupName)}</span>
        <span>Slide 12 of 12</span>
      </div>
    </section>
  </div>

  <div id="speaker-notes" class="speaker-notes"></div>

  <script>
    const slides = Array.from(document.querySelectorAll('.slide'));
    let idx = 0;
    let showNotes = false;

    function renderSlide() {
      slides.forEach((s, i) => s.classList.toggle('active', i === idx));
      document.getElementById('slide-counter').textContent = 'Slide ' + (idx + 1) + ' / ' + slides.length;
      const noteEl = document.getElementById('speaker-notes');
      const noteText = slides[idx].getAttribute('data-note') || '';
      noteEl.innerHTML = '<strong>Speaker Note (For Presentation):</strong> ' + noteText;
      noteEl.classList.toggle('visible', showNotes);
    }

    function nextSlide() {
      if (idx < slides.length - 1) { idx++; renderSlide(); }
    }

    function prevSlide() {
      if (idx > 0) { idx--; renderSlide(); }
    }

    function toggleNotes() {
      showNotes = !showNotes;
      renderSlide();
    }

    function toggleFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        prevSlide();
      }
    });

    renderSlide();
  </script>
</body>
</html>`;
}

export function downloadPresentationHtml(
  profile: RetirementProfile,
  result: RetirementCalculationResult,
  currency: CurrencyCode,
  meta: ReportMetadata
): void {
  const html = generatePresentationHtml(profile, result, currency, meta);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const safeName = (meta.studentName || 'Group4')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_');
  const a = document.createElement('a');
  a.href = url;
  a.download = `MATH303_Presentation_Artifact_${safeName}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
