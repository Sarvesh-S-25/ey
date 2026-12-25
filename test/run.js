// Runs every check. Usage: node run.js
const S = '../src/';
Object.assign(globalThis, require(S + 'text.js'), require(S + 'words.js'), require(S + 'pack_dl.js'), require(S + 'engine.js'), require(S + 'understand.js'), require(S + 'talk.js'), require(S + 'scenes.js'), require('./shops.js'), require('./phrases.js'), require(S + 'selftest.js'));
Object.assign(globalThis, require(S + 'drafts.js'));
let fails = 0;
const report = (name, good, all, bad) => { console.log((good === all ? 'PASS ' : 'FAIL ') + name + ': ' + good + ' of ' + all); if (good !== all) { fails++; bad.slice(0, 12).forEach(b => console.log('     ', b)); } };

{ // 1. Every sentence, rule, source and trade that a rule file points to exists
  const bad = []; let n = 0;
  const need = (ok, what) => { n++; if (!ok) bad.push(what); };
  for (const [k, v] of Object.entries(TEXT)) need(v.length === 6 && v.every(x => x && x.trim()), 'text ' + k);
  for (const [id, p] of Object.entries(PACKS)) {
    for (const [r, x] of Object.entries(p.rules)) need(p.sources[x[1]], id + ' source of ' + r);
    for (const [s, x] of Object.entries(p.sources)) need(/^https:\/\//.test(x[1]), id + ' link ' + s);
    for (const row of p.table) { need(TEXT['t_' + row.t] && TEXT['s_' + row.s] && TEXT['n_' + row.next], id + ' row ' + row.s); for (const r of row.rules) need(p.rules[r], id + ' rule ' + r); }
    for (const it of p.checklist) { need(it.rule === null || p.rules[it.rule], id + ' item rule ' + it.rule); for (const x of it.rows) if (x[1]) need(TEXT['st_' + x[1]] && (TEXT['i_' + x[2]] || TEXT['i_' + x[2].split('_')[0]]), id + ' item text ' + x[2]); }
    for (const t of Object.keys(TRADES)) need(p.trades[t], id + ' has no entry for trade ' + t);
    const used = new Set(p.table.flatMap(r => r.rules).concat(p.checklist.map(i => i.rule)));
    for (const r of Object.keys(p.rules)) need(used.has(r) || ['need', 'fee', 'list2out', 'unlisted'].includes(r), id + ' rule never used ' + r);
  }
  report('every sentence, rule and source is in place', n - bad.length, n, bad);
}
{ // 2. The made-up shops, against answers worked out by hand
  const all = testShops(); report('test shops', all.filter(x => x.ok).length, all.length, all.filter(x => !x.ok).map(x => x.name + ' -> ' + x.wrong));
  for (const [id, p] of Object.entries(PACKS)) { const hit = new Set(all.filter(x => x.state === id).map(x => x.row)), miss = p.table.map((r, i) => i + 1).filter(i => !hit.has(i)); report('decision rows reached, ' + p.name, p.table.length - miss.length, p.table.length, miss.map(i => 'row ' + i + ' ' + p.table[i - 1].s)); }
}
{ // 3. The same shop, told in six languages, gets the same answer
  const all = testLanguages().flatMap(r => r.ok.map((ok, i) => ({ ok, name: r.id + ' ' + LANGS[i].id }))); report('situations with the same answer in every language', all.filter(x => x.ok).length, all.length, all.filter(x => !x.ok).map(x => x.name));
}
{ // 4. Sentences in each language, against the facts a person would take from them
  const all = testPhrases(), per = LANGS.map(l => l.id + ' ' + all.filter(x => x.lang === l.id && x.ok).length + '/' + all.filter(x => x.lang === l.id).length).join(', ');
  report('sentences understood (' + per + ')', all.filter(x => x.ok).length, all.length, all.filter(x => !x.ok).map(x => x.lang + ' "' + x.text + '" wrong on ' + x.miss + ' ' + JSON.stringify(x.got)));
}
{ // 5. Random facts: it always ends, and it never gives a same-day answer that the order rules out
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
  const vals = { purpose: ['new', 'new', 'renew', 'refused', 'notice'], place: ['chennai', 'corporation', 'municipality', 'town', 'village', 'dk'], shopsact: ['yes', 'no', 'dk'], samecert: ['yes', 'no', 'dk'], owner: ['own', 'firm', 'company'], area: [50, 300, 499, 500, 501, 900, 'dk'], seating: ['yes', 'no'], paper: ['rent', 'ptax', 'gst', 'none'], dues: ['yes', 'no', 'dk'], expired: ['yes', 'no', 'dk'], dlarea: ['mcd', 'ndmc', 'otheroffice', 'dk'], gstreg: ['yes', 'no', 'dk'], fssai: ['yes', 'no', 'dk'], workers: [1, 9, 10, 40], tenure: ['rent', 'own'], started: ['yes', 'no'] };
  const bad = [], seen = {}; const N = 20000;
  for (let i = 0; i < N; i++) {
    const f = { trade: pick(Object.keys(TRADES)), state: pick(['TN', 'TN', 'TN', 'DL', '--']) }; let d, steps = 0;
    while ((d = decide(f, PACKS)).ask && steps++ < 15) f[d.ask] = pick(vals[d.ask] || ['x']);
    if (d.ask) { bad.push('never ends ' + JSON.stringify(f)); continue; }
    seen[d.t + '/' + d.s] = (seen[d.t + '/' + d.s] || 0) + 1;
    const x = d.facts, same = d.t === 'sameday';
    if (same && (x.food !== 'no' || !(x.area <= 500) || x.list !== 'II' || x.owner === 'company' || x.godown === 'yes')) bad.push('same-day not allowed ' + JSON.stringify(f));
    if (d.t === 'exempt' && !(x.shopsact === 'yes' && x.samecert === 'yes')) bad.push('exempt without certificate ' + JSON.stringify(f));
    if (d.t === 'renew' && (x.dues === 'yes' || x.expired !== 'no')) bad.push('renewal not allowed ' + JSON.stringify(f));
    if (['sameday', 'ordinary'].includes(d.t) && !d.items.some(k => k.id === 'addr')) bad.push('address paper missing ' + JSON.stringify(f));
    if (!d.items.length && d.next !== 'tell') bad.push('empty checklist ' + JSON.stringify(f));
    if (JSON.stringify(decide(f, PACKS)) !== JSON.stringify(d)) bad.push('not repeatable');
  }
  report('random shops that end in an allowed answer', N - bad.length, N, bad);
  console.log('      answers seen: ' + Object.keys(seen).length);
}
{ // 6. The talk: corrections, long numbers, giving up, asking for approval
  const bad = []; let n = 0; const ok = (c, what) => { n++; if (!c) bad.push(what); };
  const go = (...steps) => { const t = createTalk(PACKS); t.start(); for (const s of steps) { if (typeof s === 'string') t.hear(s); else { const c = chipFor(t.chips(), s.tap); if (!c) throw new Error('no answer ' + s.tap + ' in ' + JSON.stringify(t.chips())); t.pick(c); } } return t; }, tap = id => ({ tap: id });
  const last = (t, back = 1) => t.log[t.log.length - back];
  let t = go('my aadhaar is 1234 5678 9012, I have a tailoring shop in Salem');
  ok(!JSON.stringify(t.log).includes('5678') && !JSON.stringify(t.record).includes('5678') && t.log.some(l => l.key === 'masked') && t.facts.trade === 'tailor', 'long number is removed and the rest is used');
  t = go('please approve my licence'); ok(t.log.some(l => l.key === 'cantdo'), 'says it cannot approve');
  t = go('blah blah', 'hmm la la'); ok(last(t).key === 'miss2' && t.chips().some(c => c.do === 'person'), 'offers a person after two misses');
  t = go('blah blah', 'hmm la la', tap('person')); ok(t.result.t === 'handover' && t.result.asked, 'hands over to a person');
  t = go('tailoring shop in Coimbatore 300 square feet', tap('no'), tap('own'), tap('rent'), 'no, it is 450 square feet'); ok(t.mode === 'confirm' && t.facts.area === 450, 'a correction at the read-back is taken');
  t = go('tailoring shop in Coimbatore 300 square feet', tap('no'), tap('own'), tap('rent'), tap('change')); ok(last(t).key === 'fix' && t.chips().length > 3, 'offers the facts to change');
  t.pick(t.chips().find(c => c.redo === 'area')); ok(t.asked === 'area', 'asks the chosen fact again'); t.hear('12 x 15'); ok(t.facts.area === 180 && t.mode === 'confirm', 'length and width are multiplied');
  t = go('tailoring shop', 'Pollachi', tap('TN'), tap('municipality')); ok(t.facts.townText === 'Pollachi' && t.asked === 'shopsact', 'a town it does not know: asks the state, then who runs it');
  t = go('tailoring shop', 'Pollachi', 'Tamil Nadu', 'municipality'); ok(t.facts.townText === 'Pollachi' && t.facts.place === 'municipality', 'the same, spoken');
  t = go('bakery in Mumbai', 'yes'); ok(t.result.t === 'nostate', 'no rule file, no guess');
  t = go('bakery in Kerala', 'yes'); ok(t.result.t === 'nostate', 'a state named, no rule file');
  t = go('tailoring shop in Coimbatore 300 square feet', tap('no'), tap('own'), tap('rent'), tap('yes'), 'actually it is in Delhi'); ok(t.asked === 'dlarea', 'moving to Delhi changes the rule file'); t.pick(chipFor(t.chips(), 'mcd')); t.hear('yes'); ok(t.result.t === 'withtax' && t.result.because, 'and the answer, with the reason');
  t = go('tailoring shop in Coimbatore 300 square feet', tap('no'), tap('own'), tap('rent'), tap('yes'), 'I sell sweets instead'); t.hear('yes'); ok(t.result.t === 'ordinary' && t.result.s === 'food', 'a new trade changes the answer');
  t = go('I have a tailoring shop in Salem', "I don't know", tap('own'), "I don't know"); ok(t.facts.shopsact === 'dk' && t.facts.area === 'dk' && t.mode === 'confirm', 'not knowing is an answer');
  for (const s of Object.keys(SCENES)) LANGS.forEach(l => { const i = LANGS.indexOf(l); const x = createTalk(PACKS); x.start(); for (const [w, id] of SCENES[s].steps) w === 'say' ? x.hear(TEXT[id][i]) : x.pick(chipFor(x.chips(), id)); x.log.forEach(e => LANGS.forEach(m => { const line = say(e, m.id); ok(line && !/[{}]|undefined/.test(line), s + ' line shows a gap in ' + m.id + ': ' + line); })); });
  report('conversation checks', n - bad.length, n, bad);
}
{ // 7. Every draft can be written, with no gaps showing
  const bad = []; let n = 0;
  for (const x of [...SHOPS_TN, ...SHOPS_DL, ...SHOPS_OTHER]) { const d = decide(x[1], PACKS), docs = draftsFor(d); n++; const html = docs.map(k => k.title + k.head + k.sub + k.to + k.body + k.foot).join(''); if (/undefined|null|NaN|\[object/.test(html) || (d.doc !== 'none' && !docs.length)) bad.push(x[0]); }
  report('drafts written without gaps', n - bad.length, n, bad);
}
console.log(fails ? fails + ' groups failed' : 'All checks passed'); process.exit(fails ? 1 : 0);
