// Draws the page from the conversation. All state lives in "talk" and "ui"; nothing is stored or sent by this page.
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const ui = { lang: LANGS.some(l => l.id === params.get('lang')) ? params.get('lang') : 'en', view: 'pack', tab: 'talk', captions: true, aloud: false, shown: {}, playing: 0, chosen: params.has('lang') };
let talk = createTalk(PACKS); talk.start();
const li = () => LANGS.findIndex(l => l.id === ui.lang), T = key => TEXT[key][li()], isEn = () => ui.lang === 'en';
const captioned = () => ui.captions && !isEn();
const cap = (en, here) => captioned() && en && en !== here ? '<span class="cap" lang="en">' + safe(en) + '</span>' : '';
const both = key => safe(T(key)) + cap(TEXT[key][0], T(key));
const ICON = {
  applies: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm5 7.6-6 6.6a1.2 1.2 0 0 1-1.7 0L6.7 13.500a1.200 1.200 0 0 1 1.700-1.700l1.700 1.700 5.200-5.600A1.200 1.200 0 0 1 17 9.600Z"/>',
  depends: '<path d="M12 1.500 22.500 12 12 22.500 1.500 12 12 1.500Zm-1.300 5v6.500h2.600V6.500h-2.600Zm0 8.500v2.600h2.600V15h-2.600Z"/>',
  notneeded: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM7 10.700h10v2.600H7v-2.600Z"/>',
  unresolved: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.300 13.300h2.500v2.500h-2.500v-2.500Zm1.400-9.500c2.300 0 3.900 1.300 3.900 3.300 0 1.500-.8 2.300-1.700 3-.8.600-1.100.9-1.100 1.700v.300h-2.400v-.5c0-1.700.8-2.400 1.700-3.100.7-.5 1-.8 1-1.400 0-.7-.6-1.100-1.500-1.100-1 0-1.700.6-1.800 1.600H7.900c.1-2.300 1.800-3.800 4.200-3.800Z"/>',
  notmet: '<path d="M7.500 2h9L22 7.500v9L16.500 22h-9L2 16.500v-9L7.500 2Zm1.700 5.500L7.500 9.200l2.800 2.800-2.800 2.800 1.700 1.700 2.800-2.800 2.800 2.800 1.700-1.700-2.800-2.800 2.800-2.800-1.700-1.700-2.800 2.800-2.800-2.800Z"/>'
};
const icon = s => '<svg viewBox="0 0 24 24" class="s-' + s + '" fill="currentColor" aria-hidden="true">' + ICON[s] + '</svg>';
const STATUS_ORDER = ['notmet', 'applies', 'depends', 'unresolved', 'notneeded'];

function drawTop() {
  document.title = 'OpenShutter: ' + T('cover');
  document.documentElement.lang = ui.lang;
  $('langs').innerHTML = LANGS.map(l => '<button type="button" lang="' + l.id + '" data-lang="' + l.id + '" aria-pressed="' + (l.id === ui.lang) + '">' + l.name + '</button>').join('');
  const now = $('langs').querySelector('[aria-pressed="true"]'); $('langs').scrollLeft = now.offsetLeft - ($('langs').clientWidth - now.offsetWidth) / 2;
  $('caps').checked = ui.captions; $('capsbox').hidden = isEn(); $('capsbox').style.display = isEn() ? 'none' : '';
}

// The signboard is painted as the facts arrive
function drawBoard() {
  const f = talk.facts, name = f.trade ? phrase('trade', f, ui.lang) : '', town = f.state ? phrase('town', f, ui.lang) : (f.townText || '');
  const size = f.area ? phrase('area', f, ui.lang) : '', fresh = (k, v) => { const is = v && ui.shown[k] !== v; ui.shown[k] = v; return is ? ' painted' : ''; };
  $('board').innerHTML = '<div class="name' + (name ? '' : ' empty') + fresh('name', name) + '">' + safe(name || T('b_shop')) + (captioned() && name ? '<span class="small" lang="en" style="text-shadow:none;font-family:var(--text);font-weight:400">' + safe(phrase('trade', f, 'en')) + '</span>' : '') + '</div>' +
    '<div class="where' + fresh('where', town + size) + '">' + safe([town, size].filter(Boolean).join(', ')) + (captioned() && (town || size) ? '<span class="small" lang="en">' + safe([f.state ? phrase('town', f, 'en') : '', f.area ? phrase('area', f, 'en') : ''].filter(Boolean).join(', ')) + '</span>' : '') + '</div>';
}

