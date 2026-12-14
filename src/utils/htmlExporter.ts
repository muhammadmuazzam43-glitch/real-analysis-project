import {
  RetirementCalculationResult,
  RetirementProfile,
} from '../math/retirementEngine';
import { CurrencyCode } from './formatters';

export interface ReportMetadata {
  studentName: string;
  rollNumber: string;
  groupName: string;
  instructorName: string;
  courseTitle: string;
  institution: string;
}

export const DEFAULT_REPORT_METADATA: ReportMetadata = {
  studentName: 'M Muazzam & Shahzaib',
  rollNumber: 'BSM-24-15 & BSM-24-67',
  groupName: 'Group 4',
  instructorName: 'Dr Asif Sahb',
  courseTitle: 'MATH 303 – Real Analysis I',
  institution: 'Department of Mathematics',
};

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

export function generateStandaloneHtml(
  profile: RetirementProfile,
  _result: RetirementCalculationResult,
  currency: CurrencyCode,
  meta: ReportMetadata
): string {
  const generatedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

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

  const liveUrlWithState = `${SHARED_LIVE_URL}/?${params.toString()}`;
  const initialJson = JSON.stringify({ profile, currency, meta, liveUrl: SHARED_LIVE_URL });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Real Analysis Digital Artifact — ${escapeHtml(meta.studentName)}</title>
  <style>
    :root {
      --primary: #1e3a8a;
      --primary-dark: #172554;
      --teal: #0d9488;
      --bg: #f8fafc;
      --card: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #475569;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.55;
      padding: 20px 14px 48px;
    }
    .container { max-width: 1120px; margin: 0 auto; }
    .hero {
      background: linear-gradient(135deg, #172554 0%, #1e3a8a 58%, #0f766e 100%);
      color: #fff;
      padding: 26px 28px;
      border-radius: 16px;
      margin-bottom: 18px;
    }
    .kicker { font-size: 12px; font-weight: 700; color: #99f6e4; letter-spacing: 0.03em; }
    .hero h1 { margin: 6px 0 10px; font-size: 24px; line-height: 1.25; }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
      gap: 10px;
      margin-top: 14px;
      padding-top: 14px;
      border-top: 1px solid rgba(255,255,255,0.2);
      font-size: 12.5px;
    }
    .meta-item span { display: block; color: #cbd5e1; font-size: 11px; }
    .meta-item strong { color: #fff; }
    .link-bar {
      margin-top: 14px;
      padding: 10px 14px;
      background: rgba(15, 23, 42, 0.35);
      border: 1px solid rgba(255,255,255,0.2);
      border-radius: 10px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 12px;
    }
    .link-bar a {
      color: #99f6e4;
      font-family: ui-monospace, monospace;
      word-break: break-all;
      text-decoration: underline;
    }
    .btn {
      display: inline-block;
      border: none;
      cursor: pointer;
      padding: 8px 14px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;
    }
    .btn-teal { background: #14b8a6; color: #042f2e; }
    .btn-primary { background: var(--primary); color: #fff; }
    .btn-light { background: #f1f5f9; color: #0f172a; border: 1px solid var(--border); }
    .tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 16px;
    }
    .tab-btn {
      padding: 9px 15px;
      border-radius: 9px;
      border: 1px solid var(--border);
      background: #fff;
      color: var(--muted);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .tab-btn.active {
      background: var(--primary);
      color: #fff;
      border-color: var(--primary);
    }
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 20px 22px;
      margin-bottom: 18px;
    }
    h2 { margin: 0 0 12px; font-size: 18px; color: var(--primary); }
    h3 { margin: 14px 0 8px; font-size: 15px; color: var(--text); }
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 14px;
    }
    label { display: block; font-size: 12px; font-weight: 600; color: var(--muted); margin-bottom: 4px; }
    input, select {
      width: 100%;
      padding: 8px 10px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font-family: ui-monospace, monospace;
      font-size: 13px;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
      margin-top: 14px;
    }
    .kpi {
      padding: 14px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: #f8fafc;
    }
    .kpi.dark { background: linear-gradient(135deg, #172554, #1e3a8a); color: #fff; border-color: #1e3a8a; }
    .kpi.dark .kpi-lbl { color: #99f6e4; }
    .kpi.dark .kpi-val { color: #fff; }
    .kpi-lbl { font-size: 11.5px; color: var(--muted); font-weight: 600; }
    .kpi-val { font-size: 18px; font-weight: 700; font-family: ui-monospace, monospace; margin-top: 4px; color: var(--primary-dark); }
    .kpi-sub { font-size: 11px; margin-top: 3px; opacity: 0.82; }
    .formula-box {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 13px 16px;
      font-family: "Cambria Math", "Times New Roman", Georgia, serif;
      font-size: 16px;
      margin: 10px 0;
      overflow-x: auto;
    }
    .bartle-box {
      background: #f0fdfa;
      border: 1px solid #99f6e4;
      border-radius: 10px;
      padding: 14px 16px;
      margin: 10px 0;
      font-size: 13.5px;
    }
    .sir-box {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 10px;
      padding: 14px 16px;
      margin: 10px 0;
      font-size: 13.5px;
    }
    table { width: 100%; border-collapse: collapse; font-size: 12.5px; margin-top: 10px; }
    th, td { padding: 8px 10px; border-bottom: 1px solid var(--border); text-align: left; }
    th { background: #f1f5f9; font-weight: 600; }
    td.num, th.num { text-align: right; font-family: ui-monospace, monospace; }
    .hidden { display: none; }
    .disclaimer {
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 10px;
      padding: 14px;
      font-size: 12px;
      color: #78350f;
    }
    @media print {
      .no-print { display: none !important; }
      body { background: #fff; padding: 0; }
      .tab-panel { display: block !important; }
    }
  </style>
</head>
<body>
  <div class="container">
    <header class="hero">
      <div class="kicker">${escapeHtml(meta.courseTitle)} · ${escapeHtml(meta.institution)} · Digital Artifact</div>
      <h1>Retirement &amp; Pension Planning Application — Real Analysis (Bartle &amp; Sherbert, 4th Ed., Ch. 2 – Sec 4.1)</h1>
      <div class="meta-grid">
        <div class="meta-item"><span>Prepared By</span><strong>${escapeHtml(meta.studentName)}</strong></div>
        <div class="meta-item"><span>Roll Numbers</span><strong>${escapeHtml(meta.rollNumber)}</strong></div>
        <div class="meta-item"><span>Group</span><strong>${escapeHtml(meta.groupName)}</strong></div>
        <div class="meta-item"><span>Submitted To</span><strong>${escapeHtml(meta.instructorName)}</strong></div>
        <div class="meta-item"><span>Generated</span><strong>${escapeHtml(generatedDate)}</strong></div>
      </div>
      <div class="link-bar no-print">
        <div>
          <strong>Live Web App Link:</strong>
          <a href="${escapeHtml(liveUrlWithState)}" target="_blank" rel="noopener noreferrer">${escapeHtml(SHARED_LIVE_URL)}</a>
        </div>
        <div style="display:flex;gap:8px;">
          <a class="btn btn-teal" href="${escapeHtml(liveUrlWithState)}" target="_blank" rel="noopener noreferrer">Open Live App</a>
          <button class="btn btn-light" onclick="window.print()">Print / Save PDF</button>
        </div>
      </div>
    </header>

    <div class="tabs no-print">
      <button class="tab-btn active" onclick="switchTab('calc', this)">1. Live Calculator &amp; Chart</button>
      <button class="tab-btn" onclick="switchTab('bartle', this)">2. Bartle Ch. 2 – Sec 4.1 Proofs</button>
      <button class="tab-btn" onclick="switchTab('scenarios', this)">3. 3 Test Scenarios</button>
      <button class="tab-btn" onclick="switchTab('report', this)">4. Short Academic Report</button>
    </div>

    <!-- TAB 1: INTERACTIVE CALCULATOR -->
    <section id="tab-calc" class="tab-panel">
      <div class="card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
          <h2 style="margin:0;">Interactive Retirement Calculator (Offline Digital Artifact)</h2>
          <div style="display:flex;gap:8px;align-items:center;">
            <select id="cur" onchange="recalc()" style="width:auto;">
              <option value="PKR">PKR</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="AED">AED</option>
            </select>
            <button class="btn btn-light" onclick="loadPreset(0)">Early (25)</button>
            <button class="btn btn-light" onclick="loadPreset(1)">Mid (40)</button>
            <button class="btn btn-light" onclick="loadPreset(2)">Late (50)</button>
          </div>
        </div>
        <div class="form-grid">
          <div><label>Current Age</label><input id="age" type="number" min="18" max="85" oninput="recalc()"/></div>
          <div><label>Retirement Age</label><input id="ret" type="number" min="25" max="95" oninput="recalc()"/></div>
          <div><label>Expected Lifespan</label><input id="life" type="number" min="45" max="115" oninput="recalc()"/></div>
          <div><label>Current Savings (PV)</label><input id="pv" type="number" min="0" step="10000" oninput="recalc()"/></div>
          <div><label>Monthly Contribution (PMT)</label><input id="pmt" type="number" min="0" step="1000" oninput="recalc()"/></div>
          <div><label>Annual Return (%)</label><input id="r" type="number" min="0" max="35" step="0.5" oninput="recalc()"/></div>
          <div><label>Annual Inflation (%)</label><input id="inf" type="number" min="0" max="30" step="0.5" oninput="recalc()"/></div>
          <div><label>Current Monthly Expenses</label><input id="exp" type="number" min="0" step="1000" oninput="recalc()"/></div>
          <div><label>Post-Retirement Return (%)</label><input id="post" type="number" min="0" max="30" step="0.5" oninput="recalc()"/></div>
        </div>
        <div id="validation-msg" style="color:#b91c1c;font-size:12.5px;font-weight:600;margin-top:10px;"></div>
        <div class="kpi-grid" id="kpi-container"></div>
      </div>

      <div class="card">
        <h2>Retirement Savings Growth Over Time (Interactive SVG)</h2>
        <div id="chart-container"></div>
      </div>
    </section>

    <!-- TAB 2: BARTLE 4TH ED. CH 2 - SEC 4.1 -->
    <section id="tab-bartle" class="tab-panel hidden">
      <div class="card">
        <h2>Real Analysis Foundation — Bartle &amp; Sherbert (4th Edition, Ch. 2 to Sec 4.1)</h2>

        <h3>Chapter 2: Bernoulli’s Inequality, Completeness &amp; Archimedean Property (Sec 2.1, 2.3, 2.4)</h3>
        <div class="formula-box">
          Bernoulli (Ex 2.1.13): (1 + i)<sup>n</sup> &ge; 1 + n&middot;i &nbsp;&nbsp;|&nbsp;&nbsp; Completeness (2.3.6): sup{(1 + r/m)<sup>m</sup>} = e<sup>r</sup> &nbsp;&nbsp;|&nbsp;&nbsp; Archimedean (2.4.3): &exist; n &isin; &Nopf; : n&middot;PMT &gt; Target
        </div>
        <div class="bartle-box" id="bartle-ch2-live"></div>

        <h3>Chapter 3: Monotone Sequences &amp; Euler’s Limit (Sec 3.1, Theorem 3.3.2 &amp; Ex 3.3.6)</h3>
        <div class="formula-box">
          x<sub>n</sub> = (1 + i)x<sub>n&minus;1</sub> + PMT &nbsp;&nbsp;&Longrightarrow;&nbsp;&nbsp; lim<sub>m&rarr;&infin;</sub> (1 + r/m)<sup>m</sup> = e<sup>r</sup>
        </div>
        <div class="bartle-box" id="bartle-seq-live"></div>

        <h3>Chapter 3 (Sec 3.7): Finite Geometric Series &amp; Ratio Test Convergence</h3>
        <div class="formula-box">
          s<sub>n</sub> = &Sigma;<sub>k=0..n&minus;1</sub> PMT(1+i)<sup>k</sup> = PMT[(1+i)<sup>n</sup> &minus; 1] / i &nbsp;&nbsp;|&nbsp;&nbsp; Pension Ratio q = (1+&pi;<sub>m</sub>)/(1+i<sub>post</sub>)
        </div>
        <div class="bartle-box" id="bartle-series-live"></div>

        <h3>Chapter 4 (Section 4.1): Limits of Functions &amp; Sequential Criterion (Theorem 4.1.8)</h3>
        <div class="formula-box">
          F(i) = PMT &middot; [(1 + i)<sup>n</sup> &minus; 1] / i &nbsp;&nbsp;(i &gt; 0) &nbsp;&nbsp;&Longrightarrow;&nbsp;&nbsp; lim<sub>i&rarr;0<sup>+</sup></sub> F(i) = n &middot; PMT
        </div>
        <div class="sir-box">
          <strong>Presentation Summary for ${escapeHtml(meta.instructorName)}:</strong>
          "Sir, from <strong>Chapter 2</strong>, Bernoulli’s Inequality proves compound interest beats simple interest and the Archimedean Property guarantees any goal is reachable. From <strong>Chapter 3</strong>, savings form a monotone sequence (Theorem 3.3.2), deposits form a geometric series (Sec 3.7), and compounding frequencies converge to e<sup>r</sup> (Ex 3.3.6). Finally, from <strong>Section 4.1</strong>, even though F(i) has 0/0 at i = 0, its functional limit as i &rarr; 0<sup>+</sup> exists and equals n&middot;PMT!"
        </div>
      </div>
    </section>

    <!-- TAB 3: SCENARIOS -->
    <section id="tab-scenarios" class="tab-panel hidden">
      <div class="card">
        <h2>Three Benchmark Testing Scenarios</h2>
        <p style="font-size:13px;color:#475569;">Click "Load" to test any scenario directly in the interactive calculator above.</p>
        <div style="overflow-x:auto;">
          <table>
            <thead>
              <tr>
                <th>Scenario</th>
                <th class="num">Age (Months)</th>
                <th class="num">Initial PV</th>
                <th class="num">Monthly PMT</th>
                <th class="num">Personal Principal</th>
                <th class="num">Projected Corpus</th>
                <th class="num">Real Value</th>
                <th class="num">Action</th>
              </tr>
            </thead>
            <tbody id="scenarios-tbody"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- TAB 4: REPORT -->
    <section id="tab-report" class="tab-panel hidden">
      <div class="card">
        <h2>Short Academic Project Report (${escapeHtml(meta.courseTitle)})</h2>
        <p><strong>1. Introduction &amp; Problem Statement:</strong> Retirement planning requires balancing compound exponential growth against inflation erosion. This digital artifact applies Real Analysis from Bartle &amp; Sherbert (4th Ed., Chapter 2 to Section 4.1) to compute accumulation, purchasing power, pension drawdown duration, and savings recommendations.</p>
        <p><strong>2. Mathematical Model:</strong> Accumulation uses discrete monthly compounding i = (1+r)<sup>1/12</sup> &minus; 1 with exact zero-interest functional limit handling (Bartle Sec 4.1: lim<sub>i&rarr;0+</sub> PMT[(1+i)<sup>n</sup>&minus;1]/i = n&middot;PMT). Post-retirement draws inflation-indexed expenses W<sub>k</sub> = W<sub>0</sub>(1+&pi;<sub>m</sub>)<sup>k&minus;1</sup>.</p>
        <p><strong>3. Conclusion:</strong> Time horizon n sits in the exponent (1+i)<sup>n</sup> while PMT enters linearly, explaining why early saving outperforms late catch-up contributions by multiples.</p>
      </div>
    </section>

    <footer class="disclaimer">
      <strong>Limitations &amp; Financial Disclaimer:</strong> Projections are hypothetical educational simulations prepared by <strong>${escapeHtml(meta.studentName)}</strong> (${escapeHtml(meta.rollNumber)}) for <strong>${escapeHtml(meta.courseTitle)}</strong>, submitted to <strong>${escapeHtml(meta.instructorName)}</strong>. Actual returns and inflation vary; taxes and fees are excluded. Not financial advice.
    </footer>
  </div>

  <script>
    const INIT = ${initialJson};
    const PRESETS = [
      { name: "Scenario 1: Early Career", age: 25, ret: 60, life: 80, pv: 100000, pmt: 10000, r: 10, inf: 6, exp: 50000, post: 8 },
      { name: "Scenario 2: Mid-Career", age: 40, ret: 60, life: 80, pv: 500000, pmt: 25000, r: 10, inf: 6, exp: 50000, post: 8 },
      { name: "Scenario 3: Late Career", age: 50, ret: 60, life: 80, pv: 1000000, pmt: 40000, r: 10, inf: 6, exp: 50000, post: 8 }
    ];

    function fmtCur(val, cur) {
      const n = Math.round(Number(val) || 0);
      const sym = cur === 'USD' ? '$' : cur === 'EUR' ? '€' : cur === 'GBP' ? '£' : cur + ' ';
      return (n < 0 ? '-' : '') + sym + Math.abs(n).toLocaleString('en-US');
    }

    function fmtCompact(val, cur) {
      const a = Math.abs(val);
      const sym = cur === 'USD' ? '$' : cur === 'EUR' ? '€' : cur === 'GBP' ? '£' : cur + ' ';
      const s = val < 0 ? '-' : '';
      if (a >= 1e9) return s + sym + (a / 1e9).toFixed(2) + 'B';
      if (a >= 1e6) return s + sym + (a / 1e6).toFixed(2) + 'M';
      if (a >= 1e3) return s + sym + (a / 1e3).toFixed(1) + 'K';
      return s + sym + a.toFixed(0);
    }

    function computeModel(p) {
      const yrs = Math.max(1, Math.round(p.ret - p.age));
      const n = yrs * 12;
      const retYrs = Math.max(1, Math.round(p.life - p.ret));
      const m = retYrs * 12;
      const r = Math.max(0, p.r) / 100;
      const pi = Math.max(0, p.inf) / 100;
      const rPost = Math.max(0, p.post) / 100;
      const i = r === 0 ? 0 : Math.pow(1 + r, 1 / 12) - 1;
      const piM = pi === 0 ? 0 : Math.pow(1 + pi, 1 / 12) - 1;
      const iPost = rPost === 0 ? 0 : Math.pow(1 + rPost, 1 / 12) - 1;

      const existingFV = i === 0 ? p.pv : p.pv * Math.pow(1 + i, n);
      const contribFV = i === 0 ? p.pmt * n : p.pmt * ((Math.pow(1 + i, n) - 1) / i);
      const totalFV = existingFV + contribFV;
      const totalPrincipal = p.pv + p.pmt * n;
      const growth = totalFV - totalPrincipal;
      const infMult = Math.pow(1 + pi, yrs);
      const realCorpus = totalFV / infMult;
      const w0 = p.exp * infMult;

      let reqCorpus = 0;
      if (w0 > 0) {
        if (Math.abs(iPost - piM) < 1e-10) reqCorpus = (m * w0) / (1 + iPost);
        else {
          const q = (1 + piM) / (1 + iPost);
          reqCorpus = w0 * (1 - Math.pow(q, m)) / (iPost - piM);
        }
      }
      const gap = Math.max(0, reqCorpus - totalFV);
      const needed = Math.max(0, reqCorpus - existingFV);
      let sugPMT = 0;
      if (needed > 0) {
        sugPMT = i === 0 ? needed / n : (needed * i) / (Math.pow(1 + i, n) - 1);
      }

      const schedule = [];
      for (let yr = 0; yr <= yrs; yr++) {
        const mo = yr * 12;
        const nom = (i === 0 ? p.pv : p.pv * Math.pow(1 + i, mo)) + (i === 0 ? p.pmt * mo : p.pmt * ((Math.pow(1 + i, mo) - 1) / i));
        schedule.push({
          age: p.age + yr,
          nom: nom,
          real: nom / Math.pow(1 + pi, yr),
          prin: p.pv + p.pmt * mo
        });
      }

      return { yrs, n, r, i, piM, iPost, totalFV, totalPrincipal, growth, realCorpus, reqCorpus, gap, sugPMT, w0, schedule };
    }

    function renderChart(res, cur) {
      const d = res.schedule;
      const w = 780, h = 260, pL = 82, pR = 20, pT = 20, pB = 34;
      const pw = w - pL - pR, ph = h - pT - pB;
      const maxV = Math.max(...d.map(x => x.nom), res.reqCorpus, 100) * 1.08;
      const gx = idx => pL + (idx / Math.max(1, d.length - 1)) * pw;
      const gy = val => pT + ph - (Math.max(0, val) / maxV) * ph;

      const nomD = d.map((pt, idx) => (idx === 0 ? 'M ' : 'L ') + gx(idx).toFixed(1) + ' ' + gy(pt.nom).toFixed(1)).join(' ');
      const realD = d.map((pt, idx) => (idx === 0 ? 'M ' : 'L ') + gx(idx).toFixed(1) + ' ' + gy(pt.real).toFixed(1)).join(' ');
      const prinD = d.map((pt, idx) => (idx === 0 ? 'M ' : 'L ') + gx(idx).toFixed(1) + ' ' + gy(pt.prin).toFixed(1)).join(' ');

      let grid = '';
      [0, 0.25, 0.5, 0.75, 1].forEach(t => {
        const v = maxV * t;
        const y = gy(v).toFixed(1);
        grid += '<line x1="' + pL + '" y1="' + y + '" x2="' + (w - pR) + '" y2="' + y + '" stroke="#e2e8f0"/>';
        grid += '<text x="' + (pL - 8) + '" y="' + (Number(y) + 4) + '" text-anchor="end" font-size="11" fill="#64748b" font-family="monospace">' + fmtCompact(v, cur) + '</text>';
      });
      const step = Math.max(1, Math.floor(d.length / 6));
      d.forEach((pt, idx) => {
        if (idx % step === 0 || idx === d.length - 1) {
          grid += '<text x="' + gx(idx).toFixed(1) + '" y="' + (pT + ph + 18) + '" text-anchor="middle" font-size="11" fill="#64748b" font-family="monospace">Age ' + pt.age + '</text>';
        }
      });

      document.getElementById('chart-container').innerHTML =
        '<div style="display:flex;gap:16px;flex-wrap:wrap;font-size:12px;margin-bottom:8px;">' +
        '<span><span style="display:inline-block;width:14px;height:3px;background:#1e3a8a;vertical-align:middle;margin-right:5px;"></span>Nominal Savings</span>' +
        '<span><span style="display:inline-block;width:14px;height:3px;background:#0d9488;vertical-align:middle;margin-right:5px;"></span>Real Purchasing Power</span>' +
        '<span><span style="display:inline-block;width:14px;border-top:2px dashed #64748b;vertical-align:middle;margin-right:5px;"></span>Personal Principal</span>' +
        '</div>' +
        '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:auto;display:block;">' +
        grid +
        '<path d="' + nomD + '" fill="none" stroke="#1e3a8a" stroke-width="2.5"/>' +
        '<path d="' + realD + '" fill="none" stroke="#0d9488" stroke-width="2.2"/>' +
        '<path d="' + prinD + '" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="5 4"/>' +
        '</svg>';
    }

    function recalc() {
      const p = {
        age: Number(document.getElementById('age').value) || 0,
        ret: Number(document.getElementById('ret').value) || 0,
        life: Number(document.getElementById('life').value) || 0,
        pv: Math.max(0, Number(document.getElementById('pv').value) || 0),
        pmt: Math.max(0, Number(document.getElementById('pmt').value) || 0),
        r: Math.max(0, Number(document.getElementById('r').value) || 0),
        inf: Math.max(0, Number(document.getElementById('inf').value) || 0),
        exp: Math.max(0, Number(document.getElementById('exp').value) || 0),
        post: Math.max(0, Number(document.getElementById('post').value) || 0)
      };
      const cur = document.getElementById('cur').value;
      const errEl = document.getElementById('validation-msg');
      if (p.ret <= p.age || p.life <= p.ret) {
        errEl.textContent = 'Invalid age combination: ensure Current Age < Retirement Age < Expected Lifespan.';
        return;
      }
      errEl.textContent = '';

      const res = computeModel(p);
      const cards = [
        { lbl: '1. Remaining Years & Months', val: res.yrs + ' yrs (' + res.n + ' mos)', sub: 'Age ' + p.age + ' to ' + p.ret },
        { lbl: '2. Total Personal Contributed', val: fmtCur(res.totalPrincipal, cur), sub: 'PV + n×PMT' },
        { lbl: '3. Compound Investment Growth', val: fmtCur(res.growth, cur), sub: (res.totalPrincipal > 0 ? (res.totalFV / res.totalPrincipal).toFixed(2) : '0') + '× multiple' },
        { lbl: '4. Estimated Retirement Savings', val: fmtCur(res.totalFV, cur), sub: 'Nominal Future Value', dark: true },
        { lbl: '5. Real Purchasing Power', val: fmtCur(res.realCorpus, cur), sub: 'Today\\'s ' + cur + ' at ' + p.inf + '% inflation' },
        { lbl: '6. Required Target Corpus', val: fmtCur(res.reqCorpus, cur), sub: 'Monthly expense at ret: ' + fmtCur(res.w0, cur) },
        { lbl: '7. Surplus / Shortfall', val: (res.totalFV >= res.reqCorpus ? '+' : '-') + fmtCur(Math.abs(res.totalFV - res.reqCorpus), cur), sub: res.totalFV >= res.reqCorpus ? 'FUNDED SURPLUS' : 'SHORTFALL' },
        { lbl: '8. Suggested Monthly Savings', val: fmtCur(res.sugPMT, cur) + '/mo', sub: res.gap > 0 ? 'Closes full shortfall' : 'Current PMT is sufficient' }
      ];

      document.getElementById('kpi-container').innerHTML = cards.map(c =>
        '<div class="kpi ' + (c.dark ? 'dark' : '') + '">' +
        '<div class="kpi-lbl">' + c.lbl + '</div>' +
        '<div class="kpi-val">' + c.val + '</div>' +
        '<div class="kpi-sub">' + c.sub + '</div>' +
        '</div>'
      ).join('');

      renderChart(res, cur);

      const bernoulliCompound = Math.pow(1 + res.i, res.n);
      const bernoulliSimple = 1 + res.n * res.i;
      document.getElementById('bartle-ch2-live').innerHTML =
        '<strong>Bernoulli Check (Ch. 2):</strong> Compound factor (1+i)<sup>' + res.n + '</sup> = <strong>' + bernoulliCompound.toFixed(4) + '</strong> &ge; Simple factor (1 + n&middot;i) = <strong>' + bernoulliSimple.toFixed(4) + '</strong>. Sup{(1+r/m)<sup>m</sup>} = e<sup>r</sup> = <strong>' + Math.exp(res.r).toFixed(6) + '</strong> (Completeness Axiom 2.3.6).';

      const x1 = p.pv * (1 + res.i) + p.pmt;
      const x2 = x1 * (1 + res.i) + p.pmt;
      document.getElementById('bartle-seq-live').innerHTML =
        '<strong>Live Sequence Check:</strong> x<sub>0</sub> = ' + fmtCur(p.pv, cur) +
        ' &rarr; x<sub>1</sub> = ' + fmtCur(x1, cur) +
        ' &rarr; x<sub>2</sub> = ' + fmtCur(x2, cur) +
        ' &rarr; &hellip; &rarr; x<sub>' + res.n + '</sub> = <strong>' + fmtCur(res.totalFV, cur) + '</strong>. Since x<sub>n</sub> &minus; x<sub>n&minus;1</sub> &gt; 0, the sequence is strictly monotone increasing.';

      const q = (1 + res.piM) / (1 + res.iPost);
      document.getElementById('bartle-series-live').innerHTML =
        '<strong>Live Geometric Sum:</strong> s<sub>' + res.n + '</sub> = <strong>' + fmtCur(res.totalFV - (res.i === 0 ? p.pv : p.pv * Math.pow(1 + res.i, res.n)), cur) + '</strong>. Pension series ratio q = ' + q.toFixed(6) + (q < 1 ? ' (&lt; 1, converges by Bartle Ratio Test).' : ' (&ge; 1, diverges if perpetual).');

      document.getElementById('scenarios-tbody').innerHTML = PRESETS.map((sc, idx) => {
        const sr = computeModel(sc);
        return '<tr>' +
          '<td><strong>' + sc.name + '</strong></td>' +
          '<td class="num">' + sc.age + '&rarr;' + sc.ret + ' (' + sr.n + ')</td>' +
          '<td class="num">' + fmtCur(sc.pv, cur) + '</td>' +
          '<td class="num">' + fmtCur(sc.pmt, cur) + '</td>' +
          '<td class="num">' + fmtCur(sr.totalPrincipal, cur) + '</td>' +
          '<td class="num"><strong>' + fmtCur(sr.totalFV, cur) + '</strong></td>' +
          '<td class="num">' + fmtCur(sr.realCorpus, cur) + '</td>' +
          '<td class="num"><button class="btn btn-primary" style="padding:5px 10px;font-size:11px;" onclick="loadPreset(' + idx + ')">Load</button></td>' +
          '</tr>';
      }).join('');
    }

    function loadPreset(idx) {
      const sc = PRESETS[idx];
      document.getElementById('age').value = sc.age;
      document.getElementById('ret').value = sc.ret;
      document.getElementById('life').value = sc.life;
      document.getElementById('pv').value = sc.pv;
      document.getElementById('pmt').value = sc.pmt;
      document.getElementById('r').value = sc.r;
      document.getElementById('inf').value = sc.inf;
      document.getElementById('exp').value = sc.exp;
      document.getElementById('post').value = sc.post;
      recalc();
      switchTab('calc', document.querySelector('.tab-btn'));
    }

    function switchTab(id, btn) {
      document.querySelectorAll('.tab-panel').forEach(el => el.classList.add('hidden'));
      document.getElementById('tab-' + id).classList.remove('hidden');
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      if (btn) btn.classList.add('active');
    }

    (function init() {
      const p = INIT.profile;
      document.getElementById('cur').value = INIT.currency;
      document.getElementById('age').value = p.currentAge;
      document.getElementById('ret').value = p.retirementAge;
      document.getElementById('life').value = p.expectedLifespan;
      document.getElementById('pv').value = p.currentSavings;
      document.getElementById('pmt').value = p.monthlyContribution;
      document.getElementById('r').value = p.annualReturnRate;
      document.getElementById('inf').value = p.annualInflationRate;
      document.getElementById('exp').value = p.currentMonthlyExpenses;
      document.getElementById('post').value = p.postRetirementReturnRate;
      recalc();
    })();
  </script>
</body>
</html>`;
}

export function downloadStandaloneHtml(
  profile: RetirementProfile,
  result: RetirementCalculationResult,
  currency: CurrencyCode,
  meta: ReportMetadata
): void {
  const html = generateStandaloneHtml(profile, result, currency, meta);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const safeName = (meta.studentName || 'Group4')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_');
  const a = document.createElement('a');
  a.href = url;
  a.download = `MATH303_Digital_Artifact_${safeName}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
