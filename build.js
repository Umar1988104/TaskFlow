// Joins the files in src/ into docs/index.html.  Run: node build.js
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');

const root = __dirname;
const read = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const stop = msg => { console.error('\nBUILD STOPPED, docs/index.html was not changed.\n' + msg); process.exit(1); };

const jsFiles = fs.readdirSync(path.join(root, 'src/js')).filter(f => f.endsWith('.js')).sort();
const parts = jsFiles.map(f => ({ name: 'src/js/' + f, code: read('src/js/' + f) }));
for (const p of parts) {
  try { new vm.Script(p.code, { filename: p.name }); }
  catch (e) { stop('Syntax error:\n' + e.stack.split('\n    at ')[0]); }
}
const js = parts.map(p => p.code).join('');
try { new vm.Script(js); }
catch (e) { stop('The files are fine alone but not together: ' + e.message); }

const css = read('src/styles.css') + '\n' + read('src/ember.css');
const template = read('src/index.template.html');
const html = template
  .replace('/*@include-css*/', () => css)
  .replace('/*@include-js*/', () => js);

// Raise the version only when the code changed, so phones pick up the update.
const info = JSON.parse(read('src/version.json'));
const hash = crypto.createHash('sha256').update(html).digest('hex');
if (hash !== info.hash) {
  if (info.hash) {
    const n = info.version.split('.').map(Number);
    if (n[3] < 99) n[3]++; else { n[2]++; n[3] = 1; }
    info.version = n.map((x, i) => (i ? String(x).padStart(2, '0') : String(x))).join('.');
  }
  info.hash = hash;
  fs.writeFileSync(path.join(root, 'src/version.json'), JSON.stringify(info, null, 2) + '\n');
}
fs.writeFileSync(path.join(root, 'docs/index.html'), html.split('__VERSION__').join(info.version));
console.log('Built docs/index.html, version ' + info.version);
