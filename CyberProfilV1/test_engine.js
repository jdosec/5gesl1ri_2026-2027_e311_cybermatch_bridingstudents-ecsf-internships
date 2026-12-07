const engine = require('./js/engine.js');
const ecsfData = require('./data/ecsf_prepared.json');
const giacCatalog = require('./data/giac_certifications.json');
const samplePractitioners = require('./data/sample_practitioners.json');

const dossier = samplePractitioners['163934'];
console.log('Testing practitioner:', dossier.name, 'with', dossier.certifications.length, 'certs');

const result = engine.evaluatePractitioner(dossier, ecsfData, giacCatalog);
console.log('Global Score:', result.global.score + '%');
console.log('Global Coverage:', result.global.coveragePercent + '% (' + result.global.matchedItems + ' / ' + result.global.totalItems + ')');
console.log('Total Hit Sum:', result.global.totalHits);

console.log('\nGlobal Category Coverage:');
for (const [k, v] of Object.entries(result.global.categories)) {
  console.log('  ' + k.padEnd(14) + ': ' + v.coveragePercent + '% (' + v.matched + '/' + v.total + ', ' + v.hits + ' hits)');
}

console.log('\nTop 5 Roles:');
result.roles.slice(0, 5).forEach(r => {
  console.log('  #' + r.rank + ' ' + r.title.padEnd(45) + ': ' + r.score + '% (' + r.matchLevel + ')');
  console.log('     Tasks: ' + r.categories.tasks.agg.coveragePercent + '%, Skills: ' + r.categories.skills.agg.coveragePercent + '%, Knowledge: ' + r.categories.knowledge.agg.coveragePercent + '%, Delivs: ' + r.categories.deliverables.agg.coveragePercent + '%');
});

const ciso = result.roles.find(r => r.id === '@ciso');
console.log('\nCISO Sub-elements Breakdown:');
console.log('  Titles:', ciso.categories.titles.agg.coveragePercent + '%');
console.log('  Summary:', ciso.categories.summary.agg.coveragePercent + '%');
console.log('  Mission:', ciso.categories.mission.agg.coveragePercent + '%');
console.log('  Deliverables:', ciso.categories.deliverables.agg.coveragePercent + '%');
console.log('  Tasks:', ciso.categories.tasks.agg.coveragePercent + '%');
console.log('  Skills:', ciso.categories.skills.agg.coveragePercent + '%');
console.log('  Knowledge:', ciso.categories.knowledge.agg.coveragePercent + '%');
console.log('  e-Competences:', ciso.categories.ecompetences.agg.coveragePercent + '%');
