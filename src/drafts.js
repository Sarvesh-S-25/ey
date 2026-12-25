// The papers the app drafts. They are in English in this demo. Blank lines are filled in by hand, by the owner.
const safe = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rupees = n => '₹' + comma(n);
const BODY = { chennai: 'Greater Chennai Corporation', corporation: 'City Corporation', municipality: 'Municipality', town: 'Town Panchayat', village: 'Village Panchayat' };
const blank = hint => '<span class="blank">' + (hint ? safe(hint) : '') + '</span>';
const paras = list => list.map(p => '<p>' + p + '</p>').join('');
const lines = list => '<ol>' + list.map(p => '<li>' + p + '</li>').join('') + '</ol>';

const townName = f => f.town && TOWNS[f.town] ? TOWNS[f.town][2] : f.townText || '';
const tradeName = f => TRADES[f.trade] ? TRADES[f.trade].names[0] : '';
const lower = s => s.charAt(0).toLowerCase() + s.slice(1);
const article = s => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + lower(s).replace(/^xerox/, 'Xerox');
const listName = f => ({ I: 'Schedule I', II: 'Schedule II', III: 'Schedule III' })[f.list] || '';

function office(d) {
  const f = d.facts, town = townName(f);
  if (f.state === 'TN') return 'The Commissioner, ' + (f.place === 'chennai' ? BODY.chennai : [town, BODY[f.place] || 'municipal office'].filter(Boolean).join(' '));
  if (f.state === 'DL') return f.dlarea === 'ndmc' ? 'The Health Licensing Department, New Delhi Municipal Council' : f.dlarea === 'mcd' ? 'The licensing department, Municipal Corporation of Delhi' : 'The office that collects the property tax for the shop, Delhi';
  return 'The licensing department, ' + (town || 'the municipality');
}

function form1(d) {
  const f = d.facts, renew = f.purpose === 'renew' && f.expired !== 'yes';
  const rows = [
    ['Application for', renew ? 'Renewal of a licence' : 'New licence'],
    ['Name and address of the applicant', blank()], ['Name of father, mother or spouse', blank()],
    ['Nature of the trade', safe(tradeName(f)) + (listName(f) ? ' (' + listName(f) + (f.listNo ? ', no. ' + f.listNo : '') + ')' : '')],
    ['Name of the business', blank()], ['Date the business will start', renew ? 'Already running' : blank()],
    ['Period applied for', blank('A licence lasts ten years. Fees are paid for one, two or three years at a time.')],
    ['Address of the place', blank() + (townName(f) ? ' ' + safe(townName(f)) : '')], ['Mobile number and e-mail', blank()],
    ['Total area', typeof f.area === 'number' ? comma(f.area) + ' square feet' : blank()],
    ['Profession tax number, if any', blank()],
    ['Does the applicant own the place?', f.tenure === 'rent' || f.paper === 'rent' ? 'No, it is rented. Owner’s name and mobile: ' + blank() : f.tenure === 'own' ? 'Yes' : blank()],
    ['Property tax number', blank()], ['GST number, if any', f.has && f.has.gst === 'no' ? 'None' : blank()],
    ['Licence fee', f.feeRange ? 'Between ' + rupees(f.feeRange[0]) + ' and ' + rupees(f.feeRange[1]) + ' a year. The office gives the exact amount.' : 'The office gives the exact amount.']
  ];
  const paper = { rent: 'Rent agreement', ptax: 'Latest property tax receipt', gst: 'Latest GST return', none: 'Sworn statement in Form 17' }[f.paper];
  const enc = [f.owner === 'firm' ? 'The firm’s PAN card or registration certificate' : 'Copy of the applicant’s ID', paper || 'One paper that shows the address'];
  if (f.list === 'I') enc.push('Proof of size: Udyam certificate, GST return or income tax return');
  return { title: 'Form 1', head: 'Application for a trade licence', sub: 'Tamil Nadu Urban Local Bodies Rules, 2023, rule 289', to: office(d),
    body: '<table class="form"><tbody>' + rows.map(([a, b]) => '<tr><th scope="row">' + a + '</th><td>' + b + '</td></tr>').join('') + '</tbody></table><h4>Papers to attach</h4><ul class="tick">' + enc.map(e => '<li>' + e + '</li>').join('') + '</ul>',
    foot: 'Sign the declaration on the official form only after you have checked every line.' };
}

