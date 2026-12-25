// Ready-made situations. "say" is a sentence from the wording file, "pick" is a tap on an answer.
const SCENES = {
  tailor:     { name: 'New tailoring shop, same-day licence', shows: 'The usual case', steps: [['say', 'o_tailor'], ['pick', 'no'], ['pick', 'own'], ['pick', 'rent'], ['pick', 'yes']] },
  nopaper:    { name: 'No rent agreement, no GST', shows: 'A missing document', steps: [['say', 'o_tailor'], ['pick', 'no'], ['pick', 'own'], ['say', 'o_nopaper'], ['pick', 'none'], ['pick', 'yes']] },
  bigger:     { name: 'The shop grows from 300 to 620 square feet', shows: 'A changed fact that changes the answer', steps: [['say', 'o_tailor'], ['pick', 'no'], ['pick', 'own'], ['say', 'o_nopaper'], ['pick', 'none'], ['pick', 'yes'], ['say', 'o_bigger'], ['pick', 'yes']] },
  tuition:    { name: 'Tuition centre that no list names', shows: 'An ambiguous condition', steps: [['say', 'o_tuition'], ['pick', 'no'], ['pick', 'yes']] },
  renewal:    { name: 'Renewal with property tax still due', shows: 'A requirement that is not met', steps: [['say', 'o_grocery'], ['pick', 'no'], ['pick', 'no'], ['pick', 'yes'], ['pick', 'yes']] },
  refused:    { name: 'Licence refused by the corporation', shows: 'A case for a person', steps: [['say', 'o_refused'], ['pick', 'yes']] },
  registered: { name: 'Shop already registered under the Shops Act', shows: 'A licence that is no longer needed', steps: [['say', 'o_registered'], ['pick', 'yes'], ['pick', 'yes']] },
  delhi:      { name: 'The same tailoring shop, in Delhi', shows: 'Another state’s rule file', steps: [['say', 'o_delhi'], ['pick', 'mcd'], ['pick', 'yes']] },
  ndmc:       { name: 'The same shop, in the other half of Delhi', shows: 'Another local body, another answer', steps: [['say', 'o_delhi'], ['pick', 'ndmc'], ['pick', 'yes'], ['pick', 'yes']] }
};
// Finds the tap that a step means, among the answers on screen
const chipFor = (chips, id) => chips.find(c => c.do === id || c.paper === id || (c.fact && String(c.fact[1]) === id && !c.redo));
if (typeof module !== 'undefined') module.exports = { SCENES, chipFor };
