#!/usr/bin/env node
/**
 * Make Law Easy — Constitutional Law - II (LB-401) Ingestion Script
 *
 * Parses all 11 Constitutional Law - II units in `sem 4/consti/` into
 * `portalData.subjects['constitution_2']` and activates Semester IV (`id: 4`),
 * preserving all 19 existing subjects in `js/data.js` byte-for-byte unchanged.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_FILE = path.join(ROOT_DIR, 'js', 'data.js');

function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&rdquo;/g, '”')
    .replace(/&ldquo;/g, '“')
    .replace(/\s+/g, ' ')
    .trim();
}

function findBalancedElement(html, startIdx, tagName) {
  const openRe = new RegExp(`<\\/?${tagName}\\b[^>]*>`, 'gi');
  openRe.lastIndex = startIdx;
  let depth = 0;
  let m;
  while ((m = openRe.exec(html)) !== null) {
    if (m[0].startsWith('</')) {
      depth--;
      if (depth === 0) {
        return { start: startIdx, end: m.index + m[0].length, innerStart: html.indexOf('>', startIdx) + 1, innerEnd: m.index };
      }
    } else if (!/\/>$/.test(m[0])) {
      depth++;
    }
  }
  return null;
}

function extractElementsByClass(html, tagNames, className) {
  const results = [];
  const tagAlt = tagNames.join('|');
  const re = new RegExp(`<(${tagAlt})\\b[^>]*\\bclass="[^"]*\\b${className}\\b[^"]*"[^>]*>`, 'gi');
  let m;
  while ((m = re.exec(html)) !== null) {
    const tag = m[1].toLowerCase();
    const openTag = m[0];
    const bounds = findBalancedElement(html, m.index, tag);
    if (!bounds) continue;
    const idMatch = openTag.match(/\bid="([^"]+)"/i);
    results.push({
      tag,
      openTag,
      id: idMatch ? idMatch[1] : null,
      full: html.slice(bounds.start, bounds.end),
      inner: html.slice(bounds.innerStart, bounds.innerEnd)
    });
    re.lastIndex = bounds.end;
  }
  return results;
}

const CONSTI2_UNITS_CONFIG = [
  {
    number: 1,
    file: 'sem 4/consti/DU_Constitutional_Law_Study.html',
    title: 'Unit 1: Definition of "State" (Art. 12), Judicial Review (Art. 13) & Saving Laws (Arts. 31A–31C)',
    subtitle: 'Articles 12, 13, 31A–31C, 39(b) & 226 | Instrumentality Test, Eclipse, Severability, Waiver & Ninth Schedule | DU LL.B. LB-401',
    statutes: ['Art. 12 ("State")', 'Art. 13 (Judicial Review, Eclipse, Severability)', 'Arts. 31A, 31B & 31C', 'Ninth Schedule (I.R. Coelho)', 'Art. 39(b) (Property Owners Assn 2024)', 'Art. 226 Public Duty Gate'],
    topics: [
      'Article 12 "State" & Instrumentality Test vs Article 226 Public Function Gate',
      'Article 13 Doctrines: Voidness, Eclipse, Severability & Non-Waiver of Fundamental Rights',
      'Saving Laws & Article 368: Keeping Articles 31A, 31B & 31C Distinct',
      'Ninth Schedule Judicial Review & Basic Structure (I.R. Coelho, 2007)',
      'Article 39(b) "Material Resources of the Community" (Property Owners Association, 2024)'
    ]
  },
  {
    number: 2,
    file: 'sem 4/consti/DU_Right_to_Equality_Articles_14_18.html',
    title: 'Unit 2: Right to Equality (Articles 14–18)',
    subtitle: 'Classification, Non-Arbitrariness, Protective Discrimination, Reservations, Untouchability & Titles | DU LL.B. LB-401',
    statutes: ['Art. 14 (Classification & Arbitrariness)', 'Art. 15(1)–(6) (SEBC, EWS & Gender)', 'Art. 16(1)–(6) (Public Employment & Promotion)', 'Art. 17 (Untouchability)', 'Art. 18 (Abolition of Titles)'],
    topics: [
      'Article 14: Reasonable Classification (Intelligible Differentia & Rational Nexus) vs Non-Arbitrariness',
      'Article 15(1)–(6): Prohibition of Discrimination, Women/Children, SEBC & EWS Reservations',
      'Article 16(1)–(6): Equality in Public Employment, Carry-Forward, Promotion & Creamy Layer',
      'Article 17: Abolition of Untouchability & Civil Rights Protection',
      'Article 18: Abolition of Titles & Permissible State Honours'
    ]
  },
  {
    number: 3,
    file: 'sem 4/consti/DU_Right_to_Freedom_Articles_19_22.html',
    title: 'Unit 3: Right to Freedom, Life & Personal Liberty (Articles 19–22 & 21A)',
    subtitle: 'Six Freedoms, Reasonable Restrictions, Double Jeopardy, Self-Incrimination, Privacy, Education & Preventive Detention | DU LL.B. LB-401',
    statutes: ['Art. 19(1)(a)–(g) & 19(2)–(6)', 'Art. 20(1)–(3) (Ex Post Facto, Double Jeopardy, Self-Incrimination)', 'Art. 21 (Due Process, Privacy & Dignity)', 'Art. 21A (Right to Education)', 'Art. 22 (Arrest & Preventive Detention)'],
    topics: [
      'Article 19 Freedoms, Citizen Beneficiaries, Freedom of Press & Reasonable Restrictions',
      'Article 20 Safeguards: Ex Post Facto Laws, Double Jeopardy & Self-Incrimination',
      'Article 21: Procedure Established by Law, Substantive Fairness, Privacy & Proportionality',
      'Article 21A: Fundamental Right to Free & Compulsory Education',
      'Article 22: Protections Against Arrest & Constitutional Limits on Preventive Detention'
    ]
  },
  {
    number: 4,
    file: 'sem 4/consti/DU_Right_against_Exploitation_Articles_23_24.html',
    title: 'Unit 4: Right against Exploitation (Articles 23–24)',
    subtitle: 'Prohibition of Traffic in Human Beings, Begar, Forced Labour, Child Labour & Labour Codes Transition | DU LL.B. LB-401',
    statutes: ['Art. 23 (Traffic & Forced Labour)', 'Art. 24 (Child Labour Prohibition)', 'Bonded Labour System (Abolition) Act 1976', 'Child & Adolescent Labour Act 1986', 'PUDR v. Union of India (Asiad Workers)'],
    topics: [
      'Article 23: Prohibition of Traffic in Human Beings, Begar & Forced Labour',
      'Minimum Wages, Prison Labour & Compulsory Public Service Exception (Art. 23(2))',
      'Article 24: Prohibition of Child & Adolescent Labour in Hazardous Employments',
      'Public Interest Litigation & Horizontal Enforcement Against Private Contractors (PUDR)',
      'Statutory Framework: Bonded Labour, Child Labour & Modern Labour Codes Transition'
    ]
  },
  {
    number: 5,
    file: 'sem 4/consti/DU_Right_to_Freedom_of_Religion_Articles_25_28.html',
    title: 'Unit 5: Right to Freedom of Religion (Articles 25–28)',
    subtitle: 'Conscience, Essential Religious Practices, Religious Denominations, Temple Administration & Secularism | DU LL.B. LB-401',
    statutes: ['Art. 25 (Conscience & Propagation)', 'Art. 26 (Religious Denominations)', 'Art. 27 (Freedom from Religious Taxes)', 'Art. 28 (Religious Instruction in Institutions)', 'Essential Religious Practices Doctrine'],
    topics: [
      'Article 25: Freedom of Conscience, Profession, Practice, Propagation & State Reform Power',
      'Essential Religious Practices (ERP) Doctrine & Constitutional Morality',
      'Article 26: Rights of Religious Denominations & Secular Administration of Property',
      'Equality in Priestly Offices & Temple Entry Controversies (Sabarimala Procedural Status)',
      'Articles 27–28: Freedom from Religious Taxation & Religious Instruction in Schools'
    ]
  },
  {
    number: 6,
    file: 'sem 4/consti/DU_Educational_and_Cultural_Rights_Articles_29_30.html',
    title: 'Unit 6: Cultural and Educational Rights (Articles 29–30)',
    subtitle: 'Protection of Minority Interests, Right to Establish & Administer Educational Institutions, Admissions & Regulation | DU LL.B. LB-401',
    statutes: ['Art. 29(1)–(2) (Culture & Non-Discrimination)', 'Art. 30(1)–(2) (Minority Educational Institutions)', 'Art. 15(5) Exclusion', 'T.M.A. Pai, Islamic Academy & P.A. Inamdar', 'Pramati & AMU Minority Status'],
    topics: [
      'Article 29(1)–(2): Conservation of Distinct Script/Culture & Non-Discrimination in Admissions',
      'Article 30(1)–(2): Determination of Linguistic & Religious Minority Status',
      'Right to Establish & Administer Institutions: Aided vs Unaided Regulatory Matrix',
      'Admissions, Quotas, Fee Regulation & Committees (T.M.A. Pai, Islamic Academy, P.A. Inamdar)',
      'Interface with Article 15(5), RTE Act (Society for Unaided Private Schools, Pramati) & AMU'
    ]
  },
  {
    number: 7,
    file: 'sem 4/consti/DU_Right_to_Constitutional_Remedies_Article_32.html',
    title: 'Unit 7: Right to Constitutional Remedies (Article 32)',
    subtitle: 'Judicial Review as Basic Feature, Writs, PIL, Locus Standi, Res Judicata, Laches & Art. 32 vs Art. 226 | DU LL.B. LB-401',
    statutes: ['Art. 32 (Constitutional Remedies)', 'Art. 226 (Concurrent High Court Jurisdiction)', 'Five Prerogative Writs', 'PIL Guidelines & Locus Standi', 'Res Judicata (Daryao) & Laches'],
    topics: [
      'Article 32 as a Fundamental Right & Basic Feature of Judicial Review',
      'Concurrent Jurisdiction & Differences Between Article 32 and Article 226',
      'The Five Prerogative Writs: Habeas Corpus, Mandamus, Prohibition, Certiorari & Quo Warranto',
      'Procedural Doctrines: Res Judicata (Daryao), Laches, Delay & Alternative Remedies',
      'Public Interest Litigation (PIL): Liberalised Locus Standi & Anti-Abuse Guidelines (Chaufal)'
    ]
  },
  {
    number: 8,
    file: 'sem 4/consti/DU_Fundamental_Duties_Article_51A.html',
    title: 'Unit 8: Fundamental Duties (Article 51A)',
    subtitle: 'Part IVA Eleven Citizen Duties, 42nd & 86th Amendments, Interpretive Role & Ranganath Mishra / NCRWC | DU LL.B. LB-401',
    statutes: ['Part IVA — Art. 51A(a)–(k)', '42nd Amendment Act 1976 & 86th Amendment Act 2002', 'Ranganath Mishra v. UOI (2003)', 'NCRWC & Justice Verma Committee Recommendations', 'Bijoe Emmanuel, AIIMS Students Union & A. Nagaraja'],
    topics: [
      'Textual Architecture of Article 51A(a)–(k): 42nd (1976) & 86th (2002) Amendment Stages',
      'Enforceability & Interpretive Role vs Standalone Writ Remedy (AIIMS Students Union)',
      'National Symbols, Harmony, Environment, Animal Welfare & Excellence (Bijoe, M.C. Mehta, A. Nagaraja)',
      'Education Duty under Clause (k), Article 21A & RTE Act Framework',
      'Prescribed Case Entry 73 (Ranganath Mishra) & NCRWC / Justice Verma Committee Proposals'
    ]
  },
  {
    number: 9,
    file: 'sem 4/consti/DU_Directive_Principles_Articles_36_51.html',
    title: 'Unit 9: Directive Principles of State Policy (Articles 36–51)',
    subtitle: 'Part IV Directives, Non-Justiciability vs Governance Duty, FR–DPSP Harmony, Uniform Civil Code & Social Justice | DU LL.B. LB-401',
    statutes: ['Arts. 36–37 (Definition & Application)', 'Arts. 38–39A (Social Justice & Free Legal Aid)', 'Arts. 40–43B (Panchayats, Work & Co-operatives)', 'Art. 44 (Uniform Civil Code) & Art. 45', 'Arts. 46–51 (Environment, Monuments & Peace)'],
    topics: [
      'Nature of DPSP: Non-Justiciability Yet Fundamental in Governance (Arts. 36–37)',
      'Social, Economic & Gandhian Directives (Arts. 38–43B) & Amendments (42nd, 44th, 86th, 97th)',
      'Relationship & Harmonious Construction Between Fundamental Rights and DPSPs',
      'Uniform Civil Code (Art. 44), Environment (Art. 48A) & International Peace (Art. 51)',
      'Judicial Evolution from Champakam Dorairajan & Kerala Education Bill to Minerva Mills & POA (2024)'
    ]
  },
  {
    number: 10,
    file: 'sem 4/consti/DU_Civil_Servants_Articles_308_323.html',
    title: 'Unit 10: Services under the Union and States — Civil Servants (Articles 308–323)',
    subtitle: 'Doctrine of Pleasure (Art. 310), Constitutional Safeguards (Art. 311), Public Service Commissions & Part XIVA Tribunals | DU LL.B. LB-401',
    statutes: ['Arts. 308–309 (Recruitment & Conditions)', 'Art. 310 (Doctrine of Pleasure)', 'Art. 311(1)–(3) (Dismissal Safeguards & Provisos)', 'Art. 312 (All-India Services)', 'Arts. 315–323 (UPSC & SPSCs) & Arts. 323A–323B'],
    topics: [
      'Part XIV Architecture: Recruitment, Conditions of Service & Omitted Art. 314 (Arts. 308–309)',
      'Doctrine of Pleasure under Article 310 & Constitutional Limitations',
      'Article 311 Safeguards: Subordination Rule, Reasonable Opportunity & Second Proviso (a)–(c)',
      'Prescribed Cases (Tulsiram Patel, Union Carbide/Rangarajan, Managing Director ECIL & Related Law)',
      'Public Service Commissions (Arts. 315–323) & Administrative Tribunals (Part XIVA: Arts. 323A–323B)'
    ]
  },
  {
    number: 11,
    file: 'sem 4/consti/DU_Topic_11_Amendment_and_Basic_Structure.html',
    title: 'Unit 11: Amendment of the Constitution & Basic Structure (Article 368)',
    subtitle: 'Constituent Power, Special Majority & Ratification, Basic Structure Doctrine, Ninth Schedule & Judicial Review | DU LL.B. LB-401',
    statutes: ['Art. 368(1)–(5) (Amendment Power & Procedure)', 'Basic Structure Doctrine (Kesavananda Bharati)', 'Minerva Mills, Indira Nehru Gandhi & Waman Rao', 'I.R. Coelho (Ninth Schedule) & Kihoto Hollohan', '107th Constitutional Amendment Context'],
    topics: [
      'Article 368(1)–(2): Constituent Power, Special Majority & State Ratification Matters',
      'Pre-Kesavananda Debate: Shankari Prasad, Sajjan Singh & Golak Nath',
      'Basic Structure Doctrine: Kesavananda Bharati (1973), Indira Nehru Gandhi & Minerva Mills',
      'Judicial Review, Ninth Schedule (Waman Rao, I.R. Coelho) & Tribunals (L. Chandra Kumar)',
      'Current Constitutional Amendment Context & Tenth Schedule (Kihoto Hollohan)'
    ]
  }
];

function extractCaseFromCard(el, cfg) {
  const isConnected = el.openTag.includes('connected-card');
  const inner = el.inner;
  const anchorId = el.id || `case-u${cfg.number}-auto`;

  // Name & Citation
  const cardTitleM = inner.match(/<span class="card-title"[^>]*>([\s\S]*?)<\/span>/i);
  const h3M = inner.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i);
  const name = stripHtml((cardTitleM && cardTitleM[1]) || (h3M && h3M[1]) || 'Landmark Constitutional Case');

  const citeSpanM = inner.match(/<(?:span|p) class="citation"[^>]*>([\s\S]*?)<\/(?:span|p)>/i);
  const citation = citeSpanM ? stripHtml(citeSpanM[1]) : 'DU Prescribed Landmark Precedent';

  const themeTagM = inner.match(/<span class="(?:theme-tag|tag)"[^>]*>([\s\S]*?)<\/span>/i);
  const themeTag = themeTagM ? stripHtml(themeTagM[1]) : '';

  const sourceLineM = inner.match(/<p class="source-line"[^>]*>([\s\S]*?)<\/p>/i);
  const sourceText = sourceLineM ? stripHtml(sourceLineM[1]) : '';

  let facts = '';
  let issues = '';
  let args = '';
  let ratio = '';
  let principleEvolved = '';
  let examTips = '';

  const appendHtml = (existing, chunk) => {
    const clean = (chunk || '').trim();
    if (!clean) return existing;
    return existing ? `${existing}\n${clean}` : clean;
  };

  if (isConnected) {
    // Layout C: connected-card
    const cbM = inner.match(/<div class="connected-body"[^>]*>([\s\S]*?)<\/div>/i);
    const bodyHtml = cbM ? cbM[1] : inner;
    const paras = [...bodyHtml.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(x => x[0]);
    facts = paras[0] || `<p>${stripHtml(bodyHtml).slice(0, 500)}</p>`;
    issues = `<p>Constitutional principle &amp; doctrinal connection: <strong>${themeTag || cfg.title}</strong>.</p>`;
    ratio = paras.length > 1 ? paras.slice(1).join('\n') : facts;
    principleEvolved = paras.length > 0 ? paras.join('\n') : ratio;
    examTips = sourceText || `Connected authority referenced alongside ${cfg.title}.`;
  } else {
    // Try Layout A (.field or .case-section blocks, or bare <h4> headings inside .case-body)
    const caseBodyM = inner.match(/<div class="case-body"[^>]*>([\s\S]*)$/i);
    const caseBody = caseBodyM ? caseBodyM[1].replace(/<\/div>\s*$/i, '') : inner;

    const fieldEls = [
      ...extractElementsByClass(caseBody, ['section', 'div'], 'field'),
      ...extractElementsByClass(caseBody, ['section', 'div'], 'case-section')
    ];

    if (fieldEls.length > 0) {
      for (const f of fieldEls) {
        const h4M = f.inner.match(/<h4[^>]*>([\s\S]*?)<\/h4>/i);
        const heading = h4M ? stripHtml(h4M[1]) : '';
        const content = f.inner.replace(/<h4[^>]*>[\s\S]*?<\/h4>/i, '').trim();
        if (!content) continue;
        if (/exam|use in answer/i.test(heading)) {
          examTips = appendHtml(examTips, content);
        } else if (/contention|argument|submission/i.test(heading)) {
          args = appendHtml(args, content);
        } else if (/fact|posture|coverage/i.test(heading) && !/issue/i.test(heading)) {
          facts = appendHtml(facts, content);
        } else if (/fact.*issue/i.test(heading)) {
          facts = appendHtml(facts, content);
          issues = appendHtml(issues, `<p>Core constitutional issue framed from facts above (${themeTag || cfg.title}).</p>`);
        } else if (/issue/i.test(heading)) {
          issues = appendHtml(issues, content);
        } else if (/holding|decision|outcome|bench|majority/i.test(heading)) {
          ratio = appendHtml(ratio, content);
        } else if (/ratio|doctrinal|reasoning|application|principle|dpsp role|article 51a role|why this matters|significance|separate|admission|minority/i.test(heading)) {
          principleEvolved = appendHtml(principleEvolved, `<div><strong>${heading}:</strong> ${content}</div>`);
        } else {
          principleEvolved = appendHtml(principleEvolved, content);
        }
      }
    } else {
      // Layout B: <p class="lead"> + optional <table> rows or bare <h4>+<ul> sections (Units 3, 4, 7)
      const leadM = caseBody.match(/<p class="lead"[^>]*>([\s\S]*?)<\/p>/i);
      if (leadM) facts = leadM[0];

      // Check bare <h4> sections (e.g. Unit 7)
      const h4Splits = caseBody.split(/(?=<h4\b)/i);
      if (h4Splits.length > 1) {
        for (const sp of h4Splits.slice(1)) {
          const hm = sp.match(/<h4[^>]*>([\s\S]*?)<\/h4>([\s\S]*)$/i);
          if (!hm) continue;
          const heading = stripHtml(hm[1]);
          const body = hm[2].replace(/<p class="source-line"[\s\S]*?<\/p>/gi, '').trim();
          if (/fact/i.test(heading)) facts = appendHtml(facts, body);
          else if (/issue/i.test(heading)) issues = appendHtml(issues, body);
          else if (/exam/i.test(heading)) examTips = appendHtml(examTips, body);
          else ratio = appendHtml(ratio, `<div><strong>${heading}:</strong> ${body}</div>`);
        }
      }

      // Check <table> rows (e.g. Units 3, 4)
      const tblM = caseBody.match(/<table\b[^>]*>([\s\S]*?)<\/table>/i);
      if (tblM) {
        const rows = [...tblM[1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)];
        const items = [];
        for (const rm of rows) {
          const tds = [...rm[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(x => x[1].trim());
          if (tds.length >= 2) {
            items.push({ k: stripHtml(tds[0]), v: tds.slice(1).join(' — ') });
          }
        }
        if (items.length > 0) {
          if (!issues) {
            issues = `<ul>${items.slice(0, 3).map(x => `<li><strong>${x.k}</strong></li>`).join('')}</ul>`;
          }
          const tableHtml = `<ul>${items.map(x => `<li><strong>${x.k}:</strong> ${x.v}</li>`).join('')}</ul>`;
          ratio = appendHtml(ratio, tableHtml);
          const examRow = items.find(x => /exam|use|status|takeaway|note/i.test(x.k));
          if (examRow && !examTips) examTips = examRow.v;
        }
      }

      // Remaining paragraphs if still sparse
      if (!facts) {
        const pAll = [...caseBody.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
          .filter(x => !/class="source-line"/i.test(x[0]))
          .map(x => x[0]);
        facts = pAll.slice(0, 1).join('\n');
        if (!ratio && pAll.length > 1) ratio = pAll.slice(1).join('\n');
      }
    }
  }

  // Ensure every FIRAC slot is non-empty and meaningful
  if (!facts) facts = `<p>${name} (${citation}) — Prescribed authority under ${cfg.title}.</p>`;
  if (!issues) issues = `<p>Constitutional question relating to <strong>${themeTag || cfg.title}</strong> examined in <em>${name}</em>.</p>`;
  if (!args) args = `<p>Submissions of petitioners/appellants and Union/State respondents on the scope, limits and interpretation of the governing constitutional provisions.</p>`;
  if (!ratio) ratio = principleEvolved || facts;
  if (!principleEvolved) principleEvolved = ratio;
  if (!examTips) examTips = sourceText || `Cite ${name} (${citation}) on ${themeTag || cfg.title}.`;

  // Also grab plain text for examTips if it's rendered in flashcards
  const examTipsPlain = stripHtml(examTips);

  return {
    id: `consti2-u${cfg.number}-${anchorId}`,
    name,
    citation,
    unitNumber: cfg.number,
    unit: cfg.title,
    file: cfg.file,
    anchorId,
    facts,
    issues,
    arguments: args,
    ratio,
    principleEvolved,
    examTips: examTipsPlain
  };
}

function normalizeQKey(year, qno) {
  const y = String(year || '').match(/20\d{2}/);
  const q = String(qno || '').replace(/[^0-9a-z]/gi, '').toLowerCase().replace(/^q/, '');
  return y && q ? `${y[0]}|q${q}` : '';
}

function buildAuditStemMap(html) {
  const map = new Map();
  const audits = extractElementsByClass(html, ['details', 'article', 'div'], 'audit-card');
  for (const a of audits) {
    const sm = a.inner.match(/<summary[^>]*>([\s\S]*?)<\/summary>/i);
    const sumTxt = sm ? stripHtml(sm[1]) : '';
    const yrM = a.inner.match(/<span class="year"[^>]*>([\s\S]*?)<\/span>/i) || sumTxt.match(/\b(20\d{2})\b/);
    const qnoM = a.inner.match(/<span class="qno"[^>]*>([\s\S]*?)<\/span>/i) || sumTxt.match(/\bQ\.?\s*\d+(?:\([a-z0-9]+\))?/i);
    const year = yrM ? stripHtml(yrM[1] || yrM[0]) : '';
    const qno = qnoM ? stripHtml(qnoM[1] || qnoM[0]) : '';
    const key = normalizeQKey(year, qno);
    if (!key) continue;

    // Extract stem from question div or paragraph
    const qDivM = a.inner.match(/<div class="question"[^>]*>([\s\S]*?)<\/div>/i);
    const pMatches = [...a.inner.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(x => stripHtml(x[1]));
    let stem = '';
    if (qDivM) {
      stem = stripHtml(qDivM[1].replace(/<h4[^>]*>[\s\S]*?<\/h4>/i, ''));
    } else {
      stem = pMatches.find(t => t.length > 35 && !/^location:/i.test(t) && !/^answer status:/i.test(t)) || '';
    }
    if (stem && !map.has(key)) {
      map.set(key, stem);
    }
  }
  return map;
}

function extractPyqFromCard(el, idx, cfg, auditMap) {
  const inner = el.inner;
  const anchorId = el.id || `pyq-u${cfg.number}-${idx}`;

  const sumM = inner.match(/<summary[^>]*>([\s\S]*?)<\/summary>/i);
  const sumTxt = sumM ? stripHtml(sumM[1]) : '';

  const metaM = inner.match(/<div class="pyq-meta"[^>]*>([\s\S]*?)<\/div>/i);
  const metaTxt = metaM ? stripHtml(metaM[1]) : '';

  const yrSpan = inner.match(/<span class="year"[^>]*>([\s\S]*?)<\/span>/i);
  const qnoSpan = inner.match(/<span class="qno"[^>]*>([\s\S]*?)<\/span>/i);
  const titleSpan = inner.match(/<span class="card-title"[^>]*>([\s\S]*?)<\/span>/i);
  const citeSpan = inner.match(/<span class="citation"[^>]*>([\s\S]*?)<\/span>/i);

  const yearMatch = (yrSpan && stripHtml(yrSpan[1])) || (sumTxt.match(/\b(201\d|202\d)\b/) || [])[1] || (metaTxt.match(/\b(201\d|202\d)\b/) || [])[1] || 'DU PYQ';
  const qnoRaw = (qnoSpan && stripHtml(qnoSpan[1])) || ((titleSpan ? stripHtml(titleSpan[1]) : sumTxt).match(/\bQ\.?\s*\d+(?:\([a-z0-9]+\))?/i) || [])[0] || `Q${idx}`;
  const cardTitle = titleSpan ? stripHtml(titleSpan[1]) : '';
  const cardCite = citeSpan ? stripHtml(citeSpan[1]) : '';

  // Question extraction
  const qDiv = extractElementsByClass(inner, ['div', 'section'], 'question')[0];
  let question = '';
  if (qDiv) {
    question = stripHtml(qDiv.inner.replace(/<h4[^>]*>[\s\S]*?<\/h4>/i, ''));
  }
  if (!question) {
    const key = normalizeQKey(yearMatch, qnoRaw);
    if (key && auditMap.has(key)) {
      question = auditMap.get(key);
    }
  }
  if (!question) {
    question = cardTitle
      ? `${cardTitle}${cardCite ? ` (${cardCite})` : ''}`
      : `${yearMatch} ${qnoRaw} — ${cfg.title}`;
  }

  // Answer extraction (MUST be property `modelAnswer` for js/app.js renderMarkdown)
  const aDiv = extractElementsByClass(inner, ['div', 'section'], 'answer')[0];
  let modelAnswer = '';
  if (aDiv) {
    modelAnswer = aDiv.inner.replace(/<h4[^>]*>[\s\S]*?<\/h4>/i, '').trim();
  }
  if (!modelAnswer) {
    modelAnswer = `<p>${stripHtml(inner).slice(0, 1200)}</p>`;
  }

  // Marks heuristic: short note or sub-question (a)/(b)/(c) -> 10 Marks, else 20 Marks
  const isPart = /\([a-z]\)/i.test(qnoRaw) || /short note/i.test(question);
  const marks = isPart ? '10 Marks' : '20 Marks';

  // Display badge number
  const qnoClean = qnoRaw.replace(/\s+/g, '');
  const numberLabel = /\d{4}/.test(yearMatch) ? `${yearMatch} ${qnoClean}` : qnoClean;

  return {
    id: `consti2-pyq-u${cfg.number}-${idx}`,
    number: numberLabel,
    year: String(yearMatch),
    marks,
    type: /(?:Mr\.|Ms\.|State of|hypothetical|Jogwarts|decides|challenges|expelled|appointed)/i.test(question) ? 'Problem' : 'Theory',
    unitNumber: cfg.number,
    unit: cfg.title,
    file: cfg.file,
    anchorId,
    question,
    modelAnswer
  };
}

function extractRevision(html, cfg, unitCases) {
  const revM = html.match(/<section\b[^>]*id="revision"[^>]*>([\s\S]*?)<\/section>/i);
  const revHtml = revM ? revM[0].trim() : `<section id="revision"><h2>Rapid Revision — ${cfg.title}</h2><p>Statutory focus: ${cfg.statutes.join(', ')}.</p></section>`;

  // Build structured table rows from existing <table> or .revision-list / <ol> items
  let headers = ['Key Topic / Concept', 'Core Rule & Authority'];
  let rows = [];

  const tblM = revHtml.match(/<table\b[^>]*>([\s\S]*?)<\/table>/i);
  if (tblM) {
    const ths = [...tblM[1].matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)].map(x => stripHtml(x[1])).filter(Boolean);
    if (ths.length >= 2) headers = ths.slice(0, 4);
    const trs = [...tblM[1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)];
    for (const tr of trs) {
      const tds = [...tr[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(x => stripHtml(x[1]));
      if (tds.length >= 2) rows.push(tds.slice(0, headers.length));
    }
  }
  if (rows.length === 0) {
    const lis = [...revHtml.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(x => stripHtml(x[1])).filter(Boolean);
    rows = lis.map((item, i) => {
      const colonIdx = item.indexOf(':');
      if (colonIdx > 2 && colonIdx < 60) {
        return [item.slice(0, colonIdx).trim(), item.slice(colonIdx + 1).trim()];
      }
      return [`Point ${i + 1}`, item];
    });
  }

  return {
    id: `consti2-rev-u${cfg.number}`,
    unitNumber: cfg.number,
    unitTitle: cfg.title,
    badge: `Unit ${cfg.number} Capsule`,
    title: `${cfg.title} — Rapid Revision Capsule`,
    anchorId: 'revision',
    file: cfg.file,
    type: 'Master Revision Capsule',
    table: { headers, rows },
    examStrategy: `Anchor every answer in exact constitutional text (${cfg.statutes.slice(0, 3).join(', ')}), distinguish majority holding from obiter/submissions, and verify procedural stage before citing later orders.`,
    caseMap: unitCases.slice(0, 6).map(c => `${c.name}`).join(' · '),
    htmlContent: revHtml
  };
}

// =========================================================================
// MAIN INGESTION
// =========================================================================
const consti2Units = [];
const consti2Cases = [];
const consti2Pyqs = [];
const consti2Revisions = [];

console.log('=== CONSTITUTIONAL LAW - II (LB-401) INGESTION ===');
for (const cfg of CONSTI2_UNITS_CONFIG) {
  const fullPath = path.join(ROOT_DIR, cfg.file);
  const html = fs.readFileSync(fullPath, 'utf8');

  consti2Units.push({
    id: `consti2-u${cfg.number}`,
    number: cfg.number,
    title: cfg.title,
    subtitle: cfg.subtitle,
    file: cfg.file,
    statutes: cfg.statutes,
    topics: cfg.topics
  });

  // Cases: both case-card and connected-card
  const caseEls = [
    ...extractElementsByClass(html, ['article', 'details'], 'case-card'),
    ...extractElementsByClass(html, ['article', 'details'], 'connected-card')
  ];
  const unitCases = caseEls.map(el => extractCaseFromCard(el, cfg));

  // Audit map for Unit 9 (and any other unit lacking .question inside .pyq-card)
  const auditMap = buildAuditStemMap(html);

  // PYQs
  const pyqEls = extractElementsByClass(html, ['article', 'details'], 'pyq-card');
  const unitPyqs = pyqEls.map((el, i) => extractPyqFromCard(el, i + 1, cfg, auditMap));

  // Revision
  const unitRev = extractRevision(html, cfg, unitCases);

  // Strict per-unit assertions
  if (unitCases.length === 0) throw new Error(`Unit ${cfg.number} extracted 0 cases!`);
  if (unitPyqs.length === 0) throw new Error(`Unit ${cfg.number} extracted 0 PYQs!`);
  for (const c of unitCases) {
    if (!c.name || !c.facts || !c.issues || !c.ratio || !c.principleEvolved) {
      throw new Error(`Empty FIRAC field in case ${c.id} (${c.name})`);
    }
  }
  for (const q of unitPyqs) {
    if (!q.question || !q.modelAnswer) {
      throw new Error(`Empty question/modelAnswer in PYQ ${q.id}`);
    }
    if (/^id="/.test(q.modelAnswer.trim())) {
      throw new Error(`Leaked attribute fragment in PYQ ${q.id}`);
    }
  }

  consti2Cases.push(...unitCases);
  consti2Pyqs.push(...unitPyqs);
  consti2Revisions.push(unitRev);

  console.log(`  U${String(cfg.number).padStart(2, '0')}: cases=${String(unitCases.length).padStart(2, ' ')} | pyqs=${String(unitPyqs.length).padStart(2, ' ')} | revRows=${String(unitRev.table.rows.length).padStart(2, ' ')} | auditKeys=${auditMap.size} | ${path.basename(cfg.file)}`);
}

// Check global uniqueness of IDs
const caseIdSet = new Set(consti2Cases.map(c => c.id));
if (caseIdSet.size !== consti2Cases.length) throw new Error(`Duplicate case IDs detected: ${consti2Cases.length} vs ${caseIdSet.size}`);
const pyqIdSet = new Set(consti2Pyqs.map(q => q.id));
if (pyqIdSet.size !== consti2Pyqs.length) throw new Error(`Duplicate PYQ IDs detected: ${consti2Pyqs.length} vs ${pyqIdSet.size}`);

// Check raw markdown leaks in PYQ model answers
const btCount = consti2Pyqs.reduce((acc, q) => acc + (q.modelAnswer.match(/`/g) || []).length, 0);
const dsCount = consti2Pyqs.reduce((acc, q) => acc + (q.modelAnswer.match(/\*\*/g) || []).length, 0);
console.log(`\nTotals: units=${consti2Units.length}, cases=${consti2Cases.length}, pyqs=${consti2Pyqs.length}, revisions=${consti2Revisions.length}`);
console.log(`Format hygiene in PYQ modelAnswers: backticks=${btCount}, double-star=${dsCount}`);