function drawLog() {
  const log = talk.log; let from = log.length; while (from > 0 && log[from - 1].who === 'app') from--;
  const opening = log.length === 1 ? '<div class="ask' + (ui.chosen ? ' chosen' : '') + '" role="group" aria-label="Choose your language">' + LANGS.map((l, i) => '<button type="button" lang="' + l.id + '" data-lang="' + l.id + '" aria-pressed="' + (l.id === ui.lang) + '">' + safe(TEXT.cover[i]) + '</button>').join('') + '</div>' : '';
  $('log').innerHTML = opening + '<p class="line app quiet">' + both('private') + '</p>' + log.map((e, i) => {
    const here = say(e, ui.lang), en = e.text === undefined ? say(e, 'en') : '';
    return '<p class="line ' + e.who + (i >= from ? ' now' : '') + (e.head ? ' head' : '') + '">' + safe(here) + cap(en, here) + '</p>' + (e.pack && i === log.length - 1 ? '<button type="button" class="toPack" data-act="topack">' + safe(T('p_pack')) + '</button>' : '');
  }).join('');
}

function drawCounter() {
  const chips = talk.chips(); $('chips').classList.toggle('many', chips.length > 5);
  $('chips').innerHTML = chips.map((c, i) => { const here = say({ chip: c }, ui.lang); return '<button type="button" data-chip="' + i + '">' + safe(here) + cap(say({ chip: c }, 'en'), here) + '</button>'; }).join('');
  $('miclabel').textContent = T(rec ? 'listening' : 'tap'); $('mic').setAttribute('aria-label', T(rec ? 'listening' : 'tap'));
  $('field').placeholder = T('type'); $('field').setAttribute('aria-label', T('type')); $('field').lang = ui.lang; $('send').textContent = T('p_send');
  $('aloudlabel').textContent = T('p_aloud'); $('aloud').setAttribute('aria-pressed', ui.aloud); $('person').textContent = T('person'); $('fresh').textContent = T('fresh');
  $('tabs').innerHTML = ['talk', 'pack'].map(t => '<button type="button" role="tab" data-tab="' + t + '" aria-selected="' + (ui.tab === t) + '">' + safe(T('p_' + t)) + '</button>').join('');
  $('bays').dataset.tab = ui.tab;
}

function ruleLine(d, id) {
  const r = id && d.pack && d.pack.rules[id]; if (!r) return '';
  const src = d.pack.sources[r[1]];
  return '<span class="rule" lang="en"><a href="' + src[1] + '" target="_blank" rel="noopener" title="' + safe(src[0]) + '">' + safe(r[0]) + '</a>' + (r[2] ? ', page ' + r[2] : '') + '</span>';
}
function itemText(d, item, lang) {
  const i = LANGS.findIndex(l => l.id === lang); let s = TEXT['i_' + item.text][i];
  if (item.text === 'fee') s = s.replace('{lo}', rupees(d.facts.feeRange[0])).replace('{hi}', rupees(d.facts.feeRange[1]));
  if (item.text === 'addr_have') s = s.replace('{paper}', TEXT['c_' + d.facts.paper][i]);
  return s;
}

function drawPack() {
  const d = talk.result, open = !!d && talk.mode === 'done';
  document.querySelector('.window').classList.toggle('open', open);
  $('wait').innerHTML = both('p_wait');
  if (!d) { $('pack').innerHTML = ''; return; }
  const V = ui.view === 'draft' ? viewDraft : ui.view === 'why' ? viewWhy : viewPack;
  $('pack').innerHTML = V(d);
}

