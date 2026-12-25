// Delhi rule file. One city, two local bodies, two different answers. Both dropped the separate application in 2026.
// The NDMC part rests on the official notification. The MCD part rests on news reports that quote the MCD, and the app says so.
if (typeof require !== 'undefined') { Object.assign(globalThis, require('./pack_tn.js')); }
PACKS.DL = {
  name: 'Delhi', basis: 'NDMC area: the official notification, as printed in a High Court order. MCD area: news reports that quote the MCD', checked: '24 December 2026',
  office: 'the licensing office', formName: null,
  sources: {
    STM: ['The Statesman, 2 May 2026', 'https://www.thestatesman.com/cities/mcd-integrates-trade-licence-fee-with-property-tax-system-to-ease-compliance-1503588841.html'],
    GRT: ['Goodreturns, 24 June 2026', 'https://www.goodreturns.in/news/mcd-links-general-trade-licence-renewals-to-property-tax-portal-011-1517983.html'],
    DHC: ['NDMC notification of 23 February 2026, printed in a Delhi High Court order (W.P.(C) 5706/2021)', 'https://delhihighcourt.nic.in/app/showFileJudgment/59610042026CW57062021_134200.pdf'],
    PTI: ['PTI in ThePrint, 14 July 2026', 'https://theprint.in/india/mcd-records-28-pc-rise-in-food-business-licences-after-easing-approval-process/2986311/'],
    CGU: ['CalcGuru guide to Delhi licences, August 2026', 'https://calcguru.in/trade-license-delhi/']
  },
  limits: {},
  rules: {
    noapp:   ['MCD decision, May 2026', 'STM', null, 'A separate application for a General Trade Licence is no longer needed.'],
    pct:     ['MCD decision, May 2026', 'STM', null, 'The licence fee is 15% of the property tax of the place and is paid with it.'],
    receipt: ['MCD decision, May 2026', 'STM', null, 'The payment receipt serves as the licence for one financial year.'],
    live:    ['Live since 23 June 2026', 'GRT', null, 'The property tax site takes the licence payment, and the receipt is the licence.'],
    who:     ['Reported 24 June 2026', 'GRT', null, 'Officials had to work out whether the owner, the occupier or the business should pay.'],
    others:  ['MCD decision, May 2026', 'STM', null, 'Pollution, fire safety and other approvals stay the duty of the owner, occupier or trader.'],
    food:    ['Reported 14 July 2026', 'PTI', null, 'For food places, an FSSAI registration or licence counts as the MCD licence once the municipal fee is paid.'],
    kinds:   ['Guide, August 2026', 'CGU', null, 'Lodging houses, hotels, spas and cinemas come under the health trade licence, not the general one.'],
    ndgst:   ['Notification, point 4(II)', 'DHC', null, 'In the NDMC area a GST registration counts as the licence.'],
    ndfood:  ['Notification, point 4(I)', 'DHC', null, 'In the NDMC area an FSSAI registration or licence counts as the health licence.'],
    ndnone:  ['Notification, point 4(III)', 'DHC', null, 'A place with neither registration counts as having no licence. Hygiene inspections go on.'],
    ndother: ['Notification, point 5', 'DHC', null, 'Approvals under other laws stay the duty of the owner, occupier or operator.'],
    ndfee:   ['Notification, point 6', 'DHC', null, 'The licence fee is still collected at the existing rates.'],
    area:    ['MCD decision, May 2026', 'STM', null, 'The change covers places that pay property tax to the MCD.']
  },
  // Plain shops and services are covered by the reports. For the rest we can't tell, so the app asks.
  trades: Object.fromEntries([
    ...['tailor', 'mobile', 'stationery', 'hardware', 'clothes', 'footwear', 'electrical', 'furniture', 'medical', 'jewellery', 'xerox', 'photo', 'laundry', 'cycle', 'garage', 'press', 'flowers', 'gifts', 'travel'].map(t => [t, ['general', null]]),
    ...['bakery', 'tea', 'juice', 'sweets', 'restaurant', 'grocery', 'vegetables', 'meat', 'milk'].map(t => [t, ['food', null]]),
    ...['salon', 'beauty', 'gym', 'lodge', 'hall', 'clinic', 'lab', 'netcafe', 'special', 'garments', 'fabrication', 'mill', 'godown', 'vendor', 'tuition', 'other'].map(t => [t, ['other', null]])
  ]),
  fees: {}, defaults: { purpose: 'new' },
  table: [
    { t: 'handover', s: 'asked',   doc: 'note',   next: 'person', when: [['purpose', 'in', ['refused', 'notice']]], rules: ['area'] },
    { t: 'unclear',  s: 'dlwho',   doc: 'none',   next: 'tell',   when: [['dlarea', '=', 'dk']], rules: ['area'] },
    { t: 'unclear',  s: 'dlcheck',  doc: 'letter', next: 'ask',    when: [['dlarea', '=', 'ndmc'], ['trade', 'in', ['vendor', 'other']]], rules: ['ndnone'] },
    { t: 'counts',   s: 'ndmcfood', doc: 'none',   next: 'counts', when: [['dlarea', '=', 'ndmc'], ['list', '=', 'food'], ['fssai', '=', 'yes']], rules: ['ndfood', 'ndfee', 'ndother'] },
    { t: 'unclear',  s: 'ndmcnone', doc: 'letter', next: 'ask',    when: [['dlarea', '=', 'ndmc'], ['list', '=', 'food']], rules: ['ndnone', 'ndfood'] },
    { t: 'counts',   s: 'ndmcgst',  doc: 'none',   next: 'counts', when: [['dlarea', '=', 'ndmc'], ['gstreg', '=', 'yes']], rules: ['ndgst', 'ndfee', 'ndother'] },
    { t: 'unclear',  s: 'ndmcnone', doc: 'letter', next: 'ask',    when: [['dlarea', '=', 'ndmc']], rules: ['ndnone', 'ndgst'] },
    { t: 'unclear',  s: 'dlother', doc: 'letter', next: 'ask',    when: [['dlarea', '=', 'otheroffice']], rules: ['area'] },
    { t: 'unclear',  s: 'dlfood',  doc: 'letter', next: 'ask',    when: [['list', '=', 'food']], rules: ['food'] },
    { t: 'unclear',  s: 'dlcheck', doc: 'letter', next: 'ask',    when: [['list', '=', 'other']], rules: ['kinds'] },
    { t: 'withtax',  s: 'withtax', doc: 'none',   next: 'tax',    when: [['list', '=', 'general']], rules: ['noapp', 'pct', 'receipt', 'live'] }
  ],
  askAfter: [],
  checklist: [
    { id: 'pay',    on: ['withtax'], rule: 'pct', rows: [[[], 'applies', 'dl_pay']] },
    { id: 'upic',   on: ['withtax'], rule: 'live', rows: [[[], 'applies', 'dl_upic']] },
    { id: 'year',   on: ['withtax'], rule: 'receipt', rows: [[[], 'applies', 'dl_year']] },
    { id: 'others', on: ['withtax'], rule: 'others', rows: [[[], 'depends', 'dl_other']] },
    { id: 'noapp',  on: ['withtax'], rule: 'noapp', rows: [[[], 'notneeded', 'dl_noapp']] },
    { id: 'who',    on: ['withtax'], rule: 'who', rows: [[[['tenure', '=', 'own']], null], [[], 'unresolved', 'dl_who']] },
    { id: 'ndfee',  on: ['counts'], rule: 'ndfee', rows: [[[], 'applies', 'nd_fee']] },
    { id: 'ndcheck', on: ['counts'], rule: 'ndnone', rows: [[[], 'applies', 'nd_check']] },
    { id: 'ndother', on: ['counts'], rule: 'ndother', rows: [[[], 'depends', 'dl_other']] },
    { id: 'ndnoapp', on: ['counts'], rule: 'ndnone', rows: [[[], 'notneeded', 'nd_noapp']] },
    { id: 'ask',    on: ['handover', 'unclear'], rule: null, rows: [[[['doc', 'in', ['letter', 'note']]], 'applies', 'askoffice']] }
  ]
};
if (typeof module !== 'undefined') module.exports = { PACKS };