function form17(d) {
  const f = d.facts;
  return { title: 'Form 17', head: 'Sworn statement when there is no address paper', sub: 'Tamil Nadu Urban Local Bodies Rules, 2023, rule 289(3)(b)', to: office(d),
    body: '<p>I, ' + blank() + ', run ' + safe(article(tradeName(f))) + ' at ' + blank() + ' ' + safe(townName(f)) + '. I state that:</p>' +
      lines(['I am the proprietor of this business.', 'The business started, or will start, at this place on ' + blank() + '.', 'I have no rental agreement for the place.', 'I have no GST registration.', 'I do not own the place, so I have no property tax receipt for it.', 'I will follow the rules that apply to the licence.']) + '<p>Date ' + blank() + ' Signature ' + blank() + '</p>',
    foot: 'Strike out any line that is not true. The final text goes on ₹100 stamp paper and is signed before an advocate or a notary.' };
}

const ASK = {
  unlisted: f => ['None of the three lists in the rules names this trade. Rule 289(1), as changed by G.O. Ms. No. 35 of 17 March 2025, says trades outside the lists are licensed by the Commissioner too.', ['Does this business need a trade licence?', 'If yes, which schedule and which yearly fee apply?', 'If the shop is up to 500 square feet, can it use the same-day licence under G.O. Ms. No. 104 of 16 June 2025?']],
  conflict: f => [f.trade === 'lab' ? 'Schedule II names medical laboratories at no. 111. Paragraph (2) of the same schedule leaves out places under the Clinical Establishments Act, 2010.' : 'Schedule II names net cafés at no. 71. Paragraph (2) of the same schedule leaves out browsing centres licensed under their own Act.', ['Does this business need a trade licence under Schedule II?', 'If not, which licence does it need, and which office gives it?']],
  foodmaybe: () => ['The same-day licence under G.O. Ms. No. 104 of 16 June 2025 leaves out the retail sale of food, but does not say what counts as that.', ['Does this trade count as selling food?', 'Can it use the same-day licence?']],
  place: () => ['Shops in cities and towns follow the Urban Local Bodies Rules, 2023. Shops in villages follow the Village Panchayat Rules, 2025.', ['Which local body covers the address below?', 'Where should I apply for a trade licence?']],
  nostate: () => ['I could not find the current rules for this place in one official source.', ['Does this business need a trade licence here?', 'Under which law, and on which form, do I apply?', 'What does it cost, and for how long is the licence valid?', 'Which papers do I need if I have no rent agreement?', 'If the shop is registered under the Shops Act or for GST, is a separate licence still needed?']],
  dlother: () => ['The shop is in a part of Delhi that is under neither the MCD nor the NDMC.', ['Does this business need a trade licence from your office?', 'Does a GST or FSSAI registration count as the licence?', 'What is the fee, and how is it paid?']],
  dlfood: () => ['The Press Trust of India reported on 14 July 2026 that an FSSAI registration counts as the MCD licence for food places once the municipal fee is paid.', ['Does this apply to my kind of food business?', 'What is the fee, and where do I pay it?', 'Which document do I keep at the shop as proof?']],
  dlcheck: () => ['Delhi has a general trade licence, a health trade licence and separate rules for some trades.', ['Which licence does this kind of business need?', 'Does a GST or FSSAI registration count as that licence?', 'What is the fee, and where do I pay it?']],
  ndmcnone: () => ['The NDMC notification of 23 February 2026 treats a GST or FSSAI registration as the licence. The shop does not have the one that applies, or I am not sure.', ['Can a small shop below the GST limit run with an NDMC licence?', 'Which registration should I get first?', 'What is the fee, and where do I pay it?']]
};