function viewPack(d) {
  const groups = STATUS_ORDER.map(s => [s, d.items.filter(i => i.status === s)]).filter(g => g[1].length), docs = draftsFor(d);
  const because = d.because ? { key: 'because', names: d.because.names, facts: d.because.facts } : null;
  return '<h2>' + safe(T('t_' + d.t)) + '</h2>' + cap(TEXT['t_' + d.t][0], T('t_' + d.t)) + '<p class="what">' + both('s_' + d.s) + '</p>' +
    (because ? '<p class="changed">' + safe(say(because, ui.lang)) + cap(say(because, 'en'), say(because, ui.lang)) + '</p>' : '') +
    '<p class="next"><b>' + safe(T('p_next')) + ':</b> ' + both('n_' + d.next) + '</p>' +
    '<div class="acts">' + (docs.length ? '<button type="button" data-act="draft">' + safe(T('p_open')) + '</button>' : '') + '<button type="button" class="plain" data-act="why">' + safe(T('p_why')) + '</button></div>' +
    (groups.length ? '<h3>' + both('p_list') + '</h3>' : '') + groups.map(([s, items]) => '<h3 class="status s-' + s + '">' + safe(T('st_' + s)) + (captioned() ? ' <span class="cap" style="display:inline;font-weight:400" lang="en">' + TEXT['st_' + s][0] + '</span>' : '') + '</h3><ul class="group">' +
      items.map(i => { const here = itemText(d, i, ui.lang); return '<li>' + icon(s) + '<div>' + safe(here) + cap(itemText(d, i, 'en'), here) + ruleLine(d, i.rule) + '</div></li>'; }).join('') + '</ul>').join('') +
    '<p class="fine">' + both('p_draft') + '</p>' + (d.pack ? '<p class="fine" lang="en">Rule file: ' + safe(d.pack.name) + ', checked ' + d.pack.checked + '. ' + safe(d.pack.basis) + '.</p>' : '');
}

function viewDraft(d) {
  return '<div class="acts noprint" style="margin-top:0"><button type="button" class="plain" data-act="pack">' + safe(T('p_back')) + '</button><button type="button" data-act="print">' + safe(T('p_print')) + '</button></div>' +
    draftsFor(d).map(k => '<article class="sheet" lang="en"><h3>' + safe(k.title) + '</h3><p>' + safe(k.head) + (k.sub ? '<br>' + safe(k.sub) : '') + '</p><p>To: ' + safe(k.to) + '</p>' + k.body + '<p class="foot">' + safe(k.foot) + '</p></article>').join('');
}

// The record of the decision, in plain English: one question per row of the rule file
const NAMES = { ...FACT_NAME, state: 'State' };
const HOW = { said: 'said', spoken: 'spoken', typed: 'typed', picked: 'tapped' };
const ROW_QUESTION = {
  'purpose=refused': 'Was a licence refused?', 'purpose=notice': 'Has a notice come?', 'purpose=renew': 'Is it a renewal?', 'purpose:refused,notice': 'Was a licence refused, or has a notice come?',
  'place=village': 'Is the shop in a village?', 'place=dk': 'Is the local body unknown?', 'list=street': 'Does the owner sell on the street?', 'list=otherlaw': 'Is the trade licensed under another law?',
  'list=unknown': 'Is it a trade the app does not know?', 'list=conflict': 'Do two rules disagree about this trade?', 'list=none': 'Is the trade on none of the lists?', 'list=III': 'Is it an eating house, lodge or hall?', 'list=I': 'Does it make goods?',
  'list=general': 'Is it a plain shop or service?', 'list=food': 'Does it sell food?', 'list=other': 'Is it another kind of place?', 'shopsact=yes': 'Is the shop registered under the Shops Act?', 'samecert=yes': 'Is the certificate for this same place and trade?',
  'expired=no': 'Is the old licence still valid?', 'expired=dk': 'Is the date on the old licence unknown?', 'dues=yes': 'Is any tax or fee due?', 'owner=company': 'Is it run by a registered company?', 'godown=yes': 'Is it a godown?', 'food=yes': 'Does it sell food?', 'food=maybe': 'Is it unclear if it sells food?',
  'area=dk': 'Is the size unknown?', 'area>sameDayArea': 'Is it larger than 500 square feet?', 'area<=sameDayArea': 'Is it 500 square feet or less?', 'dlarea=dk': 'Is the tax office unknown?', 'dlarea=ndmc': 'Is the shop under the NDMC?', 'dlarea=otheroffice': 'Does another office take the property tax?',
  'trade:vendor,other': 'Is it a street stall or an unknown trade?', 'fssai=yes': 'Is there an FSSAI registration?', 'gstreg=yes': 'Is there a GST registration?'
};
const rowKey = ([name, op, value]) => op === 'in' ? name + ':' + value.join(',') : name + op + value;
const rowQuestion = c => ROW_QUESTION[rowKey(c)] || rowKey(c);

