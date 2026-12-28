// Developed by Teymur Adigozalov (github.com/TimMerlo)
// Offline test of the rule checks taken from the built workflow (no n8n, no Claude). Usage: node tests/run_checks.js
const fs = require('fs'), path = require('path');
const wf = JSON.parse(fs.readFileSync(path.join(__dirname, '../n8n/HS_Code_Audit_workflow.json'), 'utf8'));
const js = wf.nodes.find(n => n.name === 'Check with rules').parameters.jsCode;
const src = js.slice(js.indexOf('// --- checks (start) ---'), js.indexOf('// --- checks (end) ---'));
const { auditRules, mergeAi } = new Function(src + '; return { auditRules, mergeAi };')();
const REF = JSON.parse(js.match(/const REFERENCE = (\{.*\});/)[1]);
const key = JSON.parse(fs.readFileSync(path.join(__dirname, 'expected.json'), 'utf8'));
let failed = 0;
const check = (name, ok, info = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${ok ? '' : info}`); };
const { items, findings } = auditRules(key, REF);
for (const k of key) { const got = findings.filter(f => f.row === k.row).map(f => f.rule).sort(); check(`row ${k.row} ${k.description}: ${k.rules.join(', ') || 'clean'}`, JSON.stringify(got) === JSON.stringify(k.rules), 'got ' + got); }
const one = (description, hs_code) => auditRules([{ row: 2, part_no: 'X', description, hs_code }], REF).findings.map(f => f.rule).join();
check('10-digit code with dots', one('Ball bearing', '8482.10.90.00') === '');
check('number from Excel', one('Ball bearing', 848210) === '');
check('text instead of a code', one('Ball bearing', 'TBC') === 'format');
check('unknown code is a warning', one('Ball bearing', '8482.99') === 'not_in_reference');
check('empty description', one('', '8482.10') === 'vague');
const m = mergeAi([], items, [{ row: 2, verdict: 'wrong', reason: 'x', check_headings: ['9999'] }, { row: 999, verdict: 'wrong' }, { row: 4, verdict: 'fits' }], new Set(['7318']));
check('AI: invented heading is marked, unknown row ignored', m.findings.length === 1 && /9999 \(not in the reference list\)/.test(m.findings[0].msg));
check('AI: rows without an answer are reported', m.unanswered.length === items.filter(i => i.valid).length - 2);
const m8 = mergeAi([], items, [{ row: 2, verdict: 'doubtful', reason: 'x', check_headings: ['8803'] }], new Set(['8807']));
check('AI: deleted heading 8803 becomes 8807', /Check heading 8807\.$/.test(m8.findings[0].msg), m8.findings[0].msg);
check('AI: broken answer does not crash', mergeAi(findings, items, null, new Set()).findings.length === findings.length);
console.log(failed ? `${failed} FAILED` : 'ALL PASSED'); process.exit(failed ? 1 : 0);
