// Tamil Nadu rule file. The engine knows nothing about the law: everything it needs is data in a file like this one.
// The wording is our own plain summary. The clause, order and gazette page point to the official text.
const PACKS = {};
PACKS.TN = {
  name: 'Tamil Nadu', basis: 'State rules and government orders, read in the gazette', checked: '24 December 2026',
  office: 'the Commissioner', formName: 'Form 1',
  sources: {
    ULB: ['Tamil Nadu Urban Local Bodies Rules, 2023', 'https://www.tnsfc.tn.gov.in/assets/pdf/TNULB-RULES-2023.pdf'],
    GO35: ['G.O. Ms. No. 35, 17 March 2025', 'https://www.stationeryprinting.tn.gov.in/extraordinary/2025/122_Ex_III_1a_2025.pdf'],
    GO104: ['G.O. Ms. No. 104, 16 June 2025', 'https://www.stationeryprinting.tn.gov.in/extraordinary/2025/285_Ex_III_1a_2025.pdf'],
    GO134: ['G.O. Ms. No. 134, 9 July 2025', 'https://www.stationeryprinting.tn.gov.in/extraordinary/2025/348_Ex_III_1a_2025.pdf'],
    GO164: ['G.O. Ms. No. 164, 3 September 2026', 'https://www.stationeryprinting.tn.gov.in/extraordinary/2026/374_Ex_III_1a_2026.pdf'],
    SHOPS: ['Shops and Establishments Act, 1947, section 3 as amended', 'https://www.datocms-assets.com/40521/1720670715-notifications-under-the-shop-act.pdf']
  },
  limits: { sameDayArea: 500, shopsActWorkers: 10 },
  // id: [clause, source, gazette page, plain summary]
  rules: {
    need:     ['Rule 289(1)', 'ULB', 263, 'A trade on the official lists needs a licence from the Commissioner before it runs in a city or town.'],
    unlisted: ['Rule 289(1), first proviso', 'GO35', 1, 'The Commissioner must also license trades that are not on the three lists.'],
    exempt:   ['Rule 289(1), second proviso', 'GO164', 1, 'A shop registered under the Shops Act needs no separate licence for the same place and the same trade.'],
    fee:      ['Rule 289(2)', 'ULB', 263, 'The council sets the fee between the lowest and highest amounts in the lists.'],
    id:       ['Rule 289(3)(a)', 'ULB', 263, 'A person gives identity proof such as an Aadhaar card. A firm or company gives its PAN card or incorporation certificate.'],
    address:  ['Rule 289(3)(b)', 'ULB', 263, 'One paper showing the shop address: lease deed, rental agreement, latest property tax receipt or latest GST return. With none of these, a sworn affidavit in Form 17.'],
    category: ['Rule 289(3)(c)', 'ULB', 263, 'Only production units prove their size, with Udyam, a GST return or an income tax return.'],
    when:     ['Rule 289(4)', 'ULB', 263, 'Apply at least 45 days and at most 90 days before the place is used.'],
    decide:   ['Rule 289(5)', 'ULB', 263, 'The Commissioner grants or refuses within 60 days, and may inspect first.'],
    sameday:  ['Rule 289(5), first proviso', 'GO104', 1, 'A shop-list trade in a shop of up to 500 square feet gets its licence the same day by self-certification. Food retail and storage of goods are left out.'],
    hearing:  ['Rule 289(5), second proviso', 'GO104', 1, 'No licence may be refused without giving the applicant a chance to be heard.'],
    sign:     ['Rule 289(6)(v)', 'ULB', 264, 'The shop must show its trade on a signboard in Tamil.'],
    inspect3: ['Rule 289(7) and (8)', 'ULB', 264, 'Eating houses, lodges and halls get a full check within 15 days.'],
    police:   ['Rule 289(10)', 'ULB', 265, 'For an eating house in Chennai the Commissioner gets a no-objection certificate from the police.'],
    deemed:   ['Rule 289(11)', 'ULB', 265, 'If nothing is decided within 60 days, the licence counts as granted.'],
    valid:    ['Rule 290(1)', 'GO164', 1, 'A licence lasts ten years from the date of issue.'],
    renewapp: ['Rule 290(2)', 'ULB', 265, 'Apply for renewal in Form 1, with the fee, three months before the licence expires.'],
    renew:    ['Rule 290(3)', 'ULB', 265, 'A renewal is decided within 15 days without an inspection. If not, it counts as renewed.'],
    dues:     ['Rule 290(3), first proviso', 'ULB', 265, 'No tax or fee due to the municipality may be pending when the renewal goes in.'],
    street:   ['Rule 291', 'ULB', 265, 'Selling on a street or road margin follows the Street Vendors Act, 2014.'],
    years:    ['Rule 300-A', 'GO35', 1, 'The fee can be paid for one, two or three years at a time.'],
    seal:     ['Rule 304', 'ULB', 285, 'A place that runs without a licence can be locked and sealed, after a chance to be heard.'],
    appeal:   ['Rule 305', 'ULB', 285, 'A refusal can be appealed to the Director within 30 days of getting the order, in Form 19 with a fee of ₹1,000.'],
    lapsed:   ['Rule 308', 'ULB', 286, 'A licence that is not renewed before it expires counts as revoked.'],
    list1:    ['Schedule I', 'ULB', 290, 'Production units. The list is only illustrative.'],
    list2:    ['Schedule II', 'ULB', 293, 'Shops, services and store rooms. The list is only illustrative.'],
    list2out: ['Schedule II, paragraph (2)', 'ULB', 293, 'The shop list leaves out registered companies, banks, and trades licensed under certain other Acts.'],
    list3:    ['Schedule III', 'ULB', 297, 'Eating houses with a kitchen and seating, lodging houses and function halls.'],
    village:  ['Village Panchayat Rules, 2025', 'GO134', 1, 'A shop in a village follows separate rules and applies to the village panchayat.'],
    shopsreg: ['Section 3(1)', 'SHOPS', 73, 'A place with ten or more workers must register under the Shops Act within six months of starting.'],
    form1:    ['Form 1', 'ULB', 299, 'The application form for a new licence or a renewal, with its list of papers.']
  },
  // Which official list names each trade, and its number on that list
  trades: {
    tailor: ['II', 82], mobile: ['II', 86], grocery: ['II', 117], salon: ['II', 80], beauty: ['II', 81], stationery: ['II', 31], hardware: ['II', 29],
    clothes: ['II', 93], footwear: ['II', 85], electrical: ['II', 5], furniture: ['II', 42], medical: ['II', 51], jewellery: ['II', 94], xerox: ['II', 71],
    photo: ['II', 88], laundry: ['II', 83], cycle: ['II', 69], garage: ['II', 18], press: ['II', 91], mill: ['II', 122], bakery: ['II', 118], tea: ['II', 120],
    juice: ['II', 119], vegetables: ['II', 116], flowers: ['II', 116], meat: ['II', 102], milk: ['II', 106], sweets: ['II', 108], gifts: ['II', 67],
    travel: ['II', 123], godown: ['II', null], garments: ['I', 39], fabrication: ['I', 19],
    restaurant: { ask: 'seating', yes: ['III', null], no: ['II', 108] }, lodge: ['III', null], hall: ['III', null],
    tuition: ['none', null], gym: ['otherlaw', null], clinic: ['otherlaw', null], special: ['otherlaw', null],
    netcafe: ['conflict', 71], lab: ['conflict', 111], vendor: ['street', null], other: ['unknown', null]
  },
  fees: {
    I:    { chennai: [3500, 7000],  corporation: [2500, 5000],  municipality: [1500, 3500],  town: [750, 2000] },
    II:   { chennai: [1000, 20000], corporation: [800, 15000],  municipality: [700, 10000],  town: [500, 7500] },
    III:  { chennai: [2000, 25000], corporation: [1500, 20000], municipality: [1000, 15000], town: [750, 10000] },
    IIIs: { chennai: [5000, 50000], corporation: [4000, 40000], municipality: [3000, 30000], town: [2000, 20000] }
  },
  defaults: { purpose: 'new', godown: 'no' },
  // Read from the top. A row that needs an unknown fact makes the app ask for that fact.
  // t: title, s: sentence, doc: what gets drafted, next: next step
  table: [
    { t: 'handover', s: 'refused',   doc: 'note',   next: 'person', when: [['purpose', '=', 'refused']], rules: ['hearing', 'appeal'] },
    { t: 'handover', s: 'notice',    doc: 'note',   next: 'person', when: [['purpose', '=', 'notice']], rules: ['seal'] },
    { t: 'handover', s: 'village',   doc: 'note',   next: 'person', when: [['place', '=', 'village']], rules: ['village'] },
    { t: 'unclear',  s: 'place',     doc: 'letter', next: 'ask',    when: [['place', '=', 'dk']], rules: ['need', 'village'] },
    { t: 'handover', s: 'street',    doc: 'note',   next: 'person', when: [['list', '=', 'street']], rules: ['street'] },
    { t: 'exempt',   s: 'exempt',    doc: 'none',   next: 'none',   when: [['shopsact', '=', 'yes'], ['samecert', '=', 'yes']], rules: ['exempt'] },
    { t: 'handover', s: 'otherlaw',  doc: 'note',   next: 'person', when: [['list', '=', 'otherlaw']], rules: ['list2out'] },
    { t: 'handover', s: 'asked',     doc: 'note',   next: 'person', when: [['list', '=', 'unknown']], rules: ['unlisted'] },
    { t: 'unclear',  s: 'conflict',  doc: 'letter', next: 'ask',    when: [['list', '=', 'conflict']], rules: ['list2', 'list2out'] },
    { t: 'unclear',  s: 'unlisted',  doc: 'letter', next: 'ask',    when: [['list', '=', 'none']], rules: ['unlisted', 'list2'] },
    { t: 'unclear',  s: 'expired',   doc: 'none',   next: 'tell',   when: [['purpose', '=', 'renew'], ['expired', '=', 'dk']], rules: ['lapsed', 'renewapp'] },
    { t: 'blocked',  s: 'dues',      doc: 'form',   next: 'pay',    when: [['purpose', '=', 'renew'], ['expired', '=', 'no'], ['dues', '=', 'yes']], rules: ['dues', 'renewapp', 'lapsed'] },
    { t: 'renew',    s: 'renew',     doc: 'form',   next: 'apply',  when: [['purpose', '=', 'renew'], ['expired', '=', 'no']], rules: ['renew', 'renewapp', 'valid'] },
    { t: 'ordinary', s: 'list3',     doc: 'form',   next: 'apply',  when: [['list', '=', 'III']], rules: ['list3', 'inspect3', 'decide', 'deemed'] },
    { t: 'ordinary', s: 'list1',     doc: 'form',   next: 'apply',  when: [['list', '=', 'I']], rules: ['list1', 'decide', 'deemed'] },
    { t: 'handover', s: 'company',   doc: 'note',   next: 'person', when: [['owner', '=', 'company']], rules: ['list2out'] },
    { t: 'ordinary', s: 'godown',    doc: 'form',   next: 'apply',  when: [['godown', '=', 'yes']], rules: ['sameday', 'decide', 'deemed'] },
    { t: 'ordinary', s: 'food',      doc: 'form',   next: 'apply',  when: [['food', '=', 'yes']], rules: ['sameday', 'decide', 'deemed'] },
    { t: 'unclear',  s: 'area',      doc: 'none',   next: 'tell',   when: [['area', '=', 'dk']], rules: ['sameday', 'decide'] },
    { t: 'ordinary', s: 'size',      doc: 'form',   next: 'apply',  when: [['area', '>', 'sameDayArea']], rules: ['sameday', 'decide', 'deemed'] },
    { t: 'unclear',  s: 'foodmaybe', doc: 'letter', next: 'ask',    when: [['food', '=', 'maybe']], rules: ['sameday', 'decide'] },
    { t: 'sameday',  s: 'sameday',   doc: 'form',   next: 'apply',  when: [['area', '<=', 'sameDayArea']], rules: ['sameday', 'list2', 'valid'] }
  ],
  // Facts asked only once the answer is known to be one of these
  askAfter: [['paper', ['sameday', 'ordinary']]],
  // For each paper or condition the first matching row wins: [conditions, status, text]
  checklist: [
    { id: 'lapsed',   on: ['sameday', 'ordinary', 'unclear'], rule: 'lapsed', rows: [[[['expired', '=', 'yes']], 'applies', 'lapsed']] },
    { id: 'dues',     on: ['blocked'], rule: 'dues', rows: [[[], 'notmet', 'dues_not']] },
    { id: 'form1',    on: ['sameday', 'ordinary', 'renew', 'blocked'], rule: 'form1', rows: [[[], 'applies', 'form1']] },
    { id: 'idproof',  on: ['sameday', 'ordinary'], rule: 'id', rows: [[[['owner', '=', 'firm']], 'applies', 'idproof_firm'], [[], 'applies', 'idproof_person']] },
    { id: 'addr',     on: ['sameday', 'ordinary'], rule: 'address', rows: [[[['paper', '=', 'none']], 'applies', 'addr_none'], [[['paper', 'known']], 'applies', 'addr_have']] },
    { id: 'fee',      on: ['sameday', 'ordinary', 'renew'], rule: 'fee', rows: [[[['feeKnown', '=', 'yes']], 'applies', 'fee']] },
    { id: 'duesR',    on: ['renew'], rule: 'dues', rows: [[[['dues', '=', 'dk']], 'unresolved', 'dues_dk'], [[], 'applies', 'dues_clear']] },
    { id: 'sign',     on: ['sameday', 'ordinary', 'renew'], rule: 'sign', rows: [[[], 'applies', 'sign']] },
    { id: 'when',     on: ['ordinary'], rule: 'when', rows: [[[['started', '=', 'yes']], null], [[], 'applies', 'when']] },
    { id: 'whendk',   on: ['sameday'], rule: 'when', rows: [[[['started', '=', 'yes']], null], [[], 'unresolved', 'when_dk']] },
    { id: 'categoryU', on: ['sameday', 'ordinary'], rule: 'category', rows: [[[['list', '=', 'I']], 'applies', 'category_unit']] },
    { id: 'reg10',    on: ['sameday', 'ordinary', 'renew'], rule: 'shopsreg', rows: [[[['shopsact', '=', 'yes']], null], [[['workers', '>=', 'shopsActWorkers']], 'applies', 'reg10_must'], [[], 'depends', 'reg10_small']] },
    { id: 'papersR',  on: ['renew', 'blocked'], rule: 'form1', rows: [[[], 'depends', 'papersR']] },
    { id: 'certscope', on: ['sameday', 'ordinary', 'renew', 'blocked', 'unclear'], rule: 'exempt', rows: [[[['shopsact', '=', 'dk']], 'unresolved', 'shopsact_dk'], [[['shopsact', '=', 'yes'], ['samecert', '=', 'dk']], 'unresolved', 'samecert_dk']] },
    { id: 'category', on: ['sameday', 'ordinary'], rule: 'category', rows: [[[['list', '=', 'I']], null], [[], 'notneeded', 'category_shop']] },
    { id: 'police',   on: ['ordinary'], rule: 'police', rows: [[[['place', '=', 'chennai'], ['trade', '=', 'restaurant'], ['list', '=', 'III']], 'notneeded', 'police']] },
    { id: 'visit',    on: ['renew'], rule: 'renew', rows: [[[], 'notneeded', 'visit']] },
    { id: 'exactfee', on: ['sameday', 'ordinary', 'renew'], rule: 'fee', rows: [[[], 'unresolved', 'exactfee']] },
    { id: 'stock',    on: ['sameday'], rule: 'sameday', rows: [[[['goods', '=', 'yes']], 'unresolved', 'stock']] },
    { id: 'yearspay', on: ['sameday', 'ordinary'], rule: 'years', rows: [[[], 'unresolved', 'yearspay']] },
    { id: 'oldterm',  on: ['renew'], rule: 'valid', rows: [[[], 'unresolved', 'oldterm']] },
    { id: 'late',     on: ['sameday', 'ordinary'], rule: 'seal', rows: [[[['started', '=', 'yes']], 'unresolved', 'late']] },
    { id: 'ecert',    on: ['exempt'], rule: 'exempt', rows: [[[], 'applies', 'exempt_cert']] },
    { id: 'enoapp',   on: ['exempt'], rule: 'exempt', rows: [[[], 'notneeded', 'exempt_noapp']] },
    { id: 'heard',    on: ['handover'], rule: 'hearing', rows: [[[['purpose', '=', 'refused']], 'applies', 'heard']] },
    { id: 'appeal',   on: ['handover'], rule: 'appeal', rows: [[[['purpose', '=', 'refused']], 'applies', 'appeal']] },
    { id: 'heard2',   on: ['handover'], rule: 'seal', rows: [[[['purpose', '=', 'notice']], 'applies', 'heard2']] },
    { id: 'ask',      on: ['handover', 'unclear'], rule: null, rows: [[[['doc', 'in', ['letter', 'note']]], 'applies', 'askoffice']] }
  ]
};
if (typeof module !== 'undefined') module.exports = { PACKS };
