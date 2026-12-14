const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_FILE = path.join(ROOT_DIR, 'js', 'data.js');
const TAX_DIR = path.join(ROOT_DIR, 'SEM 5', 'Taxation');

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
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/\s+/g, ' ')
    .trim();
}

const TAX_UNITS_CONFIG = [
  {
    number: 1,
    file: 'SEM 5/Taxation/Topic1_Introduction_Taxation_Law_DU.html',
    title: 'Unit 1: Introduction, Basic Concepts & Income Definition',
    subtitle: 'Art. 265, Income [s. 2(49)], Tax Year (s. 3), Charge (s. 4), Default Regime [s. 202 & ₹12L Rebate s. 156], Diversion vs Application | DU LL.B. LB-505',
    statutes: ['Art. 265 & Entry 82 List I', 'S. 2(49) Income (1961: s. 2(24))', 'S. 3 Tax Year & S. 2(11) Assessee', 'S. 4 Charge & S. 13 Heads', 'S. 202 Default Regime & S. 156 Rebate (₹12L)', 'S. 194(1) Winnings & S. 206 MAT/AMT', 'Income-tax Act, 2025 (w.e.f. 1-4-2026)'],
    topics: [
      'Constitutional Architecture of Tax (Art. 265, Art. 266/289, Entry 82 List I)',
      'Tax vs Fee vs Cess vs Surcharge + IT Act, 2025 Slabs (S. 202) & ₹12L Rebate (S. 156)',
      'Section 2(49) Inclusive Definition of Income (Karthikeyan; 1961: s. 2(24))',
      'Diversion by Overriding Title vs Application of Income (Sitaldas, Kinariwala)',
      'Capital vs Revenue Receipts, Salami, Unified Tax Year (S. 3) & Scheme (2025 ↔ 1961 Map)'
    ],
    revAnchor: 's10'
  },
  {
    number: 2,
    file: 'SEM 5/Taxation/Topic2_Agricultural_Income_DU.html',
    title: 'Unit 2: Agricultural Income & Partial Integration',
    subtitle: 'Agricultural Income [s. 2(5)], Exemption [s. 11 Sch. II Sl. 1], Rules 270–271 (2026) & Partial Integration | DU LL.B. LB-505',
    statutes: ['Art. 366(1) Constitution', 'S. 2(5) Agricultural Income (1961: s. 2(1A))', 'S. 11 Sch. II Sl. 1 Exemption (1961: s. 10(1))', 'Rules 270–271 (IT Rules, 2026)', 'S. 83 / S. 68(2) & Sch. III Sl. 18 (1961: s. 54B/10(37))', 'Partial Integration (> ₹5,000 Agri + > ₹4L/₹3L Threshold)'],
    topics: [
      'Definition of Agricultural Income [S. 2(5)] & Exemption [S. 11 Sch. II Sl. 1]',
      'The Test of Agriculture: Basic & Subsequent Operations (Benoy Kumar Sahas Roy)',
      'Dividend from Tea/Agri Company: Agrarian vs Dividend Character (Bacha F. Guzdar)',
      'Managing Agency Commission & Standing Crops (Premier Construction, Maddi Venkatasubbayya, Sakarlal Naranlal)',
      'Rules 270–271 (2026) Composite Split, Urban vs Rural Land (S. 2(22)/S. 83) & Partial Integration'
    ],
    revAnchor: 's10'
  },
  {
    number: 3,
    file: 'SEM 5/Taxation/Topic3_Residence_and_Scope_of_Total_Income_DU.html',
    title: 'Unit 3: Residence and Scope of Total Income',
    subtitle: 'Tax Year [s. 3], Residential Status [s. 6(1)–(13)], Scope [s. 5], Deemed Accrual [s. 9] & Rules 10–13 (2026) | DU LL.B. LB-505',
    statutes: ['S. 3 Tax Year (IT Act, 2025)', 'S. 4 Charge & S. 5 Scope of Total Income', 'S. 6(1)–(8) Individual & Deemed Resident (6(7))', 'S. 6(9)–(10) HUF/Firm Control & Company POEM', 'S. 6(13) RNOR & S. 9 Deemed Accrual + Rules 10–13 (2026)', 'S. 159 DTAA & Ss. 393/398 NR TDS'],
    topics: [
      'Individual Residence: Day-Count, ₹15L 120-Day Rule & Deemed Residence [S. 6(1)–(8)]',
      'HUF, Firm & AOP Residence: Control & Management Wholly/Partly in India [S. 6(9); Subbayya Chettiar]',
      'Company Residence: Indian Company Always Resident & POEM [S. 6(10); Narottam & Parekh]',
      'Scope of Total Income [S. 5] & RNOR Matrix [S. 6(13)] (1961: ss. 5, 6(6))',
      'Business Connection, SEP (S. 9(9)(d) / Rule 13), Offshore Transfers (S. 9(10); Vodafone) & DTAA (S. 159)'
    ],
    revAnchor: 's11'
  },
  {
    number: 4,
    file: 'SEM 5/Taxation/Topic4_Heads_of_Income_DU.html',
    title: 'Unit 4: Heads of Income (Salaries, House Property, PGBP, Capital Gains & Other Sources)',
    subtitle: 'Five Heads [IT Act, 2025 ss. 13–95] & IT Rules, 2026 [Rules 15–32] (1961: ss. 14–59) | DU LL.B. LB-505',
    statutes: ['S. 13 Heads of Income (1961: s. 14)', 'Ss. 15–19 Salaries & Rules 15–20 (₹75k Std Ded u/s 19)', 'Ss. 20–25 House Property (Unconditional 2-House Nil ALV s. 21(6))', 'Ss. 26–66 PGBP (S. 34 General Ded; S. 58 Presumptive)', 'Ss. 67–91 Capital Gains & Ss. 196–198 (12.5% / 20%)', 'Ss. 92–95 Other Sources (S. 93 / 1961: s. 57(iii); ₹25k Family Pension)'],
    topics: [
      'Head A: Salaries — Ss. 15–19, ₹75k Std Deduction, S. 17 & Rule 15 Perquisites (Ram Pershad, L.W. Russel)',
      'Head C: House Property — Ss. 20–25, Two-House Self-Occupied Nil ALV (S. 21(6)) & Interest Rules (EIH, Jodhamal)',
      'Head D: PGBP — Ss. 26–66, S. 34 Capital vs Revenue (Empire Jute, Mysore Sugar, L.B. Sugar, Bikaner Gypsums)',
      'Head E: Capital Gains — Ss. 67–91, Ss. 196–198 Rates (12.5%/20%), S. 68(2) Liquidation (Bagavathy Ammal)',
      'Head F: Other Sources — Ss. 92–95, S. 194(1) Winnings, ₹25k Family Pension & S. 93 (Moody)'
    ],
    revAnchor: 's10'
  },
  {
    number: 5,
    file: 'SEM 5/Taxation/Topic5_Clubbing_of_Income_DU.html',
    title: 'Unit 5: Income of Other Persons Included in Assessee\'s Total Income (Clubbing)',
    subtitle: 'Clubbing Provisions [IT Act, 2025 Ch. V ss. 96–100], S. 2(94) Relatives & Sch. III Sl. 17 | DU LL.B. LB-505',
    statutes: ['S. 96 Income without Asset (1961: s. 60)', 'Ss. 97–98 Revocable Transfers (1961: ss. 61–63)', 'S. 99(1)(a)(i) Spouse Remuneration & Proviso (1961: s. 64(1)(ii))', 'S. 99(1)(a)(ii)–(iv) Spouse/Son\'s Wife & S. 25(a) (1961: s. 64(1))', 'S. 99(1)(b) & Sch. III Sl. 17 Minor (Excluded in S. 202 Default Regime)', 'S. 99(3) HUF Blending (1961: s. 64(2)) & S. 2(94) Maternal Relatives'],
    topics: [
      'Architecture of Clubbing under IT Act, 2025 Ch. V (Ss. 96–100) vs 1961 (Ss. 60–65)',
      'Transfer of Income without Asset (S. 96) & Revocable Transfers (Ss. 97–98)',
      'Spouse Remuneration & Technical Qualification Proviso (S. 99(1)(a)(i); Batta Kalyani, J.M. Mokashi)',
      'Asset Transfers, Double Subsistence, S. 25(a) House Deemed Owner & Nexus (Thomas, Mohini Thapar)',
      'Minor Child Clubbing (Sch. III Sl. 17 Old Regime Only) & HUF Conversion/Partition (S. 99(3))'
    ],
    revAnchor: 's13'
  },
  {
    number: 6,
    file: 'SEM 5/Taxation/Topic6_Best_Judgment_and_Escaping_Assessment_DU.html',
    title: 'Unit 6: Assessment: Best Judgment Assessment & Income Escaping Assessment',
    subtitle: 'Return & 48m Updated [s. 263/ITR-UN], Best Judgment [s. 271/Rule 176] & Reassessment [ss. 279–286] | DU LL.B. LB-505',
    statutes: ['S. 263 & Rules 163–166 Returns + 48m Form ITR-UN', 'Ss. 268, 270, 276–277 Inquiry, Summary & ICDS + AIS (Form 168)', 'S. 271 & S. 273 / Rule 176 Best Judgment & Mandatory s. 271(2) SCN', 'Ss. 279–281 Reassessment & Prior Show-Cause Notice', 'S. 282 Limits (4y3m / 6y3m from Tax Year End + 1-Yr Floor)', 'S. 284 Sanction (Addl/JCIT) & S. 286 1-Yr Completion Order'],
    topics: [
      'Return Filing (S. 263), Revised Belated Returns (S. 263(5)), Self-Assessment (S. 266) & 48m ITR-UN',
      'Inquiry & CG-Paid Special Audit/Inventory Valuation (S. 268 / Rules 171–172), Summary (S. 270) & ICDS (S. 276)',
      'Best Judgment Assessment (S. 271), S. 271(2) SCN & "Reasonable Nexus" (Velukutty; s. 273 / Rule 176)',
      'Reassessment Conditions, Change of Opinion & Live Nexus (Burlop, Gemini, Lakhmani, Srikrishna)',
      'Income-tax Act, 2025 Reassessment Code (Ss. 279–286): 4y3m/6y3m Limits, 1-Yr Floor & Unified S. 284 Sanction'
    ],
    revAnchor: 's13'
  }
];

