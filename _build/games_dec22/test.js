/* Plays every level of the six Dec 22, 2026 games in a real browser. From the repo root:
     python3 -m http.server 8765 --bind 127.0.0.1 &   then   node _build/games_dec22/test.js [game] [shots folder]
   Checks: no page errors, every level can be finished, wrong moves get a note, one right choice and different choices,
   no undefined/NaN, no sideways scroll at 375 and 1366. It never sends anything (requests off this server are blocked). */
const { chromium } = require('playwright');
const only = process.argv[2] && process.argv[2] !== 'all' ? [process.argv[2]] : ['deep-dive', 'potion-lab', 'land-grab', 'call-the-bluff', 'rail-rider', 'mini-golf'], shots = process.argv[3];
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch()); let bad = 0;
  const fail = (g, t) => { bad++; console.log('FAIL', g, t); };
  for (const g of only) for (const [w, h] of [[1366, 768], [375, 740]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), p = await c.newPage();
    await p.route('**/*', r => r.request().url().startsWith('http://127.0.0.1:8765') ? r.continue() : r.abort());
    p.on('pageerror', e => fail(g, w + ' page error: ' + e.message)); p.on('dialog', d => d.dismiss());
    await p.goto('http://127.0.0.1:8765/grade8/' + g + '.html?debug'); await p.waitForFunction(() => window.__GK);
    const n = await p.evaluate(() => __GK.C.levels.length); if (shots) await p.screenshot({ path: `${shots}/${g}-${w}-home.png` });
    for (let l = 0; l < n; l++) {
      await p.evaluate(l => __GK.start(l), l); let steps = 0, wrong = 0;
      while (await p.evaluate(() => !!__GK.G) && steps < 260) {
        const r = await p.evaluate(({ steps }) => {
          const t = document.getElementById('gk').innerText, G = __GK.G, out = []; if (/undefined|NaN|\[object/.test(t)) out.push('bad text: ' + t.slice(0, 200));
          if (document.documentElement.scrollWidth > innerWidth + 1) out.push('sideways scroll ' + document.documentElement.scrollWidth);
          const ch = [...document.querySelectorAll('.gk-ch .gk-c')].map(e => e.innerHTML); if (ch.length && (new Set(ch).size !== ch.length || ch.length < 3)) out.push('choices: ' + ch.join(' | '));
          let w = false; if (steps % 4 === 1 && G.wrong && G.tries < 1) { G.right2 = G.right; G.wrong(); w = true; if (!document.querySelector('.gk-note').textContent.trim() && !/Tap the first|all right/.test(document.getElementById('gk').innerText)) out.push('no note'); }
          return { out, w };
        }, { steps });
        r.out.forEach(o => fail(g, `${w} L${l + 1}: ${o}`)); wrong += r.w;
        if (shots && steps === 2) await p.screenshot({ path: `${shots}/${g}-${w}-L${l + 1}.png` });
        await p.waitForTimeout(r.w ? 730 : 5); await p.evaluate(() => { const G = __GK.G; if (G && G.right) G.right(); }); await p.waitForTimeout(6);
        for (let k = 0; k < 70 && await p.evaluate(() => { const G = __GK.G; return G && G.__s === (document.querySelector('#gkPad') || {}).innerHTML; }); k++) await p.waitForTimeout(15);
        await p.evaluate(() => { const G = __GK.G; if (G) G.__s = (document.querySelector('#gkPad') || {}).innerHTML; }); steps++;
      }
      const end = await p.evaluate(() => document.getElementById('gk').innerText.replace(/\s+/g, ' ').slice(0, 110)); if (steps >= 260 || !/complete/.test(end)) fail(g, `${w} L${l + 1} did not finish: ${end}`); else if (w > 1000) console.log('ok', g, 'L' + (l + 1), steps + ' steps,', wrong + ' wrong |', end);
      if (shots && l === 0) await p.screenshot({ path: `${shots}/${g}-${w}-end.png` });
    }
    await c.close();
  }
  await b.close(); console.log(bad ? bad + ' problems' : 'All six games passed.'); process.exit(bad ? 1 : 0);
})();
