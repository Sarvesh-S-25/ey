// The conversation. It asks only what the rule file still needs, reads every fact back, and decides after a clear yes.
// Every line is stored as a key and its values, never as finished text, so the whole talk can be shown in any language.
if (typeof require !== 'undefined') { Object.assign(globalThis, require('./words.js'), require('./text.js'), require('./engine.js'), require('./understand.js')); }

// Fact -> how it is said back. "order" is also the order of the read-back.
const FACT_ORDER = ['trade', 'town', 'purpose', 'expired', 'area', 'seating', 'shopsact', 'samecert', 'owner', 'paper', 'dues', 'dlarea', 'gstreg', 'fssai'];
const CHIPS = {
  trade: COMMON_TRADES.map(t => ({ fact: ['trade', t], trade: t })),
  town: ['chennai', 'coimbatore', 'delhi', 'mumbai', 'kolkata', 'hyderabad'].map(t => ({ fact: ['town', t], town: t })),
  state: [{ fact: ['state', 'TN'], key: 'c_tn' }, { fact: ['state', 'DL'], key: 'c_dl' }, { fact: ['state', '--'], key: 'c_elsewhere' }],
  place: ['corporation', 'municipality', 'town', 'village', 'dk'].map(v => ({ fact: ['place', v], key: 'c_' + v })),
  owner: ['own', 'firm', 'company'].map(v => ({ fact: ['owner', v], key: 'c_' + v })),
  area: [{ fact: ['area', 'dk'], key: 'c_dk' }],
  dlarea: ['mcd', 'ndmc', 'otheroffice', 'dk'].map(v => ({ fact: ['dlarea', v], key: 'c_' + v })),
  seating: ['yes', 'no'].map(v => ({ fact: ['seating', v], key: 'c_' + v }))
};
for (const f of ['shopsact', 'samecert', 'dues', 'expired', 'gstreg', 'fssai']) CHIPS[f] = ['yes', 'no', 'dk'].map(v => ({ fact: [f, v], key: 'c_' + v }));
const QUESTION = { trade: 'q_trade', town: 'q_place', state: 'q_state', place: 'q_kind', shopsact: 'q_shopsact', samecert: 'q_samecert', owner: 'q_owner', area: 'q_area',
  seating: 'q_seating', paper: 'q_paper', dues: 'q_dues', expired: 'q_expired', dlarea: 'q_dlarea', gstreg: 'q_gstreg', fssai: 'q_fssai' };
const PAPER_KINDS = ['rent', 'ptax', 'gst'];

function paperOf(has = {}) {
  const held = PAPER_KINDS.find(p => has[p] === 'yes');
  return held || (PAPER_KINDS.every(p => has[p] === 'no') ? 'none' : undefined);
}
const comma = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',').replace(/(\d{1,2}),(\d{3}),(\d{3})$/, '$1$2,$3');

// One fact as a short phrase in one language
function phrase(name, facts, lang) {
  const i = LANGS.findIndex(l => l.id === lang), v = facts[name];
  if (name === 'trade') return TRADES[v] ? TRADES[v].names[i] : '';
  if (name === 'town') return TOWNS[v] ? TOWNS[v][TOWN_COL[lang]] : (facts.townText || (facts.state === '--' ? TEXT.c_elsewhere[i] : facts.state === 'TN' ? TEXT.c_tn[i] : ''));
  if (name === 'area') return v === 'dk' ? TEXT.v_area_dk[i] : TEXT.v_area[i].replace('{n}', comma(v));
  const line = TEXT['v_' + name + '_' + v];
  return line ? line[i] : '';
}
const knownFacts = f => FACT_ORDER.filter(k => k === 'town' ? f.state : k === 'expired' || k === 'dues' ? f[k] !== undefined && f.purpose === 'renew' : k === 'samecert' ? f[k] !== undefined && f.shopsact === 'yes' : k === 'gstreg' || k === 'fssai' ? f[k] !== undefined && f.dlarea === 'ndmc' : f[k] !== undefined);
const listFacts = (names, facts, lang) => names.map(n => phrase(n, facts, lang)).filter(Boolean).join(', ');

