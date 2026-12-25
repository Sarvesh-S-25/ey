// The checks a visitor can run inside the page. The same functions run in the full test script.
function testShops() {
  return [...SHOPS_TN.map(x => ['Tamil Nadu', ...x]), ...SHOPS_DL.map(x => ['Delhi', ...x]), ...SHOPS_OTHER.map(x => ['No rule file', ...x])].map(([place, name, facts, t, s, must, mustNot]) => {
    const d = decide(facts, PACKS), have = (d.items || []).map(i => i.status + ':' + i.text);
    const wrong = d.ask ? 'it asks for ' + d.ask : d.t !== t || d.s !== s ? 'it says ' + d.t + '/' + d.s : must.some(m => !have.includes(m)) ? 'missing ' + must.filter(m => !have.includes(m)) : mustNot.some(m => have.includes(m)) ? 'should not have ' + mustNot.filter(m => have.includes(m)) : '';
    return { place, name, expected: TEXT['t_' + t][0], row: d.n, state: facts.state, ok: !wrong, wrong };
  });
}
function playScene(id, langIndex) {
  const t = createTalk(PACKS); t.start();
  for (const [what, key] of SCENES[id].steps) { if (what === 'say') t.hear(TEXT[key][langIndex], 'said', key); else { const c = chipFor(t.chips(), key); if (!c) throw new Error('In ' + LANGS[langIndex].name + ', "' + id + '" has no answer "' + key + '"'); t.pick(c); } }
  return t;
}
function testLanguages() {
  const key = t => JSON.stringify([t.result.t, t.result.s, t.result.items, t.result.facts]);
  return Object.keys(SCENES).map(id => { const en = key(playScene(id, 0)); return { id, name: SCENES[id].name, ok: LANGS.map((l, i) => key(playScene(id, i)) === en) }; });
}
function testPhrases() {
  const flat = v => v && typeof v === 'object' ? JSON.stringify(Object.entries(v).sort()) : JSON.stringify(v), out = [];
  for (const [lang, list] of Object.entries(PHRASES)) for (const [text, asked, want] of list) {
    const got = understand(text, asked), have = { ...got.facts, intent: got.intent, yn: got.yn };
    const miss = Object.entries(want).filter(([k, v]) => flat(have[k]) !== flat(v));
    out.push({ lang, text, ok: !miss.length, miss: miss.map(m => m[0]).join(', '), got });
  }
  return out;
}
if (typeof module !== 'undefined') module.exports = { testShops, testLanguages, testPhrases, playScene };
