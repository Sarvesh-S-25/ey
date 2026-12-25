// Turns what the owner said, in any of the six languages, into facts. This demo works offline with word lists.
// In the full version Claude does this step. Either way the owner hears every fact read back before anything is decided.
if (typeof require !== 'undefined') { Object.assign(globalThis, require('./words.js')); }

const DIGIT_SETS = ['०', '০', '౦', '௦'];
function plain(text) {
  let s = String(text).normalize('NFC').toLowerCase().replace(/[\u200c\u200d\u093c\u09bc]/g, '').replace(/[’‘]/g, "'");
  for (const zero of DIGIT_SETS) s = s.replace(new RegExp('[' + zero + '-' + String.fromCharCode(zero.charCodeAt(0) + 9) + ']', 'g'), d => String(d.charCodeAt(0) - zero.charCodeAt(0)));
  return s.replace(/(\d),(?=\d)/g, '$1');
}
const rx = source => new RegExp(plain(source), 'u');
const WORDS = Object.fromEntries(Object.entries({
  dk: "don'?t know|do not know|not sure|no idea|can'?t say|\\bpata nahi|\\bteriyad|\\bteriyal|पता नहीं|मालूम नहीं|नहीं पता|याद नहीं|জানি না|জানা নেই|মনে নেই|माहीत नाही|माहिती नाही|ठाऊक नाही|తెలియదు|తెలీదు|గుర్తులేదు|తెలియట్లేదు|தெரியாது|தெரியல|தெரியவில்லை|ஞாபகம் இல்ல",
  person: "\\b(talk|speak) to (a |some)?(person|human|one|body)|\\bhuman\\b|\\breal person|किसी व्यक्ति से|इंसान से|आदमी से बात|মানুষের সঙ্গে কথা|লোকের সঙ্গে কথা|माणसाशी|व्यक्तीशी|మనిషితో|వ్యక్తితో మాట్లాడ|நபரிடம் பேச|ஆளிடம் பேச|ஆள்கிட்ட பேச",
  submit: "\\bsubmit|\\bapply (it )?for me|\\bfile it|\\bapprove|जमा कर|आवेदन कर दो|आवेदन कर दीजिए|मंजूर कर दो|मंजूर कर दीजिए|জমা দিয়ে|জমা দাও|জমা দিন|মঞ্জুর করে|मंजूर करा|सादर करा|अर्ज करून द्या|సమర్పించ|మంజూరు చేయ|అప్లై చేసి పెట్ట|சமர்ப்பி|அப்ளை பண்ணிக் ?கொடு|அனுமதி கொடு",
  again: "\\bstart (again|over)|\\brestart|फिर से शुरू|আবার শুরু|पुन्हा सुरू|మళ్లీ మొదలు|மீண்டும் தொடங்கு",
  shopsact: "\\bshops? (and establishments? )?act|\\bshops? (and )?establishment|\\bgumasta|\\bgumashta|शॉप्?स? एक्ट|शॉप्स अॅक्ट|शॉप्स ॲक्ट|दुकान एवं प्रतिष्ठान|दुकान और प्रतिष्ठान|दुकाने व आस्थापना|गुमास्ता|শপস? (আইন|অ্যাক্ট|অ্যান্ড)|షాప్స్ (చట్టం|యాక్ట్|అండ్)|ஷாப்ஸ் (ஆக்ட்|ஆக்ட்டில்)|கடைகள் (மற்றும் )?நிறுவன",
  renew: "\\brenew|रिन्यू|नवीनीकरण|রিনিউ|নবায়ন|नूतनीकरण|రెన్యూ|పునరుద్ధ|புதுப்பி|ரினிவல்|ரின்யூ",
  refused: "\\brefus|\\breject|\\bdenied|\\bturned (me |us |it )?down|नामंजूर|खारिज|रिजेक्ट|নাকচ|রিজেক্ট|नाकार|తిరస్కరి|రిజెక్ట్|நிராகரி|ரிஜெக்ட்",
  notice: "\\bnotice\\b|\\bseal(ed|ing)?\\b|नोटिस|नोटीस|सील|নোটিস|নোটিশ|সিল কর|నోటీసు|సీల్|நோட்டீஸ்|சீல் வை",
  dues: "\\bdues?\\b|\\bowe\\b|\\bunpaid|\\bpending (tax|fee)|\\barrears|बकाया|टैक्स बाकी|शुल्क बाकी|বকেয়া|কর বাকি|বাকি আছে|বাকি নেই|थकबाकी|थकले|बाकी आहे|బాకీ|బకాయి|பாக்கி|நிலுவை",
  expired: "\\bexpired?\\b|\\b(run|ran) out|\\blapsed|तारीख निकल|लाइसेंस खत्म|एक्सपायर|মেয়াদ (শেষ|পেরি|ফুরি)|मुदत संपल|परवाना संपल|గడువు (ముగిసి|అయిపో|దాటి)|ఎక్స్‌పైర్|காலாவதி|லைசென்ஸ் முடிஞ்ச|லைசென்ஸ் முடிந்த",
  valid: "\\bstill valid|\\bnot expired|\\bhasn'?t (expired|run out)|अभी चालू|এখনও চালু|এখনো চালু|अजून चालू|ఇంకా చెల్లు|இன்னும் செல்லும்",
  seated: "\\bseat|\\bsit\\b|\\bsitting|\\btables?\\b|\\bdine|बैठ|বসে|বসার|बसून|बसण्या|కూర్చు|உட்கார|அமர்ந்து",
  parcel: "\\btake ?away|\\bparcel|\\bonly delivery|पार्सल|পার্সেল|పార్సిల్|பார்சல்",
  firm: "\\bpartner|साझेदार|पार्टनर|অংশীদার|পার্টনার|भागीदार|భాగస్వా|పార్ట్‌నర్|కూటమి|கூட்டாளி|பார்ட்னர்|கூட்டு",
  company: "\\b(private limited|pvt|registered company|limited company|ltd|llp|our company|a company)\\b|कंपनी|কোম্পানি|కంపెనీ|கம்பெனி",
  own: "\\b(just|only) me\\b|\\bmyself|\\bmy own business|\\bsole\\b|\\balone\\b|\\bi own\\b|सिर्फ मेरा|मेरा ही|मेरा अपना|अकेल|শুধু আমার|আমার একার|একাই|फक्त माझा|माझा एकट|एकट|ఒక్కడిదే|ఒక్కరిదే|ఒక్కదానిదే|నాదే|నేనే|என்னுடையது|என்னோடது|நான் மட்டும்|நான் ஒருவ",
  rented: "\\brent(ed|al)?\\b|किराये|किराए|भाडे|ভাড়া|भाड्या|అద్దె|வாடகை",
  owned: "\\bown (building|place|shop|property)|अपनी जगह|अपना मकान|নিজের জায়গা|নিজের বাড়ি|स्वतःची जागा|సొంత|சொந்த",
  running: "\\balready (open|running)|\\bi run\\b|\\bwe run\\b|\\bhave been running|चला रहा|चला रही|चलाता|चलाती|চালাই|চলছে|चालवतो|चालवते|నడుపుతున్న|நடத்துற|நடத்தி|நடத்துகிற",
  opening: "\\bopening\\b|\\bstart(ing)?\\b|\\bwant to open|\\bplan(ning)? to|खोल|শুরু করছি|খুলছি|খুলব|उघड|सुरू करत|పెడుతున్న|తెరుస్తున్న|ప్రారంభ|ஆரம்பிக்க|தொடங்க|திறக்க",
  rent: "\\b(rent|rental|lease) ?(agreement|deed|paper)|\\blease\\b|किरायानाम|किराया नाम|रेंट एग्रीमेंट|ভাড়ার চুক্তি|ভাড়ার কাগজ|ভাড়ানামা|রেন্ট এগ্রিমেন্ট|भाडेकरार|भाडे करार|అద్దె ఒప్పంద|రెంట్ అగ్రిమెంట్|வாடகை ஒப்பந்த|ரெண்ட் அக்ரிமெண்ட்|வாடகை பத்திர",
  ptax: "\\bproperty tax|\\bhouse tax|\\btax receipt|प्रॉपर्टी टैक्स|संपत्ति कर|सम्पत्ति कर|সম্পত্তি কর|প্রপার্টি ট্যাক্স|मालमत्ता कर|प्रॉपर्टी टॅक्स|ఆస్తి పన్ను|ప్రాపర్టీ టాక్స్|சொத்து ?வரி",
  gst: "\\bgst|जीएसटी|জিএসটি|జీఎస్టీ|ஜிஎஸ்டி",
  noneOf: "\\bnone\\b|\\bnothing\\b|\\bno papers?\\b|कोई नहीं|कुछ नहीं|कोई भी नहीं|কোনোটাই নেই|কোনোটাই না|কিছুই নেই|একটাও নেই|काहीच नाही|एकही नाही|ఏదీ లేదు|ఏమీ లేదు|ఏవీ లేవు|எதுவும் இல்ல|எதுவுமே இல்ல|ஒன்றும் இல்ல",
  mcd: "\\bmcd\\b|\\bmunicipal corporation of delhi|एमसीडी|दिल्ली नगर निगम|এমসিডি|ఎంసీడీ|எம்சிடி",
  ndmc: "\\bndmc\\b|\\bnew delhi municipal|एनडीएमसी|এনডিএমসি|ఎన్డీఎంసీ|என்டிஎம்சி",
  otheroffice: "\\bcantonment|\\banother office|छावनी|कोई और दफ|অন্য অফিস|दुसरे कार्यालय|వేరే కార్యాలయ|வேறு அலுவலக",
  fssai: "\\bfssai|\\bfood (licen[cs]e|registration)|एफएसएसएआई|फूड (लाइसेंस|पंजीकरण)|এফএসএসএআই|ఎఫ్ఎస్ఎస్ఏఐ|உணவு (லைசென்ஸ்|பதிவு)",
  corporation: "\\bcorporation|नगर निगम|महानगरपालिका|মহানগর|কর্পোরেশন|కార్పొరేషన్|மாநகராட்சி|கார்ப்பரேஷன்",
  village: "\\bvillage|\\bgram panchayat|ग्राम पंचायत|गांव|गाँव|গ্রাম|ग्रामपंचायत|गाव|గ్రామ|கிராம|(^|\\s)ஊராட்சி",
  town: "\\btown panchayat|\\bnagar panchayat|नगर पंचायत|नगरपंचायत|টাউন পঞ্চায়েত|নগর পঞ্চায়েত|పట్టణ పంచాయతీ|నగర పంచాయతీ|பேரூராட்சி",
  municipality: "\\bmunicipality|नगर पालिका|नगरपालिका|পুরসভা|পৌরসভা|మున్సిపాలిటీ|పురపాలక|நகராட்சி"
}).map(([k, v]) => [k, rx(v)]));

