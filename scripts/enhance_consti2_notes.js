#!/usr/bin/env node
/**
 * Make Law Easy — Constitutional Law - II (LB-401) HTML Note Enhancer
 * Idempotently injects responsive CSS link, mobile overflow guards, dark theme
 * adaptation (preserving light surface contrast for dark-ink inline SVGs),
 * theme init + hash deep-link auto-expand script, and missing PYQ IDs in Topic 1.
 */

const fs = require('fs');
const path = require('path');

const CONSTI2_DIR = path.resolve(__dirname, '../sem 4/consti');
const ASSET_VER = '106.0';
const RESPONSIVE_LINK = `<link rel="stylesheet" href="/css/notes-responsive.css?v=${ASSET_VER}">`;

const CONSTI2_FILES = [
  'DU_Constitutional_Law_Study.html',
  'DU_Right_to_Equality_Articles_14_18.html',
  'DU_Right_to_Freedom_Articles_19_22.html',
  'DU_Right_against_Exploitation_Articles_23_24.html',
  'DU_Right_to_Freedom_of_Religion_Articles_25_28.html',
  'DU_Educational_and_Cultural_Rights_Articles_29_30.html',
  'DU_Right_to_Constitutional_Remedies_Article_32.html',
  'DU_Fundamental_Duties_Article_51A.html',
  'DU_Directive_Principles_Articles_36_51.html',
  'DU_Civil_Servants_Articles_308_323.html',
  'DU_Topic_11_Amendment_and_Basic_Structure.html'
];

