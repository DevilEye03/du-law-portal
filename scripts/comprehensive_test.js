const fs = require('fs');
const path = require('path');

console.log('====================================================');
console.log('🧪 COMPREHENSIVE LOCAL VALIDATION & INTEGRITY TEST');
console.log('====================================================\n');

let failed = false;

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    failed = true;
  } else {
    console.log(`✅ PASSED: ${message}`);
  }
}

global.window = global;

// 1. DATA.JS INTEGRITY
try {
  const dataContent = fs.readFileSync('js/data.js', 'utf8');
  eval(dataContent);
  const portalData = window.DU_LAW_PORTAL_DATA;

  assert(!!portalData, 'DU_LAW_PORTAL_DATA is defined');
  assert(portalData.semesters.some(s => s.id === 3 && s.active), 'Semester 3 is active in registry');
  
  const company = portalData.subjects['company'];
  assert(!!company, 'Subject "company" is registered');
  assert(company.code === 'LB-303', 'Company Law code is LB-303');
  assert(company.units && company.units.length === 10, `Company Law has exactly 10 units (Found: ${company.units?.length})`);
  assert(company.cases && company.cases.length >= 70, `Company Law landmark cases count >= 70 (Found: ${company.cases?.length})`);
  assert(company.pyqs && company.pyqs.length >= 100, `Company Law PYQs with model answers >= 100 (Found: ${company.pyqs?.length})`);
  assert(company.revisions && company.revisions.length === 10, `Company Law revision capsules === 10 (Found: ${company.revisions?.length})`);

  // Verify each of the 10 units has cases, pyqs, and revision
  for (let u = 1; u <= 10; u++) {
    const uCases = company.cases.filter(c => c.unitNumber === u);
    const uPyqs = company.pyqs.filter(p => p.unitNumber === u);
    const uRev = company.revisions.filter(r => r.unitNumber === u);
    assert(uCases.length > 0, `Unit ${u} has at least 1 landmark case (Found: ${uCases.length})`);
    assert(uPyqs.length > 0, `Unit ${u} has at least 1 PYQ (Found: ${uPyqs.length})`);
    assert(uRev.length > 0, `Unit ${u} has revision capsule (Found: ${uRev.length})`);
  }

  // Verify dossier files exist on disk
  company.units.forEach(u => {
    const p = path.resolve(u.file);
    assert(fs.existsSync(p), `Company Dossier file exists: ${u.file}`);
  });

  // CPC Integrity
  const cpc = portalData.subjects['cpc'];
  assert(!!cpc, 'Subject "cpc" is registered');
  assert(cpc.code === 'LB-301', 'CPC code is LB-301');
  assert(cpc.units && cpc.units.length === 11, `CPC has exactly 11 units (Found: ${cpc.units?.length})`);
  assert(cpc.cases && cpc.cases.length >= 40, `CPC landmark cases count >= 40 (Found: ${cpc.cases?.length})`);
  assert(cpc.pyqs && cpc.pyqs.length >= 50, `CPC PYQs with model answers >= 50 (Found: ${cpc.pyqs?.length})`);
  assert(cpc.revisions && cpc.revisions.length === 11, `CPC revision capsules === 11 (Found: ${cpc.revisions?.length})`);

  for (let u = 1; u <= 11; u++) {
    const uCases = cpc.cases.filter(c => c.unitNumber === u);
    const uPyqs = cpc.pyqs.filter(p => p.unitNumber === u);
    const uRev = cpc.revisions.filter(r => r.unitNumber === u);
    assert(uCases.length > 0, `CPC Unit ${u} has at least 1 landmark case (Found: ${uCases.length})`);
    assert(uPyqs.length > 0, `CPC Unit ${u} has at least 1 PYQ (Found: ${uPyqs.length})`);
    assert(uRev.length > 0, `CPC Unit ${u} has revision capsule (Found: ${uRev.length})`);
  }
  cpc.units.forEach(u => {
    const p = path.resolve(u.file);
    assert(fs.existsSync(p), `CPC Dossier file exists: ${u.file}`);
  });

  // WCC Integrity
  const wcc = portalData.subjects['wcc'];
  assert(!!wcc, 'Subject "wcc" is registered');
  assert(wcc.code === 'LB-3037', 'WCC code is LB-3037');
  assert(wcc.units && wcc.units.length === 6, `WCC has exactly 6 units (Found: ${wcc.units?.length})`);
  assert(wcc.cases && wcc.cases.length >= 30, `WCC landmark cases count >= 30 (Found: ${wcc.cases?.length})`);
  assert(wcc.pyqs && wcc.pyqs.length >= 40, `WCC PYQs with model answers >= 40 (Found: ${wcc.pyqs?.length})`);
  assert(wcc.revisions && wcc.revisions.length === 6, `WCC revision capsules === 6 (Found: ${wcc.revisions?.length})`);

  for (let u = 1; u <= 6; u++) {
    const uCases = wcc.cases.filter(c => c.unitNumber === u);
    const uPyqs = wcc.pyqs.filter(p => p.unitNumber === u);
    const uRev = wcc.revisions.filter(r => r.unitNumber === u);
    assert(uCases.length > 0, `WCC Unit ${u} has at least 1 landmark case (Found: ${uCases.length})`);
    assert(uPyqs.length > 0, `WCC Unit ${u} has at least 1 PYQ (Found: ${uPyqs.length})`);
    assert(uRev.length > 0, `WCC Unit ${u} has revision capsule (Found: ${uRev.length})`);
  }
  wcc.units.forEach(u => {
    const p = path.resolve(u.file);
    assert(fs.existsSync(p), `WCC Dossier file exists: ${u.file}`);
  });

  // Property Law Integrity (LB-204)
  const property = portalData.subjects['property'];
  assert(!!property, 'Subject "property" is registered');
  assert(property.code === 'LB-204', 'Property Law code is LB-204');
  assert(property.units && property.units.length === 12, `Property Law has exactly 12 units (Found: ${property.units?.length})`);
  assert(property.cases && property.cases.length >= 20, `Property Law landmark cases count >= 20 (Found: ${property.cases?.length})`);
  assert(property.pyqs && property.pyqs.length >= 45, `Property Law PYQs with model answers >= 45 (Found: ${property.pyqs?.length})`);
  assert(property.revisions && property.revisions.length === 12, `Property Law revision capsules === 12 (Found: ${property.revisions?.length})`);

  for (let u = 1; u <= 12; u++) {
    const uPyqs = property.pyqs.filter(p => p.unitNumber === u);
    const uRev = property.revisions.filter(r => r.unitNumber === u);
    assert(uRev.length > 0, `Property Law Unit ${u} has revision capsule (Found: ${uRev.length})`);
    if (u !== 1) { // Unit 1 has cases, Unit 8 has 4 PYQs
      assert(uPyqs.length > 0, `Property Law Unit ${u} has at least 1 PYQ (Found: ${uPyqs.length})`);
    }
  }
  property.units.forEach(u => {
    const p = path.resolve(u.file);
    assert(fs.existsSync(p), `Property Law Dossier file exists: ${u.file}`);
  });

  // Public International Law Integrity (LB-205)
  const pil = portalData.subjects['pil'];
  assert(!!pil, 'Subject "pil" is registered');
  assert(pil.code === 'LB-205', 'PIL code is LB-205');
  assert(pil.units && pil.units.length === 7, `PIL has exactly 7 units (Found: ${pil.units?.length})`);
  assert(pil.cases && pil.cases.length >= 60, `PIL landmark cases count >= 60 (Found: ${pil.cases?.length})`);
  assert(pil.pyqs && pil.pyqs.length >= 30, `PIL PYQs with model answers >= 30 (Found: ${pil.pyqs?.length})`);
  assert(pil.revisions && pil.revisions.length === 7, `PIL revision capsules === 7 (Found: ${pil.revisions?.length})`);

  for (let u = 1; u <= 7; u++) {
    const uCases = pil.cases.filter(c => c.unitNumber === u);
    const uPyqs = pil.pyqs.filter(p => p.unitNumber === u);
    const uRev = pil.revisions.filter(r => r.unitNumber === u);
    assert(uCases.length > 0, `PIL Unit ${u} has at least 1 landmark case (Found: ${uCases.length})`);
    assert(uPyqs.length > 0, `PIL Unit ${u} has at least 1 PYQ (Found: ${uPyqs.length})`);
    assert(uRev.length > 0, `PIL Unit ${u} has revision capsule (Found: ${uRev.length})`);
  }
  pil.units.forEach(u => {
    const p = path.resolve(u.file);
    assert(fs.existsSync(p), `PIL Dossier file exists: ${u.file}`);
  });

  // Semester 5 Registry Integrity
  assert(portalData.semesters.some(s => s.id === 5 && s.active), 'Semester 5 is active in registry');

  // Drafting, Pleadings & Conveyance (LB-502) Integrity
  const drafting = portalData.subjects['drafting'];
  assert(!!drafting, 'Subject "drafting" is registered');
  assert(drafting.code === 'LB-502', 'Drafting code is LB-502');
  assert(drafting.units && drafting.units.length === 7, `Drafting has exactly 7 units (Found: ${drafting.units?.length})`);
  assert(drafting.cases && drafting.cases.length === 51, `Drafting landmark cases count === 51 (Found: ${drafting.cases?.length})`);
  assert(drafting.pyqs && drafting.pyqs.length === 83, `Drafting PYQs with model answers === 83 (Found: ${drafting.pyqs?.length})`);
  assert(drafting.revisions && drafting.revisions.length === 7, `Drafting revision capsules === 7 (Found: ${drafting.revisions?.length})`);
  assert(!drafting.cases.some(c => c.issues.includes('Core question of law') || c.arguments.includes('Submissions advanced')), 'Drafting cases have zero generic placeholder text');

  for (let u = 1; u <= 7; u++) {
    const uCases = drafting.cases.filter(c => c.unitNumber === u);
    const uPyqs = drafting.pyqs.filter(p => p.unitNumber === u);
    const uRev = drafting.revisions.filter(r => r.unitNumber === u);
    assert(uCases.length > 0, `Drafting Unit ${u} has landmark cases (Found: ${uCases.length})`);
    assert(uPyqs.length > 0, `Drafting Unit ${u} has PYQs (Found: ${uPyqs.length})`);
    assert(uRev.length > 0, `Drafting Unit ${u} has revision capsule (Found: ${uRev.length})`);
  }
  drafting.units.forEach(u => {
    const p = path.resolve(u.file);
    assert(fs.existsSync(p), `Drafting Dossier file exists: ${u.file}`);
  });

  // Industrial Law (LB-503) Integrity
  const industrial = portalData.subjects['industrial'];
  assert(!!industrial, 'Subject "industrial" is registered');
  assert(industrial.code === 'LB-503', 'Industrial Law code is LB-503');
  assert(industrial.units && industrial.units.length === 8, `Industrial Law has exactly 8 units (Found: ${industrial.units?.length})`);
  assert(industrial.cases && industrial.cases.length === 78, `Industrial Law landmark cases count === 78 (Found: ${industrial.cases?.length})`);
  assert(industrial.pyqs && industrial.pyqs.length === 98, `Industrial Law PYQs with model answers === 98 (Found: ${industrial.pyqs?.length})`);
  assert(industrial.revisions && industrial.revisions.length === 8, `Industrial Law revision capsules === 8 (Found: ${industrial.revisions?.length})`);
  assert(!industrial.cases.some(c => c.issues.includes('Core question of law') || c.arguments.includes('Submissions advanced')), 'Industrial Law cases have zero generic placeholder text');

  for (let u = 1; u <= 8; u++) {
    const uCases = industrial.cases.filter(c => c.unitNumber === u);
    const uPyqs = industrial.pyqs.filter(p => p.unitNumber === u);
    const uRev = industrial.revisions.filter(r => r.unitNumber === u);
    assert(uCases.length > 0, `Industrial Law Unit ${u} has landmark cases (Found: ${uCases.length})`);
    assert(uPyqs.length > 0, `Industrial Law Unit ${u} has PYQs (Found: ${uPyqs.length})`);
    assert(uRev.length > 0, `Industrial Law Unit ${u} has revision capsule (Found: ${uRev.length})`);
  }
  industrial.units.forEach(u => {
    const p = path.resolve(u.file);
    assert(fs.existsSync(p), `Industrial Law Dossier file exists: ${u.file}`);
  });

  // Information Technology Law (LB-5031) Integrity
  const itLaws = portalData.subjects['it_laws'];
  assert(!!itLaws, 'Subject "it_laws" is registered');
  assert(itLaws.code === 'LB-5031', 'IT Law code is LB-5031');
  assert(itLaws.units && itLaws.units.length === 8, `IT Law has exactly 8 units (Found: ${itLaws.units?.length})`);
  assert(itLaws.cases && itLaws.cases.length === 50, `IT Law landmark cases count === 50 (Found: ${itLaws.cases?.length})`);
  assert(itLaws.pyqs && itLaws.pyqs.length === 71, `IT Law PYQs with model answers === 71 (Found: ${itLaws.pyqs?.length})`);
  assert(itLaws.revisions && itLaws.revisions.length === 8, `IT Law revision capsules === 8 (Found: ${itLaws.revisions?.length})`);

  for (let u = 1; u <= 8; u++) {
    const uCases = itLaws.cases.filter(c => c.unitNumber === u);
    const uPyqs = itLaws.pyqs.filter(p => p.unitNumber === u);
    const uRev = itLaws.revisions.filter(r => r.unitNumber === u);
    assert(uCases.length > 0, `IT Law Unit ${u} has landmark cases (Found: ${uCases.length})`);
    assert(uPyqs.length > 0, `IT Law Unit ${u} has PYQs (Found: ${uPyqs.length})`);
    assert(uRev.length > 0, `IT Law Unit ${u} has revision capsule (Found: ${uRev.length})`);
  }
  itLaws.units.forEach(u => {
    const p = path.resolve(u.file);
    assert(fs.existsSync(p), `IT Law Dossier file exists: ${u.file}`);
  });

  // Constitutional Law - I (LB-301) Integrity
  const consti = portalData.subjects['constitution'];
  assert(!!consti, 'Subject "constitution" is registered');
  assert(consti.code === 'LB-301', 'Constitutional Law code is LB-301');
  assert(consti.units && consti.units.length === 10, `Constitutional Law has exactly 10 units (Found: ${consti.units?.length})`);
  assert(consti.cases && consti.cases.length === 75, `Constitutional Law landmark cases count === 75 (Found: ${consti.cases?.length})`);
  assert(consti.pyqs && consti.pyqs.length === 38, `Constitutional Law PYQs with model answers === 38 (Found: ${consti.pyqs?.length})`);
  assert(consti.revisions && consti.revisions.length === 10, `Constitutional Law revision capsules === 10 (Found: ${consti.revisions?.length})`);

  for (let u = 1; u <= 10; u++) {
    const uCases = consti.cases.filter(c => c.unitNumber === u);
    const uPyqs = consti.pyqs.filter(p => p.unitNumber === u);
    const uRev = consti.revisions.filter(r => r.unitNumber === u);
    assert(uCases.length > 0, `Constitutional Law Unit ${u} has landmark cases (Found: ${uCases.length})`);
    assert(uPyqs.length > 0, `Constitutional Law Unit ${u} has PYQs (Found: ${uPyqs.length})`);
    assert(uRev.length > 0, `Constitutional Law Unit ${u} has revision capsule (Found: ${uRev.length})`);
  }
  consti.units.forEach(u => {
    const p = path.resolve(u.file);
    assert(fs.existsSync(p), `Constitutional Law Dossier file exists: ${u.file}`);
  });

  const sem3 = portalData.semesters.find(s => s.id === 3);
  assert(sem3 && sem3.subjectIds.includes('constitution'), 'Semester 3 includes subject "constitution"');
  assert(sem3 && sem3.subjectIds.includes('special_contracts'), 'Semester 3 includes subject "special_contracts"');

  // Special Contracts (LB-304) Integrity
  const spl = portalData.subjects['special_contracts'];
  assert(!!spl, 'Subject "special_contracts" is registered');
  assert(spl.code === 'LB-304', 'Special Contracts code is LB-304');
  assert(spl.units && spl.units.length === 8, `Special Contracts has exactly 8 units (Found: ${spl.units?.length})`);
  assert(spl.cases && spl.cases.length === 58, `Special Contracts landmark cases count === 58 (Found: ${spl.cases?.length})`);
  assert(spl.pyqs && spl.pyqs.length === 124, `Special Contracts PYQs with model answers === 124 (Found: ${spl.pyqs?.length})`);
  assert(spl.revisions && spl.revisions.length === 8, `Special Contracts revision capsules === 8 (Found: ${spl.revisions?.length})`);

  for (let u = 1; u <= 8; u++) {
    const uCases = spl.cases.filter(c => c.unitNumber === u);
    const uPyqs = spl.pyqs.filter(p => p.unitNumber === u);
    const uRev = spl.revisions.filter(r => r.unitNumber === u);
    assert(uCases.length > 0, `Special Contracts Unit ${u} has landmark cases (Found: ${uCases.length})`);
    assert(uPyqs.length > 0, `Special Contracts Unit ${u} has PYQs (Found: ${uPyqs.length})`);
    assert(uRev.length > 0, `Special Contracts Unit ${u} has revision capsule (Found: ${uRev.length})`);
  }
  spl.units.forEach(u => {
    const p = path.resolve(u.file);
    assert(fs.existsSync(p), `Special Contracts Dossier file exists: ${u.file}`);
  });

  // Criminology (LB-5033) Integrity
  const crim = portalData.subjects['criminology'];
  assert(!!crim, 'Subject "criminology" is registered');
  assert(crim.code === 'LB-5033', 'Criminology code is LB-5033');
  assert(crim.units && crim.units.length === 7, `Criminology has exactly 7 units (Found: ${crim.units?.length})`);
  assert(crim.cases && crim.cases.length === 88, `Criminology landmark cases count === 88 (Found: ${crim.cases?.length})`);
  assert(crim.pyqs && crim.pyqs.length === 33, `Criminology PYQs with model answers === 33 (Found: ${crim.pyqs?.length})`);
  assert(crim.revisions && crim.revisions.length === 7, `Criminology revision capsules === 7 (Found: ${crim.revisions?.length})`);

  for (let u = 1; u <= 7; u++) {
    const uCases = crim.cases.filter(c => c.unitNumber === u);
    const uPyqs = crim.pyqs.filter(p => p.unitNumber === u);
    const uRev = crim.revisions.filter(r => r.unitNumber === u);
    assert(uCases.length > 0, `Criminology Unit ${u} has landmark cases (Found: ${uCases.length})`);
    assert(uPyqs.length > 0, `Criminology Unit ${u} has PYQs (Found: ${uPyqs.length})`);
    assert(uRev.length > 0, `Criminology Unit ${u} has revision capsule (Found: ${uRev.length})`);
  }
  crim.units.forEach(u => {
    const p = path.resolve(u.file);
    assert(fs.existsSync(p), `Criminology Dossier file exists: ${u.file}`);
  });

  const sem5 = portalData.semesters.find(s => s.id === 5);
  assert(sem5 && sem5.subjectIds.includes('criminology'), 'Semester 5 includes subject "criminology"');

  // Principles of Taxation Law (LB-505) Integrity
  const tax = portalData.subjects['taxation'];
  assert(!!tax, 'Subject "taxation" is registered');
  assert(tax.code === 'LB-505', 'Taxation code is LB-505');
  assert(tax.units && tax.units.length === 6, `Taxation has exactly 6 units (Found: ${tax.units?.length})`);
  assert(tax.cases && tax.cases.length === 39, `Taxation landmark cases count === 39 (Found: ${tax.cases?.length})`);
  assert(tax.pyqs && tax.pyqs.length === 28, `Taxation PYQs with model answers === 28 (Found: ${tax.pyqs?.length})`);
  assert(tax.revisions && tax.revisions.length === 6, `Taxation revision capsules === 6 (Found: ${tax.revisions?.length})`);

  for (let u = 1; u <= 6; u++) {
    const uCases = tax.cases.filter(c => c.unitNumber === u);
    const uPyqs = tax.pyqs.filter(p => p.unitNumber === u);
    const uRev = tax.revisions.filter(r => r.unitNumber === u);
    assert(uCases.length > 0, `Taxation Unit ${u} has landmark cases (Found: ${uCases.length})`);
    assert(uPyqs.length > 0, `Taxation Unit ${u} has PYQs (Found: ${uPyqs.length})`);
    assert(uRev.length > 0, `Taxation Unit ${u} has revision capsule (Found: ${uRev.length})`);
  }
  tax.units.forEach(u => {
    const p = path.resolve(u.file);
    assert(fs.existsSync(p), `Taxation Dossier file exists: ${u.file}`);
  });

  assert(sem5 && sem5.subjectIds.includes('taxation'), 'Semester 5 includes subject "taxation"');

  // Constitutional Law - II (LB-401) Integrity (Semester 4)
  const consti2 = portalData.subjects['constitution_2'];
  assert(!!consti2, 'Subject "constitution_2" is registered');
  assert(consti2.code === 'LB-401', 'Constitutional Law - II code is LB-401');
  assert(consti2.units && consti2.units.length === 11, `Constitutional Law - II has exactly 11 units (Found: ${consti2.units?.length})`);
  assert(consti2.cases && consti2.cases.length === 182, `Constitutional Law - II landmark cases count === 182 (Found: ${consti2.cases?.length})`);
  assert(consti2.pyqs && consti2.pyqs.length === 162, `Constitutional Law - II PYQs with model answers === 162 (Found: ${consti2.pyqs?.length})`);
  assert(consti2.revisions && consti2.revisions.length === 11, `Constitutional Law - II revision capsules === 11 (Found: ${consti2.revisions?.length})`);

  for (let u = 1; u <= 11; u++) {
    const uCases = consti2.cases.filter(c => c.unitNumber === u);
    const uPyqs = consti2.pyqs.filter(p => p.unitNumber === u);
    const uRev = consti2.revisions.filter(r => r.unitNumber === u);
    assert(uCases.length > 0, `Constitutional Law - II Unit ${u} has landmark cases (Found: ${uCases.length})`);
    assert(uPyqs.length > 0, `Constitutional Law - II Unit ${u} has PYQs (Found: ${uPyqs.length})`);
    assert(uRev.length > 0, `Constitutional Law - II Unit ${u} has revision capsule (Found: ${uRev.length})`);
  }
  consti2.units.forEach(u => {
    const p = path.resolve(u.file);
    assert(fs.existsSync(p), `Constitutional Law - II Dossier file exists: ${u.file}`);
  });
  const sem4 = portalData.semesters.find(s => s.id === 4);
  assert(sem4 && sem4.active === true, 'Semester 4 is active in registry');
  assert(sem4 && sem4.subjectIds.includes('constitution_2'), 'Semester 4 includes subject "constitution_2"');

  // Verify all Semester 5 Dec 2024 / July 2025 / Dec 2025 PYQ anchorIds resolve inside unit HTML files
  ['drafting', 'industrial', 'it_laws', 'taxation'].forEach(subId => {
    const s = portalData.subjects[subId];
    const seenIds = new Set();
    const seenUnitIds = new Set();
    const fileCache = {};
    s.pyqs.forEach(p => {
      const unitScopedKey = `${p.unitNumber}:${p.id}`;
      assert(!seenUnitIds.has(unitScopedKey), `${subId} Unit ${p.unitNumber} PYQ ID unique: ${p.id}`);
      seenUnitIds.add(unitScopedKey);
      if (/^(draft-pyq-202|ind-pyq-202|it-pyq-202|pyq-2025-)/.test(p.id)) {
        assert(!seenIds.has(p.id), `${subId} new PYQ global ID unique: ${p.id}`);
        seenIds.add(p.id);
        if (!fileCache[p.file]) fileCache[p.file] = fs.readFileSync(path.resolve(p.file), 'utf8');
        assert(fileCache[p.file].includes(`id="${p.anchorId}"`), `${subId} anchor "${p.anchorId}" present in ${p.file}`);
      } else if (subId !== 'taxation') {
        assert(!seenIds.has(p.id), `${subId} PYQ ID unique: ${p.id}`);
        seenIds.add(p.id);
      }
    });
  });

  // Verify all 18 subjects have quick revision htmlContent across all 150 units
  let totalRevHtml = 0;
  Object.keys(portalData.subjects).forEach(subKey => {
    const s = portalData.subjects[subKey];
    assert(s.revisions && s.revisions.length === s.units.length, `${subKey} has exactly ${s.units.length} revision capsules`);
    s.revisions.forEach(r => {
      if (r.htmlContent && r.htmlContent.length > 50) totalRevHtml++;
    });
  });
  assert(totalRevHtml === 167, `All 167 units across all 20 subjects have rich note quick revision htmlContent (Found: ${totalRevHtml}/167)`);

} catch (err) {
  assert(false, `data.js execution error: ${err.message}`);
}