function extractCasesFromNote(content, fileRel, unitNumber, unitTitle) {
  const cases = [];
  const tagRegex = /<div class="case"[^>]*>/gi;
  let m;
  let cCount = 0;

  while ((m = tagRegex.exec(content)) !== null) {
    cCount++;
    const startIdx = m.index;
    const tag = m[0];
    const idOnTag = (tag.match(/id="([^"]+)"/) || [])[1];

    // Find balanced div
    let depth = 1;
    let endIdx = content.length;
    const divScan = /<\/?div\b[^>]*>/gi;
    divScan.lastIndex = startIdx + tag.length;
    let dm;
    while ((dm = divScan.exec(content)) !== null) {
      if (dm[0].startsWith('</')) {
        depth--;
        if (depth === 0) {
          endIdx = dm.index;
          break;
        }
      } else {
        depth++;
      }
    }
    const caseHtml = content.slice(startIdx + tag.length, endIdx);

    // Anchor ID
    let anchorId = idOnTag;
    if (!anchorId) {
      const pre = content.slice(Math.max(0, startIdx - 300), startIdx);
      const preId = pre.match(/id="([^"]+)"/);
      anchorId = preId ? preId[1] : `tax-c-u${unitNumber}-${cCount}`;
    }

    // Title & Citation
    const titleMatch = caseHtml.match(/<p class="ctitle">([\s\S]*?)<\/p>/i);
    const citeMatch = caseHtml.match(/<div class="ccite">([\s\S]*?)<\/div>/i);
    const title = titleMatch ? stripHtml(titleMatch[1]) : `Taxation Case U${unitNumber}-${cCount}`;
    const citation = citeMatch ? stripHtml(citeMatch[1]) : '';

    // FIRAC blocks
    function getBlk(cls) {
      const reg = new RegExp(`<div class="cblk\\s+${cls}"[^>]*>([\\s\\S]*?)(?=<div class="cblk|<\\/div>\\s*<\\/div>|$)`, 'i');
      const bm = caseHtml.match(reg);
      if (!bm) return '';
      return bm[1].replace(/<span class="lbl">[\s\S]*?<\/span>/i, '').trim();
    }

    const facts = getBlk('facts');
    const issues = getBlk('issue');
    const arguments = getBlk('args');
    const held = getBlk('held');
    const ratio = getBlk('ratio') || held;
    const signif = getBlk('signif');

    let principleEvolved = '';
    if (ratio && signif) {
      principleEvolved = `<div><strong>Ratio Decidendi:</strong> ${ratio}</div><hr><div><strong>Significance & Principles:</strong> ${signif}</div>`;
    } else {
      principleEvolved = signif || ratio;
    }

    const examTips = signif || '';

    cases.push({
      id: anchorId,
      name: title,
      citation: citation,
      unitNumber: unitNumber,
      unit: unitTitle,
      file: fileRel,
      anchorId: anchorId,
      facts: facts || '<p>Detailed case facts digested in full study notes.</p>',
      issues: issues || '<p>Constitutional and statutory issues on taxation principles.</p>',
      arguments: arguments || '<p>Submissions of Revenue and Assessee analyzed in notes.</p>',
      ratio: ratio || '<p>Ratio decidendi established by Supreme Court.</p>',
      principleEvolved: principleEvolved || '<p>Landmark rule of taxation law.</p>',
      examTips: examTips
    });
  }

  return cases;
}