const ENHANCE_STYLES = `
<style id="consti2-dark-theme">
/* ============================================================
   MOBILE OVERFLOW GUARDS & DARK MODE — Constitutional Law - II
   ============================================================ */
html, body { max-width: 100%; overflow-x: clip; }
.layout, .content, .panel, .case-card, .connected-card, .pyq-card,
.doctrine-card, .doctrine-section, .article-card, .audit-card,
.statute-card, .connection-card, .cluster-card, .case-header,
.case-heading, .card-heading, summary {
  min-width: 0;
  overflow-wrap: break-word;
}
.diagram svg, .hero-art svg, svg {
  max-width: 100%;
  height: auto;
}
.search-box input { min-width: 0; }

@media (max-width: 768px) {
  .layout, .hero-grid, .two-col, .flow-grid, .intro-grid {
    grid-template-columns: 1fr !important;
  }
  .search-box {
    margin-left: 0 !important;
    width: 100% !important;
    flex-wrap: wrap !important;
  }
  .search-box input {
    flex: 1 1 180px !important;
    min-width: 0 !important;
    width: 100% !important;
  }
  .case-body table, .doctrine-section table, .panel table,
  .answer table, .question table, .table-wrap table {
    display: block !important;
    max-width: 100% !important;
    overflow-x: auto !important;
    -webkit-overflow-scrolling: touch !important;
    table-layout: auto !important;
  }
  .case-body table th, .case-body table td,
  .doctrine-section table th, .doctrine-section table td,
  .panel table th, .panel table td {
    word-break: break-word !important;
  }
  .nav {
    overflow-x: auto !important;
    -webkit-overflow-scrolling: touch !important;
    flex-wrap: wrap !important;
    gap: 8px 12px !important;
  }
  .case-header, summary {
    flex-wrap: wrap !important;
  }
  .tag, .theme-tag {
    margin-left: 0 !important;
    max-width: 100% !important;
    text-align: left !important;
  }
}

@media (max-width: 600px) {
  .case-index {
    grid-template-columns: 1fr !important;
  }
  .pyq-flow {
    grid-template-columns: 1fr 1fr !important;
  }
}

/* ---- Dark Theme Palette ---- */
html[data-theme="dark"], [data-theme="dark"] {
  --bg: #0b1120;
  --paper: #1e293b;
  --ink: #f1f5f9;
  --muted: #94a3b8;
  --navy: #93c5fd;
  --blue: #60a5fa;
  --teal: #2dd4bf;
  --gold: #fbbf24;
  --line: #334155;
  --soft: #162032;
  --warn: #2e2612;
  --green: #132e2b;
  --red: #f87171;
  --purple: #c084fc;
}
[data-theme="dark"] body {
  background: #0b1120 !important;
  color: #e2e8f0 !important;
}
[data-theme="dark"] .nav-wrap {
  background: rgba(15, 23, 42, 0.98) !important;
  border-bottom-color: #334155 !important;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4) !important;
}
[data-theme="dark"] .nav a {
  color: #e2e8f0 !important;
}
[data-theme="dark"] .nav a:hover {
  color: #2dd4bf !important;
}
[data-theme="dark"] .sidebar,
[data-theme="dark"] .panel,
[data-theme="dark"] .doctrine-section,
[data-theme="dark"] .doctrine-card,
[data-theme="dark"] .case-card,
[data-theme="dark"] .connected-card,
[data-theme="dark"] .pyq-card,
[data-theme="dark"] .audit-card,
[data-theme="dark"] .article-card,
[data-theme="dark"] .statute-card,
[data-theme="dark"] .connection-card,
[data-theme="dark"] .cluster-card,
[data-theme="dark"] .flow-card {
  background: #1e293b !important;
  color: #e2e8f0 !important;
  border-color: #334155 !important;
}
[data-theme="dark"] .sidebar a {
  color: #cbd5e1 !important;
  border-bottom-color: #334155 !important;
}
[data-theme="dark"] .sidebar a:hover {
  color: #93c5fd !important;
}
[data-theme="dark"] .case-header,
[data-theme="dark"] summary,
[data-theme="dark"] .connection-card summary {
  background: #0f172a !important;
  color: #f1f5f9 !important;
  border-bottom-color: #334155 !important;
}
[data-theme="dark"] .case-meta {
  background: #162032 !important;
  color: #cbd5e1 !important;
  border-bottom-color: #334155 !important;
}
[data-theme="dark"] .card-title,
[data-theme="dark"] .case-header h3,
[data-theme="dark"] .panel h2,
[data-theme="dark"] .panel h3,
[data-theme="dark"] .doctrine-section h2,
[data-theme="dark"] .doctrine-section h3,
[data-theme="dark"] .section-heading,
[data-theme="dark"] .cluster-card h3,
[data-theme="dark"] h1, [data-theme="dark"] h2, [data-theme="dark"] h3,
[data-theme="dark"] strong {
  color: #f1f5f9 !important;
}
[data-theme="dark"] .citation,
[data-theme="dark"] .small,
[data-theme="dark"] .source-line,
[data-theme="dark"] .stem-note,
[data-theme="dark"] .supplement-note,
[data-theme="dark"] .audit-note {
  color: #94a3b8 !important;
  border-top-color: #334155 !important;
}
[data-theme="dark"] .field,
[data-theme="dark"] .case-section {
  border-bottom-color: #334155 !important;
}
[data-theme="dark"] .field h4,
[data-theme="dark"] .case-section h4,
[data-theme="dark"] .question h4,
[data-theme="dark"] .answer h4,
[data-theme="dark"] .card-kicker {
  color: #2dd4bf !important;
}
[data-theme="dark"] .question {
  background: #162032 !important;
  color: #e2e8f0 !important;
  border-bottom-color: #334155 !important;
}
[data-theme="dark"] .answer {
  background: #1b2538 !important;
  color: #e2e8f0 !important;
}
[data-theme="dark"] .lead {
  color: #cbd5e1 !important;
}
[data-theme="dark"] .callout,
[data-theme="dark"] .article-text,
[data-theme="dark"] .article-note,
[data-theme="dark"] .invalid-text,
[data-theme="dark"] .printed-syllabus,
[data-theme="dark"] .rubric-quote,
[data-theme="dark"] .answer-conclusion {
  background: #162032 !important;
  color: #e2e8f0 !important;
  border-color: #334155 !important;
  border-left-color: #60a5fa !important;
}
[data-theme="dark"] .callout.warning,
[data-theme="dark"] .status-banner,
[data-theme="dark"] .model-note {
  background: #2e2612 !important;
  color: #fef3c7 !important;
  border-color: #78350f !important;
  border-left-color: #fbbf24 !important;
}
[data-theme="dark"] .pyq-flow div,
[data-theme="dark"] .case-index a {
  background: #162032 !important;
  color: #e2e8f0 !important;
  border-color: #334155 !important;
}
[data-theme="dark"] .pyq-flow strong {
  color: #93c5fd !important;
}
[data-theme="dark"] .case-index a:hover {
  background: #1e3a5f !important;
  border-color: #60a5fa !important;
}
[data-theme="dark"] .search-box input {
  background: #0f172a !important;
  color: #f1f5f9 !important;
  border-color: #475569 !important;
}
[data-theme="dark"] .btn.secondary {
  background: #334155 !important;
  color: #f1f5f9 !important;
}
[data-theme="dark"] .source-badge,
[data-theme="dark"] .theme-tag,
[data-theme="dark"] .tag,
[data-theme="dark"] .class-badge {
  background: #0f172a !important;
  color: #93c5fd !important;
  border: 1px solid #334155 !important;
}
[data-theme="dark"] .case-no,
[data-theme="dark"] .letter,
[data-theme="dark"] .year {
  background: #0c4a6e !important;
  color: #f8fafc !important;
}
[data-theme="dark"] code,
[data-theme="dark"] pre {
  background: #0f172a !important;
  color: #f8fafc !important;
  border: 1px solid #334155 !important;
}
[data-theme="dark"] table {
  background: #1e293b !important;
  color: #e2e8f0 !important;
  border-color: #334155 !important;
}
[data-theme="dark"] th {
  background: #0f172a !important;
  color: #f1f5f9 !important;
  border-color: #334155 !important;
}
[data-theme="dark"] td {
  color: #cbd5e1 !important;
  border-color: #334155 !important;
}
[data-theme="dark"] tbody tr:nth-child(even),
[data-theme="dark"] tr:nth-child(even) td {
  background: #162032 !important;
}
[data-theme="dark"] tbody tr:hover,
[data-theme="dark"] tbody tr:hover td {
  background: #26334a !important;
  color: #f1f5f9 !important;
}
[data-theme="dark"] a {
  color: #7dd3fc !important;
}
[data-theme="dark"] .hero a, [data-theme="dark"] .btn, [data-theme="dark"] .btn.pdf-link {
  color: #f8fafc !important;
}
/* Keep inline SVG diagrams on a crisp light canvas so dark-ink SVG text stays legible */
[data-theme="dark"] .diagram,
[data-theme="dark"] .svg-box,
[data-theme="dark"] figure.diagram {
  background: #f8fafc !important;
  border: 1px solid #475569 !important;
  border-radius: 12px !important;
  padding: 12px !important;
}
[data-theme="dark"] .diagram figcaption,
[data-theme="dark"] .diagram .svg-note,
[data-theme="dark"] .diagram p,
[data-theme="dark"] figure.diagram figcaption {
  color: #334155 !important;
}
[data-theme="dark"] .diagram strong,
[data-theme="dark"] figure.diagram strong {
  color: #0f172a !important;
}
[data-theme="dark"] .footer {
  color: #94a3b8 !important;
  border-top-color: #334155 !important;
}
</style>
`;