// 2. BARE_ACTS.JS INTEGRITY
try {
  const bareActsContent = fs.readFileSync('js/bare_acts.js', 'utf8');
  eval(bareActsContent);
  const db = window.BARE_ACTS_DB;

  assert(!!db, 'BARE_ACTS_DB is defined');
  const caAct = db.acts.find(a => a.id === 'ca');
  assert(!!caAct, 'Companies Act, 2013 is registered in acts array');
  const caSections = db.sections.filter(s => s.actId === 'ca');
  assert(caSections.length >= 20, `Companies Act sections in DB >= 20 (Found: ${caSections.length})`);
  assert(caAct.count === caSections.length, `Companies Act count matches sections length (${caAct.count} == ${caSections.length})`);

  // Check critical sections
  const requiredSecs = ['3', '7', '9', '13', '14', '135', '149', '166', '184', '241', '242', '244', '271', '408', '410'];
  requiredSecs.forEach(sec => {
    assert(caSections.some(s => s.sec === sec), `Companies Act S. ${sec} exists`);
  });

  // Check new semester bare acts
  const newActsToCheck = [
    { id: 'tpa', name: 'Transfer of Property Act 1882', minSecs: 17 },
    { id: 'cpc', name: 'CPC 1908', minSecs: 8 },
    { id: 'lim', name: 'Limitation Act 1963', minSecs: 5 },
    { id: 'pca', name: 'PC Act 1988', minSecs: 4 },
    { id: 'pmla', name: 'PMLA 2002', minSecs: 4 },
    { id: 'fssa', name: 'FSSA 2006', minSecs: 2 },
    { id: 'ndps', name: 'NDPS Act 1985', minSecs: 2 }
  ];

  newActsToCheck.forEach(item => {
    const act = db.acts.find(a => a.id === item.id);
    assert(!!act, `${item.name} is registered in acts array`);
    const secs = db.sections.filter(s => s.actId === item.id);
    assert(secs.length >= item.minSecs, `${item.name} sections >= ${item.minSecs} (Found: ${secs.length})`);
  });

  const tpaSecs = ['3', '5', '6(a)', '10', '11', '13', '14', '19', '21', '43', '52', '54', '58', '60', '100', '105', '122'];
  const tpaInDb = db.sections.filter(s => s.actId === 'tpa');
  tpaSecs.forEach(sec => {
    assert(tpaInDb.some(s => s.sec === sec), `TPA S. ${sec} exists in DB`);
  });

} catch (err) {
  assert(false, `bare_acts.js execution error: ${err.message}`);
}

