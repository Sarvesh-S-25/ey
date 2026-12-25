# OpenShutter

**Does my shop need a licence?** OpenShutter is a voice guide that gets small shops in India ready for their trade licence, in the owner's own language.

**[Try the demo](https://sarvesh-s-25.github.io/ey/)** (use Google Chrome for the microphone)

The owner talks about the shop and the page reads the facts back. After a yes, it shows a licence pack: the answer, the papers to gather, the rule behind each line and a draft form.

This is a student project for EY Techathon 7.0, Challenge III, Problem Statement 3 (AI for every business). It is a demo. It is not run by EY or by any government office, it sends nothing to a government site, and only the municipality can give a licence.

## What works today

- Talking or typing in English, Hindi, Bengali, Marathi, Telugu and Tamil.
- Rules for Tamil Nadu and Delhi. For any other place it gives no answer and writes a question letter to the local office.
- Fixed rules choose the answer, so the same facts give the same answer in every language.
- "Try a situation" plays ready-made shops, and "Run the checks" repeats the main tests inside the page.

## What it does not do yet

- It uses no AI. It matches words from lists. Speech and AI services are planned for the next round.
- The rules for the MCD area of Delhi come from news reports. We have not seen the official order.
- Native speakers have not checked the Bengali, Marathi and Telugu.
- No shop owner has used it yet.

The rules were last checked on 24 and 25 December 2026. Rules change, so ask the municipality before you act on an answer.

## Your voice and your data

The page saves nothing. If you use the microphone, your browser's own speech service hears your voice. In Chrome, that service is Google's. Please don't say an Aadhaar number.

## Run it yourself

`index.html` is the whole demo. Download it and open it in a browser.

To change it you need [Node.js](https://nodejs.org). There is nothing else to install.

```
node build.js        puts src/ and the test shops into index.html
node test/run.js     checks the answers, sentences, drafts and safe talk
node test/page.js    checks the page in Google Chrome (Windows paths)
```

## Where things are

| File | What is in it |
| --- | --- |
| `src/pack_tn.js` | Rules for Tamil Nadu, with clause, source and page |
| `src/pack_dl.js` | Rules for Delhi: the NDMC and MCD areas |
| `src/text.js` | Every sentence the page says, in six languages |
| `src/words.js` | The words it understands, in six languages |
| `src/engine.js` | Reads the rules from the top and picks the answer |
| `src/talk.js`, `src/understand.js` | The conversation, and how facts are found in a sentence |
| `src/drafts.js` | The draft form, the question letter and the hand-over note |
| `test/shops.js` | 82 made-up shops and the answers they should get |
| `test/phrases.js` | Sentences and the facts they should give |
