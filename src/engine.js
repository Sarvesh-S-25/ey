// Reads a rule file from the top. Gives back either the next fact to ask for, or a decision with its reasons.
// There is no AI in this file. The same facts always give the same answer, whatever language they came in.
if (typeof require !== 'undefined') { Object.assign(globalThis, require('./words.js')); }

// Adds what follows from the facts: the official list, whether food is sold, whether a fee range is known
function derive(pack, facts) {
  const f = { ...pack.defaults, ...facts };
  const trade = TRADES[f.trade];
  if (trade) { f.food = trade.food; f.goods = trade.goods ? 'yes' : 'no'; }
  if (f.trade === 'godown') f.godown = 'yes';
  let entry = pack.trades[f.trade];
  if (entry && entry.ask) entry = f[entry.ask] === undefined ? null : entry[f[entry.ask] === 'yes' ? 'yes' : 'no'];
  if (entry) { f.list = entry[0]; f.listNo = entry[1]; }
  const range = pack.fees[f.list] && pack.fees[f.list][f.place];
  f.feeKnown = range ? 'yes' : 'no';
  if (range) f.feeRange = range;
  return f;
}

// true, false, or undefined when the fact is not known yet. "Don't know" is an answer, and it never passes a size test.
function check(pack, f, [name, op, value]) {
  const have = f[name];
  if (op === 'known') return have !== undefined && have !== 'dk';
  if (have === undefined) return undefined;
  if (op === '=') return have === value;
  if (op === 'in') return value.includes(have);
  if (typeof have !== 'number') return false;
  const limit = pack.limits[value];
  return op === '>' ? have > limit : op === '<=' ? have <= limit : have >= limit;
}

// Which question brings in a missing fact
function questionFor(pack, f, name) {
  if (name !== 'list' && name !== 'food' && name !== 'goods') return name;
  const entry = pack.trades[f.trade];
  return f.trade && entry && entry.ask ? entry.ask : 'trade';
}

function checklist(pack, row, f) {
  const items = [];
  for (const item of pack.checklist) {
    if (!item.on.includes(row.t)) continue;
    const hit = item.rows.find(([when]) => when.every(c => check(pack, f, c) === true));
    if (hit && hit[1]) items.push({ id: item.id, status: hit[1], text: hit[2], rule: item.rule });
  }
  return items;
}

const NO_FILE = { t: 'nostate', s: 'nostate', doc: 'letter', next: 'ask', rules: [], items: [{ id: 'ask', status: 'applies', text: 'askoffice', rule: null }], trace: [] };

function decide(facts, packs) {
  if (!facts.trade) return { ask: 'trade' };
  if (!facts.state) return { ask: 'town' };
  const pack = packs[facts.state];
  if (!pack) return { ...NO_FILE, pack: null, facts: { ...facts } };
  const f = derive(pack, facts), trace = [];
  for (const [n, row] of pack.table.entries()) {
    const results = row.when.map(c => check(pack, f, c));
    const no = results.indexOf(false);
    if (no >= 0) { trace.push({ n: n + 1, when: row.when[no], have: f[row.when[no][0]], passed: false }); continue; }
    const missing = results.indexOf(undefined);
    if (missing >= 0) return { ask: questionFor(pack, f, row.when[missing][0]), trace };
    const later = pack.askAfter.find(([name, on]) => on.includes(row.t) && f[name] === undefined);
    if (later) return { ask: later[0], trace };
    trace.push({ n: n + 1, when: row.when, passed: true });
    f.doc = row.doc;
    return { ...row, n: n + 1, pack, facts: f, trace, items: checklist(pack, row, f) };
  }
  throw new Error('No row fits these facts: ' + JSON.stringify(facts));
}

if (typeof module !== 'undefined') module.exports = { decide, derive, check };
