// Developed by Teymur Adigozalov (github.com/TimMerlo)
// Offline test of the page logic (no n8n, no Claude, no internet). Usage: node tests/run_page_checks.js
const fs = require('fs'), path = require('path');
const src = ['checks.js', 'page_checks.js'].map(f => fs.readFileSync(path.join(__dirname, '../n8n', f), 'utf8')).join('\n');
const { auditRules, readTariff, decide } = new Function(src + '; return { auditRules, readTariff, decide };')();
let failed = 0; const check = (n, ok) => { if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + n); };
const codes = readTariff([[{ htsno: '8482', indent: '0', description: 'Ball or roller bearings:' }, { htsno: '8482.10', indent: '1', description: 'Ball bearings:' }, { htsno: '8482.10.10.00', indent: '2', description: 'With integral shafts' }, { htsno: '8482.20.00', indent: '1', description: 'Tapered roller bearings' }],
  '[{"htsno":"7609.00.00.00","indent":"0","description":"Aluminum tube fittings"}]', [{ htsno: '8807', indent: '0', description: 'Parts' }, { htsno: '8807.30.00', indent: '1', description: 'Other parts of airplanes' }], null, 'broken']);
check('tariff text has its full path', codes['848210'] === 'Ball or roller bearings > Ball bearings' && codes['848220'] === 'Ball or roller bearings > Tapered roller bearings');
check('heading without subheadings, broken answers ignored', codes['760900'] === 'Aluminum tube fittings');
const run = (description, hs_code, a, failedHeads = []) => { const { items, findings } = auditRules([{ row: 1, part_no: '', description, hs_code }], codes); return decide(items, findings, codes, failedHeads, a && [{ row: 1, ...a }], { '731815': 'Screws' })[0]; };
check('good code', run('Ball bearing', '8482.10', { verdict: 'fits' }).status === 'correct');
check('AI says wrong, suggestion is shown', (r => r.status === 'wrong' && r.suggestions[0].code === '8482.20')(run('Tapered bearing', '848210', { verdict: 'wrong', suggestions: ['8482.20'] })));
check('a code that does not exist is wrong, even if the AI says it fits', run('Ball bearing', '8482.99', { verdict: 'fits' }).status === 'wrong');
check('fixed rule wins over the AI', run('Steel bolt', '8807.30', { verdict: 'fits' }).status === 'wrong');
check('invented suggestions are removed', run('Ball bearing', '8482.20', { verdict: 'wrong', suggestions: ['9999.99', '8482.10'] }).suggestions.length === 1);
check('AI chose another code but said it fits: not sure, code is shown', (r => r.status === 'unsure' && r.suggestions[0].code === '8482.20')(run('Tapered bearing', '8482.10', { best_code: '848220', verdict: 'fits' })));
check('no code: only suggestions', (r => r.status === 'nocode' && r.suggestions.length === 1)(run('Steel bolt', '', { verdict: 'none', suggestions: ['7318.15'] })));
check('tariff site down: not sure', run('Ball bearing', '8482.10', { verdict: 'fits' }, ['8482']).status === 'unsure');
check('AI down: not sure', run('Ball bearing', '8482.10', null).status === 'unsure');
check('vague description is never correct', run('Spare parts', '8807.30', { verdict: 'fits' }).status === 'unsure');
check('wrong number of digits', run('Ball bearing', '84821').status === 'wrong');
console.log(failed ? failed + ' FAILED' : 'ALL PASSED'); process.exit(failed ? 1 : 0);