// A log line in one language
function say(entry, lang) {
  if (entry.text !== undefined) return entry.text;
  const i = LANGS.findIndex(l => l.id === lang);
  if (entry.chip && entry.chip.redo) return phrase(entry.chip.redo, entry.chip.facts, lang);
  if (entry.chip) return entry.chip.trade ? TRADES[entry.chip.trade].names[i] : entry.chip.town ? TOWNS[entry.chip.town][TOWN_COL[lang]] : TEXT[entry.chip.key][i];
  let s = TEXT[entry.key][i];
  if (entry.names) s = s.replace('{facts}', listFacts(entry.names, entry.facts, lang)).replace('{fact}', listFacts(entry.names, entry.facts, lang));
  return s;
}

function createTalk(packs) {
  const t = { facts: { purpose: 'new' }, log: [], asked: null, mode: 'ask', misses: 0, result: null, before: null, changed: [], record: [] };
  const app = (key, extra) => t.log.push({ who: 'app', key, ...extra });
  const note = (what, detail) => t.record.push({ step: t.record.length + 1, what, ...detail });

  function apply(changes, how) {
    const names = [];
    for (const [k, v] of Object.entries(changes)) {
      if (k === 'has') { t.facts.has = { ...t.facts.has, ...v }; const p = paperOf(t.facts.has); if (p !== t.facts.paper) { t.facts.paper = p; if (p) names.push('paper'); } continue; }
      if (JSON.stringify(t.facts[k]) === JSON.stringify(v)) continue;
      t.facts[k] = v; names.push(k);
      if (k === 'town' || k === 'state') { t.facts.townText = undefined; if (!changes.place) delete t.facts.place; if (k === 'state' && !changes.town) delete t.facts.town; }
      if (k === 'town' && !changes.state) { t.facts.state = TOWNS[v][0]; if (TOWNS[v][0] === 'TN') t.facts.place = TOWNS[v][1]; }
      if (k === 'trade') delete t.facts.seating;
    }
    for (const n of names) note('fact', { fact: n, value: t.facts[n], how });
    return names;
  }

  function ask(name) {
    t.asked = name; t.mode = 'ask';
    app(QUESTION[name]);
    note('question', { about: name });
  }

  // Works out what comes next: a question, a read-back, or the answer
  function next() {
    const d = decide(t.facts, packs);
    if (d.ask) return ask(d.ask);
    t.asked = null; t.mode = 'confirm';
    const names = t.before && t.changed.length ? FACT_ORDER.filter(n => t.changed.includes(n)) : knownFacts(t.facts);
    app('readback', { names: names.length ? names : knownFacts(t.facts), facts: { ...t.facts } });
    note('read back', { facts: names });
  }

  function answer() {
    const d = decide(t.facts, packs);
    if (d.ask) return ask(d.ask);
    const old = t.before;
    t.result = d; t.mode = 'done'; t.asked = null; t.misses = 0;
    note('decision', { route: d.t, reason: d.s, row: d.n });
    app('t_' + d.t, { head: true }); app('s_' + d.s);
    if (old && (old.t !== d.t || old.s !== d.s)) { const names = FACT_ORDER.filter(n => t.changed.includes(n)); if (names.length) { app('because', { names, facts: { ...t.facts } }); d.because = { names, facts: { ...t.facts }, was: old }; } }
    app('ready', { pack: true });
    t.before = d; t.changed = [];
  }

  function handToPerson() {
    t.result = { t: 'handover', s: 'asked', doc: 'note', next: 'person', rules: [], pack: packs[t.facts.state] || null, facts: { ...t.facts }, trace: [], items: [{ id: 'ask', status: 'applies', text: 'askoffice', rule: null }], asked: true };
    t.mode = 'done'; t.asked = null; t.before = t.result; t.changed = [];
    note('decision', { route: 'handover', reason: 'asked' });
    app('t_handover', { head: true }); app('s_asked'); app('ready', { pack: true });
  }

  function take(changes, how) {
    const names = apply(changes, how);
    t.misses = 0;
    if (t.before) t.changed.push(...names.filter(n => !t.changed.includes(n)));
    next();
  }

  function miss() {
    t.misses++;
    app(t.misses > 1 ? 'miss2' : 'miss1');
    note('not understood', { times: t.misses });
  }

  const redo = () => { if (t.mode === 'ask' && t.asked) app(QUESTION[t.asked]); };

  return Object.assign(t, {
    start() { app('hello'); t.asked = 'trade'; },
    hear(raw, how = 'said', key) {
      const { text, masked } = maskNumbers(raw.trim());
      if (!text) return;
      t.log.push(key ? { who: 'owner', key } : { who: 'owner', text });
      note('heard', { text, how });
      if (masked) { app('masked'); if (!text.replace(/[•\s]/g, '')) return redo(); }
      const { intent, facts, yn } = understand(text, t.mode === 'confirm' ? 'confirm' : t.asked);
      if (intent === 'person') return handToPerson();
      if (intent === 'submit') { app('cantdo'); return redo(); }
      const something = Object.keys(facts).some(k => !(['started', 'tenure', 'workers'].includes(k)) && !(k === 'gstreg' && facts.has));
      if (t.mode === 'confirm' && !something) {
        if (yn === 'yes') return answer();
        if (yn === 'no') { t.mode = 'fix'; app('fix'); return; }
        return miss();
      }
      if (t.asked === 'town' && !facts.town && !facts.state && !something) {
        const words = text.replace(/^(it'?s |it is |my shop is |the shop is )?(in |at |near )?/i, '').replace(/[.।!]+$/, '');
        if (yn || words.split(/\s+/).length > 4) return miss();
        t.facts.townText = words; note('fact', { fact: 'town', value: words, how });
        return ask('state');
      }
      if (t.asked === 'area' && facts.area === undefined && !something) return miss();
      if (!Object.keys(facts).length) return miss();
      if (!something) { apply(facts, how); return miss(); }
      const keep = t.asked === 'state' && facts.state ? t.facts.townText : undefined;
      const names = apply(facts, how);
      if (keep) t.facts.townText = keep;
      if (t.before) t.changed.push(...names.filter(n => !t.changed.includes(n)));
      t.misses = 0;
      next();
    },
    pick(chip) {
      t.log.push({ who: 'owner', chip });
      note('picked', { text: say({ chip }, 'en') });
      if (chip.do === 'yes') return answer();
      if (chip.do === 'change') { t.mode = 'fix'; app('fix'); return; }
      if (chip.do === 'person') return handToPerson();
      if (chip.redo) { const f = chip.redo; if (f === 'town') { delete t.facts.town; delete t.facts.state; delete t.facts.place; } else if (f === 'paper') { delete t.facts.paper; delete t.facts.has; } else delete t.facts[f]; if (t.before) t.changed.push(f); return ask(f); }
      if (chip.paper) return take({ has: chip.paper === 'none' ? { rent: 'no', ptax: 'no', gst: 'no' } : { [chip.paper]: 'yes' } }, 'picked');
      const [name, value] = chip.fact;
      if (name === 'state') { const keep = t.facts.townText; apply({ state: value }, 'picked'); t.facts.townText = keep; t.misses = 0; if (t.before) t.changed.push('town'); return next(); }
      take({ [name]: value }, 'picked');
    },
    // The answers that can be tapped right now
    chips() {
      if (t.mode === 'confirm') return [{ do: 'yes', key: 'c_right' }, { do: 'change', key: 'c_change' }];
      if (t.mode === 'fix') return knownFacts(t.facts).filter(n => n !== 'purpose').map(n => ({ redo: n, fact: [n, t.facts[n]], facts: { ...t.facts } }));
      if (t.mode === 'done') return [];
      const person = t.misses > 1 ? [{ do: 'person', key: 'person' }] : [];
      if (t.asked === 'paper') { const has = t.facts.has || {}; return [...PAPER_KINDS.filter(p => has[p] !== 'no').map(p => ({ paper: p, key: 'c_' + p })), { paper: 'none', key: 'c_none' }, ...person]; }
      return [...(CHIPS[t.asked] || []), ...person];
    }
  });
}
if (typeof module !== 'undefined') module.exports = { createTalk, say, phrase, knownFacts, listFacts, FACT_ORDER, comma };
