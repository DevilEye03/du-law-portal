#!/usr/bin/env node
/**
 * Builds lightweight core registry (js/data_core.js) and lazy per-subject JSON chunks (js/data_chunks/<id>.json)
 * from canonical js/data.js without mutating or truncating js/data.js.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT_DIR = path.resolve(__dirname, '..');
const SOURCE_FILE = path.join(ROOT_DIR, 'js', 'data.js');
const CORE_FILE = path.join(ROOT_DIR, 'js', 'data_core.js');
const CHUNKS_DIR = path.join(ROOT_DIR, 'js', 'data_chunks');
const CHUNK_VERSION = '105.0';

function buildDataChunks() {
  const raw = fs.readFileSync(SOURCE_FILE, 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(raw, sandbox, { filename: 'js/data.js' });

  const portalData = sandbox.window.DU_LAW_PORTAL_DATA;
  if (!portalData || !portalData.subjects) {
    throw new Error('Could not parse window.DU_LAW_PORTAL_DATA from js/data.js');
  }

  fs.mkdirSync(CHUNKS_DIR, { recursive: true });

  const coreSubjects = {};
  let totalChunkBytes = 0;

  for (const [subId, sub] of Object.entries(portalData.subjects)) {
    const cases = Array.isArray(sub.cases) ? sub.cases : [];
    const pyqs = Array.isArray(sub.pyqs) ? sub.pyqs : [];
    const revisions = Array.isArray(sub.revisions)
      ? sub.revisions
      : (Array.isArray(sub.revision) ? sub.revision : []);

    const chunkPayload = {
      id: subId,
      cases,
      pyqs,
      revisions
    };

    const chunkJson = JSON.stringify(chunkPayload);
    const chunkPath = path.join(CHUNKS_DIR, `${subId}.json`);
    fs.writeFileSync(chunkPath, chunkJson, 'utf8');
    totalChunkBytes += Buffer.byteLength(chunkJson, 'utf8');

    const coreSub = {
      id: sub.id || subId,
      code: sub.code,
      name: sub.name,
      shortName: sub.shortName,
      semester: sub.semester,
      semesterName: sub.semesterName,
      folder: sub.folder,
      description: sub.description,
      theme: sub.theme,
      units: Array.isArray(sub.units) ? sub.units : [],
      _counts: {
        cases: cases.length,
        pyqs: pyqs.length,
        revisions: revisions.length
      },
      cases: [],
      pyqs: [],
      revisions: [],
      _chunkLoaded: false
    };
    coreSubjects[subId] = coreSub;
  }

  const corePortalData = {
    portalName: portalData.portalName,
    faculty: portalData.faculty,
    programme: portalData.programme,
    currentYear: portalData.currentYear,
    semesters: portalData.semesters,
    subjects: coreSubjects
  };

  const helperCode = `
(function () {
  'use strict';
  var CHUNK_VER = '${CHUNK_VERSION}';
  var pendingChunks = {};
  var fullDataPromise = null;

  function loadFullFallbackData() {
    if (fullDataPromise) return fullDataPromise;
    fullDataPromise = new Promise(function (resolve, reject) {
      var prev = window.DU_LAW_PORTAL_DATA;
      var s = document.createElement('script');
      s.src = (window.location.protocol === 'file:' ? 'js/data.js' : '/js/data.js?v=' + CHUNK_VER);
      s.onload = function () {
        if (window.DU_LAW_PORTAL_DATA && window.DU_LAW_PORTAL_DATA.subjects) {
          var fullSubs = window.DU_LAW_PORTAL_DATA.subjects;
          Object.keys(fullSubs).forEach(function (k) {
            fullSubs[k]._chunkLoaded = true;
            fullSubs[k]._counts = {
              cases: (fullSubs[k].cases || []).length,
              pyqs: (fullSubs[k].pyqs || []).length,
              revisions: (fullSubs[k].revisions || fullSubs[k].revision || []).length
            };
          });
        } else if (prev) {
          window.DU_LAW_PORTAL_DATA = prev;
        }
        resolve(window.DU_LAW_PORTAL_DATA);
      };
      s.onerror = reject;
      document.head.appendChild(s);
    });
    return fullDataPromise;
  }

  window.ensureSubjectDataLoaded = function (subId) {
    var data = window.DU_LAW_PORTAL_DATA;
    if (!subId || !data || !data.subjects || !data.subjects[subId]) {
      return Promise.resolve(null);
    }
    var sub = data.subjects[subId];
    if (sub._chunkLoaded) {
      return Promise.resolve(sub);
    }
    if (pendingChunks[subId]) {
      return pendingChunks[subId];
    }

    var chunkUrl = '/js/data_chunks/' + encodeURIComponent(subId) + '.json?v=' + CHUNK_VER;
    pendingChunks[subId] = (typeof fetch === 'function' && window.location.protocol !== 'file:')
      ? fetch(chunkUrl)
          .then(function (res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
          })
          .then(function (chunk) {
            sub.cases = Array.isArray(chunk.cases) ? chunk.cases : [];
            sub.pyqs = Array.isArray(chunk.pyqs) ? chunk.pyqs : [];
            sub.revisions = Array.isArray(chunk.revisions) ? chunk.revisions : [];
            sub._chunkLoaded = true;
            delete pendingChunks[subId];
            return sub;
          })
          .catch(function () {
            delete pendingChunks[subId];
            return loadFullFallbackData().then(function () {
              return (window.DU_LAW_PORTAL_DATA && window.DU_LAW_PORTAL_DATA.subjects && window.DU_LAW_PORTAL_DATA.subjects[subId]) || sub;
            });
          })
      : loadFullFallbackData().then(function () {
          delete pendingChunks[subId];
          return (window.DU_LAW_PORTAL_DATA && window.DU_LAW_PORTAL_DATA.subjects && window.DU_LAW_PORTAL_DATA.subjects[subId]) || sub;
        });

    return pendingChunks[subId];
  };

  window.prefetchSubjectData = function (subId) {
    if (!subId) return;
    window.ensureSubjectDataLoaded(subId).catch(function () {});
  };

  window.ensureAllSubjectsDataLoaded = function () {
    var data = window.DU_LAW_PORTAL_DATA;
    if (!data || !data.subjects) return Promise.resolve();
    var ids = Object.keys(data.subjects).filter(function (id) {
      return !data.subjects[id]._chunkLoaded;
    });
    if (ids.length === 0) return Promise.resolve();

    var idx = 0;
    function worker() {
      if (idx >= ids.length) return Promise.resolve();
      var id = ids[idx++];
      return window.ensureSubjectDataLoaded(id).then(worker);
    }
    var pool = [];
    var concurrency = Math.min(6, ids.length);
    for (var i = 0; i < concurrency; i++) pool.push(worker());
    return Promise.all(pool);
  };
})();
`;

  const coreOutput =
    `// Auto-generated lightweight core registry from js/data.js (DO NOT EDIT MANUALLY; run node scripts/build_data_chunks.js)\n` +
    `window.DU_LAW_PORTAL_DATA = ${JSON.stringify(corePortalData)};\n` +
    helperCode;

  fs.writeFileSync(CORE_FILE, coreOutput, 'utf8');

  const coreKB = (Buffer.byteLength(coreOutput, 'utf8') / 1024).toFixed(1);
  const srcKB = (fs.statSync(SOURCE_FILE).size / 1024).toFixed(1);
  const chunksKB = (totalChunkBytes / 1024).toFixed(1);
  console.log(`Built js/data_core.js (${coreKB} KB vs source ${srcKB} KB) + ${Object.keys(coreSubjects).length} JSON chunks (${chunksKB} KB total).`);
}

if (require.main === module) {
  buildDataChunks();
}

module.exports = { buildDataChunks };