// 3. BNS_CONVERTER.JS INTEGRITY
try {
  const bnsContent = fs.readFileSync('js/bns_converter.js', 'utf8');
  eval(bnsContent);
  assert(!!window.BNS_CONVERTER_DB, 'BNS_CONVERTER_DB is defined');
  assert(window.BNS_CONVERTER_DB.sections.length > 0, 'BNS sections present');
} catch (err) {
  assert(false, `bns_converter.js execution error: ${err.message}`);
}
// 3B. LIMITATION_CALCULATOR.JS INTEGRITY
try {
  const limContent = fs.readFileSync('js/limitation_calculator.js', 'utf8');
  eval(limContent);
  assert(!!window.LimitationCalculator, 'LimitationCalculator is defined');
  assert(window.LimitationCalculator.SCHEDULE.length >= 30, 'Limitation schedule articles >= 30 (Found: ' + window.LimitationCalculator.SCHEDULE.length + ')');
  assert(window.LimitationCalculator.CASES.length >= 15, 'Limitation landmark cases >= 15 (Found: ' + window.LimitationCalculator.CASES.length + ')');
  const testRes = window.LimitationCalculator.calculate({ articleId: 'art_54', accrualDate: '2023-01-15' });
  assert(!!testRes && testRes.finalFilingDeadline === '2026-01-16', 'Limitation calculation engine produces exact date');
} catch (err) {
  assert(false, 'limitation_calculator.js execution error: ' + err.message);
}