function extractPyqsFromNote(content, fileRel, unitNumber, unitTitle) {
  const pyqs = [];
  const tagRegex = /<div class="pyq"[^>]*>/gi;
  let m;
  let qCount = 0;
  let non2025Fallback = 0;

  while ((m = tagRegex.exec(content)) !== null) {
    const startIdx = m.index;
    const tag = m[0];
    const idOnTag = (tag.match(/id="([^"]+)"/) || [])[1];

    // Skip cross-topic pointer callout box in Unit 6 (points to U5 Q4 & U3 Q5)
    if (idOnTag === 'pyq-2025-reassess-note') continue;

    qCount++;
    if (!idOnTag || !idOnTag.includes('2025')) {
      non2025Fallback++;
    }

    let depth = 1;
    let endIdx = content.length;
    const divScan = /<\/?div\b[^>]*>/gi;
    divScan.lastIndex = startIdx + tag.length;
    let dm;
    while ((dm = divScan.exec(content)) !== null) {
      if (dm[0].startsWith('</')) {
        depth--;
        if (depth === 0) {
          endIdx = dm.index;
          break;
        }
      } else {
        depth++;
      }
    }
    const pyqHtml = content.slice(startIdx + tag.length, endIdx);

    let anchorId = idOnTag;
    if (!anchorId) {
      const pre = content.slice(Math.max(0, startIdx - 300), startIdx);
      const preId = pre.match(/id="([^"]+)"/);
      anchorId = preId ? preId[1] : `tax-pyq-u${unitNumber}-${non2025Fallback}`;
    }

    const tagrow = (pyqHtml.match(/<div class="tagrow">([\s\S]*?)<\/div>/i) || [])[1] || '';
    const tagsText = stripHtml(tagrow);

    let year = '2024';
    if (anchorId.includes('2025') || /(?:Dec|May|Nov|DU\s*·)\s*2025/i.test(tagsText)) {
      year = '2025';
    } else if (anchorId.includes('2024') || /(?:Dec|May|Nov|DU\s*·)\s*2024/i.test(tagsText)) {
      year = '2024';
    } else {
      const explicitYear = tagsText.match(/\b(201\d|202[0-4])\b/);
      if (explicitYear) year = explicitYear[1];
    }

    const marksMatch = tagsText.match(/(\d+)\s*marks/i) || tagsText.match(/(\d+)\s*M\b/i) || ['20', '20'];
    const marks = marksMatch[1] || '20';

    const h4Match = pyqHtml.match(/<h4>([\s\S]*?)<\/h4>/i);
    const stemMatch = pyqHtml.match(/<div class="qstem"[^>]*>([\s\S]*?)<\/div>/i);
    
    let questionText = '';
    if (stemMatch) {
      questionText = stripHtml(stemMatch[1]);
    } else if (h4Match) {
      questionText = stripHtml(h4Match[1]);
    } else {
      questionText = `Taxation Exam Question (Unit ${unitNumber})`;
    }

    const qbodyMatch = pyqHtml.match(/<div class="qbody"[^>]*>([\s\S]*)$/i);
    let modelAnswer = qbodyMatch ? qbodyMatch[1] : pyqHtml;

    pyqs.push({
      id: anchorId,
      number: qCount,
      year: year,
      marks: marks,
      type: /(?:problem|Mr\.|Ms\.|Pvt|Ltd|Jain)/i.test(questionText) ? 'Problem' : 'Theory',
      unitNumber: unitNumber,
      unit: unitTitle,
      file: fileRel,
      anchorId: anchorId,
      question: questionText,
      modelAnswer: modelAnswer
    });
  }

  // Method B for Unit 3 (card-based PYQs anchored by <h3 id="pyq-...">)
  if (pyqs.length === 0 && content.includes('id="pyq-')) {
    const q3Matches = [
      { id: 'pyq-2024-q8b', title: 'Residential status of a Hindu Undivided Family (HUF) under Income-tax Act, 2025 (s. 6(9))', year: '2024', marks: '10' },
      { id: 'pyq-flagship', title: 'Residential status & incidence of tax for an individual with foreign travels and dual stay (ss. 5, 6(2)–(8), 6(13))', year: '2024', marks: '20' },
      { id: 'pyq-2025-q5', title: 'Ms. Jaimala (US citizen) — Mumbai rental flats, startup Gleema, Noble Labs liquidation agri land & 5-yr notice', year: '2025', marks: '20' }
    ];
    q3Matches.forEach((item, idx) => {
      const idPos = content.indexOf(`id="${item.id}"`);
      if (idPos !== -1) {
        const h3Start = content.lastIndexOf('<h3', idPos);
        const startPos = h3Start !== -1 ? h3Start : idPos;
        const nextH3 = content.indexOf('<h3', idPos + 20);
        const nextH2 = content.indexOf('<h2', idPos + 20);
        const endPos = [nextH3, nextH2].filter(x => x !== -1).reduce((a, b) => Math.min(a, b), content.length);
        const rawChunk = content.slice(startPos, endPos);

        // Extract exact question stem if present in <p><b>Question ...
        let questionText = item.title;
        let modelAnswer = rawChunk;
        const qStemP = rawChunk.match(/<p>\s*<b>\s*Question[\s\S]*?<\/p>/i);
        if (qStemP) {
          const quoted = stripHtml(qStemP[0]).replace(/^Question[^:]*:\s*/i, '').replace(/^"|"$/g, '').trim();
          if (quoted.length > 40) questionText = quoted;
          modelAnswer = rawChunk.slice(rawChunk.indexOf(qStemP[0]) + qStemP[0].length);
        } else {
          const cardStart = rawChunk.indexOf('<div class="card"');
          if (cardStart !== -1) {
            modelAnswer = rawChunk.slice(cardStart);
          }
        }
        modelAnswer = modelAnswer.replace(/<\/div>\s*$/i, '').trim();

        pyqs.push({
          id: item.id,
          number: idx + 1,
          year: item.year,
          marks: item.marks,
          type: /(?:Ms\.|individual|Jaimala)/i.test(questionText) ? 'Problem' : 'Theory',
          unitNumber: unitNumber,
          unit: unitTitle,
          file: fileRel,
          anchorId: item.id,
          question: questionText,
          modelAnswer: modelAnswer
        });
      }
    });
  }

  return pyqs;
}

