/**
 * CyberProfile - Main Application Controller
 * Hybrid Dual-Framework Engine (ENISA ECSF & NIST NICE)
 * HCM Profiler, Quest Proposal Editor, and Differential Matcher
 */

(function () {
  'use strict';

  // --- APPLICATION STATE ---
  let appState = {
    practitioner: null,
    evaluation: null,
    activeDegrees: ['m_secuc'], // Default: Master in CyberSecurity
    selectedRoleId: '@incident-responder',
    selectedNiceRoleId: 'PD-WRL-003',
    selectedNiceCategory: 'ALL',
    currentMainTab: 'section-profile', // 'section-profile' | 'section-quests' | 'section-match' | 'section-about'
    currentProfileSubTab: 'roles',     // 'roles' | 'nice' | 'matrix' | 'catalog'
    currentNiceSubtab: 'tasks',        // 'tasks' | 'skills' | 'knowledge'
    currentEcsfSubtab: 'all',
    matrixCategory: 'skills',
    searchFilter: '',
    matrixFilter: '',
    niceSearchFilter: '',
    catalogFilter: '',
    theme: 'dark',
    activeQuest: null,
    scoringParams: {
      pointsPerMatch: 1,
      pointsPerTenPercent: 5,
      scoringModel: 'hit_count',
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
    tabRoles: document.getElementById('tab-roles'),
    tabNice: document.getElementById('tab-nice'),
    tabMatrix: document.getElementById('tab-matrix'),
    tabCatalog: document.getElementById('tab-catalog'),
    rolesSection: document.getElementById('roles-section'),
    niceSection: document.getElementById('nice-section'),
    matrixSection: document.getElementById('matrix-section'),
    catalogSection: document.getElementById('catalog-section'),

    // Dashboard
    gaugeSvg: document.getElementById('gauge-svg'),
    gaugeValue: document.getElementById('gauge-value'),
    gaugeSubtext: document.getElementById('gauge-subtext'),
    radarSvgContainer: document.getElementById('radar-svg-container'),
    dimensionMetricsList: document.getElementById('dimension-metrics-list'),

    // ECSF Roles Grid & Inspector
    rolesGrid: document.getElementById('roles-grid'),
    inspectorSection: document.getElementById('inspector-section'),
    inspectorRoleTitle: document.getElementById('inspector-role-title'),
    inspectorRoleBadge: document.getElementById('inspector-role-badge'),
    inspectorRoleSummary: document.getElementById('inspector-role-summary'),
    inspectorRoleMission: document.getElementById('inspector-role-mission'),
    inspectorSubtabsContainer: document.getElementById('inspector-subtabs-container'),
    inspectorItemsContainer: document.getElementById('inspector-items-container'),

    // NIST NICE View
    niceCategoriesGrid: document.getElementById('nice-categories-grid'),
    niceSearchInput: document.getElementById('nice-search-input'),
    niceCategoryFilter: document.getElementById('nice-category-filter'),
    niceRolesGrid: document.getElementById('nice-roles-grid'),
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
    matrixCategorySelect: document.getElementById('matrix-category-select'),
    matrixSearchInput: document.getElementById('matrix-search-input'),
    matrixItemsContainer: document.getElementById('matrix-items-container'),

    // Catalog View
    catalogSearchInput: document.getElementById('catalog-search-input'),
    catalogCardsContainer: document.getElementById('catalog-cards-container'),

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
    btnExportHtml: document.getElementById('btn-export-html'),
    btnPrint: document.getElementById('btn-print'),
    jsonFileInput: document.getElementById('json-file-input')
  };

  // --- INITIALIZATION ---
  function init() {
    setupEventListeners();
    parseUrlParameters();
    initQuestEditorOptions();

    // Load initial quest
    if (window.SAMPLE_QUESTS && window.SAMPLE_QUESTS['quest_dfir']) {
      appState.activeQuest = JSON.parse(JSON.stringify(window.SAMPLE_QUESTS['quest_dfir']));
    }

    // Load initial practitioner
    const initialId = appState.practitionerIdFromUrl || '163934';
    loadPractitioner(initialId);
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
    }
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

    // 2. Profile Sub-tabs
    if (el.tabRoles) el.tabRoles.addEventListener('click', () => switchProfileSubTab('roles'));
    if (el.tabNice) el.tabNice.addEventListener('click', () => switchProfileSubTab('nice'));
    if (el.tabMatrix) el.tabMatrix.addEventListener('click', () => switchProfileSubTab('matrix'));
    if (el.tabCatalog) el.tabCatalog.addEventListener('click', () => switchProfileSubTab('catalog'));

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
        if (appState.practitioner && appState.practitioner.giac_number) {
          loadPractitioner(appState.practitioner.giac_number);
        }
      });
    }

    // 7. Theme Toggle
    if (el.themeToggle) {
      el.themeToggle.addEventListener('click', () => {
        appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
        document.body.classList.toggle('light-theme', appState.theme === 'light');
        el.themeToggle.textContent = appState.theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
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
        appState.scoringParams.scoringModel = 'hit_count';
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

    // 10. NICE Framework Sub-view Controls
    if (el.niceSearchInput) {
      el.niceSearchInput.addEventListener('input', (e) => {
        appState.niceSearchFilter = e.target.value.toLowerCase().trim();
        renderNiceRolesGrid();
      });
    }
    if (el.niceCategoryFilter) {
      el.niceCategoryFilter.addEventListener('change', (e) => {
        appState.selectedNiceCategory = e.target.value;
        renderNiceRolesGrid();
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

    // 11. Matrix View Filters
    if (el.matrixCategorySelect) {
      el.matrixCategorySelect.addEventListener('change', (e) => {
        appState.matrixCategory = e.target.value;
        renderMatrixView();
      });
    }
    if (el.matrixSearchInput) {
      el.matrixSearchInput.addEventListener('input', (e) => {
        appState.matrixFilter = e.target.value.toLowerCase().trim();
        renderMatrixView();
      });
    }

    // 12. Catalog Filter
    if (el.catalogSearchInput) {
      el.catalogSearchInput.addEventListener('input', (e) => {
        appState.catalogFilter = e.target.value.toLowerCase().trim();
        renderCatalogView();
      });
    }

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
    if (el.btnExportHtml) {
      el.btnExportHtml.addEventListener('click', exportStandaloneHtmlDossier);
    }
    if (el.btnPrint) {
      el.btnPrint.addEventListener('click', () => window.print());
    }
  }

  // --- TAB NAVIGATION SWITCHERS ---
  function switchMainTab(targetSectionId) {
    appState.currentMainTab = targetSectionId;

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
    }
  }

  function switchProfileSubTab(subTab) {
    appState.currentProfileSubTab = subTab;

    [el.tabRoles, el.tabNice, el.tabMatrix, el.tabCatalog].forEach(t => {
      if (t) t.classList.remove('active');
    });

    if (el.rolesSection) el.rolesSection.style.display = 'none';
    if (el.niceSection) el.niceSection.style.display = 'none';
    if (el.matrixSection) el.matrixSection.style.display = 'none';
    if (el.catalogSection) el.catalogSection.style.display = 'none';

    if (subTab === 'roles') {
      if (el.tabRoles) el.tabRoles.classList.add('active');
      if (el.rolesSection) el.rolesSection.style.display = 'block';
    } else if (subTab === 'nice') {
      if (el.tabNice) el.tabNice.classList.add('active');
      if (el.niceSection) el.niceSection.style.display = 'block';
      renderNiceView();
    } else if (subTab === 'matrix') {
      if (el.tabMatrix) el.tabMatrix.classList.add('active');
      if (el.matrixSection) el.matrixSection.style.display = 'block';
      renderMatrixView();
    } else if (subTab === 'catalog') {
      if (el.tabCatalog) el.tabCatalog.classList.add('active');
      if (el.catalogSection) el.catalogSection.style.display = 'block';
      renderCatalogView();
    }
  }

  // --- PRACTITIONER LOADING ---
  async function loadPractitioner(idOrNumber) {
    const cleanId = (idOrNumber || '').trim();
    if (!cleanId) return;

    setStatus('Loading practitioner profile...', 'info');

    // 1. Check local sample data
    if (window.SAMPLE_PRACTITIONERS && window.SAMPLE_PRACTITIONERS[cleanId]) {
      const cached = JSON.parse(JSON.stringify(window.SAMPLE_PRACTITIONERS[cleanId]));
      setPractitionerProfile(cached);
      setStatus(`Loaded profile for ${cached.name} (GIAC #${cached.giac_number || cleanId}) from verified portfolio.`, 'success');
      return;
    }

    // 2. Try online fetch via CORS proxies
    setStatus(`Querying GIAC directory online for #${cleanId}...`, 'info');
    try {
      const fetched = await fetchGiacOnline(cleanId);
      if (fetched) {
        setPractitionerProfile(fetched);
        setStatus(`Live profile synchronized from giac.org for ${fetched.name}!`, 'success');
        return;
      }
    } catch (err) {
      console.warn('Live fetch error:', err);
    }

    // 3. Fallback to reference 163934
    if (window.SAMPLE_PRACTITIONERS && window.SAMPLE_PRACTITIONERS['163934']) {
      setStatus(`Practitioner #${cleanId} not found online. Loaded reference profile Jérôme Dossogne (#163934).`, 'warning');
      const fallback = JSON.parse(JSON.stringify(window.SAMPLE_PRACTITIONERS['163934']));
      setPractitionerProfile(fallback);
    } else {
      setStatus(`Could not load profile. Please select from quick profiles or import JSON.`, 'danger');
    }
  }

  async function fetchGiacOnline(query) {
    const targetUrl = `https://www.giac.org/certified-professional?certified_holder%5Bquery%5D=${encodeURIComponent(query)}`;
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`;

    const resp = await fetch(proxyUrl);
    if (!resp.ok) throw new Error('Proxy unreachable');
    const html = await resp.text();

    const match = html.match(/\/certified-professional\/([a-zA-Z0-9\-%_]+)\/(\d+)/);
    if (!match) throw new Error('Practitioner not found');

    const fullProfileUrl = `https://www.giac.org${match[0]}`;
    const pResp = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(fullProfileUrl)}`);
    if (!pResp.ok) throw new Error('Could not fetch practitioner page');
    const phtml = await pResp.text();

    const nameMatch = phtml.match(/<h1[^>]*>(.*?)<\/h1>/);
    const name = nameMatch ? nameMatch[1].replace(/<[^>]+>/g, '').trim() : query;

    const certCards = phtml.match(/data-testid=["']certification-holder-card["'].*?View details/gs) || [];
    const certs = [];

    for (const card of certCards) {
      const titleMatch = card.match(/<h3[^>]*>(.*?)<\/h3>/);
      const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').trim() : '';
      const codeMatch = title.match(/\(([A-Z0-9]+)\)/);
      const code = codeMatch ? codeMatch[1] : '';

      const anMatch = card.match(/Analyst Number<!-- -->:\s*<span[^>]*>(.*?)<\/span>/);
      const analystNo = anMatch ? anMatch[1].trim() : '';

      const obMatch = card.match(/Obtained<!-- -->:\s*<span[^>]*>(.*?)<\/span>/);
      const obtained = obMatch ? obMatch[1].trim() : '';

      const exMatch = card.match(/Expiry<!-- -->:\s*<span[^>]*>(.*?)<\/span>/);
      const expiry = exMatch ? exMatch[1].trim() : '';

      if (code || title) {
        certs.push({
          code: code || title.split(' ')[0],
          title,
          analyst_number: analystNo,
          obtained,
          expiry,
          active: true
        });
      }
    }

    return {
      giac_number: match[2],
      name,
      url: fullProfileUrl,
      certifications_count: certs.length,
      certifications: certs
    };
  }

  function setPractitionerProfile(profile) {
    (profile.certifications || []).forEach(c => {
      if (typeof c.active === 'undefined') c.active = true;
    });

    appState.practitioner = profile;
    recalculateScores();
    renderPractitionerRibbon();
    updateDegreesCheckboxes();
    renderAllViews();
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
  function recalculateScores() {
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
        weights: appState.weights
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

  function recalculateAndRender() {
    recalculateScores();
    renderAllViews();
  }

  // --- RENDER ALL VIEWS ---
  function renderAllViews() {
    renderDashboard();
    renderRolesGrid();
    renderInspector();
    renderNiceView();
    renderMatrixView();
    renderCatalogView();
    if (appState.currentMainTab === 'section-match') {
      renderCyberMatchView();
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
  function renderDashboard() {
    if (!appState.evaluation) return;
    const ecsf = appState.evaluation.ecsf;
    const nice = appState.evaluation.nice;

    // 1. Global Score Gauge (Combined Average)
    const combinedScore = nice && nice.score ? Math.round((ecsf.score + nice.score) / 2) : ecsf.score;
    if (el.gaugeValue) el.gaugeValue.textContent = `${combinedScore}%`;
    if (el.gaugeSubtext) {
      el.gaugeSubtext.textContent = `ECSF: ${ecsf.score}% (${ecsf.totalPoints} pts) • NICE: ${nice ? nice.score : 0}% (${nice ? nice.totalPoints : 0} pts)`;
    }

    if (el.gaugeSvg) {
      const radius = 70;
      const circumference = 2 * Math.PI * radius;
      const clampedScore = Math.min(100, combinedScore);
      const offset = circumference - (clampedScore / 100) * circumference;

      el.gaugeSvg.innerHTML = `
        <circle cx="90" cy="90" r="${radius}" fill="none" stroke="var(--bg-secondary)" stroke-width="12" />
        <circle cx="90" cy="90" r="${radius}" fill="none" stroke="url(#gaugeGradient)" stroke-width="12"
          stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" stroke-linecap="round"
          transform="rotate(-90 90 90)" style="transition: stroke-dashoffset 0.6s ease;" />
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="var(--accent-cyan)" />
            <stop offset="100%" stop-color="var(--accent-blue)" />
          </linearGradient>
        </defs>
      `;
    }

    // 2. Spider Web Radar Chart
    renderRadarChart(ecsf.roles);

    // 3. Dimension Metrics Breakdown
    if (el.dimensionMetricsList) {
      const cats = ecsf.categories;
      const catLabels = {
        skills: 'ECSF Key Skills',
        tasks: 'ECSF Main Tasks',
        knowledge: 'ECSF Key Knowledge',
        deliverables: 'ECSF Deliverables',
        ecompetences: 'e-Competences (e-CF)',
        titles: 'Alternative Titles'
      };

      el.dimensionMetricsList.innerHTML = '';
      for (const [key, label] of Object.entries(catLabels)) {
        const item = cats[key];
        if (!item) continue;

        const row = document.createElement('div');
        row.className = 'metric-row';
        row.innerHTML = `
          <div class="metric-header">
            <span>${label}</span>
            <span><strong>${item.coveragePercent}%</strong> (${item.points} pts • ${item.matched}/${item.total})</span>
          </div>
          <div class="metric-progress-bg">
            <div class="metric-progress-fill" style="width: ${Math.min(100, item.coveragePercent)}%;"></div>
          </div>
        `;
        el.dimensionMetricsList.appendChild(row);
      }
    }
  }

  function renderRadarChart(roles) {
    if (!el.radarSvgContainer || !roles || roles.length === 0) return;

    const size = 300;
    const center = size / 2;
    const radius = 105;
    const numAxes = roles.length;
    const angleStep = (Math.PI * 2) / numAxes;

    let svgHtml = `<svg class="radar-svg" viewBox="0 0 ${size} ${size}">`;

    // Web levels
    [0.25, 0.5, 0.75, 1.0].forEach(level => {
      let webPoints = [];
      for (let i = 0; i < numAxes; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = center + Math.cos(angle) * (radius * level);
        const y = center + Math.sin(angle) * (radius * level);
        webPoints.push(`${x},${y}`);
      }
      svgHtml += `<polygon points="${webPoints.join(' ')}" fill="none" stroke="var(--border-color)" stroke-width="1" stroke-dasharray="2,2" />`;
    });

    const dataPoints = [];
    roles.forEach((role, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const x = center + Math.cos(angle) * radius;
      const y = center + Math.sin(angle) * radius;
      svgHtml += `<line x1="${center}" y1="${center}" x2="${x}" y2="${y}" stroke="var(--border-color)" stroke-width="1" />`;

      const valueRatio = Math.max(0.05, Math.min(1.0, role.score / 100));
      const vx = center + Math.cos(angle) * (radius * valueRatio);
      const vy = center + Math.sin(angle) * (radius * valueRatio);
      dataPoints.push(`${vx},${vy}`);

      const lx = center + Math.cos(angle) * (radius + 20);
      const ly = center + Math.sin(angle) * (radius + 20);
      const shortTitle = role.title.replace('Cybersecurity ', '').replace('Cyber ', '').split(' ')[0];

      svgHtml += `<text x="${lx}" y="${ly}" font-size="8.5" fill="var(--text-secondary)" text-anchor="middle" dominant-baseline="middle">${shortTitle}</text>`;
    });

    svgHtml += `<polygon points="${dataPoints.join(' ')}" fill="rgba(6, 182, 212, 0.25)" stroke="var(--accent-cyan)" stroke-width="2.5" />`;

    dataPoints.forEach(pt => {
      const [px, py] = pt.split(',');
      svgHtml += `<circle cx="${px}" cy="${py}" r="3" fill="var(--accent-cyan)" />`;
    });

    svgHtml += `</svg>`;
    el.radarSvgContainer.innerHTML = svgHtml;
  }

  // --- RENDER 12 ECSF ROLES GRID & INSPECTOR ---
  function renderRolesGrid() {
    if (!el.rolesGrid || !appState.evaluation || !appState.evaluation.ecsf) return;
    el.rolesGrid.innerHTML = '';

    appState.evaluation.ecsf.roles.forEach(role => {
      const card = document.createElement('div');
      card.className = `role-card ${role.id === appState.selectedRoleId ? 'selected' : ''}`;
      card.style.borderTop = `4px solid ${role.color}`;

      card.innerHTML = `
        <div class="role-card-header">
          <div>
            <span class="role-rank-badge">Rank #${role.rank}</span>
            <h3 class="role-title">${role.title}</h3>
          </div>
          <span class="role-score-badge" style="color: ${role.color};">${role.score}%</span>
        </div>
        <div style="font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 0.5rem;">
          ${role.totalPoints} points • ${role.matchedItems}/${role.totalItems} items (${role.coveragePercent}% coverage)
        </div>
        <div class="role-progress-bar">
          <div class="role-progress-fill" style="width: ${Math.min(100, role.score)}%; background: ${role.color};"></div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.5rem;">
          <span class="badge ${role.matchBadgeClass}">${role.matchLevel}</span>
          <span style="font-size: 0.75rem; color: var(--accent-blue); font-weight: 600;">Inspect →</span>
        </div>
      `;

      card.addEventListener('click', () => {
        appState.selectedRoleId = role.id;
        renderRolesGrid();
        renderInspector();
        if (el.inspectorSection) {
          el.inspectorSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });

      el.rolesGrid.appendChild(card);
    });
  }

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
          ${c.type === 'academic_degree' ? '🎓' : '📜'} ${c.code} (${c.hits})
        </span>
      `).join('');

      div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.35rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span class="badge ${item.positive ? 'badge-success' : 'badge-danger'}" style="font-size: 0.7rem;">
              ${item.positive ? '✓ MATCH' : '✗ GAP'}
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

  // --- RENDER NIST NICE VIEW ---
  function renderNiceView() {
    if (!el.niceSection || !appState.evaluation || !appState.evaluation.nice) return;
    const nice = appState.evaluation.nice;

    // 1. Render 5 Categories Grid
    if (el.niceCategoriesGrid) {
      el.niceCategoriesGrid.innerHTML = '';
      (nice.categories || []).forEach(cat => {
        const card = document.createElement('div');
        card.className = `nice-cat-card ${appState.selectedNiceCategory === cat.id ? 'active' : ''}`;
        card.style.borderTopColor = cat.color;

        card.innerHTML = `
          <div class="nice-cat-header">
            <div class="nice-cat-icon-title">
              <span>${cat.icon}</span>
              <span>${cat.title}</span>
            </div>
            <span class="nice-cat-score" style="color: ${cat.color};">${cat.score}%</span>
          </div>
          <div style="font-size: 0.75rem; color: var(--text-secondary);">
            ${cat.rolesCount} Work Roles • ${cat.totalPoints} points (${cat.coveragePercent}% cov)
          </div>
          <div class="role-progress-bar" style="margin-top: 0.25rem;">
            <div class="role-progress-fill" style="width: ${Math.min(100, cat.score)}%; background: ${cat.color};"></div>
          </div>
        `;

        card.addEventListener('click', () => {
          appState.selectedNiceCategory = (appState.selectedNiceCategory === cat.id) ? 'ALL' : cat.id;
          if (el.niceCategoryFilter) el.niceCategoryFilter.value = appState.selectedNiceCategory;
          renderNiceView();
        });

        el.niceCategoriesGrid.appendChild(card);
      });
    }

    renderNiceRolesGrid();
    renderNiceInspector();
  }

  function renderNiceRolesGrid() {
    if (!el.niceRolesGrid || !appState.evaluation || !appState.evaluation.nice) return;
    el.niceRolesGrid.innerHTML = '';

    let roles = appState.evaluation.nice.work_roles || [];

    // Filter by Category
    if (appState.selectedNiceCategory && appState.selectedNiceCategory !== 'ALL') {
      roles = roles.filter(r => r.category_id === appState.selectedNiceCategory);
    }

    // Filter by Search Query
    if (appState.niceSearchFilter) {
      roles = roles.filter(r =>
        r.title.toLowerCase().includes(appState.niceSearchFilter) ||
        r.id.toLowerCase().includes(appState.niceSearchFilter) ||
        (r.text && r.text.toLowerCase().includes(appState.niceSearchFilter))
      );
    }

    roles.forEach(role => {
      const card = document.createElement('div');
      card.className = `nice-role-card ${role.id === appState.selectedNiceRoleId ? 'selected' : ''}`;
      card.style.borderLeft = `4px solid ${role.color}`;

      card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem;">
          <div>
            <span style="font-size: 0.7rem; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">
              ${role.icon} ${role.category_title} • ${role.id}
            </span>
            <h4 style="font-size: 0.95rem; font-weight: 700; color: var(--text-primary); margin-top: 0.15rem;">${role.title}</h4>
          </div>
          <span style="font-size: 1.15rem; font-weight: 800; color: ${role.color};">${role.score}%</span>
        </div>
        <p style="font-size: 0.8rem; color: var(--text-secondary); line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
          ${role.text}
        </p>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.75rem; color: var(--text-muted); border-top: 1px solid var(--border-color); padding-top: 0.4rem;">
          <span>${role.totalPoints} pts • ${role.matchedItems}/${role.totalItems} items</span>
          <span class="badge ${role.matchBadgeClass}" style="font-size: 0.68rem;">${role.matchLevel}</span>
        </div>
      `;

      card.addEventListener('click', () => {
        appState.selectedNiceRoleId = role.id;
        renderNiceRolesGrid();
        renderNiceInspector();
        if (el.niceInspectorSection) {
          el.niceInspectorSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });

      el.niceRolesGrid.appendChild(card);
    });
  }

  function renderNiceInspector() {
    if (!el.niceInspectorSection || !appState.evaluation || !appState.evaluation.nice) return;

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
    if (!el.niceInspectorItemsContainer || !appState.evaluation || !appState.evaluation.nice) return;
    const role = appState.evaluation.nice.work_roles.find(r => r.id === appState.selectedNiceRoleId);
    if (!role) return;

    el.niceInspectorItemsContainer.innerHTML = '';
    const items = role.categories[appState.currentNiceSubtab].items || [];

    items.forEach(item => {
      const div = document.createElement('div');
      div.className = `item-row ${item.positive ? 'positive' : ''}`;

      const certsBadges = (item.matchedCerts || []).map(c => `
        <span class="evidence-tag" title="${c.title} (${c.hits} matches)">
          ${c.type === 'academic_degree' ? '🎓' : '📜'} ${c.code} (${c.hits})
        </span>
      `).join('');

      div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.25rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span class="badge ${item.positive ? 'badge-success' : 'badge-danger'}" style="font-size: 0.7rem;">
              ${item.positive ? '✓ MATCH' : '✗ GAP'}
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
  function renderMatrixView() {
    if (!el.matrixItemsContainer || !appState.evaluation || !appState.evaluation.ecsf) return;
    el.matrixItemsContainer.innerHTML = '';

    const catKey = appState.matrixCategory;
    const allItems = [];

    appState.evaluation.ecsf.roles.forEach(role => {
      const cat = role.categories[catKey];
      if (cat && Array.isArray(cat.items)) {
        cat.items.forEach(item => {
          allItems.push({ item, roleTitle: role.title, roleColor: role.color });
        });
      }
    });

    let filtered = allItems;
    if (appState.matrixFilter) {
      filtered = allItems.filter(({ item, roleTitle }) =>
        item.text.toLowerCase().includes(appState.matrixFilter) ||
        roleTitle.toLowerCase().includes(appState.matrixFilter)
      );
    }

    filtered.forEach(({ item, roleTitle, roleColor }) => {
      const row = document.createElement('div');
      row.className = `item-row ${item.positive ? 'positive' : ''}`;

      row.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.25rem;">
          <span style="font-size: 0.75rem; font-weight: 700; color: ${roleColor};">
            ${roleTitle}
          </span>
          <span style="font-family: var(--font-mono); font-size: 0.8rem; font-weight: 700; color: ${item.positive ? 'var(--accent-emerald)' : 'var(--text-muted)'};">
            ${item.score}% • ${item.points} pts
          </span>
        </div>
        <p style="font-size: 0.88rem; color: var(--text-primary); line-height: 1.4;">
          ${item.text}
        </p>
      `;

      el.matrixItemsContainer.appendChild(row);
    });
  }

  // --- RENDER CATALOG VIEW ---
  function renderCatalogView() {
    if (!el.catalogCardsContainer || !window.GIAC_DATA) return;
    el.catalogCardsContainer.innerHTML = '';

    const certs = Object.values(window.GIAC_DATA);
    let filtered = certs;

    if (appState.catalogFilter) {
      filtered = certs.filter(c =>
        (c.code && c.code.toLowerCase().includes(appState.catalogFilter)) ||
        (c.title && c.title.toLowerCase().includes(appState.catalogFilter)) ||
        (c.intro && c.intro.toLowerCase().includes(appState.catalogFilter))
      );
    }

    filtered.forEach(c => {
      const card = document.createElement('div');
      card.className = 'card';
      card.style.display = 'flex';
      card.style.flexDirection = 'column';
      card.style.gap = '0.5rem';

      card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <span class="badge badge-info">${c.code}</span>
          <a href="https://www.giac.org/certifications/${c.slug}" target="_blank" style="color: var(--text-link); font-size: 0.75rem;">giac.org ↗</a>
        </div>
        <h4 style="font-size: 0.95rem; font-weight: 700; color: var(--text-primary); line-height: 1.3;">${c.title}</h4>
        <p style="font-size: 0.8rem; color: var(--text-secondary); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
          ${c.intro || 'Official GIAC Practitioner Certification.'}
        </p>
        <div style="margin-top: auto; padding-top: 0.5rem; border-top: 1px solid var(--border-color); font-size: 0.72rem; color: var(--text-muted);">
          ${(c.areas || []).length} Domain Areas • ${(c.objectives || []).length} Objectives
        </div>
      `;

      el.catalogCardsContainer.appendChild(card);
    });
  }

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

    if (quest.ecsf && el.questEcsfRoleSelect) {
      el.questEcsfRoleSelect.value = quest.ecsf.role_id;
    }
    if (quest.nice && el.questNiceRoleSelect) {
      el.questNiceRoleSelect.value = quest.nice.work_role_id;
    }

    renderQuestRequirementsTable(quest);
  }

  function renderQuestRequirementsTable(quest) {
    if (!el.questReqTbody) return;
    el.questReqTbody.innerHTML = '';

    // ECSF Elements
    if (quest.ecsf && Array.isArray(quest.ecsf.elements)) {
      quest.ecsf.elements.forEach((req, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><span class="badge badge-info">ECSF</span></td>
          <td style="font-size: 0.78rem; text-transform: uppercase; color: var(--text-muted);">${req.dimension}</td>
          <td><strong>${req.item_title}</strong></td>
          <td><input type="number" class="text-input" style="width: 60px; padding: 0.2rem;" value="${req.min}" data-framework="ecsf" data-idx="${idx}" data-field="min" /></td>
          <td><input type="number" class="text-input" style="width: 60px; padding: 0.2rem;" value="${req.desired}" data-framework="ecsf" data-idx="${idx}" data-field="desired" /></td>
          <td><input type="number" class="text-input" style="width: 60px; padding: 0.2rem;" value="${req.max}" data-framework="ecsf" data-idx="${idx}" data-field="max" /></td>
          <td><input type="number" class="text-input" style="width: 65px; padding: 0.2rem;" value="${req.time_pct}" data-framework="ecsf" data-idx="${idx}" data-field="time_pct" />%</td>
          <td>
            <select class="select-input" style="padding: 0.2rem;" data-framework="ecsf" data-idx="${idx}" data-field="importance">
              <option value="5" ${req.importance === 5 ? 'selected' : ''}>★★★★★ (5)</option>
              <option value="4" ${req.importance === 4 ? 'selected' : ''}>★★★★☆ (4)</option>
              <option value="3" ${req.importance === 3 ? 'selected' : ''}>★★★☆☆ (3)</option>
              <option value="2" ${req.importance === 2 ? 'selected' : ''}>★★☆☆☆ (2)</option>
              <option value="1" ${req.importance === 1 ? 'selected' : ''}>★☆☆☆☆ (1)</option>
            </select>
          </td>
        `;
        el.questReqTbody.appendChild(tr);
      });
    }

    // NICE Elements
    if (quest.nice && Array.isArray(quest.nice.elements)) {
      quest.nice.elements.forEach((req, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><span class="badge badge-success">NICE</span></td>
          <td style="font-size: 0.78rem; text-transform: uppercase; color: var(--text-muted);">${req.type}</td>
          <td><strong>${req.id}: ${req.text}</strong></td>
          <td><input type="number" class="text-input" style="width: 60px; padding: 0.2rem;" value="${req.min}" data-framework="nice" data-idx="${idx}" data-field="min" /></td>
          <td><input type="number" class="text-input" style="width: 60px; padding: 0.2rem;" value="${req.desired}" data-framework="nice" data-idx="${idx}" data-field="desired" /></td>
          <td><input type="number" class="text-input" style="width: 60px; padding: 0.2rem;" value="${req.max}" data-framework="nice" data-idx="${idx}" data-field="max" /></td>
          <td><input type="number" class="text-input" style="width: 65px; padding: 0.2rem;" value="${req.time_pct}" data-framework="nice" data-idx="${idx}" data-field="time_pct" />%</td>
          <td>
            <select class="select-input" style="padding: 0.2rem;" data-framework="nice" data-idx="${idx}" data-field="importance">
              <option value="5" ${req.importance === 5 ? 'selected' : ''}>★★★★★ (5)</option>
              <option value="4" ${req.importance === 4 ? 'selected' : ''}>★★★★☆ (4)</option>
              <option value="3" ${req.importance === 3 ? 'selected' : ''}>★★★☆☆ (3)</option>
              <option value="2" ${req.importance === 2 ? 'selected' : ''}>★★☆☆☆ (2)</option>
              <option value="1" ${req.importance === 1 ? 'selected' : ''}>★☆☆☆☆ (1)</option>
            </select>
          </td>
        `;
        el.questReqTbody.appendChild(tr);
      });
    }
  }

  // --- CYBER MATCH VIEW (DIFFERENTIAL PROFILE TO QUEST MATCHING) ---
  function renderCyberMatchView() {
    if (!appState.evaluation || !appState.activeQuest) return;

    const match = window.CyberEngine.evaluateCyberMatch(appState.evaluation, appState.activeQuest);
    const p = appState.practitioner;
    const q = appState.activeQuest;

    // 1. Match Gauge & Verdict
    if (el.matchGaugeValue) el.matchGaugeValue.textContent = `${match.matchScore}%`;
    if (el.matchVerdictBadge) {
      if (match.matchScore >= 80) {
        el.matchVerdictBadge.className = 'badge badge-success';
        el.matchVerdictBadge.textContent = 'High Alignment • Ready for Deployment';
      } else if (match.matchScore >= 60) {
        el.matchVerdictBadge.className = 'badge badge-info';
        el.matchVerdictBadge.textContent = 'Solid Alignment • Minor Training Needed';
      } else {
        el.matchVerdictBadge.className = 'badge badge-warning';
        el.matchVerdictBadge.textContent = 'Developing Alignment • Training Required';
      }
    }

    if (el.matchGaugeSvg) {
      const radius = 65;
      const circumference = 2 * Math.PI * radius;
      const clamped = Math.min(100, match.matchScore);
      const offset = circumference - (clamped / 100) * circumference;

      el.matchGaugeSvg.innerHTML = `
        <circle cx="90" cy="90" r="${radius}" fill="none" stroke="var(--bg-secondary)" stroke-width="12" />
        <circle cx="90" cy="90" r="${radius}" fill="none" stroke="url(#matchGaugeGradient)" stroke-width="12"
          stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" stroke-linecap="round"
          transform="rotate(-90 90 90)" style="transition: stroke-dashoffset 0.6s ease;" />
        <defs>
          <linearGradient id="matchGaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="var(--accent-emerald)" />
            <stop offset="100%" stop-color="var(--accent-cyan)" />
          </linearGradient>
        </defs>
      `;
    }

    // 2. Candidate Card & Quest Card
    if (el.matchProfileName) el.matchProfileName.textContent = p.name;
    if (el.matchProfileMeta) el.matchProfileMeta.textContent = `GIAC Analyst #${p.giac_number || 'N/A'}`;
    if (el.matchProfileCertsBadge) {
      el.matchProfileCertsBadge.textContent = `${p.certifications ? p.certifications.length : 0} Certs • ${appState.activeDegrees.length} Degrees`;
    }
    if (el.matchProfileEcsfScore) el.matchProfileEcsfScore.textContent = `${appState.evaluation.ecsf.score}%`;
    if (el.matchProfileNiceScore) el.matchProfileNiceScore.textContent = `${appState.evaluation.nice.score}%`;
    if (el.matchProfileHits) el.matchProfileHits.textContent = `${appState.evaluation.ecsf.totalPoints}`;

    if (el.matchQuestTitle) el.matchQuestTitle.textContent = q.title;
    if (el.matchQuestOrg) el.matchQuestOrg.textContent = q.organization;
    if (el.matchMinMet) el.matchMinMet.textContent = `${match.minMetPercent}%`;
    if (el.matchDesiredMet) el.matchDesiredMet.textContent = `${match.desiredMetPercent}%`;
    if (el.matchGapsCount) el.matchGapsCount.textContent = `${match.gaps.length}`;

    if (el.badgeStatTotalReqs) el.badgeStatTotalReqs.textContent = `${match.differentialItems.length} Framework Requirements`;
    if (el.badgeStatMinMet) el.badgeStatMinMet.textContent = `✓ ${match.minItemsMet}/${match.minItemsTotal} Minimum Satisfied (${match.minMetPercent}%)`;
    if (el.badgeStatDesiredMet) el.badgeStatDesiredMet.textContent = `✓ ${match.desiredItemsMet}/${match.desiredItemsTotal} Desired Met (${match.desiredMetPercent}%)`;
    if (el.badgeStatBonuses) el.badgeStatBonuses.textContent = `★ ${match.bonuses.length} Complementary Bonuses`;

    // 3. Differential Table
    if (el.matchDifferentialTbody) {
      el.matchDifferentialTbody.innerHTML = '';

      match.differentialItems.forEach(item => {
        const tr = document.createElement('tr');
        const statusClass = item.status === 'exceeds' ? 'status-exceeds' : (item.status === 'meets_min' ? 'status-meets-min' : 'status-gap');
        const statusLabel = item.status === 'exceeds' ? '✓ EXCEEDS' : (item.status === 'meets_min' ? '✓ MEETS MIN' : '✗ GAP');

        const evidenceTags = (item.matchedEvidence || []).slice(0, 3).map(e => `
          <span class="evidence-tag">${e.type === 'academic_degree' ? '🎓' : '📜'} ${e.code}</span>
        `).join('');

        const fillWidth = Math.min(100, item.actualScore);
        const minPos = Math.min(100, item.scoreMin);
        const desiredPos = Math.min(100, item.scoreDesired);

        tr.innerHTML = `
          <td><span class="diff-status-badge ${statusClass}">${statusLabel}</span></td>
          <td><span class="badge ${item.framework === 'ECSF' ? 'badge-info' : 'badge-success'}">${item.framework}</span></td>
          <td><strong>${item.title}</strong></td>
          <td style="font-family: var(--font-mono); font-size: 0.85rem;">${item.scoreMin}%</td>
          <td style="font-family: var(--font-mono); font-size: 0.85rem;">${item.scoreDesired}%</td>
          <td style="font-family: var(--font-mono); font-weight: 700; color: ${item.status === 'gap' ? 'var(--accent-rose)' : 'var(--accent-emerald)'};">
            ${item.actualScore}% (${item.actualPoints} pts)
          </td>
          <td>
            <div class="delta-bar-container" title="Candidate: ${item.actualScore}%\nMin: ${item.scoreMin}%\nDesired: ${item.scoreDesired}%">
              <div class="delta-bar-fill" style="width: ${fillWidth}%; background: ${item.status === 'gap' ? 'var(--accent-rose)' : 'var(--accent-emerald)'};"></div>
              <div class="delta-bar-pin" style="left: ${minPos}%;" title="Minimum: ${item.scoreMin}%"></div>
              <div class="delta-bar-pin" style="left: ${desiredPos}%; background: var(--accent-cyan);" title="Desired: ${item.scoreDesired}%"></div>
            </div>
          </td>
          <td>
            <div style="display: flex; gap: 0.25rem; flex-wrap: wrap;">
              ${evidenceTags || '<span style="color: var(--text-muted); font-size: 0.75rem;">None</span>'}
            </div>
          </td>
        `;

        el.matchDifferentialTbody.appendChild(tr);
      });
    }

    // 4. Actionable Gaps List
    if (el.matchGapsList) {
      el.matchGapsList.innerHTML = '';
      if (match.gaps.length === 0) {
        el.matchGapsList.innerHTML = `
          <div class="item-row positive" style="padding: 0.75rem;">
            <p style="font-size: 0.85rem; color: var(--accent-emerald); font-weight: 600;">
              ✓ Zero Critical Deficits! Candidate satisfies all required framework minimums.
            </p>
          </div>
        `;
      } else {
        match.gaps.forEach(gap => {
          const div = document.createElement('div');
          div.className = 'item-row';
          div.style.borderLeft = '4px solid var(--accent-rose)';
          div.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <span class="badge badge-danger" style="font-size: 0.68rem;">-${gap.deficit}% Deficit</span>
              <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: 700;">${gap.framework}</span>
            </div>
            <h5 style="font-size: 0.88rem; font-weight: 700; color: var(--text-primary); margin-top: 0.25rem;">${gap.title}</h5>
            <p style="font-size: 0.78rem; color: var(--text-secondary); margin-top: 0.25rem;">
              Required minimum: ${gap.required}% • Current: ${gap.actual}%. Recommended action: SANS training or specific certification module.
            </p>
          `;
          el.matchGapsList.appendChild(div);
        });
      }
    }

    // 5. Bonus Proficiencies List
    if (el.matchBonusesList) {
      el.matchBonusesList.innerHTML = '';
      if (match.bonuses.length === 0) {
        el.matchBonusesList.innerHTML = `
          <p style="font-size: 0.82rem; color: var(--text-muted);">No extra complementary roles identified.</p>
        `;
      } else {
        match.bonuses.forEach(b => {
          const div = document.createElement('div');
          div.className = 'item-row positive';
          div.style.borderLeft = '4px solid var(--accent-amber)';
          div.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <h5 style="font-size: 0.88rem; font-weight: 700; color: var(--text-primary);">${b.title}</h5>
              <span class="badge badge-gold" style="font-size: 0.72rem;">${b.score}% (${b.points} pts)</span>
            </div>
            <p style="font-size: 0.78rem; color: var(--text-secondary); margin-top: 0.2rem;">
              Demonstrated mastery exceeding standard position requirements.
            </p>
          `;
          el.matchBonusesList.appendChild(div);
        });
      }
    }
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
    const p = appState.practitioner;
    const evalRes = appState.evaluation;

    const profileExport = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      title: 'CyberProfile Practitioner Profile',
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
      claims: (p.certifications || []).map((c, i) => ({
        claim_id: `CLAIM-${String(i + 1).padStart(3, '0')}`,
        score: 1200,
        support: {
          field_type: 'certification',
          references: {
            name: c.title,
            code: c.code,
            url: `https://www.giac.org/certifications/${c.slug || c.code.toLowerCase()}`
          },
          warrant: {
            keywords: ['cybersecurity'],
            years_of_experience: 3
          },
          description: c.title
        }
      })),
      ecsf_evaluation: {
        global_score: evalRes.ecsf.score,
        top_roles: evalRes.ecsf.roles.slice(0, 5).map(r => ({ id: r.id, title: r.title, score: r.score }))
      },
      nice_evaluation: {
        global_score: evalRes.nice ? evalRes.nice.score : 0,
        top_work_roles: evalRes.nice ? evalRes.nice.work_roles.slice(0, 5).map(r => ({ id: r.id, title: r.title, score: r.score })) : []
      }
    };

    downloadJson(profileExport, `cyberprofile-${p.giac_number || 'profile'}.json`);
  }

  function exportQuestJson() {
    if (!appState.activeQuest) return;
    downloadJson(appState.activeQuest, `cyberquest-${appState.activeQuest.id || 'proposal'}.json`);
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

        if (parsed.quest_metadata || parsed.framework_requirements || parsed.compensation) {
          // It's a Quest proposal!
          appState.activeQuest = parsed;
          loadQuestIntoEditor(parsed);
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
            certifications: certs
          };

          if (parsed.academic_degrees && Array.isArray(parsed.academic_degrees)) {
            appState.activeDegrees = parsed.academic_degrees.map(d => d.degree_id || d.id || d).filter(Boolean);
          }

          setPractitionerProfile(profileObj);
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

  // --- STANDALONE HTML DOSSIER EXPORT ---
  function exportStandaloneHtmlDossier() {
    if (!appState.practitioner || !appState.evaluation) return;
    const p = appState.practitioner;
    const evalRes = appState.evaluation;

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>CyberProfile Dossier - ${p.name}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 960px; margin: 2rem auto; padding: 0 1.5rem; color: #1e293b; line-height: 1.5; }
    h1 { color: #0f172a; margin-bottom: 0.25rem; }
    .badge { display: inline-block; padding: 0.25rem 0.6rem; border-radius: 4px; font-weight: 700; font-size: 0.8rem; }
    .badge-info { background: #dbeafe; color: #1d4ed8; }
    .badge-success { background: #dcfce7; color: #15803d; }
    .metric-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin: 1.5rem 0; }
    .card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 1.25rem; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    th, td { text-align: left; padding: 0.6rem; border-bottom: 1px solid #e2e8f0; font-size: 0.88rem; }
    th { background: #f8fafc; font-weight: 700; text-transform: uppercase; font-size: 0.75rem; color: #64748b; }
    @media print { body { max-width: 100%; } }
  </style>
</head>
<body>
  <div style="border-bottom: 2px solid #e2e8f0; padding-bottom: 1rem; margin-bottom: 1.5rem;">
    <h1>${p.name}</h1>
    <p style="color: #64748b;">GIAC Analyst #${p.giac_number || 'N/A'} • European Cybersecurity Skills Framework & NIST NICE Certified Dossier</p>
  </div>

  <div class="metric-grid">
    <div class="card">
      <span style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: #64748b;">ECSF Global Readiness</span>
      <h2 style="font-size: 2rem; color: #0284c7; margin-top: 0.25rem;">${evalRes.ecsf.score}%</h2>
      <p style="font-size: 0.8rem; color: #64748b;">${evalRes.ecsf.totalPoints} points • ${evalRes.ecsf.coveragePercent}% coverage</p>
    </div>
    <div class="card">
      <span style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: #64748b;">NIST NICE Global Readiness</span>
      <h2 style="font-size: 2rem; color: #16a34a; margin-top: 0.25rem;">${evalRes.nice ? evalRes.nice.score : 0}%</h2>
      <p style="font-size: 0.8rem; color: #64748b;">${evalRes.nice ? evalRes.nice.totalPoints : 0} points • ${evalRes.nice ? evalRes.nice.coveragePercent : 0}% coverage</p>
    </div>
    <div class="card">
      <span style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: #64748b;">Verified Portfolio</span>
      <h2 style="font-size: 2rem; color: #9333ea; margin-top: 0.25rem;">${(p.certifications || []).length}</h2>
      <p style="font-size: 0.8rem; color: #64748b;">Certifications • ${appState.activeDegrees.length} Degrees</p>
    </div>
  </div>

  <h2>Top European Cyber Roles (ECSF)</h2>
  <table>
    <thead><tr><th>Rank</th><th>ECSF Role Title</th><th>Score</th><th>Match Level</th><th>Coverage</th></tr></thead>
    <tbody>
      ${evalRes.ecsf.roles.map(r => `
        <tr>
          <td><strong>#${r.rank}</strong></td>
          <td><strong>${r.title}</strong></td>
          <td><span style="font-weight: 700; color: #0284c7;">${r.score}%</span> (${r.totalPoints} pts)</td>
          <td><span class="badge badge-success">${r.matchLevel}</span></td>
          <td>${r.coveragePercent}%</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <h2 style="margin-top: 2rem;">Top US Cybersecurity Work Roles (NIST NICE)</h2>
  <table>
    <thead><tr><th>Rank</th><th>NICE Code & Title</th><th>Category</th><th>Score</th><th>Match Level</th></tr></thead>
    <tbody>
      ${evalRes.nice.work_roles.slice(0, 10).map(wr => `
        <tr>
          <td><strong>#${wr.rank}</strong></td>
          <td><strong>${wr.id}: ${wr.title}</strong></td>
          <td>${wr.category_title}</td>
          <td><span style="font-weight: 700; color: #16a34a;">${wr.score}%</span> (${wr.totalPoints} pts)</td>
          <td><span class="badge badge-success">${wr.matchLevel}</span></td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <footer style="margin-top: 3rem; padding-top: 1rem; border-top: 1px solid #e2e8f0; font-size: 0.75rem; color: #64748b; text-align: center;">
    Generated by CyberProfile • Deterministic HCM Platform • 100% Gemini Vibe Coded
  </footer>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cyberprofile-dossier-${p.giac_number || 'export'}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  // --- STATUS HELPER ---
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
