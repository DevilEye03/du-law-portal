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
    subtitle: 'Basic Concepts, Art. 265, S. 2(24)/2(49) Income, Tax Year (s. 3), Diversion vs Application, Finance Act 2025 | DU LL.B. LB-505',
    statutes: ['Art. 265 Constitution', 'S. 2(24) / 2025: S. 2(49) Income', 'S. 3 Tax Year (2025 Act)', 'S. 4 Charge of Tax', 'S. 2(7) / 2025: S. 2(11) Assessee', 'S. 115BAC / 2025: S. 202 Slabs & S. 156 Rebate (FA 2025)', 'S. 115BB / 2025: S. 194(1) Winnings'],
    topics: [
      'Constitutional Architecture of Tax under Article 265 & Entry 82 List I',
      'Concept of Tax vs Fee vs Cess vs Surcharge + Finance Act 2025 New Regime Slabs & ₹12L Rebate',
      'Section 2(24) / 2025 S. 2(49) Inclusive Definition of Income (Karthikeyan)',
      'Diversion of Income by Overriding Title vs Application of Income (Sitaldas, Kinariwala)',
      'Capital Receipts vs Revenue Receipts, Salami, Unified Tax Year (S. 3) & Scheme (1961 ↔ 2025 Map)'
    ],
    revAnchor: 's10'
  },
  {
    number: 2,
    file: 'SEM 5/Taxation/Topic2_Agricultural_Income_DU.html',
    title: 'Unit 2: Agricultural Income & Partial Integration',
    subtitle: 'Agricultural Income [s. 2(1A)/2(5)], Exemption [s. 10(1)/s. 11 Sch. II], Rules 270–271 (2026) & Partial Integration | DU LL.B. LB-505',
    statutes: ['Art. 366(1) Constitution', 'S. 2(1A) / 2025: S. 2(5) Agricultural Income', 'S. 10(1) / 2025: S. 11 Sch. II Sl. 1', 'Rules 7–8 (1962) / Rules 270–271 (IT Rules 2026)', 'S. 54B / S. 83 & S. 10(37) / Sch. III Sl. 18', 'FA 2025 ₹4L Limit & Partial Integration'],
    topics: [
      'Definition of Agricultural Income under S. 2(1A) / 2025 S. 2(5) & S. 10(1) / S. 11 Sch. II Sl. 1',
      'The Test of Agriculture: Basic & Subsequent Operations (Benoy Kumar Sahas Roy)',
      'Dividend from Tea/Agricultural Company: Agrarian vs Dividend Character (Bacha F. Guzdar)',
      'Managing Agency Commission & Standing Crops (Premier Construction, Maddi Venkatasubbayya, Sakarlal Naranlal)',
      'Rules 270–271 (2026) Split, Urban vs Rural Land (S. 2(22)/68(2)/83) & FA 2025 Partial Integration'
    ],
    revAnchor: 's10'
  },
  {
    number: 3,
    file: 'SEM 5/Taxation/Topic3_Residence_and_Scope_of_Total_Income_DU.html',
    title: 'Unit 3: Residence and Scope of Total Income',
    subtitle: 'Tax Year [s. 3], Residential Status [s. 6(1)–(13)], Scope [s. 5], Deemed Accrual [s. 9] | DU LL.B. LB-505',
    statutes: ['S. 3 Tax Year (2025 Act)', 'S. 4 Charge & S. 5 Scope (1961 & 2025)', 'S. 6(1)–(8) Individual & Deemed Resident', 'S. 6(9)–(10) HUF/Firm & Company POEM', 'S. 6(13) RNOR & S. 9 Deemed Accrual', 'S. 90 / S. 159 DTAA & S. 195 / S. 393 TDS'],
    topics: [
      'Residential Status of Individual: Day-Count & Deemed Resident Rules (S. 6(1),(1A) / 2025: S. 6(1)–(8))',
      'Residential Status of HUF, Firm & AOP: Control and Management (S. 6(2)/(4) / 2025: S. 6(9); Subbayya Chettiar)',
      'Residential Status of Companies & POEM (S. 6(3) / 2025: S. 6(10); Narottam & Parekh)',
      'Scope of Total Income under S. 5 & RNOR Matrix (S. 6(6) / 2025: S. 6(13))',
      'Income Deemed to Accrue in India (S. 9), DTAA (S. 159) & Offshore Transfers (Vodafone)'
    ],
    revAnchor: 's11'
  },
  {
    number: 4,
    file: 'SEM 5/Taxation/Topic4_Heads_of_Income_DU.html',
    title: 'Unit 4: Heads of Income (Salaries, House Property, PGBP, Capital Gains & Other Sources)',
    subtitle: 'Computation under Five Heads [1961 ss. 14–59 · 2025 ss. 13–95] & Finance Act, 2025 | DU LL.B. LB-505',
    statutes: ['S. 14 / 2025: S. 13 Heads of Income', 'Ss. 15–19 Salaries (₹75k Std Ded; S. 17 Rules)', 'Ss. 20–25 House Property (Unconditional 2-House Nil ALV, FA 2025)', 'Ss. 26–66 PGBP (S. 34 = S. 37(1); S. 58 Presumptive)', 'Ss. 67–91 Capital Gains (12.5% / 20% Rates: Ss. 196–198)', 'Ss. 92–95 Other Sources (₹25k Family Pension Default Regime)'],
    topics: [
      'Head A: Salaries — S. 15–19, ₹75k Default Std Deduction, S. 17 FA 2025 Perquisite Rules (Ram Pershad, L.W. Russel)',
      'Head C: House Property — Ss. 20–25, FA 2025 Unconditional Two-House SOP Rule & Default-Regime Interest Bar',
      'Head D: PGBP — Ss. 26–66, S. 34 / S. 37(1) Capital vs Revenue (Empire Jute, Mysore Sugar, L.B. Sugar, Bikaner Gypsums)',
      'Head E: Capital Gains — Ss. 67–91, Ss. 196–198 Rates, S. 68(2) Liquidation (Bagavathy Ammal)',
      'Head F: Other Sources — Ss. 92–95, S. 194(1) Winnings, ₹25k New-Regime Family Pension & S. 93 / 57(iii) (Moody)'
    ],
    revAnchor: 's10'
  },
  {
    number: 5,
    file: 'SEM 5/Taxation/Topic5_Clubbing_of_Income_DU.html',
    title: 'Unit 5: Income of Other Persons Included in Assessee\'s Total Income (Clubbing)',
    subtitle: 'Clubbing Provisions [1961 ss. 60–65 · 2025 Act Ch. V ss. 96–100], Minor Income & HUF Blending | DU LL.B. LB-505',
    statutes: ['S. 60 / 2025: S. 96 Income without Asset', 'Ss. 61–63 / 2025: Ss. 97–98 Revocable Transfers', 'S. 64(1)(ii) / S. 99(1)(a)(i) Spouse Remuneration', 'S. 64(1)(iv),(vi) / S. 99 Spouse & Son\'s Wife Assets', 'S. 64(1A) / S. 99 & Sch. III Sl. 17 Minor (Old Regime ₹1,500)', 'S. 64(2) / S. 99(3) HUF · S. 2(94) Maternal+Paternal Relatives'],
    topics: [
      'Architecture of Clubbing under 1961 Chapter V (Ss. 60–65) & 2025 Act Chapter V (Ss. 96–100)',
      'Transfer of Income without Asset (S. 96) and Revocable Transfers (Ss. 97–98)',
      'Spouse Remuneration & Technical Qualification Proviso (S. 64(1)(ii) / S. 99(1)(a)(i); Batta Kalyani, J.M. Mokashi)',
      'Asset Transfers, Double Subsistence, S. 25(a) House Deemed Owner & Proximate Nexus (Thomas, Mohini Thapar)',
      'Minor Child Clubbing (Sch. III Sl. 17 Excluded in Default Regime S. 202) & HUF Partition Rule (S. 99(3))'
    ],
    revAnchor: 's13'
  },
  {
    number: 6,
    file: 'SEM 5/Taxation/Topic6_Best_Judgment_and_Escaping_Assessment_DU.html',
    title: 'Unit 6: Assessment: Best Judgment Assessment & Income Escaping Assessment',
    subtitle: 'Return [s. 139/263 · 48m Updated Return], Best Judgment [s. 144/271] & Reassessment [ss. 147–153/279–286] | DU LL.B. LB-505',
    statutes: ['S. 139 / S. 263 Return + 48m Updated Return (FA 2025)', 'Ss. 142–143 / Ss. 268, 270 Inquiry & Assessment', 'S. 144 / 2025: S. 271 Best Judgment (+ S. 273 Faceless)', 'S. 147 / 2025: S. 279 Escaping Assessment', 'S. 148 & S. 148A(1)–(3) / 2025: Ss. 280–281 Show-Cause', 'S. 149 (3y3m/5y3m) / 2025: S. 282 (4y3m/6y3m from Tax Year)'],
    topics: [
      'Return Filing, Self-Assessment (S. 266) & Finance Act 2025 48-Month Updated Return (S. 139(8A) / S. 263(6))',
      'Inquiry (S. 268), Summary (S. 270), ICDS (S. 276) & Best Judgment Assessment (S. 144 / S. 271; Velukutty)',
      'Reassessment Conditions & Live Nexus Bar on Change of Opinion (Burlop, Gemini, Lakhmani, Srikrishna)',
      'Streamlined Post-Sept 2024 1961 Procedure (S. 148A(1)–(3); 3y3m / 5y3m Limits; 10-yr Cap Repealed)',
      'Income-tax Act, 2025 Procedure (Ss. 279–286): S. 281 Show-Cause, S. 282 (4y3m/6y3m + 1-Yr Floor) & S. 284 Sanction'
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

  while ((m = tagRegex.exec(content)) !== null) {
    qCount++;
    const startIdx = m.index;
    const tag = m[0];
    const idOnTag = (tag.match(/id="([^"]+)"/) || [])[1];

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
      anchorId = preId ? preId[1] : `tax-pyq-u${unitNumber}-${qCount}`;
    }

    const tagrow = (pyqHtml.match(/<div class="tagrow">([\s\S]*?)<\/div>/i) || [])[1] || '';
    const tagsText = stripHtml(tagrow);

    const yearMatch = tagsText.match(/20\d\d/) || ['2024'];
    const marksMatch = tagsText.match(/(\d+)\s*marks/i) || tagsText.match(/(\d+)\s*M/i) || ['20', '20'];
    const marks = marksMatch[1] || '20';
    const year = yearMatch[0] || '2024';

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
      type: /(?:problem|Mr\.|Ms\.|Pvt|Ltd)/i.test(questionText) ? 'Problem' : 'Theory',
      unitNumber: unitNumber,
      unit: unitTitle,
      file: fileRel,
      anchorId: anchorId,
      question: questionText,
      modelAnswer: modelAnswer
    });
  }

  // Method B for Unit 3
  if (pyqs.length === 0 && content.includes('id="pyq-')) {
    const q3Matches = [
      { id: 'pyq-2024-q8b', title: 'Residential status of a Hindu Undivided Family (HUF)', year: '2024', marks: '10' },
      { id: 'pyq-flagship', title: 'Residential status of an individual with foreign travels & dual stay', year: '2024', marks: '20' }
    ];
    q3Matches.forEach((item, idx) => {
      const idxStart = content.indexOf(`id="${item.id}"`);
      if (idxStart !== -1) {
        const nextH = content.indexOf('<h3', idxStart + 20);
        const chunk = nextH !== -1 ? content.slice(idxStart, nextH) : content.slice(idxStart, idxStart + 4000);
        pyqs.push({
          id: item.id,
          number: idx + 1,
          year: item.year,
          marks: item.marks,
          type: item.title.includes('individual') ? 'Problem' : 'Theory',
          unitNumber: unitNumber,
          unit: unitTitle,
          file: fileRel,
          anchorId: item.id,
          question: item.title,
          modelAnswer: chunk
        });
      }
    });
  }

  return pyqs;
}

function extractRevision(content, uNum, uTitle, fileRel, revAnchor) {
  const anchorId = revAnchor || `s10`;
  const startIdx = content.indexOf(`id="${anchorId}"`);
  let revHtml = '';
  if (startIdx !== -1) {
    const nextH2 = content.indexOf('<h2', startIdx + 30);
    revHtml = nextH2 !== -1 ? content.slice(startIdx, nextH2) : content.slice(startIdx, startIdx + 6000);
  } else {
    revHtml = content.slice(-5000);
  }

  const tableMatch = revHtml.match(/<table[\s\S]*?<\/table>/i);
  let tableData = {
    headers: ['Topic / Issue', 'Statutory Rule / Test', 'Precedent'],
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
      tableData.headers = ths.slice(0, 4);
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
      `Review key statutory sections and constitutional foundations in Unit ${uNum}.`,
      `Apply FIRAC framework to landmark Supreme Court authorities cited in this unit.`,
      `Verify computation rules, exemptions, and procedural conditions before writing answers.`
    ],
    caseMap: [],
    htmlContent: revHtml.slice(0, 4000)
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
    motto: 'Article 265 • Income-tax Act, 1961 & 2025 (No. 30 of 2025) • Finance Act, 2025',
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