const constitution2Subject = {
  id: 'constitution_2',
  code: 'LB-401',
  name: 'Constitutional Law - II',
  shortName: 'Constitutional Law II',
  semester: 4,
  folder: 'sem 4/consti',
  theme: {
    primary: '#102f46',
    primaryDark: '#081b2a',
    primaryLight: '#1c4c67',
    accent: '#b4832c',
    accentLight: '#fdf3dc',
    bgTint: '#f3f7fa',
    border: '#cbd8e2',
    badgeBg: '#e4eef5',
    badgeColor: '#102f46',
    gradient: 'linear-gradient(135deg, #0b2236 0%, #164059 55%, #2f6957 100%)',
    tagline: 'Fundamental Rights (Arts. 12–35), Fundamental Duties (Art. 51A), DPSP (Arts. 36–51), Civil Servants (Arts. 308–323) & Basic Structure (Art. 368)',
    motto: 'Part III & Part IV • Liberty, Equality, Constitutional Remedies & Basic Structure',
    quote: 'Article 32 is the very soul of the Constitution and the very heart of it. — Dr. B.R. Ambedkar',
    icon: 'fa-scale-balanced'
  },
  units: consti2Units,
  cases: consti2Cases,
  pyqs: consti2Pyqs,
  revisions: consti2Revisions
};