const FACT_NAME = { trade: 'Trade', town: 'Place', purpose: 'About', expired: 'Old licence', area: 'Size', seating: 'Seating', shopsact: 'Shops Act', samecert: 'Certificate', owner: 'Owner', paper: 'Address paper', dues: 'Dues', dlarea: 'Tax office', gstreg: 'GST', fssai: 'FSSAI' };
const capital = s => s.charAt(0).toUpperCase() + s.slice(1);
const factRows = f => '<table class="form"><tbody>' + knownFacts(f).map(n => '<tr><th scope="row">' + FACT_NAME[n] + '</th><td>' + safe(capital(phrase(n, f, 'en'))) + '</td></tr>').join('') + '</tbody></table>';

function letter(d) {
  const f = d.facts, [why, questions] = (ASK[d.s] || ASK.nostate)(f);
  return { title: 'Question letter', head: 'Request for written guidance on a trade licence', sub: '', to: office(d),
    body: paras(['I run, or plan to run, the business below.']) + factRows(f) + paras([safe(why)]) + '<h4>My questions</h4>' + lines(questions) + paras(['Please reply in writing.', 'Name ' + blank() + ' Address ' + blank(), 'Date ' + blank() + ' Signature ' + blank()]),
    foot: 'Check the facts, add your name and address by hand, and keep a copy.' };
}

function note(d) {
  const f = d.facts;
  const wants = { refused: ['The licence was refused. The owner wants to answer the refusal.', ['Date the refusal order was received: ' + blank(), 'Reason written in the order: ' + blank(), 'Was the owner heard before the refusal? ' + blank(), 'Last day to appeal, 30 days after the order was received: ' + blank()]],
    notice: ['The owner has received a notice about the shop.', ['Date and number of the notice: ' + blank(), 'What the notice asks for: ' + blank(), 'Date set for a hearing, if any: ' + blank()]],
    company: ['The business belongs to a registered company. The shop list leaves such companies out.', ['Which licence does a company-run shop need, and under which list?']],
    otherlaw: ['This kind of place is licensed under another law that the app does not cover.', ['Which office licenses it?', 'Is a trade licence needed as well?']],
    street: ['The owner sells on the street. That follows the Street Vendors Act, 2014.', ['How does the owner get a certificate of vending here?', 'Which spots are allowed?']],
    village: ['The shop is in a village. It follows the Village Panchayat Rules, 2025, which the app does not cover yet.', ['Which form and which fee apply at the village panchayat?']],
    asked: ['The owner asked for help from a person.', ['What does the owner need help with? ' + blank()]] }[d.s] || ['The owner asked for help from a person.', ['What does the owner need help with? ' + blank()]];
  const rules = d.pack ? d.rules.map(r => d.pack.rules[r]).filter(Boolean) : [];
  return { title: 'Note for a person', head: 'What the owner has told the app so far', sub: '', to: office(d),
    body: factRows(f) + paras([safe(wants[0])]) + '<h4>To fill in or find out</h4>' + lines(wants[1]) + (rules.length ? '<h4>Rules that may matter</h4><ul>' + rules.map(r => '<li>' + safe(r[3]) + ' (' + safe(r[0]) + ')</li>').join('') + '</ul>' : ''),
    foot: 'The app has not judged this case. It only wrote down the facts.' };
}

function draftsFor(d) {
  if (d.doc === 'form') return d.facts.paper === 'none' && d.t !== 'renew' && d.t !== 'blocked' ? [form1(d), form17(d)] : [form1(d)];
  return d.doc === 'letter' ? [letter(d)] : d.doc === 'note' ? [note(d)] : [];
}
if (typeof module !== 'undefined') module.exports = { draftsFor, office };