const YES = new Set(['yes', 'yeah', 'yep', 'right', 'correct', 'ok', 'okay', 'sure', 'true', 'haan', 'han', 'ha', 'ji', 'sahi', 'aama', 'aamaa', 'amam', 'sari', 'avunu', 'sare', 'hoy', 'ho', 'thik',
  'हां', 'हाँ', 'हा', 'जी', 'सही', 'ठीक', 'बिल्कुल', 'हो', 'होय', 'बरोबर', 'হ্যাঁ', 'হ্যা', 'হাঁ', 'ঠিক', 'হুম', 'অবশ্যই', 'అవును', 'ఔను', 'సరే', 'హా', 'ఆ', 'కరెక్ట్', 'ఆம்', 'ஆம்', 'ஆமா', 'ஆமாம்', 'சரி', 'ஓகே', 'கரெக்ட்',
  'है', 'हैं', 'आहे', 'আছে', 'ఉంది', 'ఉన్నాయి', 'இருக்கு', 'இருக்கிறது', 'உள்ளது', 'உண்டு'].map(plain));
const NO = new Set(['no', 'nope', 'not', "don't", 'dont', "doesn't", "haven't", "hasn't", "isn't", 'never', 'without', 'nahi', 'nahin', 'nai', 'illai', 'illa', 'ledu', 'kadu', 'naahi',
  'नहीं', 'नही', 'ना', 'न', 'नाही', 'नाहीत', 'नको', 'নেই', 'না', 'নয়', 'নাই', 'লাগবে না', 'లేదు', 'లేవు', 'కాదు', 'వద్దు', 'இல்லை', 'இல்ல', 'இல்லே', 'கிடையாது', 'வேண்டாம்'].map(plain));