// 3C. LAW_CRUX_DATA.JS & PDF REPOSITORY INTEGRITY
try {
  assert(fs.existsSync('LAW CRUX'), 'LAW CRUX folder exists in workspace');
  const cruxContent = fs.readFileSync('js/law_crux_data.js', 'utf8');
  eval(cruxContent);
  assert(!!window.LAW_CRUX_DATA, 'LAW_CRUX_DATA is defined');
  assert(Array.isArray(window.LAW_CRUX_DATA) && window.LAW_CRUX_DATA.length === 14, 'LAW_CRUX_DATA contains exactly 14 subject PDFs (Found: ' + (window.LAW_CRUX_DATA ? window.LAW_CRUX_DATA.length : 0) + ')');
  window.LAW_CRUX_DATA.forEach(item => {
    const fp = path.join(__dirname, '..', decodeURI(item.filePath));
    assert(fs.existsSync(fp), 'Law Crux PDF exists on disk: ' + item.fileName);
    assert(typeof item.semester === 'number' && item.semester > 0, 'Valid semester for ' + item.title);
    assert(!!item.code, 'Valid paper code for ' + item.title);
  });
} catch (err) {
  assert(false, 'law_crux_data.js execution error: ' + err.message);
}


// 4. STUDENT FEEDBACK SYSTEM & SERVICE WORKER INTEGRITY
try {
  const htmlContent = fs.readFileSync('index.html', 'utf8');
  assert(htmlContent.includes('id="studentFeedbackSection"'), 'studentFeedbackSection container exists in index.html');
  assert(htmlContent.includes('id="studentFeedbackForm"'), 'studentFeedbackForm exists in index.html');
  assert(htmlContent.includes('id="gfStudentEmail"'), 'Email question exists in feedback form');
  assert(htmlContent.includes('id="qCardCentre"'), 'Law Centre question card exists');
  assert(htmlContent.includes('id="qCardSemester"'), 'Semester question card exists');
  assert(htmlContent.includes('id="gfSubmitBtn"'), 'Submit button exists in feedback form');
  assert(htmlContent.includes('id="gfSuccessCard"'), 'Success response card exists in feedback form');
  assert(htmlContent.includes('id="mtdFeedbackBtn"'), 'Mobile tools drawer feedback button exists');
  assert(htmlContent.includes('id="footerFeedbackLink"'), 'Footer feedback link exists');
  assert(htmlContent.includes('id="footerContactBarFeedbackLink"'), 'Footer contact bar feedback link exists');
  assert(htmlContent.includes('id="footerContactBtn"'), 'Footer contact button exists');
  assert(htmlContent.includes('id="feedbackModalOverlay"'), 'Feedback modal overlay exists');
  assert(htmlContent.includes('id="feedbackModalCloseBtn"'), 'Feedback modal close button exists');

  const termsContent = fs.readFileSync('terms.html', 'utf8');
  assert(termsContent.includes('/#feedback'), 'terms.html footer includes link to feedback');

  const privacyContent = fs.readFileSync('privacy.html', 'utf8');
  assert(privacyContent.includes('/#feedback'), 'privacy.html footer includes link to feedback');

  const cssContent = fs.readFileSync('css/styles.css', 'utf8');
  assert(cssContent.includes('.gf-container'), '.gf-container style rule exists in styles.css');
  assert(cssContent.includes('.gf-card'), '.gf-card style rule exists in styles.css');
  assert(cssContent.includes('.gf-header-strip'), '.gf-header-strip style rule exists in styles.css');
  assert(cssContent.includes('.feedback-modal-dialog'), '.feedback-modal-dialog style rule exists in styles.css');

  const swContent = fs.readFileSync('sw.js', 'utf8');
  assert(/du-law-portal-v(?:6[8-9]|[7-9]\d|\d{3,})/.test(swContent), 'sw.js CACHE_NAME is bumped to du-law-portal-v68+');
  assert(swContent.includes('/terms'), 'sw.js ASSETS_TO_CACHE includes /terms');
  assert(swContent.includes('/privacy'), 'sw.js ASSETS_TO_CACHE includes /privacy');
  assert(htmlContent.includes('id="subjectsQuickBar"'), 'subjectsQuickBar container exists in index.html');
  assert(cssContent.includes('.subjects-quick-bar'), '.subjects-quick-bar style rule exists in styles.css');
  assert(cssContent.includes('.subject-quick-pill'), '.subject-quick-pill style rule exists in styles.css');
  assert(htmlContent.includes('id="communityCommentsSection"'), 'communityCommentsSection container exists in index.html');
  assert(htmlContent.includes('id="commentComposeForm"'), 'commentComposeForm exists in index.html');
  assert(htmlContent.includes('id="commentsStream"'), 'commentsStream container exists in index.html');
  assert(!htmlContent.includes('id="headerCommentsBtn"'), 'headerCommentsBtn removed from upper tab in index.html');
  assert(htmlContent.includes('id="mtdCommentsBtn"'), 'mtdCommentsBtn exists in index.html');
  assert(htmlContent.includes('id="readerBackBtn"'), 'id="readerBackBtn" exists in index.html');
  assert(htmlContent.includes('id="readerFullscreenBtn"'), 'id="readerFullscreenBtn" exists in index.html');
  assert(htmlContent.includes('id="readerCommentsBtn"'), 'id="readerCommentsBtn" exists in index.html');
  assert(htmlContent.includes('id="readerCommentsBtn"'), 'id="readerCommentsBtn" exists in index.html');
  assert(htmlContent.includes('id="subjectsBackBtn"'), 'id="subjectsBackBtn" exists in index.html');
  assert(cssContent.includes('.btn-reader-back'), '.btn-reader-back style rule exists in styles.css');
  assert(cssContent.includes('.subjects-breadcrumbs'), '.subjects-breadcrumbs style rule exists in styles.css');
  assert(fs.existsSync('css/notes-responsive.css'), 'css/notes-responsive.css stylesheet exists');

  const appContent = fs.readFileSync('js/app.js', 'utf8');
  assert(appContent.includes('updateActiveSubjectPill'), 'updateActiveSubjectPill function exists in js/app.js');

  const booksShowcaseContent = fs.readFileSync('js/books_showcase.js', 'utf8');
  assert(booksShowcaseContent.includes('openBookBySubjectId'), 'openBookBySubjectId method exists in js/books_showcase.js');
  assert(booksShowcaseContent.includes('selectSubjectByIndex'), 'selectSubjectByIndex method exists in js/books_showcase.js');

  // Verify standalone multi-page tools exist
  assert(fs.existsSync('tools/bare-acts.html'), 'tools/bare-acts.html exists');
  assert(fs.existsSync('tools/bns-converter.html'), 'tools/bns-converter.html exists');
  assert(fs.existsSync('tools/limitation-calculator.html'), 'tools/limitation-calculator.html exists');
  assert(fs.existsSync('tools/flashcards.html'), 'tools/flashcards.html exists');
  assert(fs.existsSync('feedback.html'), 'feedback.html exists');

  const appJsContent = fs.readFileSync('js/app.js', 'utf8');
  assert(appJsContent.includes('function parseRoute('), 'Universal clean path router parseRoute exists in js/app.js');
  assert(appJsContent.includes('initCommentsModule'), 'initCommentsModule exists in js/app.js');
  assert(appJsContent.includes('DEFAULT_COMMENTS'), 'DEFAULT_COMMENTS registry exists in js/app.js');
  assert(cssContent.includes('.community-comments-section'), '.community-comments-section styles exist in styles.css');
  assert(cssContent.includes('.comment-card'), '.comment-card styles exist in styles.css');
  assert(htmlContent.includes('id="proSectionView"'), 'proSectionView container exists in index.html');
  assert(htmlContent.includes('data-tpl-cat="crime"'), 'Template subsection "crime" pill exists in index.html');
  assert(htmlContent.includes('data-tpl-cat="ndps"'), 'Template subsection "ndps" pill exists in index.html');
  assert(htmlContent.includes('data-tpl-cat="corruption"'), 'Template subsection "corruption" pill exists in index.html');
  assert(htmlContent.includes('data-tpl-cat="marriage"'), 'Template subsection "marriage" pill exists in index.html');
  assert(htmlContent.includes('data-tpl-cat="property"'), 'Template subsection "property" pill exists in index.html');
  assert(htmlContent.includes('data-tpl-cat="company"'), 'Template subsection "company" pill exists in index.html');
  assert(htmlContent.includes('data-tpl-cat="civil"'), 'Template subsection "civil" (ALL OTHER SUBJECTS) pill exists in index.html');
  assert(htmlContent.includes('id="tplCountAll"'), 'Template count badge id="tplCountAll" exists');
  assert(htmlContent.includes('id="tplCountCrime"'), 'Template count badge id="tplCountCrime" exists');
  assert(htmlContent.includes('id="proOverviewPanel"'), 'Pro Overview homepage panel id="proOverviewPanel" exists in index.html');
  assert(htmlContent.includes('id="proAuthGate"'), 'Pro Auth gate id="proAuthGate" exists in index.html');
  assert(htmlContent.includes('id="proGoogleSignInBtn"'), 'Pro Google Sign-in button id="proGoogleSignInBtn" exists in index.html');
  assert(htmlContent.includes('id="proUserStatusBar"'), 'Pro user status bar id="proUserStatusBar" exists in index.html');
  assert(htmlContent.includes('id="proContentWrapper"'), 'Pro content wrapper id="proContentWrapper" exists in index.html');
  assert(htmlContent.includes('data-tab="overview"'), 'Pro overview navigation tab exists in index.html');
  assert(htmlContent.includes('data-tab="templates"'), 'Pro templates navigation tab exists in index.html');
  assert(htmlContent.includes('id="proOpenAllTemplatesBtn"'), 'proOpenAllTemplatesBtn launcher button exists in index.html');
  assert(cssContent.includes('.pro-view'), '.pro-view style rule exists in styles.css');
  assert(cssContent.includes('.pro-subsections-bar'), '.pro-subsections-bar style rule exists in styles.css');
  assert(cssContent.includes('.pro-chamber-card'), '.pro-chamber-card style rule exists in styles.css');
  assert(cssContent.includes('.pro-legal-statement-bar'), '.pro-legal-statement-bar style rule exists in styles.css');
  assert(cssContent.includes('.pro-cat-launch-grid'), '.pro-cat-launch-grid style rule exists in styles.css');
  assert(cssContent.includes('.pro-auth-gate'), '.pro-auth-gate style rule exists in styles.css');
  assert(cssContent.includes('.pro-google-btn'), '.pro-google-btn style rule exists in styles.css');
  assert(cssContent.includes('.pro-user-status-bar'), '.pro-user-status-bar style rule exists in styles.css');
  assert(cssContent.includes('.cat-crime'), '.cat-crime style rule exists in styles.css');
  assert(fs.existsSync('js/pro_desk.js'), 'js/pro_desk.js exists');

  // Verify Pro Templates & Daily Updates DB integrity
  const proDeskCode = fs.readFileSync('js/pro_desk.js', 'utf8');
  eval(proDeskCode);
  const proTemplates = window.PRO_TEMPLATES_DB;
  assert(Array.isArray(proTemplates), 'window.PRO_TEMPLATES_DB is registered and is an array');
  assert(proTemplates.length >= 75, `PRO_TEMPLATES_DB contains at least 75 templates (Found: ${proTemplates.length})`);
  const masterPdfs = proTemplates.filter(t => t.isMasterPdf || !!t.pdfUrl);
  assert(masterPdfs.length === 0, `All PDF references removed from website templates (Found: ${masterPdfs.length})`);

  const reqSubCats = ['crime', 'ndps', 'corruption', 'marriage', 'property', 'company', 'civil'];
  reqSubCats.forEach(cat => {
    const catTemplates = proTemplates.filter(t => t.category === cat);
    assert(catTemplates.length >= 3, `Subject subsection "${cat}" has at least 3 legal templates (Found: ${catTemplates.length})`);
  });
  assert(proTemplates.filter(t => t.category === 'crime').length >= 30, 'Crime subsection has >= 30 structured court templates');
  assert(proTemplates.filter(t => t.category === 'ndps').length >= 15, 'NDPS subsection has >= 15 structured court templates');

  // Verify sample notes have mobile responsive engine & diagram rules
  const sampleNote = fs.readFileSync('sem 2/PROPERTY LAW/Topic1_Movable_Immovable_Property_DU_Notes.html', 'utf8');
  assert(sampleNote.includes('MAKE LAW EASY — UNIVERSAL OMNI-RESPONSIVE ENGINE'), 'Notes contain UNIVERSAL OMNI-RESPONSIVE ENGINE');

  const sem1SampleNote = fs.readFileSync('Torts/Topic1_Tort_Intro_Definition_Nature_Scope.html', 'utf8');
  assert(sem1SampleNote.includes('100% FULL VISIBILITY'), 'Semester 1 notes contain 100% full-visibility diagram rules');
  assert(sem1SampleNote.includes('.fig svg'), 'Semester 1 notes contain responsive SVG diagram rules');

  const sem3SplContractNote = fs.readFileSync('sem 3/spl contract/topic1_agency_partnership.html', 'utf8');
  assert(sem3SplContractNote.includes('MAKE LAW EASY — UNIVERSAL OMNI-RESPONSIVE ENGINE'), 'Special Contracts notes contain UNIVERSAL OMNI-RESPONSIVE ENGINE');
  assert(sem3SplContractNote.includes('notes-responsive.css'), 'Special Contracts notes link notes-responsive.css');

  const sem5DraftingNote = fs.readFileSync('SEM 5/DRAFTING/Drafting_Rules_and_Skills_DU_LB502.html', 'utf8');
  assert(sem5DraftingNote.includes('MAKE LAW EASY — UNIVERSAL OMNI-RESPONSIVE ENGINE'), 'Semester 5 Drafting notes contain UNIVERSAL OMNI-RESPONSIVE ENGINE');

  const sem5IndustrialNote = fs.readFileSync('SEM 5/Industrial law/IR_Code_Unit1_Dispute_Settlement_Notes.html', 'utf8');
  assert(sem5IndustrialNote.includes('MAKE LAW EASY — UNIVERSAL OMNI-RESPONSIVE ENGINE'), 'Semester 5 Industrial Law notes contain UNIVERSAL OMNI-RESPONSIVE ENGINE');

  const sem5ItLawsNote = fs.readFileSync('SEM 5/IT LAWS/IT_Act_2000_Unit-I_Introduction_DU_LB5031_Notes.html', 'utf8');
  assert(sem5ItLawsNote.includes('MAKE LAW EASY — UNIVERSAL OMNI-RESPONSIVE ENGINE'), 'Semester 5 IT Laws notes contain UNIVERSAL OMNI-RESPONSIVE ENGINE');
  assert(sem5ItLawsNote.includes('notes-responsive.css'), 'Semester 5 IT Laws notes link notes-responsive.css');

  const sem5TaxationNote = fs.readFileSync('SEM 5/Taxation/Topic1_Introduction_Taxation_Law_DU.html', 'utf8');
  assert(sem5TaxationNote.includes('notes-responsive.css'), 'Semester 5 Taxation notes link notes-responsive.css');
  assert(sem5TaxationNote.includes('taxation-dark-theme'), 'Semester 5 Taxation notes have dark theme support');

  const sem4Consti2Note1 = fs.readFileSync('sem 4/consti/DU_Constitutional_Law_Study.html', 'utf8');
  assert(sem4Consti2Note1.includes('notes-responsive.css'), 'Semester 4 Constitutional Law II Topic 1 links notes-responsive.css');
  assert(sem4Consti2Note1.includes('consti2-dark-theme'), 'Semester 4 Constitutional Law II Topic 1 has dark theme support');
  const sem4Consti2Note8 = fs.readFileSync('sem 4/consti/DU_Fundamental_Duties_Article_51A.html', 'utf8');
  assert(sem4Consti2Note8.includes('notes-responsive.css'), 'Semester 4 Constitutional Law II Topic 8 links notes-responsive.css');
  assert(sem4Consti2Note8.includes('consti2-dark-theme'), 'Semester 4 Constitutional Law II Topic 8 has dark theme support');

  assert(!htmlContent.includes('Team Aditya Shukla'), 'index.html contains zero occurrences of Team Aditya Shukla');
  assert(!termsContent.includes('Team Aditya Shukla'), 'terms.html contains zero occurrences of Team Aditya Shukla');
  assert(!privacyContent.includes('Team Aditya Shukla'), 'privacy.html contains zero occurrences of Team Aditya Shukla');

  // Verify mobile responsiveness for Converter & Limitation Calculator
  assert(cssContent.includes('.limitation-modal') && cssContent.includes('100dvh'), 'css/styles.css has full-viewport mobile rules for limitation modal');
  assert(cssContent.includes('.modal-dates-grid'), 'css/styles.css has modal-dates-grid responsive layout');

  const bnsConverterHtml = fs.readFileSync('tools/bns-converter.html', 'utf8');
  assert(bnsConverterHtml.includes('@media (max-width: 768px)') && bnsConverterHtml.includes('@media (max-width: 480px)'), 'tools/bns-converter.html contains mobile media queries for 768px and 480px');

  const limitationCalcHtml = fs.readFileSync('tools/limitation-calculator.html', 'utf8');
  assert(limitationCalcHtml.includes('@media (max-width: 768px)') && limitationCalcHtml.includes('@media (max-width: 480px)'), 'tools/limitation-calculator.html contains mobile media queries for 768px and 480px');

  // Verify mobile responsiveness for Law Crux
  assert(cssContent.includes('.crux-modal-window') && cssContent.includes('100dvh'), 'css/styles.css has full-viewport mobile rules for Law Crux reader modal');
  assert(cssContent.includes('.subj-crux-iframe-box'), 'css/styles.css has mobile responsive rules for Subject Hub Crux iframe');
} catch (err) {
  assert(false, `Feedback & SW integrity test error: ${err.message}`);
}

