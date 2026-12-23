/* Checks the math in Call the Bluff's makers: node _build/games_dec22/check_bluff.js [show]
   Integers, Fractions: every right line has the value of the problem; the bluffed line does not. Unit 3 equations: the answer makes every right
   line true and the bluffed line false. All decks: right and bluffed work end differently, lines differ where the mistake starts, no NaN. */
const fs = require('fs'), path = require('path'), vm = require('vm');
let src = fs.readFileSync(path.join(__dirname, '../../grade8/call-the-bluff.js'), 'utf8'), kit = fs.readFileSync(path.join(__dirname, '../../grade8/game-kit.js'), 'utf8');
const win = { __GK: {} }, ctx = { window: win, addEventListener() {}, document: { getElementById() { return null; } }, performance, console, Math }; vm.createContext(ctx);
vm.runInContext(kit, ctx); ctx.GK = win.GK; win.GK.run = () => {}; vm.runInContext(src, ctx); const D = win.__GK.DECKS;
const plain = h => { let p; do { p = h; h = h.replace(/<span class="fr"[^>]*><span>((?:(?!<span class="fr").)*?)<\/span><span>((?:(?!<span class="fr").)*?)<\/span><\/span>/g, '{$1/$2}'); } while (h !== p); return h.replace(/<sup>(.*?)<\/sup>/g, '^($1)').replace(/√<span[^>]*>(.*?)<\/span>/g, '√$1').replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ''); };
const js = t => plain(t).replace(/−/g, '-').replace(/(\d+)\{(\d+)\/(\d+)\}/g, '($1+$2/$3)').replace(/[{]/g, '(').replace(/[}]/g, ')').replace(/×|·/g, '*').replace(/÷/g, '/').replace(/^-(\d+)\^\(2\)/, '-($1**2)').replace(/\^/g, '**');
const ev = t => { try { return Function('return (' + t + ')')(); } catch (e) { return null; } }, eq = (a, b) => Math.abs(a - b) < 1e-9; let bad = 0, n = 0, seen = {};
const fail = (d, m, P, b) => { if (bad++ < 25) console.log('FAIL', d, m, '\n  ', plain(P.q), '\n   ', P.L.map(plain).join(' | '), b ? '\n    bluff ' + b.L.map(plain).join(' | ') : ''); };
for (const d in D) D[d].forEach((mk, k) => { for (let r = 0; r < 1500; r++) {
  const P = mk(), all = P.q + P.L.join() + JSON.stringify(P.B); n++; if (/NaN|undefined|Infinity/.test(all)) fail(d, 'text', P);
  P.B.forEach(b => { if (b.i >= P.L.length || plain(b.L[0]) === plain(P.L[b.i])) fail(d, 'same line', P, b); if (plain(b.L[b.L.length - 1]) === plain(P.L[P.L.length - 1])) fail(d, 'same ending', P, b); if (!b.why) fail(d, 'no why', P, b); });
  if (d === 'int' || (d === 'frac')) { const v = ev(js(P.q)); if (v == null) fail(d, 'cannot read ' + js(P.q), P); const val = l => js(l).replace(/^[= ]+/, '').split('=').map(ev);
    if (!/tops/.test(P.L[0])) P.L.forEach(l => val(l).forEach(x => { if (x == null || !eq(x, v)) fail(d, 'line ' + js(l), P); })); else val(P.L[2]).forEach(x => { if (!eq(x, v)) fail(d, 'end', P); });
    P.B.forEach(b => { if (!/bottoms/.test(b.L[0])) b.L.forEach(l => val(l).forEach(x => { if (x == null || eq(x, v)) fail(d, 'bluff is right: ' + js(l), P, b); })); }); }
  if (d === 'u3' && /^Solve/.test(P.q)) { const X = +plain(P.L[P.L.length - 1]).replace(/−/g, '-').replace(/x [=<>] /, ''), lt = />/.test(P.q), T = l => { const t = js(l).replace('Solve ', '').replace(/(\d|\))\(/g, '$1*(').replace(/(\d)x/g, '$1*x').replace(/=/, '=='); return x => Function('x', 'return ' + (/==/.test(t) ? 'Math.abs((' + t.split('==')[0] + ')-(' + t.split('==')[1] + '))<1e-9' : t))(x); };
    const xs = lt ? [X - 1, X - .01, X + .01, X + 2] : [X]; [P.q, ...P.L].forEach(l => xs.forEach(x => { if (T(l)(x) !== (lt ? T(P.q)(x) : true)) fail(d, 'line false at ' + x + ': ' + js(l), P); })); if (!T(P.q)(lt ? X - 1 : X)) fail(d, 'answer', P);
    P.B.forEach(b => { if (xs.every(x => T(b.L[0])(x) === T(P.q)(x))) fail(d, 'bluff true', P, b); }); }
  if (process.argv[2] === 'show' && r < 1) { console.log('\n[' + d + ' ' + k + '] ' + plain(P.q)); console.log('  ' + P.L.map(plain).join('\n  ')); P.B.forEach(b => console.log('   ~' + (b.i + 1) + ': ' + b.L.map(plain).join(' / ') + '\n      why: ' + plain(b.why))); }
} });
console.log(n + ' problems, ' + bad + ' failures'); process.exit(bad ? 1 : 0);
