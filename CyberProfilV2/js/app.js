/**
 * CyberMatch - Main Application Controller
 * Hybrid Dual-Framework Engine (ENISA ECSF & NIST NICE)
 * HCM Profiler, Quest Proposal Editor, and Differential Matcher
 */

(function () {
  'use strict';

  // --- APPLICATION STATE ---
  let appState = {
    autoRecalc: false, // V2: recalculate on demand ("Calculate" button) unless the user enables auto mode
    practitioner: null,
    evaluation: null,
    activeDegrees: ['m_secuc'], // Default: Master in CyberSecurity
    selectedRoleId: '@incident-responder',
    selectedNiceRoleId: 'PD-WRL-003',
    niceShowAll: false,
    currentMainTab: 'section-profile', // 'section-profile' | 'section-quests' | 'section-match' | 'section-about'
    currentNiceSubtab: 'tasks',        // 'tasks' | 'skills' | 'knowledge'
    currentEcsfSubtab: 'all',
    theme: 'dark',
    activeQuest: null,
    scoringParams: {
      pointsPerMatch: 1,
      pointsPerTenPercent: 5,
      scoringModel: 'evidence',
      enableSynonyms: true,
      enableStemming: true,
      enableFuzzy: true,
      ignoredKeywords: ['cybersecurity']
    },
    weights: {
      skills: 0.25,
      tasks: 0.25,
      knowledge: 0.20,
      deliverables: 0.10,
      mission: 0.10,
      summary: 0.05,
      titles: 0.025,
      ecompetences: 0.025
    }
  };

  // --- DOM REFERENCES ---
  const el = {
    // Navigation
    mainNavBtns: document.querySelectorAll('.main-nav-btn'),
    mainTabSections: document.querySelectorAll('.main-tab-content'),

    // Profile Lookup
    practitionerInput: document.getElementById('practitioner-input'),
    btnSearch: document.getElementById('btn-search'),
    searchStatus: document.getElementById('search-status'),
    demoChips: document.querySelectorAll('.chip[data-id]'),
    themeToggle: document.getElementById('theme-toggle'),

    // Practitioner Header Ribbon
    practitionerAvatar: document.getElementById('practitioner-avatar'),
    practitionerName: document.getElementById('practitioner-name'),
    practitionerMeta: document.getElementById('practitioner-meta'),
    certsPillsContainer: document.getElementById('certs-pills-container'),
    certsCountBadge: document.getElementById('certs-count-badge'),
    btnSelectAllCerts: document.getElementById('btn-select-all-certs'),
    btnDeselectAllCerts: document.getElementById('btn-deselect-all-certs'),
    btnResetCerts: document.getElementById('btn-reset-certs'),
    btnAddCertModalOpen: document.getElementById('btn-add-cert-modal-open'),

    // Academic Degrees Checkboxes
    degMSecuc: document.getElementById('deg-m-secuc'),
    degBDev: document.getElementById('deg-b-dev'),
    degBNet: document.getElementById('deg-b-net'),
    degBInd: document.getElementById('deg-b-ind'),
    degreesCountBadge: document.getElementById('degrees-count-badge'),

    // Profile Subtabs

    // Dashboard

    // ECSF Roles Grid & Inspector
    inspectorSection: document.getElementById('inspector-section'),
    inspectorRoleTitle: document.getElementById('inspector-role-title'),
    inspectorRoleBadge: document.getElementById('inspector-role-badge'),
    inspectorRoleSummary: document.getElementById('inspector-role-summary'),
    inspectorRoleMission: document.getElementById('inspector-role-mission'),
    inspectorSubtabsContainer: document.getElementById('inspector-subtabs-container'),
    inspectorItemsContainer: document.getElementById('inspector-items-container'),

    // NIST NICE View
    niceInspectorSection: document.getElementById('nice-inspector-section'),
    niceInspectorTitle: document.getElementById('nice-inspector-title'),
    niceInspectorBadge: document.getElementById('nice-inspector-badge'),
    niceInspectorCat: document.getElementById('nice-inspector-cat'),
    niceInspectorDesc: document.getElementById('nice-inspector-desc'),
    niceTasksCount: document.getElementById('nice-tasks-count'),
    niceSkillsCount: document.getElementById('nice-skills-count'),
    niceKnowCount: document.getElementById('nice-know-count'),
    niceInspectorItemsContainer: document.getElementById('nice-inspector-items-container'),

    // Matrix View

    // Catalog View

    // Cyber Quests View
    questPresetChips: document.querySelectorAll('.chip[data-quest-id]'),
    questEcsfRoleSelect: document.getElementById('quest-ecsf-role-select'),
    questNiceRoleSelect: document.getElementById('quest-nice-role-select'),
    btnSyncFrameworks: document.getElementById('btn-sync-frameworks'),
    questTitleInput: document.getElementById('quest-title-input'),
    questOrgInput: document.getElementById('quest-org-input'),
    questContractSelect: document.getElementById('quest-contract-select'),
    questSenioritySelect: document.getElementById('quest-seniority-select'),
    questStartDate: document.getElementById('quest-start-date'),
    questDurationMonths: document.getElementById('quest-duration-months'),
    questRemoteSelect: document.getElementById('quest-remote-select'),
    questSalaryCurrency: document.getElementById('quest-salary-currency'),
    questSalaryMin: document.getElementById('quest-salary-min'),
    questSalaryMax: document.getElementById('quest-salary-max'),
    questSalaryFreq: document.getElementById('quest-salary-freq'),
    questClearanceSelect: document.getElementById('quest-clearance-select'),
    questLicenseSelect: document.getElementById('quest-license-select'),
    questDescInput: document.getElementById('quest-desc-input'),
    questReqTbody: document.getElementById('quest-req-tbody'),
    btnExportQuestJson: document.getElementById('btn-export-quest-json'),
    btnImportQuestJson: document.getElementById('btn-import-quest-json'),
    btnMatchCurrentQuest: document.getElementById('btn-match-current-quest'),

    // Cyber Match View
    matchGaugeSvg: document.getElementById('match-gauge-svg'),
    matchGaugeValue: document.getElementById('match-gauge-value'),
    matchVerdictBadge: document.getElementById('match-verdict-badge'),
    matchProfileName: document.getElementById('match-profile-name'),
    matchProfileMeta: document.getElementById('match-profile-meta'),
    matchProfileCertsBadge: document.getElementById('match-profile-certs-badge'),
    matchProfileEcsfScore: document.getElementById('match-profile-ecsf-score'),
    matchProfileNiceScore: document.getElementById('match-profile-nice-score'),
    matchProfileHits: document.getElementById('match-profile-hits'),
    matchQuestTitle: document.getElementById('match-quest-title'),
    matchQuestOrg: document.getElementById('match-quest-org'),
    matchQuestTypeBadge: document.getElementById('match-quest-type-badge'),
    matchMinMet: document.getElementById('match-min-met'),
    matchDesiredMet: document.getElementById('match-desired-met'),
    matchGapsCount: document.getElementById('match-gaps-count'),
    badgeStatTotalReqs: document.getElementById('badge-stat-total-reqs'),
    badgeStatMinMet: document.getElementById('badge-stat-min-met'),
    badgeStatDesiredMet: document.getElementById('badge-stat-desired-met'),
    badgeStatBonuses: document.getElementById('badge-stat-bonuses'),
    matchDifferentialTbody: document.getElementById('match-differential-tbody'),
    matchGapsList: document.getElementById('match-gaps-list'),
    matchBonusesList: document.getElementById('match-bonuses-list'),

    // Scoring Parameters Modal
    btnScoringParamsOpen: document.getElementById('btn-scoring-params-open'),
    scoringModal: document.getElementById('scoring-modal'),
    scoringModalCloseBtn: document.getElementById('scoring-modal-close-btn'),
    inputPointsPerMatch: document.getElementById('input-points-per-match'),
    btnPpmInc: document.getElementById('btn-ppm-inc'),
    btnPpmDec: document.getElementById('btn-ppm-dec'),
    inputPointsPer10pct: document.getElementById('input-points-per-10pct'),
    btnPts10Inc: document.getElementById('btn-pts10-inc'),
    btnPts10Dec: document.getElementById('btn-pts10-dec'),
    ignoredTagsBox: document.getElementById('ignored-tags-box'),
    inputNewIgnoredWord: document.getElementById('input-new-ignored-word'),
    btnAddIgnoredWord: document.getElementById('btn-add-ignored-word'),
    scoringModelSelect: document.getElementById('scoring-model-select'),
    toggleSynonyms: document.getElementById('toggle-synonyms'),
    toggleStemming: document.getElementById('toggle-stemming'),
    toggleFuzzy: document.getElementById('toggle-fuzzy'),
    btnResetScoringParams: document.getElementById('btn-reset-scoring-params'),
    btnShareParamsLink: document.getElementById('btn-share-params-link'),

    // Add Cert Modal
    addCertModal: document.getElementById('add-cert-modal'),
    modalCloseBtn: document.getElementById('modal-close-btn'),
    modalSearchInput: document.getElementById('modal-search-input'),
    modalCertList: document.getElementById('modal-cert-list'),

    // Export & Print
    btnExportJson: document.getElementById('btn-export-json'),
    btnImportJsonTrigger: document.getElementById('btn-import-json-trigger'),
    btnPrint: document.getElementById('btn-print'),
    jsonFileInput: document.getElementById('json-file-input')
  };

  // --- INITIALIZATION ---
  function init() {
    window.CyberEngine.normalizeFrameworkMapping(window.FRAMEWORK_MAPPING);
    Object.values(window.SAMPLE_QUESTS || {}).forEach(q => window.CyberEngine.normalizeQuest(q));
    buildPresetQuests();
    setupEventListeners();
    setupProfileBars();
    parseUrlParameters();
    initQuestEditorOptions();

    // Load initial quest
    busyCount = 0;
    const qid = (appState.questIdFromUrl && appState.presetQuests[appState.questIdFromUrl]) ? appState.questIdFromUrl : 'quest_dfir';
    if (appState.presetQuests[qid]) {
      appState.activeQuest = JSON.parse(JSON.stringify(appState.presetQuests[qid]));
    }
    setupV2();

    // Load initial practitioner
    const initialId = appState.practitionerIdFromUrl || '163934';
    const startTab = appState.currentMainTab;
    Promise.resolve(loadPractitioner(initialId)).then(() => {
      if (startTab && startTab !== 'section-profile' && document.getElementById(startTab)) switchMainTab(startTab);
    });
  }

  // --- URL PARAMETER PARSING (SHAREABLE LINK SUPPORT) ---
  function parseUrlParameters() {
    const params = new URLSearchParams(window.location.search);

    if (params.get('p')) appState.practitionerIdFromUrl = params.get('p');
    if (params.get('giac')) appState.practitionerIdFromUrl = params.get('giac');
    if (params.get('ppm')) appState.scoringParams.pointsPerMatch = parseInt(params.get('ppm'), 10) || 1;
    if (params.get('pts10')) appState.scoringParams.pointsPerTenPercent = parseInt(params.get('pts10'), 10) || 5;
    if (params.get('ignored')) {
      appState.scoringParams.ignoredKeywords = params.get('ignored').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    }
    if (params.get('degrees')) {
      appState.activeDegrees = params.get('degrees').split(',').map(s => s.trim()).filter(Boolean);
      appState.keepUrlDegrees = true;
    }
    if (['evidence', 'hit_count'].includes(params.get('model'))) appState.scoringParams.scoringModel = params.get('model');
    if (params.get('q')) appState.questIdFromUrl = params.get('q');
    if (params.get('tab')) {
      appState.currentMainTab = params.get('tab');
    }

    updateScoringModalInputs();
  }

  // --- SETUP EVENT LISTENERS ---
  function setupEventListeners() {
    // 1. Primary Navigation Tabs
    el.mainNavBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.target;
        switchMainTab(target);
      });
    });

    // 3. Practitioner Lookup
    if (el.btnSearch) {
      el.btnSearch.addEventListener('click', () => {
        loadPractitioner(el.practitionerInput.value);
      });
    }
    if (el.practitionerInput) {
      el.practitionerInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') loadPractitioner(el.practitionerInput.value);
      });
    }

    // 4. Quick Practitioner Chips
    el.demoChips.forEach(chip => {
      chip.addEventListener('click', () => {
        el.demoChips.forEach(c => c.classList.remove('active'));
        document.querySelectorAll('#custom-chips-list .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        loadPractitioner(chip.dataset.id);
      });
    });

    // 5. Academic Degrees Checkboxes
    const degCheckboxes = [
      { el: el.degMSecuc, id: 'm_secuc' },
      { el: el.degBDev, id: 'b_dev' },
      { el: el.degBNet, id: 'b_net' },
      { el: el.degBInd, id: 'b_ind' }
    ];

    degCheckboxes.forEach(({ el: checkbox, id }) => {
      if (checkbox) {
        checkbox.addEventListener('change', () => {
          const parent = checkbox.closest('.degree-card-item');
          if (checkbox.checked) {
            if (!appState.activeDegrees.includes(id)) appState.activeDegrees.push(id);
            if (parent) parent.classList.add('selected');
          } else {
            appState.activeDegrees = appState.activeDegrees.filter(d => d !== id);
            if (parent) parent.classList.remove('selected');
          }
          updateDegreesCountBadge();
          recalculateAndRender();
        });
      }
    });

    // 6. Certifications Batch Controls
    if (el.btnSelectAllCerts) {
      el.btnSelectAllCerts.addEventListener('click', () => {
        if (!appState.practitioner) return;
        (appState.practitioner.certifications || []).forEach(c => c.active = true);
        recalculateAndRender();
        renderCertPills();
      });
    }
    if (el.btnDeselectAllCerts) {
      el.btnDeselectAllCerts.addEventListener('click', () => {
        if (!appState.practitioner) return;
        (appState.practitioner.certifications || []).forEach(c => c.active = false);
        recalculateAndRender();
        renderCertPills();
      });
    }
    if (el.btnResetCerts) {
      el.btnResetCerts.addEventListener('click', () => {
        if (appState.practitioner && appState.customProfiles[appState.practitioner.id]) {
          setStatus('Reset is only available for demo candidates. Use "Disable all" and add certifications by hand.', 'warning');
          return;
        }
        if (appState.practitioner && appState.practitioner.giac_number) {
          loadPractitioner(appState.practitioner.giac_number);
        }
      });
    }

    // 7. Theme Toggle
    if (el.themeToggle) {
      el.themeToggle.addEventListener('click', () => {
        appState.theme = appState.theme === 'light' ? 'dark' : 'light';
        document.body.classList.toggle('dark-theme', appState.theme === 'dark');
        el.themeToggle.textContent = appState.theme === 'light' ? 'Dark mode' : 'Light mode';
        renderRadarChart(appState.evaluation && appState.evaluation.ecsf ? appState.evaluation.ecsf.roles : []);
      });
    }

    // 8. Scoring Parameters Modal & Real-Time Controls
    if (el.btnScoringParamsOpen) {
      el.btnScoringParamsOpen.addEventListener('click', () => openScoringModal());
    }
    if (el.scoringModalCloseBtn) {
      el.scoringModalCloseBtn.addEventListener('click', () => closeScoringModal());
    }
    if (el.scoringModal) {
      el.scoringModal.addEventListener('click', (e) => {
        if (e.target === el.scoringModal) closeScoringModal();
      });
    }

    // Points per match controls
    if (el.btnPpmInc) {
      el.btnPpmInc.addEventListener('click', () => {
        appState.scoringParams.pointsPerMatch++;
        el.inputPointsPerMatch.value = appState.scoringParams.pointsPerMatch;
        recalculateAndRender();
      });
    }
    if (el.btnPpmDec) {
      el.btnPpmDec.addEventListener('click', () => {
        if (appState.scoringParams.pointsPerMatch > 1) {
          appState.scoringParams.pointsPerMatch--;
          el.inputPointsPerMatch.value = appState.scoringParams.pointsPerMatch;
          recalculateAndRender();
        }
      });
    }
    if (el.inputPointsPerMatch) {
      el.inputPointsPerMatch.addEventListener('change', () => {
        appState.scoringParams.pointsPerMatch = Math.max(1, parseInt(el.inputPointsPerMatch.value, 10) || 1);
        recalculateAndRender();
      });
    }

    // Points per 10% controls
    if (el.btnPts10Inc) {
      el.btnPts10Inc.addEventListener('click', () => {
        appState.scoringParams.pointsPerTenPercent++;
        el.inputPointsPer10pct.value = appState.scoringParams.pointsPerTenPercent;
        recalculateAndRender();
      });
    }
    if (el.btnPts10Dec) {
      el.btnPts10Dec.addEventListener('click', () => {
        if (appState.scoringParams.pointsPerTenPercent > 1) {
          appState.scoringParams.pointsPerTenPercent--;
          el.inputPointsPer10pct.value = appState.scoringParams.pointsPerTenPercent;
          recalculateAndRender();
        }
      });
    }
    if (el.inputPointsPer10pct) {
      el.inputPointsPer10pct.addEventListener('change', () => {
        appState.scoringParams.pointsPerTenPercent = Math.max(1, parseInt(el.inputPointsPer10pct.value, 10) || 1);
        recalculateAndRender();
      });
    }

    // Ignored keywords tag manager
    if (el.btnAddIgnoredWord) {
      el.btnAddIgnoredWord.addEventListener('click', addIgnoredWord);
    }
    if (el.inputNewIgnoredWord) {
      el.inputNewIgnoredWord.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addIgnoredWord();
      });
    }

    // Formula & algorithm toggles
    if (el.scoringModelSelect) {
      el.scoringModelSelect.addEventListener('change', () => {
        appState.scoringParams.scoringModel = el.scoringModelSelect.value;
        syncModelDependentControls();
        recalculateAndRender();
      });
    }
    if (el.toggleSynonyms) {
      el.toggleSynonyms.addEventListener('change', () => {
        appState.scoringParams.enableSynonyms = el.toggleSynonyms.checked;
        recalculateAndRender();
      });
    }
    if (el.toggleStemming) {
      el.toggleStemming.addEventListener('change', () => {
        appState.scoringParams.enableStemming = el.toggleStemming.checked;
        recalculateAndRender();
      });
    }
    if (el.toggleFuzzy) {
      el.toggleFuzzy.addEventListener('change', () => {
        appState.scoringParams.enableFuzzy = el.toggleFuzzy.checked;
        recalculateAndRender();
      });
    }
    if (el.btnResetScoringParams) {
      el.btnResetScoringParams.addEventListener('click', () => {
        appState.scoringParams.pointsPerMatch = 1;
        appState.scoringParams.pointsPerTenPercent = 5;
        appState.scoringParams.scoringModel = 'evidence';
        appState.scoringParams.enableSynonyms = true;
        appState.scoringParams.enableStemming = true;
        appState.scoringParams.enableFuzzy = true;
        appState.scoringParams.ignoredKeywords = ['cybersecurity'];
        updateScoringModalInputs();
        recalculateAndRender();
      });
    }
    if (el.btnShareParamsLink) {
      el.btnShareParamsLink.addEventListener('click', copyShareableLink);
    }

    // 9. Cyber Quests Preset Chips & Synchronization
    el.questPresetChips.forEach(chip => {
      chip.addEventListener('click', () => {
        el.questPresetChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const qid = chip.dataset.questId;
        if (window.SAMPLE_QUESTS && window.SAMPLE_QUESTS[qid]) {
          appState.activeQuest = JSON.parse(JSON.stringify(window.SAMPLE_QUESTS[qid]));
          loadQuestIntoEditor(appState.activeQuest);
        }
      });
    });

    if (el.questEcsfRoleSelect) {
      el.questEcsfRoleSelect.addEventListener('change', () => {
        autofillNiceFromSelectedEcsf();
      });
    }
    if (el.questNiceRoleSelect) {
      el.questNiceRoleSelect.addEventListener('change', () => {
        autofillEcsfFromSelectedNice();
      });
    }
    if (el.btnSyncFrameworks) {
      el.btnSyncFrameworks.addEventListener('click', () => {
        autofillNiceFromSelectedEcsf();
      });
    }

    if (el.btnExportQuestJson) {
      el.btnExportQuestJson.addEventListener('click', exportQuestJson);
    }
    if (el.btnImportQuestJson) {
      el.btnImportQuestJson.addEventListener('click', () => {
        if (el.jsonFileInput) {
          el.jsonFileInput.dataset.targetType = 'quest';
          el.jsonFileInput.click();
        }
      });
    }
    if (el.btnMatchCurrentQuest) {
      el.btnMatchCurrentQuest.addEventListener('click', () => {
        switchMainTab('section-match');
      });
    }

    const niceSubtabBtns = document.querySelectorAll('.subtab-btn[data-nice-tab]');
    niceSubtabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        niceSubtabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        appState.currentNiceSubtab = btn.dataset.niceTab;
        renderNiceInspectorItems();
      });
    });

    // 13. Modals & File Imports
    if (el.btnAddCertModalOpen) {
      el.btnAddCertModalOpen.addEventListener('click', openAddCertModal);
    }
    if (el.modalCloseBtn) {
      el.modalCloseBtn.addEventListener('click', closeAddCertModal);
    }
    if (el.modalSearchInput) {
      el.modalSearchInput.addEventListener('input', (e) => {
        renderModalCertList(e.target.value.toLowerCase().trim());
      });
    }

    if (el.btnExportJson) {
      el.btnExportJson.addEventListener('click', exportActiveJson);
    }
    if (el.btnImportJsonTrigger) {
      el.btnImportJsonTrigger.addEventListener('click', () => {
        if (el.jsonFileInput) {
          el.jsonFileInput.dataset.targetType = 'auto';
          el.jsonFileInput.click();
        }
      });
    }
    if (el.jsonFileInput) {
      el.jsonFileInput.addEventListener('change', handleJsonFileImport);
    }
    if (el.btnPrint) {
      el.btnPrint.addEventListener('click', printReport);
    }
  }

  // --- TAB NAVIGATION SWITCHERS ---
  function switchMainTab(targetSectionId) {
    appState.currentMainTab = targetSectionId;
    document.body.dataset.page = targetSectionId; // the pair bar hides the offer on the Candidate page

    el.mainNavBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.target === targetSectionId);
    });

    el.mainTabSections.forEach(sec => {
      sec.style.display = (sec.id === targetSectionId) ? 'block' : 'none';
    });

    if (targetSectionId === 'section-quests') {
      loadQuestIntoEditor(appState.activeQuest);
    } else if (targetSectionId === 'section-match') {
      renderCyberMatchView();
    } else if (targetSectionId === 'section-ranking') {
      renderRanking();
    }
    window.scrollTo(0, 0);
  }

  // --- PRACTITIONER LOADING ---
  async function loadPractitioner(idOrNumber) {
    const cleanId = (idOrNumber || '').trim();
    if (!cleanId) return;

    setStatus('Loading practitioner profile...', 'info');

    // 1. Check local sample data
    if (window.PRACTITIONERS_DATA && window.PRACTITIONERS_DATA[cleanId]) {
      const cached = JSON.parse(JSON.stringify(window.PRACTITIONERS_DATA[cleanId]));
      cached.id = cleanId;
      // V2: each demo candidate has fixed default degrees, so Match and Ranking agree
      if (appState.keepUrlDegrees) appState.keepUrlDegrees = false;
      else appState.activeDegrees = (DEMO_DEGREES[cleanId] || []).slice();
      updateDegreesCountBadge();
      setPractitionerProfile(cached);
      setStatus(`Loaded profile for ${cached.name} (GIAC #${cached.giac_number || cleanId}) from verified portfolio.`, 'success');
      return;
    }

    // 2. Already created in this session?
    const known = Object.values(appState.customProfiles).find(p => p.giac_number === cleanId || p.name.toLowerCase() === cleanId.toLowerCase());
    if (known) { selectCustomCandidate(known.id); return; }

    // 3. Look it up on giac.org (local relay, then public proxies)
    setStatus(`Searching the GIAC directory for "${cleanId}"…`, 'info');
    setButtonLoading(el.btnSearch, true);
    let lookupError = null;
    try {
      const fetched = await fetchGiacOnline(cleanId);
      setButtonLoading(el.btnSearch, false);
      addCustomProfile(fetched);
      setStatus(`Found on giac.org: ${fetched.name} (#${fetched.giac_number}), ${fetched.certifications.length} certification(s), ${fetched.unknownCodes.length ? fetched.unknownCodes.length + ' not in the local catalogue (' + fetched.unknownCodes.join(', ') + ')' : 'all in the local catalogue'}.`, 'success');
      return;
    } catch (err) {
      setButtonLoading(el.btnSearch, false);
      lookupError = err;
      console.warn('GIAC lookup failed:', err);
    }

    // 4. Keep the current candidate; only fall back at start-up (no candidate yet)
    if (appState.practitioner) {
      setStatus(`${lookupError && lookupError.message ? lookupError.message : 'Lookup failed'}. Current candidate kept. Use "+ New candidate" to create "${cleanId}" by hand.`, 'warning');
      return;
    }
    if (window.PRACTITIONERS_DATA && window.PRACTITIONERS_DATA['163934']) {
      setStatus(`"${cleanId}" could not be loaded at start-up${lookupError && lookupError.message ? ' (' + lookupError.message + ')' : ''}. Showing the reference profile (#163934).`, 'warning');
      const fallback = JSON.parse(JSON.stringify(window.PRACTITIONERS_DATA['163934']));
      setPractitionerProfile(fallback);
    } else {
      setStatus(`Could not load profile. Please select from quick profiles or import JSON.`, 'danger');
    }
  }

  // V2: giac.org has no CORS header, so a page cannot read it directly.
  // 1st choice: the local relay of server.py (same origin, reliable);
  // then public CORS proxies (when the app is served by something else).
  const GIAC_FETCHERS = [
    url => 'giac-proxy?url=' + encodeURIComponent(url),
    url => 'https://corsproxy.io/?url=' + encodeURIComponent(url),
    url => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(url),
    url => 'https://api.codetabs.com/v1/proxy/?quest=' + encodeURIComponent(url)
  ];

  async function fetchGiacHtml(url) {
    let last = null;
    for (const make of GIAC_FETCHERS) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 12000);
        const resp = await fetch(make(url), { signal: ctrl.signal });
        clearTimeout(timer);
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const html = await resp.text();
        if (html.includes('certified-professional')) return html;
        throw new Error('unexpected page');
      } catch (e) { last = e; }
    }
    // Demo candidates are bundled with the app, so they keep working without giac.org
    throw new Error('giac.org could not be reached (it may refuse requests from this server). Demo candidates and "+ New candidate" still work' + (last ? ' [' + last.message + ']' : ''));
  }

  function parseGiacProfile(phtml) {
    const strip = t => t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
    const nameMatch = phtml.match(/data-testid="hero-title"[^>]*>(.*?)<\/h1>/s) || phtml.match(/<h1[^>]*>(.*?)<\/h1>/s);
    // One segment per certification card (inactive cards have no "View details" link)
    const cards = phtml.split(/data-testid=["']certification-holder-card["']/).slice(1);
    const certs = cards.map(card => {
      const title = strip((card.match(/<h3[^>]*>(.*?)<\/h3>/s) || [, ''])[1]);
      const code = (title.match(/\(([A-Z0-9-]+)\)\s*$/) || [, title.split(' ')[0]])[1];
      const field = label => { const m = card.match(new RegExp(label + '<!-- -->:\\s*<span[^>]*>(.*?)</span>')); return m ? strip(m[1]) : ''; };
      return { code, title, analyst_number: field('Analyst Number'), obtained: field('Obtained'), expiry: field('Expiry'), active: true };
    }).filter(c => c.title);
    return { name: nameMatch ? strip(nameMatch[1]) : '', certifications: certs };
  }

  async function fetchGiacOnline(query) {
    const searchUrl = `https://www.giac.org/certified-professional?certified_holder%5Bquery%5D=${encodeURIComponent(query)}`;
    const html = await fetchGiacHtml(searchUrl);
    const match = html.match(/\/certified-professional\/([^"'/?#\s]+)\/(\d+)/);
    if (!match) throw new Error(`No GIAC holder found for "${query}"`);
    const profileUrl = `https://www.giac.org${match[0]}`;
    const parsed = parseGiacProfile(await fetchGiacHtml(profileUrl));
    if (!parsed.certifications.length) throw new Error('GIAC page found but no certification could be read');
    const catalog = window.GIAC_DATA || {};
    // Certifications absent from the local catalogue (e.g. GSE, GX-*) are kept but disabled: no exam text to match.
    const unknownCodes = [];
    parsed.certifications.forEach(c => { if (!catalog[c.code]) { c.active = false; unknownCodes.push(c.code); } });
    return {
      giac_number: match[2],
      name: parsed.name || decodeURIComponent(match[1]).replace(/-/g, ' '),
      url: profileUrl,
      certifications_count: parsed.certifications.length,
      certifications: parsed.certifications,
      unknownCodes
    };
  }

  function setPractitionerProfile(profile) {
    (profile.certifications || []).forEach(c => {
      if (typeof c.active === 'undefined') c.active = true;
    });

    if (!profile.conditions) {
      const id = profile.id || profile.giac_number;
      profile.conditions = JSON.parse(JSON.stringify(DEMO_CONDITIONS[id] || { driving_license: false, clearance_rank: 0, experience_years: 0, languages: {} }));
    }
    if (!profile.id) profile.id = profile.giac_number || ('import-' + Date.now());
    appState.practitioner = profile;
    renderConditionsForm();
    renderPractitionerRibbon();
    updateDegreesCheckboxes();
    recalculateAndRender({ force: true });
  }

  function updateDegreesCheckboxes() {
    if (el.degMSecuc) el.degMSecuc.checked = appState.activeDegrees.includes('m_secuc');
    if (el.degBDev) el.degBDev.checked = appState.activeDegrees.includes('b_dev');
    if (el.degBNet) el.degBNet.checked = appState.activeDegrees.includes('b_net');
    if (el.degBInd) el.degBInd.checked = appState.activeDegrees.includes('b_ind');

    document.querySelectorAll('.degree-card-item').forEach(card => {
      const degId = card.dataset.degId;
      card.classList.toggle('selected', appState.activeDegrees.includes(degId));
    });

    updateDegreesCountBadge();
  }

  function updateDegreesCountBadge() {
    if (el.degreesCountBadge) {
      el.degreesCountBadge.textContent = `${appState.activeDegrees.length} / 4 Active`;
    }
  }

  // --- RECALCULATE MATCHING SCORES ---
  function recalculateScores(extra) {
    if (!appState.practitioner || !window.CyberEngine || !window.ECSF_DATA || !window.GIAC_DATA) {
      return;
    }

    appState.practitioner.academic_degrees = appState.activeDegrees;

    appState.evaluation = window.CyberEngine.evaluatePractitioner(
      appState.practitioner,
      window.ECSF_DATA,
      window.GIAC_DATA,
      window.NICE_DATA,
      window.ACADEMIC_DEGREES_DATA,
      {
        scoringModel: appState.scoringParams.scoringModel,
        pointsPerMatch: appState.scoringParams.pointsPerMatch,
        pointsPerTenPercent: appState.scoringParams.pointsPerTenPercent,
        ignoredKeywords: appState.scoringParams.ignoredKeywords,
        enableSynonyms: appState.scoringParams.enableSynonyms,
        enableStemming: appState.scoringParams.enableStemming,
        enableFuzzy: appState.scoringParams.enableFuzzy,
        thesaurus: window.CYBER_THESAURUS || undefined, // V2: the bundled thesaurus was never passed in V1
        weights: appState.weights,
        skipNice: !!(extra && extra.skipNice)
      }
    );

    // Keep selected ECSF role valid
    if (appState.evaluation && appState.evaluation.ecsf && appState.evaluation.ecsf.roles.length > 0) {
      const exists = appState.evaluation.ecsf.roles.some(r => r.id === appState.selectedRoleId);
      if (!exists) appState.selectedRoleId = appState.evaluation.ecsf.roles[0].id;
    }

    // Keep selected NICE role valid
    if (appState.evaluation && appState.evaluation.nice && appState.evaluation.nice.work_roles.length > 0) {
      const exists = appState.evaluation.nice.work_roles.some(r => r.id === appState.selectedNiceRoleId);
      if (!exists) appState.selectedNiceRoleId = appState.evaluation.nice.work_roles[0].id;
    }
  }

  // V2: a full evaluation scores ~2,700 framework statements (1-4 s). It is
  // deferred by one frame so the "Recalculating" indicator is painted first,
  // and rapid successive clicks are coalesced into a single computation.
  let recalcPending = false;
  function recalculateAndRender(opts) {
    // V2 manual mode: evidence / parameter edits only mark the results as
    // out of date; the "Calculate" button (or a candidate change) runs it.
    if (!(opts && opts.force) && !appState.autoRecalc) {
      document.body.classList.add('is-stale');
      updatePairBar();
      return;
    }
    document.body.classList.remove('is-stale');
    if (recalcPending) return;
    recalcPending = true;
    deferHeavy(() => {
      recalcPending = false;
      // Phase 1: ECSF only (~1/4 of the work) so results appear quickly
      recalculateScores({ skipNice: true });
      renderAllViews();
      scheduleNice();
    });
  }

  // Phase 2: NICE in the background, with a discreet indicator. A newer
  // recalculation cancels an older pending one (token).
  let niceToken = 0;
  function scheduleNice() {
    const token = ++niceToken;
    document.body.classList.add('is-computing-nice');
    requestAnimationFrame(() => setTimeout(() => {
      if (token !== niceToken) return;
      try {
        recalculateScores();
        renderAllViews();
      } finally {
        if (token === niceToken) document.body.classList.remove('is-computing-nice');
      }
    }, 30));
  }

  // Exports need the complete evaluation (NICE included)
  function ensureFullEvaluation() {
    if (appState.evaluation && appState.evaluation.nice && appState.evaluation.nice.pending) {
      niceToken++;
      recalculateScores();
      document.body.classList.remove('is-computing-nice');
    }
  }

  let busyCount = 1; // the page starts in "computing" state until the first evaluation
  function deferHeavy(fn) {
    busyCount++;
    document.body.classList.add('is-computing');
    requestAnimationFrame(() => setTimeout(() => {
      try { fn(); } finally {
        busyCount--;
        if (busyCount === 0) document.body.classList.remove('is-computing');
      }
    }, 0));
  }

  // --- RENDER ALL VIEWS ---
  function renderAllViews() {
    renderEcsfBars();
    renderInspector();
    renderNiceBars();
    renderSkills();
    renderCustomChips();
    updatePairBar();
    if (appState.currentMainTab === 'section-match') {
      renderCyberMatchView();
    } else if (appState.currentMainTab === 'section-ranking') {
      renderRanking();
    }
  }

  // --- PRACTITIONER RIBBON ---
  function renderPractitionerRibbon() {
    const p = appState.practitioner;
    if (!p) return;

    if (el.practitionerInput) el.practitionerInput.value = p.giac_number || '';
    if (el.practitionerName) el.practitionerName.textContent = p.name;
    if (el.practitionerMeta) {
      el.practitionerMeta.textContent = `GIAC Analyst #${p.giac_number || 'N/A'} • ${p.description || 'Verified Certification & Degrees Portfolio'}`;
    }
    if (el.practitionerAvatar) {
      const initials = p.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
      el.practitionerAvatar.textContent = initials || 'GP';
    }

    renderCertPills();
  }

  function renderCertPills() {
    if (!el.certsPillsContainer || !appState.practitioner) return;

    const certs = appState.practitioner.certifications || [];
    const activeCount = certs.filter(c => c.active !== false).length;

    if (el.certsCountBadge) {
      el.certsCountBadge.textContent = `${activeCount} / ${certs.length} Active`;
    }

    el.certsPillsContainer.innerHTML = '';

    certs.forEach(cert => {
      const pill = document.createElement('div');
      pill.className = `cert-pill ${cert.active !== false ? 'active' : 'inactive'}`;
      pill.title = `${cert.title}\nObtained: ${cert.obtained || 'N/A'}\nClick to toggle on/off`;

      pill.innerHTML = `
        <span class="cert-pill-code">${cert.code}</span>
        <span>${cert.active !== false ? '✓' : '✗'}</span>
      `;

      pill.addEventListener('click', () => {
        cert.active = (cert.active === false);
        recalculateAndRender();
        renderCertPills();
      });

      el.certsPillsContainer.appendChild(pill);
    });
  }

  // --- RENDER DASHBOARD ---
  // --- RENDER 12 ECSF ROLES GRID & INSPECTOR ---
  function renderInspector() {
    if (!el.inspectorSection || !appState.evaluation || !appState.evaluation.ecsf) return;

    const role = appState.evaluation.ecsf.roles.find(r => r.id === appState.selectedRoleId) || appState.evaluation.ecsf.roles[0];
    if (!role) return;

    if (el.inspectorRoleTitle) el.inspectorRoleTitle.textContent = role.title;
    if (el.inspectorRoleBadge) {
      el.inspectorRoleBadge.className = `badge ${role.matchBadgeClass}`;
      el.inspectorRoleBadge.textContent = `Rank #${role.rank} • ${role.score}% Match (${role.totalPoints} Points)`;
    }

    if (el.inspectorRoleSummary) {
      const sumItem = role.categories.summary.item;
      el.inspectorRoleSummary.innerHTML = `
        <div style="font-size: 0.75rem; font-weight: 700; color: var(--accent-blue); text-transform: uppercase; margin-bottom: 0.25rem;">
          Summary Statement (${sumItem ? sumItem.score : 0}% • ${sumItem ? sumItem.points : 0} pts)
        </div>
        <p style="font-size: 0.88rem; color: var(--text-primary); line-height: 1.4;">${sumItem ? sumItem.text : 'N/A'}</p>
      `;
    }

    if (el.inspectorRoleMission) {
      const misItem = role.categories.mission.item;
      el.inspectorRoleMission.innerHTML = `
        <div style="font-size: 0.75rem; font-weight: 700; color: var(--accent-purple); text-transform: uppercase; margin-bottom: 0.25rem;">
          Mission (${misItem ? misItem.score : 0}% • ${misItem ? misItem.points : 0} pts)
        </div>
        <p style="font-size: 0.88rem; color: var(--text-primary); line-height: 1.4;">${misItem ? misItem.text : 'N/A'}</p>
      `;
    }

    renderInspectorSubtabs(role);
    renderInspectorItems(role);
  }

  function renderInspectorSubtabs(role) {
    if (!el.inspectorSubtabsContainer) return;
    el.inspectorSubtabsContainer.innerHTML = '';

    const tabs = [
      { id: 'all', label: 'All Dimensions' },
      { id: 'skills', label: `Key Skills (${role.categories.skills.agg.matched}/${role.categories.skills.agg.total})` },
      { id: 'tasks', label: `Tasks (${role.categories.tasks.agg.matched}/${role.categories.tasks.agg.total})` },
      { id: 'knowledge', label: `Knowledge (${role.categories.knowledge.agg.matched}/${role.categories.knowledge.agg.total})` },
      { id: 'deliverables', label: `Deliverables (${role.categories.deliverables.agg.matched}/${role.categories.deliverables.agg.total})` },
      { id: 'ecompetences', label: `e-CF (${role.categories.ecompetences.agg.matched}/${role.categories.ecompetences.agg.total})` },
      { id: 'titles', label: `Titles (${role.categories.titles.agg.matched}/${role.categories.titles.agg.total})` }
    ];

    tabs.forEach(t => {
      const btn = document.createElement('button');
      btn.className = `inspector-subtab-btn ${appState.currentEcsfSubtab === t.id ? 'active' : ''}`;
      btn.textContent = t.label;
      btn.addEventListener('click', () => {
        appState.currentEcsfSubtab = t.id;
        renderInspectorSubtabs(role);
        renderInspectorItems(role);
      });
      el.inspectorSubtabsContainer.appendChild(btn);
    });
  }

  function renderInspectorItems(role) {
    if (!el.inspectorItemsContainer) return;
    el.inspectorItemsContainer.innerHTML = '';

    const itemsToDisplay = [];

    function addItems(categoryKey, categoryLabel) {
      const cat = role.categories[categoryKey];
      if (cat && Array.isArray(cat.items)) {
        cat.items.forEach(item => {
          itemsToDisplay.push({ item, categoryLabel });
        });
      }
    }

    if (appState.currentEcsfSubtab === 'all') {
      addItems('skills', 'Key Skill');
      addItems('tasks', 'Main Task');
      addItems('knowledge', 'Key Knowledge');
      addItems('deliverables', 'Deliverable');
      addItems('ecompetences', 'e-Competence');
      addItems('titles', 'Alternative Title');
    } else {
      addItems(appState.currentEcsfSubtab, appState.currentEcsfSubtab.toUpperCase());
    }

    itemsToDisplay.forEach(({ item, categoryLabel }) => {
      const div = document.createElement('div');
      div.className = `item-row ${item.positive ? 'positive' : ''}`;

      const certsBadges = (item.matchedCerts || []).map(c => `
        <span class="evidence-tag" title="${c.title} (${c.hits} matches)\n${c.bestSnippet ? c.bestSnippet.snippet : ''}">
          ${c.code} (${c.hits})
        </span>
      `).join('');

      div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.35rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span class="badge ${item.positive ? 'badge-success' : 'badge-danger'}" style="font-size: 0.7rem;">
              ${item.positive ? 'Match' : 'Gap'}
            </span>
            <span style="font-size: 0.72rem; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">
              ${categoryLabel}
            </span>
          </div>
          <span style="font-family: var(--font-mono); font-size: 0.82rem; font-weight: 700; color: ${item.positive ? 'var(--accent-emerald)' : 'var(--text-muted)'};">
            ${item.score}% • ${item.points} pts
          </span>
        </div>
        <p style="font-size: 0.88rem; color: var(--text-primary); line-height: 1.4; margin-bottom: 0.4rem;">
          ${item.text}
        </p>
        ${certsBadges ? `
          <div style="display: flex; gap: 0.35rem; flex-wrap: wrap; align-items: center; margin-top: 0.35rem;">
            <span style="font-size: 0.7rem; color: var(--text-muted); font-weight: 600;">Evidence:</span>
            ${certsBadges}
          </div>
        ` : ''}
      `;

      el.inspectorItemsContainer.appendChild(div);
    });
  }

  // --- V2 CANDIDATE PAGE: ECSF and NICE profiles as ranked bars ---
  // Scores come straight from the evaluation; the right column names the
  // document that corroborates the most statements of the role.
  function roleBar(role, selected, attr) {
    const top = window.CyberEngine.roleTopEvidence(role);
    const by = top ? (top.type === 'academic_degree' ? 'Degree' : top.code) : '—';
    return `<button type="button" class="rbar${selected ? ' selected' : ''}" ${attr}="${esc(role.id)}" title="${esc(top ? top.title + ': ' + top.items + ' statements' : 'No corroborating evidence')}">
      <span class="rbar-name">${esc(role.title)}</span>
      <span class="rbar-track"><i style="width:${Math.min(100, role.score)}%"></i></span>
      <span class="rbar-val">${role.score}%</span>
      <span class="rbar-by">${esc(by)}</span>
    </button>`;
  }

  function renderEcsfBars() {
    const box = document.getElementById('ecsf-bars');
    if (!box || !appState.evaluation || !appState.evaluation.ecsf) return;
    const ecsf = appState.evaluation.ecsf;
    const meta = document.getElementById('ecsf-profile-meta');
    if (meta) meta.textContent = `average ${ecsf.score}%`;
    const open = el.inspectorSection && el.inspectorSection.style.display !== 'none';
    box.innerHTML = ecsf.roles.map(r => roleBar(r, open && r.id === appState.selectedRoleId, 'data-ecsf')).join('');
  }

  function renderNiceBars() {
    const box = document.getElementById('nice-bars');
    if (!box || !appState.evaluation || !appState.evaluation.nice) return;
    const nice = appState.evaluation.nice;
    const more = document.getElementById('btn-nice-all');
    const meta = document.getElementById('nice-profile-meta');
    if (nice.pending) {
      box.innerHTML = '<p class="loading-line"><span class="spinner" aria-hidden="true"></span>Computing the 42 NICE work roles…</p>';
      if (more) more.hidden = true;
      if (meta) meta.textContent = '';
      if (el.niceInspectorSection) el.niceInspectorSection.style.display = 'none';
      return;
    }
    if (meta) meta.textContent = `average ${nice.score}%`;
    const shown = new Set(nice.work_roles.slice(0, appState.niceShowAll ? undefined : 10).map(r => r.id));
    const open = el.niceInspectorSection && el.niceInspectorSection.style.display !== 'none';
    box.innerHTML = (nice.categories || []).map(cat => {
      const roles = cat.workRoles.filter(r => shown.has(r.id));
      if (!roles.length) return '';
      return `<h3 class="rbars-group">${esc(cat.title)} <small>${roles.length} / ${cat.rolesCount}</small></h3>` +
        roles.map(r => roleBar(r, open && r.id === appState.selectedNiceRoleId, 'data-nice')).join('');
    }).join('');
    if (more) {
      more.hidden = false;
      more.textContent = appState.niceShowAll ? 'Show top 10' : `Show all ${nice.work_roles.length}`;
    }
    renderNiceInspector();
  }

  // --- V2 CANDIDATE PAGE: LinkedIn skills proven by the evidence ---
  // The skills vocabulary is sorted from the most specific to the most generic;
  // a candidate keeps the first 100 he proves (LinkedIn's limit per profile).
  const MAX_SKILLS = 100;
  function candidateSkills() {
    const corpus = window.CyberEngine.indexProfile(currentProfile(), refs(), matchCtx());
    return window.CyberEngine.computeSkills(corpus, window.SKILLS_DATA || []).slice(0, MAX_SKILLS);
  }

  function renderSkills() {
    const box = document.getElementById('skills-list');
    if (!box || !window.SKILLS_DATA || !appState.practitioner) return;
    const found = candidateSkills();
    appState.skills = found;
    const count = document.getElementById('skills-count');
    if (count) count.textContent = `${found.length} / ${MAX_SKILLS}`;
    box.innerHTML = found.length
      ? `<div class="skill-row">${found.map(s => `<button type="button" class="skill-pill${appState.openSkill === s.id ? ' open' : ''}" data-skill="${esc(s.id)}">${esc(s.label)} <b>${s.docs.length}</b></button>`).join('')}</div>`
      : '<p class="card-hint">No skill proven by the active evidence.</p>';
    renderSkillProof();
  }

  function copySkills() {
    const btn = document.getElementById('btn-skills-copy');
    const text = (appState.skills || []).map(s => s.label).join(', ');
    if (!text || !btn) return;
    const done = ok => { btn.textContent = ok ? 'Copied' : 'Copy failed'; setTimeout(() => { btn.textContent = 'Copy for LinkedIn'; }, 1500); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => done(true), () => done(false));
    else { // http:// on a LAN address: no Clipboard API, fall back to a hidden textarea
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove(); done(ok);
    }
  }

  function renderSkillProof() {
    const box = document.getElementById('skills-proof');
    if (!box) return;
    const s = (appState.skills || []).find(x => x.id === appState.openSkill);
    if (!s) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = `<h3 class="skills-proof-title">${esc(s.label)} <small>${esc(s.category)} · proven by ${s.docs.length} document${s.docs.length > 1 ? 's' : ''}</small></h3>` +
      s.docs.map(d => `<div class="ev"><code>${esc(d.type === 'academic_degree' ? 'Degree' : d.code)}</code> ${esc(d.title)}<br><small>${esc(d.section)}, matched “${esc(d.pattern)}”</small><p>${esc(d.text)}</p></div>`).join('');
  }

  function setupProfileBars() {
    const ecsfBox = document.getElementById('ecsf-bars');
    if (ecsfBox) ecsfBox.addEventListener('click', e => {
      const b = e.target.closest('[data-ecsf]');
      if (!b || !el.inspectorSection) return;
      const same = appState.selectedRoleId === b.dataset.ecsf && el.inspectorSection.style.display !== 'none';
      appState.selectedRoleId = b.dataset.ecsf;
      el.inspectorSection.style.display = same ? 'none' : 'block';
      renderInspector();
      renderEcsfBars();
    });
    const niceBox = document.getElementById('nice-bars');
    if (niceBox) niceBox.addEventListener('click', e => {
      const b = e.target.closest('[data-nice]');
      if (!b || !el.niceInspectorSection) return;
      const same = appState.selectedNiceRoleId === b.dataset.nice && el.niceInspectorSection.style.display !== 'none';
      appState.selectedNiceRoleId = b.dataset.nice;
      el.niceInspectorSection.style.display = same ? 'none' : 'block';
      renderNiceBars();
    });
    const skills = document.getElementById('skills-list');
    if (skills) skills.addEventListener('click', e => {
      const b = e.target.closest('[data-skill]');
      if (!b) return;
      appState.openSkill = appState.openSkill === b.dataset.skill ? null : b.dataset.skill;
      renderSkills();
    });
    const copy = document.getElementById('btn-skills-copy');
    if (copy) copy.addEventListener('click', copySkills);
    const more = document.getElementById('btn-nice-all');
    if (more) more.addEventListener('click', () => {
      appState.niceShowAll = !appState.niceShowAll;
      renderNiceBars();
    });
  }

  function renderNiceInspector() {
    if (!el.niceInspectorSection || !appState.evaluation || !appState.evaluation.nice || appState.evaluation.nice.pending) return;

    const role = appState.evaluation.nice.work_roles.find(r => r.id === appState.selectedNiceRoleId) || appState.evaluation.nice.work_roles[0];
    if (!role) return;

    if (el.niceInspectorTitle) el.niceInspectorTitle.textContent = `${role.id}: ${role.title}`;
    if (el.niceInspectorBadge) {
      el.niceInspectorBadge.className = `badge ${role.matchBadgeClass}`;
      el.niceInspectorBadge.textContent = `${role.score}% Match • ${role.totalPoints} Points (${role.coveragePercent}% Coverage)`;
    }
    if (el.niceInspectorCat) {
      el.niceInspectorCat.textContent = `NIST NICE Category: ${role.category_title} (${role.category_id})`;
    }
    if (el.niceInspectorDesc) {
      el.niceInspectorDesc.innerHTML = `
        <div style="font-size: 0.75rem; font-weight: 700; color: var(--accent-blue); text-transform: uppercase; margin-bottom: 0.25rem;">
          Work Role Description & Mission
        </div>
        <p style="font-size: 0.88rem; color: var(--text-primary); line-height: 1.4;">${role.text || 'No description available.'}</p>
      `;
    }

    if (el.niceTasksCount) el.niceTasksCount.textContent = role.categories.tasks.items.length;
    if (el.niceSkillsCount) el.niceSkillsCount.textContent = role.categories.skills.items.length;
    if (el.niceKnowCount) el.niceKnowCount.textContent = role.categories.knowledge.items.length;

    renderNiceInspectorItems();
  }

  function renderNiceInspectorItems() {
    if (!el.niceInspectorItemsContainer || !appState.evaluation || !appState.evaluation.nice || appState.evaluation.nice.pending) return;
    const role = appState.evaluation.nice.work_roles.find(r => r.id === appState.selectedNiceRoleId);
    if (!role) return;

    el.niceInspectorItemsContainer.innerHTML = '';
    const items = role.categories[appState.currentNiceSubtab].items || [];

    items.forEach(item => {
      const div = document.createElement('div');
      div.className = `item-row ${item.positive ? 'positive' : ''}`;

      const certsBadges = (item.matchedCerts || []).map(c => `
        <span class="evidence-tag" title="${c.title} (${c.hits} matches)">
          ${c.code} (${c.hits})
        </span>
      `).join('');

      div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.25rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span class="badge ${item.positive ? 'badge-success' : 'badge-danger'}" style="font-size: 0.7rem;">
              ${item.positive ? 'Match' : 'Gap'}
            </span>
            <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent-blue); font-weight: 700;">
              ${item.id}
            </span>
          </div>
          <span style="font-family: var(--font-mono); font-size: 0.82rem; font-weight: 700; color: ${item.positive ? 'var(--accent-emerald)' : 'var(--text-muted)'};">
            ${item.score}% • ${item.points} pts
          </span>
        </div>
        <p style="font-size: 0.88rem; color: var(--text-primary); line-height: 1.4; margin-bottom: 0.35rem;">
          ${item.text}
        </p>
        ${certsBadges ? `
          <div style="display: flex; gap: 0.35rem; flex-wrap: wrap; align-items: center; margin-top: 0.35rem;">
            <span style="font-size: 0.7rem; color: var(--text-muted); font-weight: 600;">Evidence:</span>
            ${certsBadges}
          </div>
        ` : ''}
      `;

      el.niceInspectorItemsContainer.appendChild(div);
    });
  }

  // --- RENDER MATRIX VIEW ---
  // --- RENDER CATALOG VIEW ---
  // --- CYBER QUESTS (JOB PROPOSAL) EDITOR ---
  function initQuestEditorOptions() {
    if (el.questEcsfRoleSelect && window.ECSF_DATA && window.ECSF_DATA.roles) {
      el.questEcsfRoleSelect.innerHTML = '';
      window.ECSF_DATA.roles.forEach(r => {
        const opt = document.createElement('option');
        opt.value = r.id;
        opt.textContent = `${r.title} (${r.slug})`;
        el.questEcsfRoleSelect.appendChild(opt);
      });
    }

    if (el.questNiceRoleSelect && window.NICE_DATA && window.NICE_DATA.work_roles) {
      el.questNiceRoleSelect.innerHTML = '';
      window.NICE_DATA.work_roles.forEach(wr => {
        const opt = document.createElement('option');
        opt.value = wr.id;
        opt.textContent = `${wr.id}: ${wr.title}`;
        el.questNiceRoleSelect.appendChild(opt);
      });
    }
  }

  function autofillNiceFromSelectedEcsf() {
    if (!el.questEcsfRoleSelect || !window.FRAMEWORK_MAPPING || !window.NICE_DATA) return;
    const ecsfId = el.questEcsfRoleSelect.value;
    const mapped = window.CyberEngine.autofillNiceFromEcsf(ecsfId, window.FRAMEWORK_MAPPING, window.NICE_DATA);
    if (mapped && el.questNiceRoleSelect) {
      el.questNiceRoleSelect.value = mapped.work_role_id;
    }
  }

  function autofillEcsfFromSelectedNice() {
    if (!el.questNiceRoleSelect || !window.FRAMEWORK_MAPPING || !window.ECSF_DATA) return;
    const niceId = el.questNiceRoleSelect.value;
    const mapped = window.CyberEngine.autofillEcsfFromNice(niceId, window.FRAMEWORK_MAPPING, window.ECSF_DATA);
    if (mapped && el.questEcsfRoleSelect) {
      el.questEcsfRoleSelect.value = mapped.role_id;
    }
  }

  function loadQuestIntoEditor(quest) {
    if (!quest) return;
    window.CyberEngine.normalizeQuest(quest);
    appState.activeQuest = quest;

    if (el.questTitleInput) el.questTitleInput.value = quest.title || '';
    if (el.questOrgInput) el.questOrgInput.value = quest.organization || '';
    if (el.questContractSelect) el.questContractSelect.value = quest.contract_type || 'full_time_job';
    if (el.questSenioritySelect) el.questSenioritySelect.value = quest.seniority_level || 'senior';
    if (el.questDescInput) el.questDescInput.value = quest.description || '';

    if (quest.period) {
      if (el.questStartDate) el.questStartDate.value = quest.period.start_date || '2027-01-01';
      if (el.questDurationMonths) el.questDurationMonths.value = quest.period.duration_months || 36;
    }

    if (quest.location_and_remote && el.questRemoteSelect) {
      el.questRemoteSelect.value = quest.location_and_remote.workplace_type || 'hybrid';
    }

    if (quest.compensation) {
      if (el.questSalaryCurrency) el.questSalaryCurrency.value = quest.compensation.currency || 'EUR';
      if (el.questSalaryMin) el.questSalaryMin.value = quest.compensation.salary_min || 75000;
      if (el.questSalaryMax) el.questSalaryMax.value = quest.compensation.salary_max || 98000;
      if (el.questSalaryFreq) el.questSalaryFreq.value = quest.compensation.frequency || 'yearly';
    }

    const xr = quest.extra_requirements || {};
    if (el.questClearanceSelect) {
      const rank = xr.security_clearance ? window.CyberEngine.clearanceRank(xr.security_clearance_level) : 0;
      el.questClearanceSelect.value = ['None', 'Confidential', 'NATO Secret', 'Top Secret'][rank];
    }
    if (el.questLicenseSelect) el.questLicenseSelect.value = (xr.driving_license || xr.driving_license_required) ? 'B' : 'None';
    if (quest.ecsf && el.questEcsfRoleSelect) {
      el.questEcsfRoleSelect.value = quest.ecsf.role_id;
    }
    if (quest.nice && el.questNiceRoleSelect) {
      el.questNiceRoleSelect.value = quest.nice.work_role_id;
    }

    const expInput = document.getElementById('quest-experience-input');
    if (expInput) expInput.value = Number(xr.min_experience_years) || 0;

    // An imported offer that is neither a preset nor known becomes one of "your offers"
    if (quest.id && !appState.presetQuests[quest.id] && !appState.customQuests[quest.id]) appState.customQuests[quest.id] = quest;
    if (!quest.id) { quest.id = 'quest_custom_' + Date.now(); appState.customQuests[quest.id] = quest; }
    renderQuestSelect();

    renderQuestRequirementsTable(quest);
    renderReqAddOptions();
    updatePairBar();
  }

  function renderQuestRequirementsTable(quest) {
    if (!el.questReqTbody) return;
    const num = (fw, idx, field, val) => `<input type="number" class="text-input" min="0" max="125" value="${val}" data-framework="${fw}" data-idx="${idx}" data-field="${field}" aria-label="${field}" />`;
    const stars = (fw, idx, val) => `<select class="select-input" data-framework="${fw}" data-idx="${idx}" data-field="importance" aria-label="importance">${[5, 4, 3, 2, 1].map(n => `<option value="${n}" ${Number(val) === n ? 'selected' : ''}>${'★'.repeat(n)}${'☆'.repeat(5 - n)}</option>`).join('')}</select>`;
    const row = (fw, idx, text, tag, r) => `
      <tr>
        <td class="req-cell-text">${esc(text)}<span class="req-tag">${tag}</span></td>
        <td class="col-num">${num(fw, idx, 'min', r.min)}</td>
        <td class="col-num">${num(fw, idx, 'desired', r.desired)}</td>
        <td class="col-num col-adv">${num(fw, idx, 'max', r.max)}</td>
        <td class="col-num col-adv">${num(fw, idx, 'time_pct', r.time_pct)}</td>
        <td class="col-imp">${stars(fw, idx, r.importance)}</td>
        <td class="col-x"><button class="btn-remove" data-remove="${fw}" data-idx="${idx}" title="Remove requirement" aria-label="Remove requirement">×</button></td>
      </tr>`;
    const rows = [];
    ((quest.ecsf && quest.ecsf.elements) || []).forEach((r, i) => rows.push(row('ecsf', i, r.item_title, `ECSF · ${esc(r.dimension)}`, r)));
    ((quest.nice && quest.nice.elements) || []).forEach((r, i) => rows.push(row('nice', i, r.text, `NICE · ${esc(r.type)} · ${esc(r.id)}`, r)));
    el.questReqTbody.innerHTML = rows.length ? rows.join('') : '<tr><td colspan="7" class="card-hint">No requirement yet: add statements below.</td></tr>';
    updateTimeTotal();
  }

  // =====================================================================
  // V2 MODULE: pair bar, direct match, training plan, ranking, conditions,
  // live quest editor. Uses the V2 engine API (CyberEngine.evaluateQuestDirect…).
  // =====================================================================

  // Illustrative hiring conditions for the demo candidates (fictitious data,
  // the GIAC directory does not publish them). Editable on the Candidate page.
  const DEMO_CONDITIONS = {
    '163934':      { driving_license: true,  clearance_rank: 2, experience_years: 15, languages: { english: 'C1', french: 'C2', dutch: 'B1' } },
    demo_dfir:     { driving_license: true,  clearance_rank: 2, experience_years: 7,  languages: { english: 'C1', french: 'B2' } },
    demo_pentest:  { driving_license: false, clearance_rank: 0, experience_years: 1,  languages: { english: 'C2', french: 'B1' } },
    demo_ciso:     { driving_license: true,  clearance_rank: 3, experience_years: 12, languages: { english: 'C2', french: 'C1' } },
    demo_cloud:    { driving_license: true,  clearance_rank: 1, experience_years: 5,  languages: { english: 'C1', french: 'A2' } },
    demo_ai:       { driving_license: false, clearance_rank: 0, experience_years: 3,  languages: { english: 'C1', french: 'B2' } }
  };
  const DEMO_DEGREES = { '163934': ['m_secuc'] };
  const LANGS = ['english', 'french', 'dutch', 'german'];
  const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  appState.customProfiles = {};

  const v2 = { ctx: null, ctxKey: '', planKey: '', plan: null, rankKey: '', rank: null, pairTimer: null };

  function refs() {
    return { giac: window.GIAC_DATA, degrees: window.ACADEMIC_DEGREES_DATA };
  }

  function engineOptions() {
    const sp = appState.scoringParams;
    return {
      scoringModel: sp.scoringModel, pointsPerMatch: sp.pointsPerMatch, pointsPerTenPercent: sp.pointsPerTenPercent,
      ignoredKeywords: sp.ignoredKeywords, enableSynonyms: sp.enableSynonyms, enableStemming: sp.enableStemming,
      enableFuzzy: sp.enableFuzzy, thesaurus: window.CYBER_THESAURUS || undefined
    };
  }

  function matchCtx() {
    const key = JSON.stringify(appState.scoringParams);
    if (!v2.ctx || v2.ctxKey !== key) {
      v2.ctx = window.CyberEngine.buildMatchOptions(refs(), engineOptions());
      v2.ctxKey = key;
    }
    return v2.ctx;
  }

  function currentProfile() {
    const p = appState.practitioner;
    if (!p) return null;
    p.academic_degrees = appState.activeDegrees;
    return p;
  }

  function currentMatch() {
    const p = currentProfile();
    if (!p || !appState.activeQuest) return null;
    return window.CyberEngine.evaluateQuestDirect(p, appState.activeQuest, refs(), matchCtx());
  }

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function setupV2() {
    const calcBtn = document.getElementById('btn-calculate');
    if (calcBtn) calcBtn.addEventListener('click', () => recalculateAndRender({ force: true }));
    const auto = document.getElementById('toggle-auto-recalc');
    if (auto) {
      auto.checked = appState.autoRecalc;
      auto.addEventListener('change', () => {
        appState.autoRecalc = auto.checked;
        if (auto.checked && document.body.classList.contains('is-stale')) recalculateAndRender({ force: true });
      });
    }
    setupOfferControls();
    document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => switchMainTab(b.dataset.goto)));

    // Conditions form
    const condRoot = document.querySelector('.conditions-card');
    if (condRoot) condRoot.addEventListener('change', readConditionsForm);
    const langs = document.getElementById('cond-langs');
    if (langs) {
      langs.innerHTML = LANGS.map(l => `
        <label>${l.charAt(0).toUpperCase() + l.slice(1)}
          <select class="select-input" data-lang="${l}">
            <option value="">—</option>${CEFR_LEVELS.map(c => `<option>${c}</option>`).join('')}
          </select>
        </label>`).join('');
    }

    // Live quest editor: every edit is written back into the active quest
    const questSection = document.getElementById('section-quests');
    if (questSection) {
      questSection.addEventListener('input', onQuestEdit);
      questSection.addEventListener('change', onQuestEdit);
      questSection.addEventListener('click', e => {
        if (e.target.id === 'btn-sync-frameworks' && appState.activeQuest) {
          syncQuestHeader(appState.activeQuest, 'quest-ecsf-role-select');
          updatePairBar();
          return;
        }
        const rm = e.target.closest('[data-remove]');
        if (!rm || !appState.activeQuest) return;
        const fw = rm.dataset.remove;
        const list = appState.activeQuest[fw] && appState.activeQuest[fw].elements;
        if (list) list.splice(Number(rm.dataset.idx), 1);
        renderQuestRequirementsTable(appState.activeQuest);
        updatePairBar();
      });
    }
    const addBtn = document.getElementById('btn-req-add');
    if (addBtn) addBtn.addEventListener('click', addRequirementFromSource);

    const newBtn = document.getElementById('btn-new-candidate');
    if (newBtn) newBtn.addEventListener('click', createCandidate);
    const customList = document.getElementById('custom-chips-list');
    if (customList) customList.addEventListener('click', e => {
      const rm = e.target.closest('[data-remove-candidate]');
      if (rm) { removeCustomCandidate(rm.dataset.removeCandidate); return; }
      const chip = e.target.closest('.chip[data-custom-id]');
      if (chip) selectCustomCandidate(chip.dataset.customId);
    });

    const planBtn = document.getElementById('btn-plan-compute');
    if (planBtn) planBtn.addEventListener('click', applyFirstPlanStep);

    // Ranking cells
    const rank = document.getElementById('rank-matrix');
    if (rank) {
      const open = cell => {
        if (!cell) return;
        openPair(cell.dataset.p, cell.dataset.q);
      };
      rank.addEventListener('click', e => open(e.target.closest('td.cell')));
      rank.addEventListener('keydown', e => { if (e.key === 'Enter') open(e.target.closest('td.cell')); });
    }
  }

  // ---- Offers: presets, creation, deletion ----
  appState.customQuests = {};

  // Requirements generated from a role's official ECSF statements.
  // Levels depend on the contract: an internship expects less than a job.
  const CONTRACT_LEVELS = {
    full_time_job: { min: 50, desired: 80, seniority: 'mid' },
    mission: { min: 60, desired: 85, seniority: 'senior' },
    internship: { min: 30, desired: 60, seniority: 'junior' },
    thesis: { min: 30, desired: 60, seniority: 'junior' }
  };

  function buildOfferFromRole(spec) {
    const role = window.ECSF_DATA.roles.find(r => r.id === spec.role_id);
    if (!role) return null;
    const lv = CONTRACT_LEVELS[spec.contract_type] || CONTRACT_LEVELS.full_time_job;
    const pick = [['tasks', 'main_tasks', 3, 4, 20], ['skills', 'key_skills', 2, 4, 10], ['knowledge', 'key_knowledge', 1, 3, 10], ['deliverables', 'deliverables', 1, 3, 10]];
    const elements = [];
    for (const [dim, key, n, imp, time] of pick) {
      (role[key] || []).slice(0, n).forEach((t, i) => elements.push({
        dimension: dim, item_id: `${role.slug}-${dim}-${i}`, item_title: t,
        min: lv.min, desired: lv.desired, max: 100, time_pct: time, importance: imp
      }));
    }
    const nice = window.CyberEngine.autofillNiceFromEcsf(role.id, window.FRAMEWORK_MAPPING, window.NICE_DATA);
    const xr = spec.extra_requirements || {};
    return {
      id: spec.id || ('quest_custom_' + Date.now()),
      title: spec.title,
      organization: spec.organization || '',
      contract_type: spec.contract_type,
      seniority_level: spec.seniority_level || lv.seniority,
      period: { start_date: spec.start_date || '', duration_months: spec.duration_months || 0 },
      location_and_remote: { workplace_type: spec.remote || 'hybrid', city: spec.city || '' },
      compensation: Object.assign({ currency: 'EUR', frequency: 'yearly', salary_min: 0, salary_max: 0 }, spec.compensation || {}),
      equipment: { provided: [], required: [] },
      extra_requirements: {
        driving_license: !!xr.driving_license, driving_license_category: xr.driving_license ? 'B' : 'None',
        security_clearance: !!xr.security_clearance_level && xr.security_clearance_level !== 'None',
        security_clearance_level: xr.security_clearance_level || 'None',
        languages: xr.languages || [], min_experience_years: xr.min_experience_years || 0
      },
      description: spec.description || '',
      generated_from: 'ECSF role ' + role.title,
      ecsf: { role_id: role.id, role_title: role.title, elements },
      nice: { work_role_id: nice ? nice.work_role_id : '', work_role_title: nice ? nice.work_role_title : '', elements: [] }
    };
  }

  function buildPresetQuests() {
    appState.presetQuests = {};
    Object.values(window.SAMPLE_QUESTS || {}).forEach(q => { appState.presetQuests[q.id] = q; });
    (window.EXTRA_QUEST_SPECS || []).forEach(spec => {
      const q = buildOfferFromRole(spec);
      if (q) { q.example_source = 'extra'; appState.presetQuests[q.id] = q; }
    });
  }

  const CONTRACT_LABEL = { full_time_job: 'Job', internship: 'Internship', mission: 'Mission', thesis: 'Thesis' };
  function renderQuestSelect() {
    const sel = document.getElementById('quest-select');
    if (!sel) return;
    const opt = q => `<option value="${esc(q.id)}">${esc(q.title)} · ${CONTRACT_LABEL[q.contract_type] || q.contract_type}</option>`;
    const presets = Object.values(appState.presetQuests);
    const mine = Object.values(appState.customQuests);
    sel.innerHTML = `<optgroup label="Examples (${presets.length})">${presets.map(opt).join('')}</optgroup>` +
      (mine.length ? `<optgroup label="Your offers (${mine.length})">${mine.map(opt).join('')}</optgroup>` : '');
    if (appState.activeQuest) sel.value = appState.activeQuest.id;
    const del = document.getElementById('btn-delete-offer');
    if (del) del.hidden = !(appState.activeQuest && appState.customQuests[appState.activeQuest.id]);
  }

  function selectQuest(id) {
    const custom = appState.customQuests[id];
    const q = custom || (appState.presetQuests[id] && JSON.parse(JSON.stringify(appState.presetQuests[id])));
    if (!q) return;
    appState.activeQuest = q;
    loadQuestIntoEditor(q);
  }

  function setupOfferControls() {
    const sel = document.getElementById('quest-select');
    if (sel) sel.addEventListener('change', () => selectQuest(sel.value));
    const form = document.getElementById('new-offer-form');
    const roleSel = document.getElementById('new-offer-role');
    if (roleSel) roleSel.innerHTML = window.ECSF_DATA.roles.map(r => `<option value="${esc(r.id)}">${esc(r.title)}</option>`).join('');
    const newBtn = document.getElementById('btn-new-offer');
    if (newBtn && form) newBtn.addEventListener('click', () => { form.hidden = false; document.getElementById('new-offer-title').focus(); });
    const cancel = document.getElementById('btn-new-offer-cancel');
    if (cancel && form) cancel.addEventListener('click', () => { form.hidden = true; });
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      const title = document.getElementById('new-offer-title').value.trim();
      if (!title) return;
      const q = buildOfferFromRole({ title, contract_type: document.getElementById('new-offer-contract').value, role_id: roleSel.value });
      appState.customQuests[q.id] = q;
      form.hidden = true;
      form.reset();
      selectQuest(q.id);
    });
    const del = document.getElementById('btn-delete-offer');
    if (del) del.addEventListener('click', () => {
      const q = appState.activeQuest;
      if (!q || !appState.customQuests[q.id]) return;
      delete appState.customQuests[q.id];
      selectQuest('quest_dfir');
    });
    const adv = document.getElementById('req-show-adv');
    if (adv) adv.addEventListener('change', () => {
      document.querySelector('.req-table').classList.toggle('show-adv', adv.checked);
      document.getElementById('req-time-total').hidden = !adv.checked;
    });
    const tt = document.getElementById('req-time-total');
    if (tt) tt.hidden = true;
  }

  // ---- New candidate (by name or GIAC number) ----
  function withTimeout(promise, ms) {
    return Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);
  }

  async function createCandidate() {
    const raw = (el.practitionerInput.value || '').trim();
    if (!raw) {
      setStatus('Type a name or a GIAC analyst number in the field first.', 'warning');
      el.practitionerInput.focus();
      return;
    }
    const isNumber = /^\d+$/.test(raw);
    setStatus(`Searching the GIAC directory for "${raw}"…`, 'info');
    let prof = null, why = '';
    const newBtn = document.getElementById('btn-new-candidate');
    setButtonLoading(newBtn, true);
    try {
      prof = await withTimeout(fetchGiacOnline(raw), 40000);
    } catch (e) { why = e.message || 'lookup failed'; }
    setButtonLoading(newBtn, false);

    if (prof) {
      setStatus(`Found on giac.org: ${prof.name} (#${prof.giac_number}), ${prof.certifications.length} certification(s)${prof.unknownCodes.length ? ', ' + prof.unknownCodes.join(', ') + ' not in the local catalogue (disabled)' : ''}.`, 'success');
    } else {
      prof = { giac_number: isNumber ? raw : '', name: isNumber ? `Candidate #${raw}` : raw, certifications: [] };
      setStatus(`${why}. Empty candidate created: add certifications (+ Add GIAC cert), degrees and conditions below.`, 'warning');
    }
    addCustomProfile(prof);
  }

  function addCustomProfile(prof) {
    const base = 'custom-' + (prof.giac_number || prof.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    let id = base, n = 2;
    while (appState.customProfiles[id]) id = base + '-' + (n++);
    prof.id = id;
    prof.academic_degrees = prof.academic_degrees || [];
    appState.customProfiles[id] = prof;
    renderCustomChips();
    selectCustomCandidate(id);
  }

  function removeCustomCandidate(id) {
    const prof = appState.customProfiles[id];
    if (!prof) return;
    delete appState.customProfiles[id];
    renderCustomChips();
    setStatus(`Removed ${prof.name}.`, 'info');
    if (appState.practitioner && appState.practitioner.id === id) {
      el.demoChips.forEach(c => c.classList.toggle('active', c.dataset.id === '163934'));
      runBusy(() => loadPractitioner('163934'));
    } else {
      updatePairBar();
    }
  }

  function selectCustomCandidate(id) {
    const prof = appState.customProfiles[id];
    if (!prof) return;
    el.demoChips.forEach(c => c.classList.remove('active'));
    appState.activeDegrees = (prof.academic_degrees || []).slice();
    runBusy(() => {
      setPractitionerProfile(prof);
      renderCertPills();
      renderCustomChips();
    });
  }

  function renderCustomChips() {
    const wrap = document.getElementById('custom-chips');
    const list = document.getElementById('custom-chips-list');
    if (!wrap || !list) return;
    const ids = Object.keys(appState.customProfiles);
    wrap.hidden = ids.length === 0;
    const cur = appState.practitioner && appState.practitioner.id;
    list.innerHTML = ids.map(id => {
      const p = appState.customProfiles[id];
      const n = (p.certifications || []).filter(c => c.active !== false).length;
      return `<span class="custom-chip-row"><button class="chip${id === cur ? ' active' : ''}" data-custom-id="${esc(id)}">${esc(p.name)}${p.giac_number ? ' (#' + esc(p.giac_number) + ')' : ''}, ${n} cert(s)</button><button class="btn-remove" data-remove-candidate="${esc(id)}" title="Remove ${esc(p.name)}" aria-label="Remove ${esc(p.name)}">×</button></span>`;
    }).join('');
  }

  // ---- Conditions ----
  function renderConditionsForm() {
    const c = (appState.practitioner && appState.practitioner.conditions) || {};
    const lic = document.getElementById('cond-licence');
    const clr = document.getElementById('cond-clearance');
    const exp = document.getElementById('cond-experience');
    if (lic) lic.checked = !!c.driving_license;
    if (clr) clr.value = String(c.clearance_rank || 0);
    if (exp) exp.value = c.experience_years || 0;
    document.querySelectorAll('#cond-langs select').forEach(s => { s.value = (c.languages || {})[s.dataset.lang] || ''; });
  }

  function readConditionsForm() {
    const p = appState.practitioner;
    if (!p) return;
    const langs = Object.assign({}, (p.conditions && p.conditions.languages) || {});
    document.querySelectorAll('#cond-langs select').forEach(s => {
      if (s.value) langs[s.dataset.lang] = s.value; else delete langs[s.dataset.lang];
    });
    p.conditions = {
      driving_license: document.getElementById('cond-licence').checked,
      clearance_rank: Number(document.getElementById('cond-clearance').value) || 0,
      experience_years: Math.max(0, Number(document.getElementById('cond-experience').value) || 0),
      languages: langs
    };
    updatePairBar();
  }

  // ---- Pair bar ----
  function updatePairBar() {
    clearTimeout(v2.pairTimer);
    v2.pairTimer = setTimeout(() => {
      const p = appState.practitioner, q = appState.activeQuest;
      const cand = document.getElementById('pair-candidate');
      const quest = document.getElementById('pair-quest');
      const score = document.getElementById('pair-score');
      const verdict = document.getElementById('pair-verdict');
      if (cand) cand.textContent = p ? `${p.name} · ${(p.certifications || []).filter(c => c.active !== false).length} certs, ${appState.activeDegrees.length} degree(s)` : '—';
      if (quest) quest.textContent = q ? q.title : '—';
      const m = currentMatch();
      if (score && verdict) {
        score.textContent = m ? m.matchScore + '%' : '—';
        score.className = 'pair-score-num' + (m ? ' lvl-' + m.verdict.level : '');
        verdict.textContent = m ? m.verdict.label : 'match';
      }
      if (appState.currentMainTab === 'section-match') renderCyberMatchView();
    }, 60);
  }

  // ---- Match view ----
  function renderCyberMatchView() {
    const m = currentMatch();
    if (!m) return;
    const q = appState.activeQuest, p = appState.practitioner;

    const scoreEl = document.getElementById('mv-score');
    scoreEl.textContent = m.matchScore + '%';
    scoreEl.className = 'verdict-num lvl-' + m.verdict.level;
    document.getElementById('mv-label').textContent = m.verdict.label;

    const gapsTxt = m.gaps.length
      ? `Below minimum: ${m.gaps.length} requirement${m.gaps.length > 1 ? 's' : ''}, the heaviest being “${esc(m.gaps.slice().sort((a, b) => b.importance - a.importance)[0].text)}”.`
      : 'No requirement below its minimum.';
    const condTxt = m.conditions.total
      ? ` Conditions: ${m.conditions.met}/${m.conditions.total} met${m.conditions.knockout ? ', at least one is blocking' : ''}.`
      : '';
    document.getElementById('mv-sentence').innerHTML =
      `<strong>${esc(p.name)}</strong> meets the minimum on ${m.minMet} of ${m.total} requirements of <strong>${esc(q.title)}</strong> and the desired level on ${m.desiredMet}. ${gapsTxt}${condTxt}`;

    // Decomposition: one segment per requirement, width = importance, fill = earned share
    document.getElementById('mv-decomp').innerHTML = m.items.map(i => {
      const pct = Math.round((i.earned / (i.weight || 1)) * 100);
      return `<span class="decomp-seg st-${i.status}" style="flex:${i.weight}" title="${esc(i.text)}: ${pct}% of weight ${i.weight}"><i style="width:${pct}%"></i></span>`;
    }).join('');

    // Requirements with scale
    const SCALE = 125;
    const pos = v => Math.min(100, (Math.max(0, v) / SCALE) * 100);
    const statusLabel = { exceeds: 'Desired met', meets_min: 'Minimum met', gap: 'Gap' };
    document.getElementById('mv-reqs').innerHTML = m.items.map(i => {
      const ev = (i.evidence || []).filter(e => e.corroborates !== false).slice(0, 4);
      return `
      <details class="req-row">
        <summary>
          <span class="req-status st-${i.status}">${statusLabel[i.status]}</span>
          <span class="req-text">${esc(i.text)}
            <span class="req-meta">${i.framework} · ${esc(i.dimension)} · importance ${i.importance} · min ${i.min} / desired ${i.desired}</span>
          </span>
          <span class="req-scale" aria-label="Candidate ${i.actual}, minimum ${i.min}, desired ${i.desired}">
            <span class="req-track"></span>
            <span class="req-band" style="left:${pos(i.min)}%;width:${pos(i.desired) - pos(i.min)}%"></span>
            <span class="req-tick" style="left:${pos(i.min)}%"></span>
            <span class="req-tick" style="left:${pos(i.desired)}%"></span>
            <span class="req-dot st-${i.status}" style="left:${pos(i.actual)}%"></span>
            <span class="req-val">${i.actual}</span>
          </span>
        </summary>
        <div class="req-detail">
          <div>Breadth ${i.breadth ?? '—'}% (words found: ${esc((i.matchedTokens || []).join(', ') || 'none')}) × depth from ${i.docs ?? 0} corroborating document(s).</div>
          ${ev.length ? ev.map(e => `<div class="ev"><code>${esc(e.code)}</code> ${esc(e.bestSnippet ? e.bestSnippet.snippet : e.title)}</div>`).join('') : '<div class="ev">No corroborating document.</div>'}
        </div>
      </details>`;
    }).join('');

    // Conditions
    document.getElementById('mv-conditions').innerHTML = m.conditions.items.length
      ? m.conditions.items.map(c => `<li><span>${esc(c.label)} <small>needs ${esc(c.required)}, has ${esc(c.candidate)}</small></span><span class="${c.ok ? 'ok' : 'ko'}">${c.ok ? 'Pass' : 'Fail'}</span></li>`).join('')
      : '<li>No condition in this offer.</li>';

    // Other strong roles
    const roles = (appState.evaluation && appState.evaluation.ecsf && appState.evaluation.ecsf.roles) || [];
    const others = roles.filter(r => !q.ecsf || r.id !== q.ecsf.role_id).slice(0, 4);
    document.getElementById('mv-bonus').innerHTML = others.map(r => `<li><span>${esc(r.title)}</span><small>${r.score}%</small></li>`).join('');

    renderPlan();
  }

  // ---- Training plan (what-if) ----
  function planKey() {
    const p = appState.practitioner;
    return JSON.stringify([v2.ctxKey, appState.activeDegrees, (p.certifications || []).filter(c => c.active !== false).map(c => c.code), appState.activeQuest]);
  }

  function renderPlan() {
    const list = document.getElementById('mv-plan');
    const btn = document.getElementById('btn-plan-compute');
    if (!list) return;
    const key = planKey();
    if (v2.planKey !== key) {
      list.innerHTML = '<li class="loading-line"><span class="spinner" aria-hidden="true"></span>Testing every GIAC certification…</li>';
      btn.disabled = true;
      v2.planKey = key;
      setTimeout(() => {
        if (v2.planKey !== key) return;
        v2.plan = window.CyberEngine.recommendCertifications(currentProfile(), appState.activeQuest, refs(), matchCtx(), { steps: 3 });
        renderPlan();
      }, 30);
      return;
    }
    const plan = v2.plan;
    if (!plan) return;
    if (!plan.path.length) {
      list.innerHTML = `<li>No GIAC certification raises this match (${plan.baseline}%).</li>`;
      btn.disabled = true;
      return;
    }
    list.innerHTML = plan.path.map(s => `
      <li><strong>${esc(s.code)}</strong> <span class="delta">${s.from}% → ${s.to}%</span>
        <small>${esc(s.title)}${s.gapsLeft === 0 ? ' · no gap left' : ' · ' + s.gapsLeft + ' gap(s) left'}</small></li>`).join('');
    btn.disabled = false;
    btn.textContent = `Simulate: add ${plan.path[0].code} to the candidate`;
  }

  function applyFirstPlanStep() {
    const plan = v2.plan, p = appState.practitioner;
    if (!plan || !plan.path.length || !p) return;
    const step = plan.path[0];
    const existing = (p.certifications || []).find(c => String(c.code).toUpperCase() === step.code);
    if (existing) existing.active = true;
    else p.certifications.push({ code: step.code, title: step.title, slug: step.slug, active: true, simulated: true });
    renderCertPills();
    runBusy(() => recalculateAndRender({ force: true }));
  }

  function setButtonLoading(btn, on) {
    if (!btn) return;
    btn.classList.toggle('is-loading', on);
    btn.disabled = on;
    btn.setAttribute('aria-busy', on ? 'true' : 'false');
  }

  function runBusy(fn) {
    deferHeavy(fn);
  }

  // ---- Evidence contribution (Candidate page) ----
  // ---- Ranking (all candidates x all offers) ----
  function knownProfiles() {
    const list = Object.entries(window.PRACTITIONERS_DATA || {}).map(([id, p]) => {
      const c = JSON.parse(JSON.stringify(p));
      c.id = id;
      c.conditions = JSON.parse(JSON.stringify(DEMO_CONDITIONS[id] || {}));
      c.academic_degrees = (DEMO_DEGREES[id] || []).slice();
      return c;
    });
    Object.values(appState.customProfiles).forEach(p => list.push(Object.assign({}, p)));
    const cur = appState.practitioner;
    if (cur) {
      const live = Object.assign({}, cur, { academic_degrees: appState.activeDegrees.slice() });
      const i = list.findIndex(x => x.id === cur.id);
      if (i >= 0) list[i] = live; else list.push(live);
    }
    return list;
  }

  function knownQuests() {
    const list = Object.values(appState.presetQuests).map(q => JSON.parse(JSON.stringify(q)))
      .concat(Object.values(appState.customQuests));
    const cur = appState.activeQuest;
    if (cur) {
      const i = list.findIndex(x => x.id === cur.id);
      if (i >= 0) list[i] = cur; else list.push(cur);
    }
    return list;
  }

  function renderRanking() {
    const box = document.getElementById('rank-matrix');
    if (!box) return;
    const profiles = knownProfiles(), quests = knownQuests();
    const key = JSON.stringify([v2.ctxKey, profiles.map(p => [p.id, p.conditions, p.academic_degrees, (p.certifications || []).filter(c => c.active !== false).map(c => c.code)]), quests]);
    if (v2.rankKey === key && v2.rank) { box.innerHTML = v2.rank; return; }
    box.innerHTML = '<p class="loading-line"><span class="spinner" aria-hidden="true"></span>Matching every candidate against every offer…</p>';
    setTimeout(() => {
      matchCtx();
      const rows = window.CyberEngine.rankMatrix(profiles, quests, refs(), v2.ctx);
      const best = quests.map((q, qi) => Math.max(...rows.map(r => r.cells[qi].score)));
      const lvl = s => s >= 85 ? 'badge-success' : s >= 65 ? 'badge-info' : s >= 45 ? 'badge-warning' : 'badge-danger';
      const curP = appState.practitioner && appState.practitioner.id, curQ = appState.activeQuest && appState.activeQuest.id;
      const html = `
        <table class="rank-table">
          <thead><tr><th>Candidate \\ Offer</th>${quests.map(q => `<th title="${esc(q.organization || '')}">${esc(q.title)}</th>`).join('')}</tr></thead>
          <tbody>${rows.map(r => `
            <tr><th>${esc(r.name)}</th>${r.cells.map((c, qi) => `
              <td class="cell ${lvl(c.score)}${c.score === best[qi] ? ' best' : ''}${r.profileId === curP && c.questId === curQ ? ' current' : ''}" tabindex="0"
                  data-p="${esc(r.profileId)}" data-q="${esc(c.questId)}"
                  title="${c.gaps} gap(s)${c.knockout ? ', blocking condition' : ''}">${c.score}${c.knockout ? '<span class="ko-dot" aria-label="blocking condition"></span>' : ''}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
        <p class="card-hint" style="margin-top:0.75rem">Underlined = best candidate for that offer. Outlined = the pair currently open.</p>`;
      v2.rankKey = key;
      v2.rank = html;
      box.innerHTML = html;
    }, 30);
  }

  function openPair(profileId, questId) {
    const q = knownQuests().find(x => x.id === questId);
    if (q && (!appState.activeQuest || appState.activeQuest.id !== questId)) {
      appState.activeQuest = JSON.parse(JSON.stringify(q));
      loadQuestIntoEditor(appState.activeQuest);
    }
    if (appState.practitioner && appState.practitioner.id === profileId) {
      switchMainTab('section-match');
      return;
    }
    if (appState.customProfiles[profileId]) {
      selectCustomCandidate(profileId);
      setTimeout(() => switchMainTab('section-match'), 40);
      return;
    }
    const src = window.PRACTITIONERS_DATA && window.PRACTITIONERS_DATA[profileId];
    if (!src) { switchMainTab('section-match'); return; }
    runBusy(() => {
      const prof = JSON.parse(JSON.stringify(src));
      prof.id = profileId;
      appState.activeDegrees = (DEMO_DEGREES[profileId] || []).slice();
      updateDegreesCountBadge();
      setPractitionerProfile(prof);
      el.demoChips.forEach(c => c.classList.toggle('active', c.dataset.id === profileId));
      switchMainTab('section-match');
    });
  }

  // ---- Live quest editor ----
  function onQuestEdit(e) {
    const q = appState.activeQuest;
    if (!q || !e.target) return;
    const t = e.target;
    if (t.dataset && t.dataset.framework && t.dataset.field) {
      const list = q[t.dataset.framework] && q[t.dataset.framework].elements;
      const item = list && list[Number(t.dataset.idx)];
      if (item) item[t.dataset.field] = Number(t.value);
      if (t.dataset.field === 'time_pct') updateTimeTotal();
    } else if (t.id === 'req-add-source' || t.id === 'json-file-input' || t.id === 'quest-select' || t.id === 'req-show-adv' || (t.closest && t.closest('#new-offer-form'))) {
      return;
    } else {
      syncQuestHeader(q, t.id);
    }
    updatePairBar();
  }

  function syncQuestHeader(q, changedId) {
    const v = id => (document.getElementById(id) || {}).value;
    q.title = v('quest-title-input');
    q.organization = v('quest-org-input');
    q.contract_type = v('quest-contract-select');
    q.seniority_level = v('quest-seniority-select');
    q.description = v('quest-desc-input');
    q.period = Object.assign({}, q.period, { start_date: v('quest-start-date'), duration_months: Number(v('quest-duration-months')) || 0 });
    q.location_and_remote = Object.assign({}, q.location_and_remote, { workplace_type: v('quest-remote-select') });
    q.compensation = Object.assign({}, q.compensation, {
      currency: v('quest-salary-currency'), salary_min: Number(v('quest-salary-min')) || 0,
      salary_max: Number(v('quest-salary-max')) || 0, frequency: v('quest-salary-freq')
    });
    const clr = v('quest-clearance-select');
    const lic = v('quest-license-select');
    q.extra_requirements = Object.assign({}, q.extra_requirements, {
      security_clearance: clr !== 'None', security_clearance_level: clr,
      driving_license: lic !== 'None', driving_license_category: lic,
      min_experience_years: Math.max(0, Number(v('quest-experience-input')) || 0)
    });
    if (changedId === 'quest-title-input' || changedId === 'quest-contract-select') renderQuestSelect();
    // The role selects auto-sync each other (V1 behaviour); record both.
    if (changedId === 'quest-ecsf-role-select' || changedId === 'quest-nice-role-select') {
      const er = (window.ECSF_DATA.roles || []).find(r => r.id === v('quest-ecsf-role-select'));
      const nr = (window.NICE_DATA.work_roles || []).find(r => r.id === v('quest-nice-role-select'));
      q.ecsf = Object.assign({ elements: [] }, q.ecsf, { role_id: er ? er.id : q.ecsf.role_id, role_title: er ? er.title : '' });
      q.nice = Object.assign({ elements: [] }, q.nice, { work_role_id: nr ? nr.id : q.nice.work_role_id, work_role_title: nr ? nr.title : '' });
      renderReqAddOptions();
    }
  }

  function renderReqAddOptions() {
    const sel = document.getElementById('req-add-source');
    const q = appState.activeQuest;
    if (!sel || !q) return;
    const er = (window.ECSF_DATA.roles || []).find(r => r.id === (q.ecsf && q.ecsf.role_id));
    const nr = (window.NICE_DATA.work_roles || []).find(r => r.id === (q.nice && q.nice.work_role_id));
    const trunc = t => t.length > 110 ? t.slice(0, 107) + '…' : t;
    let html = '';
    if (er) {
      for (const [dim, key] of [['tasks', 'main_tasks'], ['skills', 'key_skills'], ['knowledge', 'key_knowledge'], ['deliverables', 'deliverables']]) {
        html += `<optgroup label="ECSF · ${esc(er.title)} · ${dim}">` +
          (er[key] || []).map((t, i) => `<option value="ecsf|${dim}|${i}">${esc(trunc(t))}</option>`).join('') + '</optgroup>';
      }
    }
    if (nr) {
      for (const [type, key] of [['task', 'tasks'], ['skill', 'skills'], ['knowledge', 'knowledge']]) {
        html += `<optgroup label="NICE · ${esc(nr.id)} · ${type}">` +
          (nr[key] || []).map(id => {
            const it = window.NICE_DATA[key][id];
            return `<option value="nice|${type}|${esc(id)}">${esc(id)}: ${esc(trunc(it ? it.text : id))}</option>`;
          }).join('') + '</optgroup>';
      }
    }
    sel.innerHTML = html;
  }

  function addRequirementFromSource() {
    const sel = document.getElementById('req-add-source');
    const q = appState.activeQuest;
    if (!sel || !sel.value || !q) return;
    const [fw, dim, ref] = sel.value.split('|');
    const base = { min: 50, desired: 80, max: 100, time_pct: 10, importance: 3 };
    if (fw === 'ecsf') {
      const er = window.ECSF_DATA.roles.find(r => r.id === q.ecsf.role_id);
      const key = { tasks: 'main_tasks', skills: 'key_skills', knowledge: 'key_knowledge', deliverables: 'deliverables' }[dim];
      q.ecsf.elements.push(Object.assign({ dimension: dim, item_id: `${er.slug}-${dim}-${ref}`, item_title: er[key][Number(ref)] }, base));
    } else {
      const key = { task: 'tasks', skill: 'skills', knowledge: 'knowledge' }[dim];
      const it = window.NICE_DATA[key][ref];
      q.nice.elements.push(Object.assign({ type: dim, id: ref, text: it ? it.text : ref }, base));
    }
    renderQuestRequirementsTable(q);
    updatePairBar();
  }

  function updateTimeTotal() {
    const out = document.getElementById('req-time-total');
    const q = appState.activeQuest;
    if (!out || !q) return;
    const all = [].concat((q.ecsf && q.ecsf.elements) || [], (q.nice && q.nice.elements) || []);
    const sum = all.reduce((a, r) => a + (Number(r.time_pct) || 0), 0);
    out.textContent = `Time allocated: ${sum}%`;
    out.classList.toggle('off', sum !== 100);
  }


  // --- SCORING PARAMETERS MODAL ---
  function openScoringModal() {
    updateScoringModalInputs();
    if (el.scoringModal) el.scoringModal.classList.remove('hidden');
  }

  function closeScoringModal() {
    if (el.scoringModal) el.scoringModal.classList.add('hidden');
  }

  function updateScoringModalInputs() {
    if (el.inputPointsPerMatch) el.inputPointsPerMatch.value = appState.scoringParams.pointsPerMatch;
    if (el.inputPointsPer10pct) el.inputPointsPer10pct.value = appState.scoringParams.pointsPerTenPercent;
    if (el.scoringModelSelect) el.scoringModelSelect.value = appState.scoringParams.scoringModel;
    if (el.toggleSynonyms) el.toggleSynonyms.checked = appState.scoringParams.enableSynonyms;
    if (el.toggleStemming) el.toggleStemming.checked = appState.scoringParams.enableStemming;
    if (el.toggleFuzzy) el.toggleFuzzy.checked = appState.scoringParams.enableFuzzy;

    renderIgnoredTags();
    syncModelDependentControls();
  }

  // V2: the two "points" settings only exist in the V1 Search Engine model;
  // grey them out otherwise so they don't look broken.
  const MODEL_HINTS = {
    evidence: 'Breadth (share of the statement\'s rare words found) × depth (number of certifications that confirm it). Can exceed 100 %.',
    hit_count: 'V1 model: a statement counts as matched as soon as one or two of its words are found anywhere. Very generous (~90 % for everyone).',
    coverage: 'Share of the statement\'s words found in the evidence. Ignores how many certifications confirm it.',
    weighted_tfidf: 'Like coverage, but rare words weigh more (TF-IDF). Ignores how many certifications confirm it.'
  };
  function syncModelDependentControls() {
    const model = appState.scoringParams.scoringModel;
    const fs = document.getElementById('hitcount-params');
    if (fs) fs.disabled = model !== 'hit_count';
    const note = document.getElementById('hitcount-note');
    if (note) note.hidden = model === 'hit_count';
    const hint = document.getElementById('scoring-model-hint');
    if (hint) hint.textContent = MODEL_HINTS[model] || '';
  }

  function renderIgnoredTags() {
    if (!el.ignoredTagsBox) return;
    el.ignoredTagsBox.innerHTML = '';

    (appState.scoringParams.ignoredKeywords || []).forEach(word => {
      const tag = document.createElement('span');
      tag.className = 'tag-item';
      tag.innerHTML = `
        <span>${word}</span>
        <button class="tag-remove" data-word="${word}">✕</button>
      `;

      tag.querySelector('.tag-remove').addEventListener('click', () => {
        appState.scoringParams.ignoredKeywords = appState.scoringParams.ignoredKeywords.filter(w => w !== word);
        renderIgnoredTags();
        recalculateAndRender();
      });

      el.ignoredTagsBox.appendChild(tag);
    });
  }

  function addIgnoredWord() {
    if (!el.inputNewIgnoredWord) return;
    const word = el.inputNewIgnoredWord.value.toLowerCase().trim();
    if (word && !appState.scoringParams.ignoredKeywords.includes(word)) {
      appState.scoringParams.ignoredKeywords.push(word);
      el.inputNewIgnoredWord.value = '';
      renderIgnoredTags();
      recalculateAndRender();
    }
  }

  function copyShareableLink() {
    const params = new URLSearchParams();
    if (appState.practitioner && appState.practitioner.giac_number) {
      params.set('p', appState.practitioner.giac_number);
    }
    params.set('ppm', appState.scoringParams.pointsPerMatch);
    params.set('pts10', appState.scoringParams.pointsPerTenPercent);
    if (appState.scoringParams.ignoredKeywords.length > 0) {
      params.set('ignored', appState.scoringParams.ignoredKeywords.join(','));
    }
    if (appState.activeDegrees.length > 0) {
      params.set('degrees', appState.activeDegrees.join(','));
    }
    params.set('model', appState.scoringParams.scoringModel);
    if (appState.activeQuest && appState.activeQuest.id) params.set('q', appState.activeQuest.id);

    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;

    navigator.clipboard.writeText(shareUrl).then(() => {
      alert(`Shareable link copied to clipboard!\n\n${shareUrl}`);
    }).catch(() => {
      prompt('Copy your shareable link:', shareUrl);
    });
  }

  // --- ADD CERTIFICATION MODAL ---
  function openAddCertModal() {
    renderModalCertList('');
    if (el.addCertModal) el.addCertModal.classList.remove('hidden');
    if (el.modalSearchInput) el.modalSearchInput.focus();
  }

  function closeAddCertModal() {
    if (el.addCertModal) el.addCertModal.classList.add('hidden');
  }

  function renderModalCertList(query) {
    if (!el.modalCertList || !window.GIAC_DATA) return;
    el.modalCertList.innerHTML = '';

    const existingCodes = new Set((appState.practitioner ? appState.practitioner.certifications || [] : []).map(c => c.code.toUpperCase()));
    const allCerts = Object.values(window.GIAC_DATA);

    let filtered = allCerts.filter(c => !existingCodes.has(c.code.toUpperCase()));
    if (query) {
      filtered = filtered.filter(c =>
        c.code.toLowerCase().includes(query) ||
        c.title.toLowerCase().includes(query)
      );
    }

    filtered.slice(0, 25).forEach(c => {
      const row = document.createElement('div');
      row.className = 'item-row';
      row.style.cursor = 'pointer';
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.alignItems = 'center';

      row.innerHTML = `
        <div>
          <span class="badge badge-info">${c.code}</span>
          <strong style="margin-left: 0.5rem; font-size: 0.88rem;">${c.title}</strong>
        </div>
        <button class="btn btn-primary btn-sm">+ Add</button>
      `;

      row.addEventListener('click', () => {
        if (!appState.practitioner.certifications) appState.practitioner.certifications = [];
        appState.practitioner.certifications.push({
          code: c.code,
          title: c.title,
          slug: c.slug,
          active: true
        });
        recalculateAndRender();
        renderCertPills();
        closeAddCertModal();
      });

      el.modalCertList.appendChild(row);
    });
  }

  // --- JSON EXPORT & IMPORT ---
  function exportActiveJson() {
    if (appState.currentMainTab === 'section-quests') {
      exportQuestJson();
    } else {
      exportProfileJson();
    }
  }

  function exportProfileJson() {
    if (!appState.practitioner || !appState.evaluation) return;
    ensureFullEvaluation();
    const p = appState.practitioner;
    const evalRes = appState.evaluation;
    const contribByCode = {};
    window.CyberEngine.evidenceContribution(evalRes).forEach(r => { contribByCode[r.code] = r.items; });

    const profileExport = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      title: 'CyberMatch Candidate Profile',
      profile_metadata: {
        profile_id: `CP-${p.giac_number || 'CUSTOM'}`,
        practitioner_name: p.name,
        giac_analyst_number: p.giac_number || '',
        created_at: new Date().toISOString(),
        primary_ecsf_role: evalRes.ecsf && evalRes.ecsf.roles[0] ? evalRes.ecsf.roles[0].id : '@incident-responder',
        primary_nice_work_role: evalRes.nice && evalRes.nice.work_roles[0] ? evalRes.nice.work_roles[0].id : 'PD-WRL-003'
      },
      free_form_description: p.description || 'Verified Cybersecurity Portfolio',
      academic_degrees: appState.activeDegrees.map(id => {
        const d = window.ACADEMIC_DEGREES_DATA ? window.ACADEMIC_DEGREES_DATA[id] : null;
        return {
          degree_id: id,
          code: d ? d.code : id,
          title: d ? d.title : id,
          institution: d ? d.institution : ''
        };
      }),
      scoring_summary: {
        total_score: evalRes.ecsf.totalPoints + (evalRes.nice ? evalRes.nice.totalPoints : 0),
        ecsf_global_coverage_percent: evalRes.ecsf.coveragePercent,
        nice_global_coverage_percent: evalRes.nice ? evalRes.nice.coveragePercent : 0,
        total_claims_count: (p.certifications || []).length + appState.activeDegrees.length
      },
      hiring_conditions: p.conditions || {},
      claims: (p.certifications || []).filter(c => c.active !== false).map((c, i) => ({
        claim_id: `CLAIM-${String(i + 1).padStart(3, '0')}`,
        // V2: score = number of ECSF statements this certification corroborates (was a hard-coded 1200)
        score: (contribByCode[c.code] || 0),
        support: {
          field_type: 'certification',
          references: {
            name: c.title,
            code: c.code,
            url: `https://www.giac.org/certifications/${c.slug || c.code.toLowerCase()}`
          },
          warrant: {
            keywords: [],
            years_of_experience: null
          },
          description: c.title
        }
      })),
      ecsf_evaluation: {
        global_score: evalRes.ecsf.score,
        top_roles: evalRes.ecsf.roles.slice(0, 5).map(r => ({ id: r.id, title: r.title, score: r.score }))
      },
      // V2: proven skills (LinkedIn labels), each with the documents that prove it
      skills: candidateSkills()
        .map(s => ({ label: s.label, category: s.category, proven_by: s.docs.map(d => d.code) })),
      nice_evaluation: {
        global_score: evalRes.nice ? evalRes.nice.score : 0,
        top_work_roles: evalRes.nice ? evalRes.nice.work_roles.slice(0, 5).map(r => ({ id: r.id, title: r.title, score: r.score })) : []
      }
    };

    downloadJson(profileExport, `cybermatch-profile-${p.giac_number || 'candidate'}.json`);
  }

  function exportQuestJson() {
    if (!appState.activeQuest) return;
    downloadJson(appState.activeQuest, `cybermatch-offer-${appState.activeQuest.id || 'proposal'}.json`);
  }

  function downloadJson(obj, filename) {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(obj, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', filename);
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
  }

  function handleJsonFileImport(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);

        if (parsed.quest_metadata || parsed.framework_requirements || parsed.compensation || (parsed.ecsf && parsed.ecsf.elements)) {
          // It's a Quest proposal: V2 registers it like a new offer (selector, ranking)
          window.CyberEngine.normalizeQuest(parsed);
          if (!parsed.id || appState.presetQuests[parsed.id]) parsed.id = 'import-' + Date.now();
          appState.customQuests[parsed.id] = parsed;
          renderQuestSelect();
          selectQuest(parsed.id);
          switchMainTab('section-quests');
          alert(`Successfully imported Quest: ${parsed.title || 'Job Proposal'}`);
        } else if (parsed.profile_metadata || parsed.certifications || parsed.claims) {
          // It's a Profile!
          const certs = parsed.certifications || (parsed.claims || []).map(cl => ({
            code: cl.support.references.code || cl.support.references.name.split(' ')[0],
            title: cl.support.references.name,
            active: true
          }));

          const profileObj = {
            giac_number: parsed.profile_metadata ? parsed.profile_metadata.giac_analyst_number : (parsed.giac_number || 'IMPORT'),
            name: parsed.profile_metadata ? parsed.profile_metadata.practitioner_name : (parsed.name || 'Imported Practitioner'),
            description: parsed.free_form_description || 'Imported Profile',
            certifications: certs,
            conditions: parsed.hiring_conditions || parsed.conditions || undefined
          };

          if (parsed.academic_degrees && Array.isArray(parsed.academic_degrees)) {
            profileObj.academic_degrees = parsed.academic_degrees.map(d => d.degree_id || d.id || d).filter(Boolean);
          }

          // V2: an imported candidate joins "Your candidates" and the ranking
          addCustomProfile(profileObj);
          switchMainTab('section-profile');
          alert(`Successfully imported Profile for ${profileObj.name}!`);
        } else {
          alert('Unrecognized JSON format. File does not match profile-template.json or jobs-template.json.');
        }
      } catch (err) {
        alert(`Error parsing JSON file: ${err.message}`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  // --- V2: PDF REPORT ---
  // A dedicated A4 document built from the data (not a print of the screen):
  // the candidate profile on the Candidate page, the match report elsewhere.
  // The browser's "Save as PDF" turns it into the file; nothing else is printed.
  function printReport() {
    const box = document.getElementById('print-report');
    if (!box || !appState.practitioner || !appState.evaluation) return;
    ensureFullEvaluation();
    const profilePage = appState.currentMainTab === 'section-profile' || !appState.activeQuest;
    const r = profilePage ? candidateReport() : matchReport();
    box.innerHTML = r.html;
    const title = document.title;
    document.title = r.file; // becomes the default PDF file name
    window.print();
    document.title = title;
  }

  const rpBar = v => `<span class="rp-bar"><i style="width:${Math.min(100, Math.max(0, v))}%"></i></span>`;
  const rpDate = () => new Date().toISOString().slice(0, 10);
  const rpFoot = () => `<footer class="rp-foot">CyberMatch · deterministic evaluation: same evidence, same result, no AI in the scoring. Frameworks: ENISA ECSF v1, NIST NICE v2.2.0. Evidence: GIAC exam objectives and public degree programmes. Generated ${rpDate()}.</footer>`;
  const rpCode = d => (d && d.type === 'academic_degree') ? 'Degree' : (d ? d.code : '—');

  function rpEvidence(p) {
    const certs = (p.certifications || []).filter(c => c.active !== false);
    const degs = appState.activeDegrees.map(id => (window.ACADEMIC_DEGREES_DATA || {})[id]).filter(Boolean);
    return `<table class="rp-table"><thead><tr><th>Code</th><th>Certification or degree</th><th>Obtained</th></tr></thead><tbody>
      ${certs.map(c => `<tr><td class="rp-mono">${esc(c.code)}</td><td>${esc(c.title || c.code)}</td><td>${esc(c.obtained || '')}</td></tr>`).join('')}
      ${degs.map(d => `<tr><td class="rp-mono">${esc(d.code)}</td><td>${esc(d.title)}</td><td>${esc(d.level || '')}</td></tr>`).join('')}
      ${certs.length + degs.length ? '' : '<tr><td colspan="3">No active evidence.</td></tr>'}
    </tbody></table>`;
  }

  function candidateReport() {
    const p = currentProfile(), ev = appState.evaluation, E = window.CyberEngine;
    const ecsf = ev.ecsf.roles, nice = (ev.nice && ev.nice.work_roles) || [];
    const skills = candidateSkills();
    const c = p.conditions || {};
    const langs = Object.entries(c.languages || {}).map(([k, v]) => `${k} ${v}`).join(', ') || 'none';
    const html = `<article class="rp">
      <header class="rp-head">
        <div class="rp-kicker">CyberMatch · Candidate profile</div>
        <h1>${esc(p.name)}</h1>
        <p>${p.giac_number ? 'GIAC analyst #' + esc(p.giac_number) + ' · ' : ''}${esc(p.description || '')}</p>
      </header>
      <section class="rp-kpis">
        <div><b>${esc(ecsf[0] ? ecsf[0].title : '—')}</b><span>Top ECSF role${ecsf[0] ? ' · ' + ecsf[0].score + '%' : ''}</span></div>
        <div><b>${esc(nice[0] ? nice[0].title : '—')}</b><span>Top NICE work role${nice[0] ? ' · ' + nice[0].score + '%' : ''}</span></div>
        <div><b>${skills.length} / ${MAX_SKILLS}</b><span>LinkedIn skills</span></div>
      </section>
      <section><h2>Evidence</h2>${rpEvidence(p)}</section>
      <section><h2>ECSF profile <small>12 roles · average ${ev.ecsf.score}%</small></h2>
        <table class="rp-table"><thead><tr><th>#</th><th>Role</th><th class="rp-w">Score</th><th>Main evidence</th></tr></thead><tbody>
        ${ecsf.map(r => `<tr><td>${r.rank}</td><td>${esc(r.title)}</td><td>${rpBar(r.score)} ${r.score}%</td><td class="rp-mono">${esc(rpCode(E.roleTopEvidence(r)))}</td></tr>`).join('')}
        </tbody></table></section>
      <section><h2>NICE profile <small>top 10 of ${nice.length} work roles · average ${ev.nice ? ev.nice.score : 0}%</small></h2>
        <table class="rp-table"><thead><tr><th>#</th><th>Work role</th><th>Category</th><th class="rp-w">Score</th></tr></thead><tbody>
        ${nice.slice(0, 10).map(r => `<tr><td>${r.rank}</td><td>${esc(r.title)} <span class="rp-mono rp-dim">${esc(r.id)}</span></td><td>${esc(r.category_title)}</td><td>${rpBar(r.score)} ${r.score}%</td></tr>`).join('')}
        </tbody></table></section>
      <section><h2>LinkedIn skills <small>${skills.length} / ${MAX_SKILLS} · most specific first · number = documents that prove it</small></h2>
        ${skills.length ? `<p class="rp-skills">${skills.map(s => `${esc(s.label)}&nbsp;(${s.docs.length})`).join(', ')}</p>` : '<p>No skill proven by the active evidence.</p>'}
      </section>
      <section><h2>Hiring conditions <small>declared, not part of the scores</small></h2>
        <p>Driving licence B: ${c.driving_license ? 'yes' : 'no'} · Security clearance: ${esc(E.CLEARANCE_LABELS[c.clearance_rank || 0] || 'None')} · Experience: ${c.experience_years || 0} year(s) · Languages: ${esc(langs)}</p>
      </section>
      ${rpFoot()}
    </article>`;
    return { html, file: `CyberMatch profile - ${p.name}` };
  }

  function matchReport() {
    const p = currentProfile(), q = appState.activeQuest, m = currentMatch();
    if (!m) return candidateReport();
    if (v2.planKey !== planKey() || !v2.plan) {
      v2.plan = window.CyberEngine.recommendCertifications(p, q, refs(), matchCtx(), { steps: 3 });
      v2.planKey = planKey();
    }
    const plan = v2.plan;
    const st = { exceeds: 'Desired met', meets_min: 'Minimum met', gap: 'Gap' };
    const items = m.items.slice().sort((a, b) => b.importance - a.importance);
    const html = `<article class="rp">
      <header class="rp-head">
        <div class="rp-kicker">CyberMatch · Match report</div>
        <h1>${esc(p.name)} <span class="rp-dim">×</span> ${esc(q.title)}</h1>
        <p>${esc([q.organization, q.contract_type && String(q.contract_type).replace(/_/g, ' '), q.ecsf && q.ecsf.role_title].filter(Boolean).join(' · '))}</p>
      </header>
      <section class="rp-kpis">
        <div><b class="rp-big">${m.matchScore}%</b><span>${esc(m.verdict.label)}</span></div>
        <div><b>${m.minMet} / ${m.total}</b><span>Requirements at minimum · ${m.desiredMet} at desired level</span></div>
        <div><b>${m.conditions.total ? m.conditions.met + ' / ' + m.conditions.total : '—'}</b><span>Conditions met${m.conditions.knockout ? ' · blocking' : ''}</span></div>
      </section>
      <section><h2>Requirements <small>sorted by importance · candidate score vs min / desired</small></h2>
        <table class="rp-table"><thead><tr><th>Status</th><th>Requirement</th><th>Imp.</th><th>Min / Des.</th><th>Candidate</th><th>Evidence</th></tr></thead><tbody>
        ${items.map(i => `<tr class="rp-${i.status}"><td><b>${st[i.status]}</b></td><td>${esc(i.text)} <span class="rp-dim">${esc(i.framework)} · ${esc(i.dimension)}</span></td><td>${i.importance}</td><td>${i.min} / ${i.desired}</td><td><b>${i.actual}</b></td><td class="rp-mono">${esc((i.evidence || []).filter(e => e.corroborates !== false).slice(0, 3).map(e => e.code).join(', ') || '—')}</td></tr>`).join('')}
        </tbody></table></section>
      <section><h2>Conditions <small>pass / fail, outside the percentage</small></h2>
        ${m.conditions.items.length ? `<table class="rp-table"><tbody>${m.conditions.items.map(c => `<tr><td>${esc(c.label)}</td><td>needs ${esc(c.required)}</td><td>has ${esc(c.candidate)}</td><td><b>${c.ok ? 'Pass' : 'Fail'}</b></td></tr>`).join('')}</tbody></table>` : '<p>No condition in this offer.</p>'}
      </section>
      <section><h2>Training plan <small>GIAC certifications that raise this match the most</small></h2>
        ${plan && plan.path.length ? `<ol class="rp-plan">${plan.path.map(s => `<li><b class="rp-mono">${esc(s.code)}</b> ${esc(s.title)}: ${s.from}% → ${s.to}%</li>`).join('')}</ol>` : `<p>No GIAC certification raises this match.</p>`}
      </section>
      <section><h2>Candidate evidence</h2>${rpEvidence(p)}</section>
      ${rpFoot()}
    </article>`;
    return { html, file: `CyberMatch match - ${p.name} x ${q.title}` };
  }

  function setStatus(msg, type) {
    if (!el.searchStatus) return;
    el.searchStatus.textContent = msg;
    el.searchStatus.className = `status-bar status-${type || 'info'}`;
  }

  // --- INITIALIZE ON DOM READY ---
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