// 5. JAVASCRIPT SYNTAX & COMPILATION INTEGRITY
const vm = require('vm');
const jsFilesToCheck = [
  'js/app.js',
  'js/data.js',
  'js/data_core.js',
  'js/bare_acts.js',
  'js/bns_converter.js',
  'js/books_showcase.js',
  'js/wave_grid_background.js',
  'js/interactive_particles.js',
  'js/pro_desk.js',
  'js/limitation_calculator.js',
  'sw.js'
];

jsFilesToCheck.forEach(file => {
  try {
    const code = fs.readFileSync(file, 'utf8');
    new vm.Script(code, { filename: file });
    assert(true, `${file} compiles cleanly with zero syntax errors`);
  } catch (err) {
    assert(false, `${file} syntax compilation failure: ${err.message}`);
  }
});


// 6. HOMEPAGE PERFORMANCE BUNDLE SPLIT PARITY
try {
  const coreRaw = fs.readFileSync('js/data_core.js', 'utf8');
  const coreSandbox = { window: {} };
  vm.runInNewContext(coreRaw, coreSandbox, { filename: 'js/data_core.js' });
  const coreData = coreSandbox.window.DU_LAW_PORTAL_DATA;
  const fullData = window.DU_LAW_PORTAL_DATA;

  assert(!!coreData && typeof coreSandbox.window.ensureSubjectDataLoaded === 'function', 'data_core.js registers DU_LAW_PORTAL_DATA and ensureSubjectDataLoaded');
  const fullIds = Object.keys(fullData.subjects);
  const coreIds = Object.keys(coreData.subjects);
  assert(coreIds.length === fullIds.length, `data_core.js matches all ${fullIds.length} subjects (Found: ${coreIds.length})`);

  fullIds.forEach(sid => {
    const chunkPath = path.join('js', 'data_chunks', `${sid}.json`);
    assert(fs.existsSync(chunkPath), `Lazy chunk exists for subject "${sid}": ${chunkPath}`);
    const chunk = JSON.parse(fs.readFileSync(chunkPath, 'utf8'));
    const fullSub = fullData.subjects[sid];
    assert(
      chunk.cases.length === (fullSub.cases || []).length &&
      chunk.pyqs.length === (fullSub.pyqs || []).length &&
      chunk.revisions.length === (fullSub.revisions || fullSub.revision || []).length,
      `Chunk "${sid}" matches full counts (${chunk.cases.length} cases, ${chunk.pyqs.length} pyqs, ${chunk.revisions.length} rev)`
    );
  });

  const idxHtml = fs.readFileSync('index.html', 'utf8');
  assert(/\/js\/data_core\.js\?v=\d+/.test(idxHtml), 'index.html loads versioned lightweight /js/data_core.js');
  assert(!idxHtml.includes('<script src="/js/data.js'), 'index.html does not eagerly load 25MB data.js');
} catch (err) {
  assert(false, `Performance chunk parity check failed: ${err.message}`);
}