function viewWhy(d) {
  const f = d.facts, how = {}; for (const r of talk.record) if (r.what === 'fact') how[r.fact] = r.how;
  const facts = knownFacts(f).map(n => '<tr><th scope="row">' + NAMES[n] + '</th><td>' + safe(capital(phrase(n, f, 'en'))) + '</td><td>' + (HOW[how[n] || (n === 'town' && how.state)] || 'assumed, then confirmed') + '</td></tr>').join('');
  // Rows that stop at the same question are shown as one line
  const rows = [];
  for (const s of d.trace) { const q = s.passed ? s.when.map(rowQuestion).join(' ') : rowQuestion(s.when), last = rows[rows.length - 1]; if (last && last.q === q && !s.passed) last.to = s.n; else rows.push({ from: s.n, to: s.n, q, passed: s.passed }); }
  const steps = rows.map(r => '<li' + (r.passed ? ' class="hit"' : '') + '><span>' + (r.from === r.to ? r.from : r.from + ' to ' + r.to) + '. ' + r.q + '</span><span>' + (r.passed ? 'Yes' : 'No') + '</span></li>').join('');
  const used = d.pack ? [...new Set([...d.rules, ...d.items.map(i => i.rule).filter(Boolean)])].map(id => '<li><span>' + safe(d.pack.rules[id][3]) + '<br>' + ruleLine(d, id) + '</span></li>').join('') : '';
  return '<div class="acts noprint" style="margin-top:0"><button type="button" class="plain" data-act="pack">' + safe(T('p_back')) + '</button><button type="button" class="plain" data-act="save">Save this record</button></div><div lang="en">' +
    '<h2 style="margin-top:18px">How this was decided</h2><p>No AI took part in this step. The app read the rule file from the top and stopped at the first row that fits. The same facts give the same answer in every language.</p>' +
    '<h3>Facts</h3><table class="form"><tbody>' + facts + '</tbody></table>' +
    (d.trace.length ? '<h3>Rows of the rule file</h3><ul class="steps">' + steps + '</ul><p><b>Answer: ' + TEXT['t_' + d.t][0] + '.</b> ' + TEXT['s_' + d.s][0] + '</p>' : '<h3>Rows of the rule file</h3><p>' + (d.asked ? 'The owner asked for a person, so the app stopped and passed on the facts.' : 'There is no checked rule file for this place, so the app gives no answer.') + '</p>') +
    (used ? '<h3>Rules used</h3><ul class="steps">' + used + '</ul>' : '') + (d.pack ? '<p class="fine">Rule file: ' + safe(d.pack.name) + ', checked ' + d.pack.checked + '. ' + safe(d.pack.basis) + '.</p>' : '') + '</div>';
}

