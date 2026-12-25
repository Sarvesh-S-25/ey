// Puts everything into one HTML file that opens with a double click and needs no internet.
const fs = require('fs'), path = require('path'), at = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const strip = s => s.replace(/^if \(typeof (module|require) !== 'undefined'\).*$/gm, '').replace(/\n{3,}/g, '\n\n');
const files = ['src/text.js', 'src/words.js', 'src/pack_tn.js', 'src/pack_dl.js', 'src/engine.js', 'src/understand.js', 'src/talk.js', 'src/drafts.js', 'src/scenes.js', 'test/shops.js', 'test/phrases.js', 'src/selftest.js', 'src/app.js'];
const js = files.map(f => '// ---- ' + path.basename(f) + '\n' + strip(at(f)).trim()).join('\n\n');
if (/<\/script/i.test(js)) throw new Error('script tag inside the code');
const html = at('src/page.html').replace('/*STYLE*/', () => '\n' + at('src/style.css')).replace('/*SCRIPT*/', () => '\n"use strict";\n' + js + '\n');
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('index.html', Math.round(html.length / 1024) + ' KB');
