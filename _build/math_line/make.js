// Builds math-line-data.js (the facts for the scrolling line, math-line.js) from math-facts.html, so there is ONE list of facts.
//   node _build/math_line/make.js      (rerun after changing a fact or a history entry on math-facts.html)
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
const s = fs.readFileSync(path.join(ROOT, 'math-facts.html'), 'utf8'), i = s.indexOf('<script>\n"use strict"') + 8;
const js = s.slice(i, s.indexOf('function listFor', i)).replace('"use strict";', '');
const { FACTS, HISTORY } = new Function(js + ';return { FACTS, HISTORY };')();
// one line of plain text: fractions as a/b, superscripts kept, no other tags
const line = h => String(h).replace(/<span class=['"]sf['"]><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '$1/$2').replace(/<\/p>\s*<p>/g, ' ').replace(/<(?!\/?sup>)[^>]+>/g, '').replace(/\s+/g, ' ').trim();
// as many whole sentences as fit (never cut in the middle; initials like "G. H." do not end one)
function first(b) {
  const parts = line(b).split(/(?<=[a-z0-9)°>][.!?])\s+(?=[A-Z0-9“])/); let out = '';
  for (const p of parts) { if ((out + ' ' + p).length > 185) break; out = (out + ' ' + p).trim(); }
  return out;
}
const facts = FACTS.map((f, k) => [k, line(typeof f.title === 'function' ? f.title() : f.title), first((typeof f.body === 'function' ? f.body() : f.body).replace(/<\/p>/g, '</p> '))]);
const hist = HISTORY.map(h => [h.m, h.d, h.y, line(h.t)]);
fs.writeFileSync(path.join(ROOT, 'math-line-data.js'), '/* built by node _build/math_line/make.js from math-facts.html; do not edit by hand */\nwindow.MATH_LINE = ' + JSON.stringify({ facts, hist }) + ';\n');
console.log(facts.length, 'facts', hist.length, 'history'); if (process.argv[2]) facts.forEach(f => console.log(f[0], f[1], '|', f[2]));
