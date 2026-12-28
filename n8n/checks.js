// --- checks (start) ---
// Developed by Teymur Adigozalov (github.com/TimMerlo)
// Rules that need no AI. Every finding names the row, the problem and the reason.
function auditRules(rows, reference) {
  const RETIRED = { '8803': 'heading 8803 was deleted in HS 2022; aircraft parts are now in heading 8807',
                    '940190': '9401.90 was split into 9401.91 and 9401.99 in HS 2022',
                    '853950': '8539.50 was split into 8539.51 and 8539.52 in HS 2022' };
  // Goods that Section XVII Note 2 keeps out of "aircraft parts" (8807), with where to look instead
  const NOT_8807 = [
    [/\b(bolt|screw|nut|rivet|washer|cotter|spring)s?\b/i, 'fasteners and springs are parts of general use: look by material, for example 7318 (steel) or 7616 (aluminium)'],
    [/\b(o-?rings?|gaskets?|seals?)\b/i, 'seals and gaskets go by material (for example 4016) or in 8484'],
    [/\bbearings?\b/i, 'ball and roller bearings are in 8482'],
    [/\b(valves?)\b/i, 'valves are in 8481'],
    [/\b(batter(y|ies)|wiring|harness|switch(es)?|relays?|lamps?|led|connectors?)\b/i, 'electrical goods are in chapter 85'],
    [/\b(altimeters?|gauges?|indicators?|gyroscopes?|compass(es)?)\b/i, 'instruments are in chapter 90'],
  ];
  const VAGUE = new Set(['part', 'parts', 'spare', 'spares', 'aircraft', 'component', 'components', 'item', 'items', 'assembly', 'assy', 'accessory', 'accessories', 'misc', 'material', 'equipment', 'kit', 'for', 'of', 'the', 'and']);
  const MATERIALS = ['steel', 'aluminium', 'aluminum', 'titanium', 'rubber', 'plastic', 'copper', 'brass', 'nylon'];
  const SKIP = new Set(['aircraft', 'assembly', 'assy', 'for', 'of', 'the', 'and', 'with', 'new']);
  const findings = [];
  const add = (row, severity, rule, msg) => findings.push({ row, severity, rule, msg });
  const words = s => String(s || '').toLowerCase().replace(/o-ring/g, 'oring').split(/[^a-z]+/).filter(w => w.length > 1);
  const dot = c => c.slice(0, 4) + '.' + c.slice(4, 6);

  const items = rows.map(r => {
    const raw = String(r.hs_code ?? '').trim(), code = raw.replace(/[.\s]/g, '');
    const tokens = new Set(words(r.description).filter(w => !SKIP.has(w)));
    const valid = /^\d{6}(\d{2}){0,2}$/.test(code);
    return { ...r, raw, code, valid, hs6: valid ? code.slice(0, 6) : null, tokens,
             materials: [...tokens].filter(t => MATERIALS.includes(t)).map(t => t === 'aluminum' ? 'aluminium' : t).sort().join() };
  });

  for (const i of items) {
    if (!i.raw) { add(i.row, 'error', 'missing', 'HS code is missing.'); }
    else if (!i.valid) add(i.row, 'error', 'format', `"${i.raw}" is not a valid HS code: 6, 8 or 10 digits are needed` + (/^\d{5}$|^\d{7}$|^\d{9}$/.test(i.code) ? ' (a digit may be lost, for example a leading zero in Excel).' : '.'));
    else {
      const old = RETIRED[i.hs6] || RETIRED[i.hs6.slice(0, 4)];
      if (old) add(i.row, 'error', 'retired', `${dot(i.code)} is an old code: ${old}.`);
      else if (!reference[i.hs6]) add(i.row, 'warning', 'not_in_reference', `${dot(i.code)} is not in the reference list. Check it in the official tariff.`);
      if (i.hs6.startsWith('8807')) {
        const hit = NOT_8807.find(([re]) => re.test(i.description));
        if (hit) add(i.row, 'error', 'note2', `Coded as an aircraft part (${dot(i.code)}), but Section XVII Note 2 excludes this kind of item: ${hit[1]}.`);
      }
    }
    if (!words(i.description).some(w => !VAGUE.has(w))) add(i.row, 'warning', 'vague', `The description "${i.description || ''}" is too general to classify.`);
  }

  // Pairs: the same part number, or nearly the same description, with different codes
  for (let a = 0; a < items.length; a++) for (let b = a + 1; b < items.length; b++) {
    const x = items[a], y = items[b];
    if (!x.valid || !y.valid || x.hs6 === y.hs6) continue;
    const samePart = x.part_no && String(x.part_no).trim().toUpperCase() === String(y.part_no).trim().toUpperCase();
    if (samePart) { add(y.row, 'error', 'same_part', `Part ${y.part_no} has two codes: ${dot(x.code)} in row ${x.row} and ${dot(y.code)} here.`); continue; }
    if (x.materials !== y.materials && x.materials && y.materials) continue;   // a steel and a titanium bolt may differ
    const common = [...x.tokens].filter(t => y.tokens.has(t)).length, all = new Set([...x.tokens, ...y.tokens]).size;
    if (common >= 2 && common / all >= 0.6) add(y.row, 'warning', 'similar', `Similar to row ${x.row} ("${x.description}"), but the codes differ: ${dot(x.code)} there, ${dot(y.code)} here.`);
  }
  return { items: items.map(({ tokens, ...i }) => i), findings };
}

// Claude's opinions are added as warnings only. Claude never sets a code, and its headings are checked.
function mergeAi(findings, items, ai, headings) {
  const out = [...findings], byRow = new Map(items.map(i => [i.row, i])), seen = new Set();
  for (const l of Array.isArray(ai) ? ai : []) {
    const item = byRow.get(Number(l.row));
    if (!item || !item.valid || seen.has(item.row)) continue;
    seen.add(item.row);
    if (l.verdict !== 'doubtful' && l.verdict !== 'wrong') continue;
    const look = (Array.isArray(l.check_headings) ? l.check_headings : []).map(h => String(h).replace(/\D/g, '').slice(0, 4))
      .map(h => h === '8803' ? '8807' : h)   // 8803 was deleted in HS 2022
      .filter(h => h.length === 4 && h !== item.hs6.slice(0, 4) || (h.length === 4 && l.verdict === 'wrong'));
    const known = [...new Set(look)].map(h => headings.has(h) ? h : `${h} (not in the reference list)`);
    out.push({ row: item.row, severity: 'warning', rule: 'ai', msg: `AI opinion (${l.verdict}): ${String(l.reason || 'no reason given').slice(0, 250)}` + (known.length ? ` Check heading ${known.join(', ')}.` : '') });
  }
  const unanswered = items.filter(i => i.valid && !seen.has(i.row)).map(i => i.row);
  return { findings: out.sort((a, b) => a.row - b.row), unanswered };
}
// --- checks (end) ---