function extractRevision(content, uNum, uTitle, fileRel, revAnchor) {
  const anchorId = revAnchor || `s10`;
  const idPos = content.indexOf(`id="${anchorId}"`);
  let revHtml = '';
  if (idPos !== -1) {
    const h2Start = content.lastIndexOf('<h2', idPos);
    const startIdx = h2Start !== -1 ? h2Start : idPos;
    const stopMarkers = [
      content.indexOf('<h2', idPos + 30),
      content.indexOf('<div class="navbtns"', idPos),
      content.indexOf('<div class="footnav"', idPos),
      content.indexOf('<!-- /wrap -->', idPos),
      content.indexOf('</main>', idPos),
      content.indexOf('<footer', idPos),
      content.indexOf('<button id="toTop"', idPos),
      content.indexOf('<script', idPos)
    ].filter(x => x !== -1);
    const endIdx = stopMarkers.length ? Math.min(...stopMarkers) : content.length;
    revHtml = content.slice(startIdx, endIdx).trim();
  } else {
    revHtml = content.slice(-5000);
  }

  const tableMatch = revHtml.match(/<table[\s\S]*?<\/table>/i);
  let tableData = {
    headers: ['Topic / Issue', 'Statutory Rule / Test', 'Precedent / Crosswalk'],
    rows: []
  };

  if (tableMatch) {
    const ths = [];
    const thRegex = /<th[^>]*>([\s\S]*?)<\/th>/gi;
    let thm;
    while ((thm = thRegex.exec(tableMatch[0])) !== null) {
      ths.push(stripHtml(thm[1]));
    }
    if (ths.length >= 2) {
      tableData.headers = ths.slice(0, 6);
    }

    const trRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
    let trm;
    while ((trm = trRegex.exec(tableMatch[0])) !== null) {
      const tds = [];
      const tdRegex = /<td[^>]*>([\s\S]*?)<\/td>/gi;
      let tdm;
      while ((tdm = tdRegex.exec(trm[1])) !== null) {
        tds.push(stripHtml(tdm[1]));
      }
      if (tds.length >= 2) {
        tableData.rows.push(tds.slice(0, tableData.headers.length));
      }
    }
  }

  return {
    id: `tax-rev-u${uNum}`,
    unitNumber: uNum,
    unitTitle: uTitle,
    badge: `Unit ${uNum} Capsule`,
    title: `${uTitle} — Rapid Revision Capsule`,
    anchorId: anchorId,
    file: fileRel,
    type: 'Master Revision Capsule',
    table: tableData,
    examStrategy: [
      `Cite primary provisions under the Income-tax Act, 2025 & Income-tax Rules, 2026 in Unit ${uNum}.`,
      `Apply FIRAC framework to landmark Supreme Court authorities cited in this unit.`,
      `Verify computation thresholds, default-regime vs old-regime rules, and procedural timelines.`
    ],
    caseMap: [],
    htmlContent: revHtml
  };
}