function saveRecord() {
  const d = talk.result, record = { tool: 'OpenShutter demo', answer: d.t, reason: d.s, ruleFile: d.pack ? d.pack.name + ', checked ' + d.pack.checked : 'none', facts: d.facts, checklist: d.items, rules: d.rules, steps: talk.record };
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' })); a.download = 'openshutter-record.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const toEnd = () => { $('log').scrollTop = $('log').scrollHeight; };
function draw() { drawTop(); drawBoard(); drawLog(); drawCounter(); drawPack(); toEnd(); }
window.addEventListener('resize', toEnd);

// Speaking and listening use what the browser has. Both are optional.
const Listener = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, voices = [];
const loadVoices = () => { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; };
if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
const notice = key => { $('notice').textContent = key ? T(key) : ''; };
function speak(from) {
  if (!ui.aloud || !window.speechSynthesis) return;
  const voice = voices.find(v => v.lang.toLowerCase().startsWith(ui.lang)); if (!voice) return notice('p_novoice');
  speechSynthesis.cancel();
  talk.log.slice(from).filter(e => e.who === 'app').forEach(e => { const u = new SpeechSynthesisUtterance(say(e, ui.lang)); u.voice = voice; u.lang = voice.lang; u.rate = .95; speechSynthesis.speak(u); });
}
function listen() {
  if (!Listener) return notice('p_nomic');
  if (rec) { rec.stop(); return; }
  notice(''); if (window.speechSynthesis) speechSynthesis.cancel();
  rec = new Listener(); rec.lang = LANGS[li()].speech; rec.interimResults = true;
  let said = '';
  rec.onresult = e => { said = [...e.results].map(r => r[0].transcript).join(' '); $('field').value = said; };
  rec.onerror = e => { if (e.error !== 'no-speech' && e.error !== 'aborted') notice('p_nomic'); };
  rec.onend = () => { rec = null; $('mic').classList.remove('on'); $('field').value = ''; if (!ui.aloud) { ui.aloud = true; } if (said.trim()) step(() => talk.hear(said, 'spoken')); else drawCounter(); };
  try { rec.start(); $('mic').classList.add('on'); drawCounter(); } catch (err) { rec = null; notice('p_nomic'); }
}

// Runs one step of the talk, then draws and speaks what is new
function step(action) {
  const from = talk.log.length, had = talk.result; action();
  if (talk.result !== had) ui.view = 'pack';
  draw(); speak(from);
}
function restart() { ui.playing++; talk = createTalk(PACKS); talk.start(); ui.view = 'pack'; ui.tab = 'talk'; ui.shown = {}; notice(''); if (window.speechSynthesis) speechSynthesis.cancel(); draw(); }

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function play(id, slow) {
  restart(); const run = ui.playing;
  for (const [what, key] of SCENES[id].steps) {
    if (slow) { await sleep(1100); if (ui.playing !== run) return; }
    step(() => what === 'say' ? talk.hear(T(key), 'said', key) : talk.pick(chipFor(talk.chips(), key)));
  }
}

function showScenes() {
  $('scenes').innerHTML = '<div class="panel"><button type="button" class="close" data-close>Close</button><h2 id="scenestitle">Try a situation</h2><p>Each one plays in the language you have chosen. All owners are made up.</p><label class="caps inpanel"><input type="checkbox" id="caps2"' + (ui.captions ? ' checked' : '') + '> Show English captions under other languages</label>' +
    Object.entries(SCENES).map(([id, s]) => '<button type="button" class="scene" data-scene="' + id + '"><b>' + s.name + '</b><span>' + s.shows + '</span></button>').join('') + '</div>';
  $('scenes').showModal();
}
function showTests() {
  const shops = testShops(), langs = testLanguages(), said = testPhrases(), good = a => a.filter(x => x.ok).length;
  const right = langs.flatMap(l => l.ok), mark = ok => ok ? '<span class="good">Right</span>' : '<span class="badly">Wrong</span>';
  $('tests').innerHTML = '<div class="panel"><button type="button" class="close" data-close>Close</button><h2 id="teststitle">Run the checks</h2><p>These checks have just run in your browser. The expected answers were worked out by hand from the rules, using made-up shops.</p>' +
    '<p class="score">' + good(shops) + ' of ' + shops.length + ' test shops get the right answer</p><table class="results"><thead><tr><th>Test shop</th><th>Expected answer</th><th>Result</th></tr></thead><tbody>' + shops.map(s => '<tr><td>' + safe(s.name) + '</td><td>' + safe(s.expected) + '</td><td>' + mark(s.ok) + (s.wrong ? ' ' + safe(s.wrong) : '') + '</td></tr>').join('') + '</tbody></table>' +
    '<p class="score">' + right.filter(Boolean).length + ' of ' + right.length + ' times, the answer is the same in every language</p><table class="results"><thead><tr><th>Situation</th>' + LANGS.map(l => '<th lang="' + l.id + '">' + l.name + '</th>').join('') + '</tr></thead><tbody>' + langs.map(l => '<tr><td>' + safe(l.name) + '</td>' + l.ok.map(ok => '<td>' + (ok ? '<span class="good">Same</span>' : '<span class="badly">Different</span>') + '</td>').join('') + '</tr>').join('') + '</tbody></table>' +
    '<p class="score">' + good(said) + ' of ' + said.length + ' everyday sentences are understood</p><p>' + LANGS.map(l => safe(l.name) + ' ' + good(said.filter(x => x.lang === l.id)) + '/' + said.filter(x => x.lang === l.id).length).join(', ') + '. We wrote these sentences ourselves, so they show that the word lists work, not how well the app copes with real speech.</p></div>';
  $('tests').showModal();
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const { lang, chip, act, tab, scene } = b.dataset;
  if (lang) { ui.lang = lang; ui.chosen = true; ui.shown = {}; notice(''); const inTalk = !!b.closest('.ask'); draw(); document.querySelector((inTalk ? '.ask ' : '.langs ') + '[data-lang="' + lang + '"]').focus({ preventScroll: true }); }
  else if (chip !== undefined) { const c = talk.chips()[chip]; ui.playing++; step(() => talk.pick(c)); const first = $('chips').querySelector('button'); (first || $('mic')).focus({ preventScroll: true }); }
  else if (tab) { ui.tab = tab; drawCounter(); if (tab === 'talk') toEnd(); }
  else if (scene) { $('scenes').close(); play(scene, !matchMedia('(prefers-reduced-motion: reduce)').matches); }
  else if (act === 'topack') { ui.tab = 'pack'; ui.view = 'pack'; draw(); }
  else if (act === 'print') window.print();
  else if (act === 'save') saveRecord();
  else if (act) { ui.view = act; drawPack(); $('pack').scrollTop = 0; $('pack').focus({ preventScroll: true }); }
  else if ('close' in b.dataset) b.closest('dialog').close();
});
$('say').addEventListener('submit', e => { e.preventDefault(); const v = $('field').value; if (!v.trim()) return; $('field').value = ''; ui.playing++; step(() => talk.hear(v, 'typed')); $('field').focus(); });
$('mic').addEventListener('click', listen);
$('person').addEventListener('click', () => { ui.playing++; step(() => talk.pick({ do: 'person', key: 'person' })); });
$('fresh').addEventListener('click', restart);
$('aloud').addEventListener('click', () => { ui.aloud = !ui.aloud; if (ui.aloud) speak(Math.max(0, talk.log.length - 1)); else if (window.speechSynthesis) speechSynthesis.cancel(); drawCounter(); });
document.addEventListener('change', e => { if (e.target.id === 'caps' || e.target.id === 'caps2') { ui.captions = e.target.checked; draw(); } });
$('openscenes').addEventListener('click', showScenes);
$('opentests').addEventListener('click', showTests);
for (const id of ['scenes', 'tests']) $(id).addEventListener('click', e => { if (e.target === $(id)) $(id).close(); });

// Links such as ?lang=ta&scene=bigger&view=draft open a finished situation at once
if (params.get('captions') === '0') ui.captions = false;
draw();
if (SCENES[params.get('scene')]) {
  document.documentElement.classList.add('still');
  play(params.get('scene'), false); const stop = +params.get('steps');
  if (stop) { restart(); for (const [what, key] of SCENES[params.get('scene')].steps.slice(0, stop)) what === 'say' ? talk.hear(T(key), 'said', key) : talk.pick(chipFor(talk.chips(), key)); }
  if (['draft', 'why'].includes(params.get('view'))) ui.view = params.get('view');
  if (params.get('tab') === 'pack') ui.tab = 'pack';
  draw();
}
if (params.get('show') === 'tests') showTests(); if (params.get('show') === 'scenes') showScenes();
