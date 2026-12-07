// V2 checks: run with `node test_v2.js`. Exits with code 1 on failure.
const E = require('./js/engine.js');
const refs = { giac: require('./data/giac_certifications.json'), degrees: require('./data/academic_degrees.json') };
const P = require('./data/sample_practitioners.json');
const Q = require('./data/sample_quests.json');
const mapping = E.normalizeFrameworkMapping(require('./data/framework_mapping.json'));
const ecsf = require('./data/ecsf_prepared.json');
const ctx = E.buildMatchOptions(refs, { thesaurus: require('./data/cyber_thesaurus.json'), ignoredKeywords: ['cybersecurity'] });

let failed = 0;
const check = (label, cond, extra) => { console.log((cond ? 'PASS ' : 'FAIL ') + label + (extra ? '  (' + extra + ')' : '')); if (!cond) failed++; };
const demo = id => Object.assign({}, P[id], { id, academic_degrees: [] });

// 1. The evidence model discriminates: each specialist ranks first among demos for "their" offer
const rows = E.rankMatrix(['demo_dfir', 'demo_pentest', 'demo_ciso', 'demo_cloud', 'demo_ai'].map(demo), Object.values(Q), refs, ctx);
const best = qid => rows.map(r => ({ n: r.profileId, s: r.cells.find(c => c.questId === qid).score })).sort((a, b) => b.s - a.s)[0];
check('DFIR specialist is best for the incident responder offer', best('quest_dfir').n === 'demo_dfir', JSON.stringify(best('quest_dfir')));
check('Pentester is best for the pentest internship', best('quest_pentest_intern').n === 'demo_pentest', JSON.stringify(best('quest_pentest_intern')));
check('CISO profile is best for the CISO offer', best('quest_ciso').n === 'demo_ciso', JSON.stringify(best('quest_ciso')));

// 2. Determinism: same input, same output
const a = E.evaluateQuestDirect(demo('demo_pentest'), Q.quest_dfir, refs, ctx);
const b = E.evaluateQuestDirect(demo('demo_pentest'), Q.quest_dfir, refs, ctx);
check('Deterministic match score', a.matchScore === b.matchScore, a.matchScore + '%');

// 3. Training plan raises the score, monotonically
const plan = E.recommendCertifications(demo('demo_pentest'), Q.quest_dfir, refs, ctx);
check('Training plan improves the match', plan.path.length > 0 && plan.final > plan.baseline, plan.baseline + '% -> ' + plan.final + '%');
check('Each plan step increases the score', plan.path.every(s => s.to > s.from));

// 4. Knock-out conditions
const noCond = E.checkConditions({ conditions: {} }, Q.quest_dfir);
const allCond = E.checkConditions({ conditions: { driving_license: true, clearance_rank: 2, experience_years: 10, languages: { english: 'C2', french: 'C1' } } }, Q.quest_dfir);
check('Missing conditions are blocking', noCond.knockout === true, noCond.met + '/' + noCond.total);
check('Satisfied conditions are not blocking', allCond.knockout === false, allCond.met + '/' + allCond.total);

// 5. ECSF id normalisation (ENISA file uses "@incident-reponder")
const ids = new Set(ecsf.roles.map(r => r.id));
check('Every mapping key is a real ECSF role id', Object.keys(mapping.ecsf_to_nice).every(k => ids.has(k)));
check('Every sample quest targets a real ECSF role', Object.values(Q).every(q => ids.has(E.normalizeQuest(JSON.parse(JSON.stringify(q))).ecsf.role_id)));

// 6. LinkedIn skills (data/skills.json, built by tools/build_skills.js)
const SK = require('./data/skills.json');
check('Skill ids and labels are unique', new Set(SK.map(s => s.id)).size === SK.length && new Set(SK.map(s => s.label)).size === SK.length, SK.length + ' skills');
check('Every skill has a pattern and a source', SK.every(s => s.patterns.length > 0 && s.sources.length > 0));
check('Vocabulary goes from the most specific to the most generic', SK.every((s, i) => i === 0 || SK[i - 1].sources.length <= s.sources.length));
const skillsOf = id => E.computeSkills(E.indexProfile(demo(id), refs, ctx), SK).slice(0, 100).map(s => s.label);
const alice = skillsOf('demo_pentest'), marcus = skillsOf('demo_dfir');
check('At most 100 skills per candidate (LinkedIn limit)', ['163934', 'demo_dfir', 'demo_pentest', 'demo_ciso', 'demo_cloud', 'demo_ai'].every(id => skillsOf(id).length <= 100), 'reference profile ' + skillsOf('163934').length);
check('Alice Chen has Penetration Testing', alice.includes('Penetration Testing'), alice.length + ' skills');
check('Marcus Vance has Incident Response and a forensics skill', marcus.includes('Incident Response') && marcus.some(l => /Forensics/.test(l)), marcus.length + ' skills');
check('Generic skills close the list', alice[alice.length - 1] === 'Cybersecurity' || alice.slice(-5).includes('Cybersecurity'));
check('Skills are deterministic', JSON.stringify(skillsOf('demo_dfir')) === JSON.stringify(marcus));

console.log(failed ? `\n${failed} check(s) failed` : '\nAll V2 checks passed');
process.exit(failed ? 1 : 0);