// 7. OFFICIAL BRAND LOGO & PWA ICON INTEGRITY
try {
  ['images/logo.png', 'images/icon-192.png', 'images/icon-512.png', 'images/logo-og.png', 'images/favicon-32.png', 'images/favicon-48.png', 'images/favicon-64.png', 'images/favicon-96.png', 'images/favicon-144.png', 'images/apple-touch-icon.png', 'favicon.svg', 'favicon.ico'].forEach(f => {
    assert(fs.existsSync(f), `Brand logo asset exists: ${f}`);
  });
  ['index.html', 'about.html', 'terms.html', 'privacy.html', 'feedback.html', 'tools/bare-acts.html', 'tools/bns-converter.html', 'tools/flashcards.html', 'tools/limitation-calculator.html'].forEach(page => {
    const c = fs.readFileSync(page, 'utf8');
    assert(c.includes('/images/logo.png'), `Brand header logo image embedded in ${page}`);
    assert(c.includes('/images/favicon-32.png') && c.includes('/images/favicon-48.png') && c.includes('/favicon.ico'), `Google Search 48px-multiple & ICO favicons embedded in ${page}`);
  });
  const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
  const idxSeoHtml = fs.readFileSync('index.html', 'utf8');
  assert(idxSeoHtml.includes('application/ld+json') && idxSeoHtml.includes('https://makelaweasy.in/images/icon-512.png'), 'Organization structured data logo embedded in index.html');
  assert(manifest.icons.some(i => i.src === 'images/favicon-48.png') && manifest.icons.some(i => i.src === 'images/icon-192.png') && manifest.icons.some(i => i.src === 'images/icon-512.png'), 'manifest.json includes PNG icons for new logo');
} catch (err) {
  assert(false, `Brand logo integrity check error: ${err.message}`);
}

console.log('\n----------------------------------------------------');
if (failed) {
  console.error('❌ ONE OR MORE TESTS FAILED! Fix issues before deploying.');
  process.exit(1);
} else {
  console.log('🎉 ALL INTEGRITY TESTS PASSED FLAWLESSLY!');
}