const THEME_AND_HASH_SCRIPT = `<script id="consti2-theme-init">(function(){try{var t=localStorage.getItem('du_law_theme')||(new URLSearchParams(window.location.search)).get('theme');if(t==='dark')document.documentElement.setAttribute('data-theme','dark');}catch(e){}function openHashTarget(){try{var h=window.location.hash;if(!h||h.length<2)return;var id=decodeURIComponent(h.slice(1));var el=document.getElementById(id);if(!el)return;if(el.tagName==='DETAILS')el.open=true;var p=el.parentElement;while(p){if(p.tagName==='DETAILS')p.open=true;p=p.parentElement;}setTimeout(function(){el.scrollIntoView({behavior:'smooth',block:'start'});},80);}catch(e){}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',openHashTarget);else openHashTarget();window.addEventListener('hashchange',openHashTarget);})();</script>`;

for (const fn of CONSTI2_FILES) {
  const fp = path.join(CONSTI2_DIR, fn);
  if (!fs.existsSync(fp)) {
    throw new Error(`Missing expected Constitutional Law II file: ${fp}`);
  }
  let html = fs.readFileSync(fp, 'utf8');
  let changes = [];

  // 1. Viewport check
  if (!/name=["']viewport["']/i.test(html)) {
    html = html.replace(/<head[^>]*>/i, m => `${m}\n<meta name="viewport" content="width=device-width, initial-scale=1.0">`);
    changes.push('viewport');
  }

  // 2. Topic 1: add unique id="pyq-t1-N" to <article class="pyq-card" data-searchable> without id
  if (fn === 'DU_Constitutional_Law_Study.html') {
    let pyqIdx = 0;
    const before = html;
    html = html.replace(/<article class="pyq-card"(?!\s+id=)([^>]*)>/gi, (m, rest) => {
      pyqIdx++;
      return `<article class="pyq-card" id="pyq-t1-${pyqIdx}"${rest}>`;
    });
    if (html !== before) changes.push(`pyq-ids(${pyqIdx})`);
  }

  // 3. Inject/update notes-responsive.css link
  if (/href="\/css\/notes-responsive\.css(?:\?v=[^"]*)?"/i.test(html)) {
    html = html.replace(/href="\/css\/notes-responsive\.css(?:\?v=[^"]*)?"/i, `href="/css/notes-responsive.css?v=${ASSET_VER}"`);
    changes.push('resp-ver');
  } else if (html.includes('</head>')) {
    html = html.replace('</head>', `  ${RESPONSIVE_LINK}\n</head>`);
    changes.push('resp-link');
  }

  // 4. Inject/update consti2-dark-theme style block
  const styleRe = /<style id="consti2-dark-theme">[\s\S]*?<\/style>/i;
  if (styleRe.test(html)) {
    html = html.replace(styleRe, ENHANCE_STYLES.trim());
    changes.push('dark-css-upd');
  } else {
    html = html.replace('</head>', `${ENHANCE_STYLES}\n</head>`);
    changes.push('dark-css');
  }

  // 5. Inject/update consti2-theme-init script
  const scriptRe = /<script id="consti2-theme-init">[\s\S]*?<\/script>/i;
  if (scriptRe.test(html)) {
    html = html.replace(scriptRe, THEME_AND_HASH_SCRIPT);
    changes.push('theme-js-upd');
  } else if (/<body[^>]*>/i.test(html)) {
    html = html.replace(/<body[^>]*>/i, m => `${m}\n${THEME_AND_HASH_SCRIPT}`);
    changes.push('theme-js');
  }

  fs.writeFileSync(fp, html, 'utf8');
  console.log(`✓ ${fn} [${changes.join(', ')}]`);
}
console.log(`\nEnhanced all ${CONSTI2_FILES.length} Constitutional Law - II HTML files successfully.`);
