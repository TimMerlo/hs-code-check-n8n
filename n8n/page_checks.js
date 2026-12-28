// --- page checks (start) ---
// Developed by Teymur Adigozalov (github.com/TimMerlo)
// Turns the official tariff rows into { '848210': 'Ball or roller bearings > Ball bearings' }
function readTariff(bodies) {
  const codes = {};
  for (let body of bodies) {
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = []; } }
    const path = [];
    for (const r of Array.isArray(body) ? body : []) {
      const level = Number(r.indent) || 0, text = String(r.description || '').replace(/<[^>]+>/g, '').replace(/:\s*$/, '').trim();
      path.length = level; path[level] = text;
      const d = String(r.htsno || '').replace(/\D/g, '');
      if (d.length >= 6 && !codes[d.slice(0, 6)]) codes[d.slice(0, 6)] = path.filter(Boolean).join(' > ');
    }
  }
  return codes;
}
const dotted = c => c.slice(0, 4) + '.' + c.slice(4, 6);
const short = t => t.split(' > ').map(p => p.length > 110 ? p.slice(0, 107).trim() + '...' : p).join(' > ');   // official texts can be very long
const headingOf = c => String(c || '').replace(/\D/g, '').slice(0, 4);
const isHeading = h => /^\d{4}$/.test(h) && +h.slice(0, 2) >= 1 && +h.slice(0, 2) <= 97;

// One clear answer per product. Code has the last word: a code that does not exist can never look correct.
function decide(items, findings, codes, failed, ai, more) {
  const answers = new Map((Array.isArray(ai) ? ai : []).map(a => [Number(a.row), a]));
  return items.map(i => {
    const own = findings.filter(f => f.row === i.row), has = r => own.some(f => f.rule === r), a = answers.get(i.row);
    const looked = i.valid && !failed.includes(headingOf(i.hs6)), exists = i.valid && !!codes[i.hs6];
    const reasons = own.filter(f => !['missing', 'not_in_reference'].includes(f.rule)).map(f => f.msg);
    let status;
    if (!i.raw) status = 'nocode';
    else if (!i.valid || has('retired') || has('note2')) status = 'wrong';
    else if (looked && !exists) { status = 'wrong'; reasons.unshift(`${dotted(i.hs6)} does not exist in the current official tariff.`); }
    else if (!looked) { status = 'unsure'; reasons.unshift('The official tariff site did not answer, so the code could not be confirmed.'); }
    else if (!a) { status = 'unsure'; reasons.push('The code exists, but the AI did not compare it with the description. Check it by hand.'); }
    else status = a.verdict === 'wrong' ? 'wrong' : a.verdict === 'fits' && !has('vague') ? 'correct' : 'unsure';
    // The AI chose another existing code but still said "fits": never show that as correct
    const best = a ? String(a.best_code || '').replace(/\D/g, '').slice(0, 6) : '';
    if (status === 'correct' && best.length === 6 && best !== i.hs6) { status = 'unsure'; reasons.push(`The AI would choose ${dotted(best)} for this product.`); }
    if (a && a.reason) reasons.push(String(a.reason).slice(0, 300));
    const all = { ...codes, ...more };
    const suggestions = [...new Set([best, ...(a && Array.isArray(a.suggestions) ? a.suggestions : [])].map(c => String(c).replace(/\D/g, '').slice(0, 6)))]
      .filter(c => c.length === 6 && c !== i.hs6 && all[c]).slice(0, 3).map(c => ({ code: dotted(c), text: short(all[c]) }));
    return { description: i.description, code: i.valid ? dotted(i.hs6) : i.raw, status, code_text: i.valid && codes[i.hs6] ? short(codes[i.hs6]) : null, reasons, suggestions: status === 'correct' ? [] : suggestions };
  });
}
// --- page checks (end) ---