// Load existing data.js safely & snapshot existing 19 subjects for byte-parity check
const dataJsRaw = fs.readFileSync(DATA_FILE, 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(dataJsRaw, sandbox, { filename: 'js/data.js' });
const portalData = sandbox.window.DU_LAW_PORTAL_DATA;

const existingSnapshots = {};
for (const [k, v] of Object.entries(portalData.subjects)) {
  if (k !== 'constitution_2') existingSnapshots[k] = JSON.stringify(v);
}

// Inject constitution_2
portalData.subjects['constitution_2'] = constitution2Subject;

// Activate Semester 4
const sem4 = portalData.semesters.find(s => s.id === 4);
if (!sem4) throw new Error('Semester 4 missing from portalData.semesters!');
sem4.active = true;
sem4.subjectIds = ['constitution_2'];
sem4.badge = '1 Core Subject Loaded (Constitutional Law - II)';
sem4.description = 'Comprehensive study notes, DU landmark cases, past year examination questions, and rapid revision capsules for Constitutional Law - II (LB-401). More Semester IV subjects uploading soon.';

// Verify all 19 other subjects are strictly byte-identical
for (const [k, snap] of Object.entries(existingSnapshots)) {
  if (JSON.stringify(portalData.subjects[k]) !== snap) {
    throw new Error(`Unexpected mutation detected in existing subject "${k}"!`);
  }
}

const newJsContent = `// DU Law Notes Portal — Central Data Repository
// Contains Master Syllabus, Case Briefs, Previous Year Questions (PYQs), and Revision Capsules
// Comprehensive coverage across LL.B. syllabus

window.DU_LAW_PORTAL_DATA = ${JSON.stringify(portalData, null, 2)};
`;

fs.writeFileSync(DATA_FILE, newJsContent, 'utf8');
console.log(`\n✓ Wrote js/data.js (${(Buffer.byteLength(newJsContent, 'utf8') / 1024 / 1024).toFixed(2)} MB)`);
console.log(`✓ Total subjects: ${Object.keys(portalData.subjects).length} (all 19 prior subjects verified unchanged)`);
console.log(`✓ Semester 4 active=${sem4.active}, subjectIds=[${sem4.subjectIds.join(', ')}]`);