// Ingestion Execution
const taxUnits = [];
const taxCases = [];
const taxPyqs = [];
const taxRevisions = [];

for (const u of TAX_UNITS_CONFIG) {
  const fullPath = path.join(ROOT_DIR, u.file);
  const content = fs.readFileSync(fullPath, 'utf8');

  taxUnits.push({
    id: `tax-u${u.number}`,
    number: u.number,
    title: u.title,
    subtitle: u.subtitle,
    file: u.file,
    statutes: u.statutes,
    topics: u.topics
  });

  const unitCases = extractCasesFromNote(content, u.file, u.number, u.title);
  const unitPyqs = extractPyqsFromNote(content, u.file, u.number, u.title);
  const unitRev = extractRevision(content, u.number, u.title, u.file, u.revAnchor);

  taxCases.push(...unitCases);
  taxPyqs.push(...unitPyqs);
  taxRevisions.push(unitRev);
}

const taxationSubject = {
  id: 'taxation',
  code: 'LB-505',
  name: 'Principles of Taxation Law',
  shortName: 'Taxation Law',
  semester: 5,
  folder: 'SEM 5/Taxation',
  theme: {
    primary: '#101f3f',
    primaryDark: '#0a1428',
    primaryLight: '#1b2f5c',
    accent: '#a4802a',
    accentLight: '#fdf6e3',
    bgTint: '#f7f4ec',
    border: '#ddd4c2',
    badgeBg: '#fdf6e3',
    badgeColor: '#101f3f',
    gradient: 'linear-gradient(135deg, #101f3f 0%, #1b2f5c 55%, #a4802a 100%)',
    tagline: 'Direct Taxes, Constitutional Architecture of Tax, Income Definition, Heads of Income, Clubbing & Assessment',
    motto: 'Article 265 • Income-tax Act, 2025 (No. 30 of 2025) & Income-tax Rules, 2026 [G.S.R. 198(E)]',
    quote: 'No tax shall be levied or collected except by authority of law. Taxation is the price of civilized society, conditioned upon strict constitutional legality and fair procedure.',
    icon: 'fa-receipt'
  },
  units: taxUnits,
  cases: taxCases,
  pyqs: taxPyqs,
  revisions: taxRevisions
};