const tokens = s => s.split(/[\s,.;:!?।()"“”/–—]+/).filter(Boolean);
const INDIC = /[\u0900-\u0dff]/;

// Is a word said to be there or not there? English puts "no" before the word, Indian languages put it after.
function polarity(s, pattern) {
  const at = s.search(pattern);
  if (at < 0) return undefined;
  const found = s.match(pattern)[0], after = s.slice(at + found.length), before = s.slice(0, at);
  const isNo = t => NO.has(t) || /(இல்லை|இல்ல|లేదు|లేవు|నాహి)$/.test(t);
  if (INDIC.test(s) || /\b(nahi|nahin|illai|illa|ledu|hai|irukku|undi)\b/.test(s)) {
    for (const t of tokens(after)) { if (isNo(t)) return 'no'; if (YES.has(t)) return 'yes'; }
    return 'yes';
  }
  const marks = before.match(/\b(no|not|don'?t|doesn'?t|haven'?t|hasn'?t|without|nor|never|but|and have|also have|with|yes)\b/g);
  const last = marks && marks[marks.length - 1];
  return last && !/^(but|and have|also have|with|yes)$/.test(last) ? 'no' : 'yes';
}

function yesNo(s) {
  if (WORDS.dk.test(s)) return 'dk';
  const t = tokens(s);
  if (t.some(w => NO.has(w))) return 'no';
  return t.some(w => YES.has(w)) ? 'yes' : undefined;
}

const HUNDREDS = { 'one hundred': 100, 'two hundred': 200, 'three hundred': 300, 'four hundred': 400, 'five hundred': 500, 'six hundred': 600, 'seven hundred': 700, 'eight hundred': 800, 'nine hundred': 900, 'one thousand': 1000, 'a thousand': 1000,
  'एक सौ': 100, 'दो सौ': 200, 'तीन सौ': 300, 'चार सौ': 400, 'पांच सौ': 500, 'पाँच सौ': 500, 'छह सौ': 600, 'छः सौ': 600, 'सात सौ': 700, 'आठ सौ': 800, 'नौ सौ': 900, 'एक हजार': 1000,
  'একশো': 100, 'দুশো': 200, 'তিনশো': 300, 'চারশো': 400, 'পাঁচশো': 500, 'ছশো': 600, 'সাতশো': 700, 'আটশো': 800, 'নশো': 900, 'এক হাজার': 1000,
  'शंभर': 100, 'दोनशे': 200, 'तीनशे': 300, 'चारशे': 400, 'पाचशे': 500, 'सहाशे': 600, 'सातशे': 700, 'आठशे': 800, 'नऊशे': 900,
  'రెండు వందల': 200, 'మూడు వందల': 300, 'నాలుగు వందల': 400, 'ఐదు వందల': 500, 'ఆరు వందల': 600, 'ఏడు వందల': 700, 'ఎనిమిది వందల': 800, 'తొమ్మిది వందల': 900, 'వెయ్యి': 1000,
  'இருநூறு': 200, 'முந்நூறு': 300, 'முன்னூறு': 300, 'நானூறு': 400, 'ஐநூறு': 500, 'அறுநூறு': 600, 'எழுநூறு': 700, 'எண்ணூறு': 800, 'தொள்ளாயிரம்': 900, 'ஆயிரம்': 1000 };
const FEET = plain("sq\\.? ?f(ee|oo)?t|square ?f(ee|oo)t|sqft|sft|वर्ग ?फ[ुी]ट|स्क्वायर फ[ुी]ट|चौरस फ[ुू]ट|स्क्वेअर फ[ुू]ट|বর্গ ?ফ[ুি]ট|স্কোয়ার ফ[ুি]ট|చదరపు అడుగు|చ\\.? ?అ|స్క్వేర్ ఫీట్|சதுர ?அடி|சதுரடி|ஸ்கொயர் ?ஃ?[பஃ]");
const METRE = plain("sq\\.? ?m(etre|eter|trs?)?s?\\b|square met(re|er)|वर्ग ?मीटर|चौरस मीटर|বর্গ ?মিটার|చదరపు మీటర|சதுர ?மீட்டர்");
const YARD = plain('gaj\\b|sq\\.? ?y(ar)?ds?|square yard|वर्ग ?गज|गज');
const TIMES = plain("(?:feet|foot|ft|'|फुट|फीट|फूट|ফুট|అడుగులు|அடி)? ?(?:x|×|\\*|by|into|बाई|बाय|गुणा|गुणिले|বাই|গুণ|బై|ఇంటూ|பை|இன்டூ|-?க்கு) ?");
function areaIn(s, bareNumber) {
  let m = s.match(new RegExp('(\\d{1,3}) ?' + TIMES + '(\\d{1,3})', 'u'));
  if (m) return Math.round(m[1] * m[2]);
  m = s.match(new RegExp('(\\d{1,5}(?:\\.\\d+)?) ?(?:' + METRE + ')', 'u'));
  if (m) return Math.round(m[1] * 10.764);
  m = s.match(new RegExp('(\\d{1,5}(?:\\.\\d+)?) ?(?:' + YARD + ')', 'u'));
  if (m) return Math.round(m[1] * 9);
  m = s.match(new RegExp('(\\d{1,6}(?:\\.\\d+)?) ?(?:' + FEET + ')', 'u'));
  if (m) return Math.round(+m[1]);
  const word = Object.keys(HUNDREDS).sort((a, b) => b.length - a.length).find(w => s.includes(plain(w)));
  if (word && (bareNumber || new RegExp(FEET, 'u').test(s))) return HUNDREDS[word];
  if (bareNumber && (m = s.match(/(^|[^\d])(\d{2,6})([^\d]|$)/))) return +m[2];
  return undefined;
}

const TRADE_RX = Object.entries(TRADES).filter(([, t]) => t.words).map(([id, t]) => [id, rx(t.words)]);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Tamil town names change their ending inside a sentence: சேலம் becomes சேலத்துல, கரூர் becomes கரூரில்
function townStem(name) {
  if (/[a-z]/.test(name)) return '\\b' + esc(name);
  if (/ம்$/.test(name)) return esc(name) + '|' + esc(name.slice(0, -2)) + 'த்த';
  return esc(/்$/.test(name) ? name.slice(0, -1) : name);
}
const TOWN_RX = Object.entries(TOWNS).map(([id, t]) => [id, new RegExp([...t.slice(2, 7), ...(t[7] ? t[7].split('|') : [])].map(n => townStem(plain(n))).join('|'), 'u')]);
const STATES = [['TN', rx('\\btamil ?nadu|तमिलनाडु|तमिल नाडु|तामिळनाडू|তামিলনাড়ু|তামিলনাডু|తమిళనాడు|தமிழ் ?நாடு|தமிழ்நாட்ட')], ['DL', rx('\\bdelhi|दिल्ली|দিল্লি|ఢిల్లీ|டெல்லி')],
  ['--', rx("\\b(kerala|karnataka|andhra|telangana|maharashtra|gujarat|goa|rajasthan|punjab|haryana|himachal|uttarakhand|uttar pradesh|madhya pradesh|bihar|jharkhand|chhattisgarh|odisha|orissa|west bengal|assam|tripura|manipur|meghalaya|mizoram|nagaland|sikkim|arunachal|puducherry|pondicherry|kashmir|ladakh|chandigarh|another state|other state)|केरल|कर्नाटक|आंध्र|तेलंगाना|तेलंगणा|महाराष्ट्र|गुजरात|राजस्थान|पंजाब|हरियाणा|उत्तर प्रदेश|मध्य प्रदेश|बिहार|झारखंड|छत्तीसगढ|ओडिशा|पश्चिम बंगाल|असम|दूसरे राज्य|दुसर[ेा] राज्य|কেরল|কর্ণাটক|অন্ধ্র|তেলেঙ্গানা|মহারাষ্ট্র|গুজরাট|বিহার|ঝাড়খণ্ড|ওড়িশা|পশ্চিমবঙ্গ|পশ্চিম বঙ্গ|আসাম|অন্য রাজ্য|కేరళ|కర్ణాటక|ఆంధ్ర|తెలంగాణ|మహారాష్ట్ర|వేరే రాష్ట్ర|கேரள|கர்நாடக|ஆந்திர|தெலங்கான|மகாராஷ்டிர|புதுச்சேரி|வேறு மாநில")]];

// asked: the fact the app has just asked about, so that "yes", "300" or "none" can be read in context
function understand(text, asked) {
  const s = plain(text), out = {}, has = {}, W = WORDS, says = k => W[k].test(s);
  const intent = says('person') ? 'person' : says('again') ? 'again' : says('submit') ? 'submit' : undefined;
  const trade = TRADE_RX.find(([, r]) => r.test(s)), town = TOWN_RX.find(([, r]) => r.test(s)), state = STATES.find(([, r]) => r.test(s));
  if (trade) out.trade = trade[0];
  if (town) { out.town = town[0]; out.state = TOWNS[town[0]][0]; out.place = out.state === 'TN' ? TOWNS[town[0]][1] : undefined; }
  else if (state) { out.state = state[0]; }
  const area = areaIn(s, asked === 'area');
  if (area) out.area = area;
  if (says('refused')) out.purpose = 'refused';
  else if (says('notice')) out.purpose = 'notice';
  else if (says('renew')) out.purpose = 'renew';
  if (says('shopsact')) out.shopsact = polarity(s, W.shopsact);
  for (const p of ['rent', 'ptax', 'gst']) if (says(p)) has[p] = polarity(s, W[p]);
  if (says('company')) out.owner = 'company'; else if (says('firm')) out.owner = 'firm'; else if (says('own')) out.owner = 'own';
  if (says('rented')) out.tenure = 'rent'; else if (says('owned')) out.tenure = 'own';
  if (says('valid')) out.expired = 'no'; else if (says('expired')) out.expired = polarity(s, W.expired);
  if (says('dues') && asked !== 'dues') out.dues = polarity(s, W.dues);
  if (says('parcel')) out.seating = 'no'; else if (says('seated')) out.seating = polarity(s, W.seated);
  if (says('ndmc')) out.dlarea = 'ndmc'; else if (says('otheroffice')) out.dlarea = 'otheroffice'; else if (says('mcd')) out.dlarea = 'mcd';
  if (says('gst')) out.gstreg = polarity(s, W.gst);
  if (says('fssai')) out.fssai = polarity(s, W.fssai);
  if (says('running')) out.started = 'yes'; else if (says('opening')) out.started = 'no';
  const people = s.match(/(\d{1,4}) ?(workers|people|employees|staff|लोग|कर्मचारी|मजदूर|জন|কর্মী|कामगार|जण|మంది|పనివార|பேர்|பணியாளர்|ஆட்கள்)/u);
  if (people) out.workers = +people[1];
  const yn = yesNo(s);
  if (asked === 'place' && !town) {
    const kind = ['corporation', 'town', 'village', 'municipality'].find(says) || (yn === 'dk' ? 'dk' : undefined);
    if (kind) out.place = kind;
  }
  if (asked === 'paper') {
    if (says('noneOf') || (yn === 'no' && !Object.keys(has).length)) Object.assign(has, { rent: has.rent || 'no', ptax: has.ptax || 'no', gst: has.gst || 'no' });
  } else if (asked === 'area' && yn === 'dk' && !area) out.area = 'dk';
  else if (['shopsact', 'samecert', 'dues', 'expired', 'seating', 'gstreg', 'fssai'].includes(asked) && out[asked] === undefined && yn) { if (!(asked === 'seating' && yn === 'dk')) out[asked] = yn; }
  else if (asked === 'dlarea' && yn === 'dk' && !out.dlarea) out.dlarea = 'dk';
  if (Object.keys(has).length) out.has = has;
  for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k];
  return { intent, facts: out, yn };
}

// Aadhaar, phone and bank numbers never go any further than this line
const LONG_NUMBER = /\+?(?:[\d०-९০-৯౦-౯௦-௯][\s-]?){9,18}[\d०-९০-৯౦-౯௦-௯]/gu;
const maskNumbers = text => { const clean = String(text).replace(LONG_NUMBER, '••••'); return { text: clean, masked: clean !== String(text) }; };

if (typeof module !== 'undefined') module.exports = { understand, maskNumbers, plain, areaIn, polarity, yesNo };