console.log('=== TAXATION SUBJECT INGESTION SUMMARY ===');
console.log(`Units: ${taxationSubject.units.length}`);
console.log(`Cases: ${taxationSubject.cases.length}`);
console.log(`PYQs: ${taxationSubject.pyqs.length}`);
console.log(`Revisions: ${taxationSubject.revisions.length}`);

// Load existing data.js safely
console.log('\nLoading and verifying existing data.js...');
const dataJsRaw = fs.readFileSync(DATA_FILE, 'utf8');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(dataJsRaw, sandbox);
const portalData = sandbox.window.DU_LAW_PORTAL_DATA;

console.log(`Existing subjects count before injection: ${Object.keys(portalData.subjects).length}`);

// Attach taxation subject
portalData.subjects['taxation'] = taxationSubject;

// Update semester 5
const sem5 = portalData.semesters.find(s => s.id === 5);
if (sem5) {
  sem5.active = true;
  if (!sem5.subjectIds.includes('taxation')) {
    sem5.subjectIds.push('taxation');
  }
  sem5.badge = '5 Core Subjects Loaded (Drafting, Industrial Law, IT Laws, Criminology, Taxation)';
  sem5.description = 'Comprehensive study notes, DU landmark cases, past year examination questions, and rapid revision capsules for Drafting (LB-502), Industrial Law (LB-503), IT Laws (LB-5031), Criminology (LB-5033), and Principles of Taxation Law (LB-505).';
}

// Write back to data.js cleanly
const newJsContent = `// DU Law Notes Portal — Central Data Repository
// Contains Master Syllabus, Case Briefs, Previous Year Questions (PYQs), and Revision Capsules
// Comprehensive coverage across LL.B. syllabus

window.DU_LAW_PORTAL_DATA = ${JSON.stringify(portalData, null, 2)};
`;

fs.writeFileSync(DATA_FILE, newJsContent, 'utf8');
console.log(`\n🎉 Successfully injected Principles of Taxation Law (LB-505) into js/data.js!`);
console.log(`New data.js file size: ${(newJsContent.length / 1024 / 1024).toFixed(2)} MB`);
console.log(`Total subjects in data.js now: ${Object.keys(portalData.subjects).length}`);
console.log(`Sem 5 subjectIds now: [${sem5.subjectIds.join(', ')}]`);
