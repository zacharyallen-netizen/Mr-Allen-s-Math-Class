// Plays the Welcome Back Review and the Bonus Review like a student, laptop and phone. Nothing leaves the computer.
//   python3 -m http.server 8765 --bind 127.0.0.1  (repo root), then  NODE_PATH=/opt/npm-tools/node_modules node _build/welcome_back/test.js [shots folder]
const { chromium } = require('playwright'); const SH = process.argv[2]; let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  async function open(w, h, url, o) { const c = await b.newContext({ viewport: { width: w, height: h }, ...(o || {}) }), p = await c.newPage(), posts = []; p.errs = []; p.posts = posts; p.on('pageerror', e => p.errs.push(e.message));
    await p.route(u => u.hostname !== '127.0.0.1', r => { const q = r.request(); if (q.method() === 'POST') { posts.push(JSON.parse(q.postData())); return r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true,"name":"Test Student"}' }); } return r.abort(); });
    await p.goto('http://127.0.0.1:8765/grade8/' + url); await p.waitForTimeout(700); return p; }
  for (const [w, h, wrong] of [[1366, 768, 0], [390, 780, 1]]) {
    const tag = w + 'px', p = await open(w, h, 'welcome-back-review.html?debug', w < 500 ? { hasTouch: true, isMobile: true } : { reducedMotion: 'no-preference' });
    const shot = async n => { if (SH) await p.screenshot({ path: `${SH}/${w}-${n}.png` }); };
    await shot('00'); await p.click('#card .b.gold'); if (!await p.isVisible('#wm')) fail(tag + ' blank name let through'); await p.fill('#wn', 'Test Student'); await p.click('#card .b.gold');
    const N = await p.evaluate(() => __WB.steps.length);
    for (let i = 1; i < N - 1; i++) {
      const s = await p.evaluate(i => { const s = __WB.steps[i]; return { at: __WB.S.i, k: s.k, id: s.id, n: s.n, w: s.w && Object.keys(s.w), c: s.c && s.c.map(c => !c[1]), o: s.o && s.o.length, balls: s.balls && s.balls.map(b => b[1]) }; }, i);
      if (s.at !== i) { fail(tag + ' expected step ' + i + ' at ' + s.at); break; } await p.waitForTimeout(380); await shot(String(i).padStart(2, '0') + 'a');
      const B = n => p.locator('#card .op').nth(n), skip = await p.textContent('#nx'); if (!/Skip/.test(skip)) fail(tag + ' step ' + i + ' starts as done');
      if (s.k === 'brk') await B(wrong ? s.o - 1 : 0).click();
      if (s.k === 'q') {
        if (s.c) { if (s.c.filter(Boolean).length !== 1) fail(s.id + ' right choices'); if (wrong) { for (let j = 0; j < s.c.length; j++) if (!s.c[j] && await B(j).isEnabled()) { await B(j).click(); if (!/Not yet|how it works/.test(await p.textContent('#card .fb'))) fail(s.id + ' no note'); } if (s.c.length === 3) await B(s.c.indexOf(true)).click(); } else await B(s.c.indexOf(true)).click(); }
        else { if (wrong) { for (const v of s.w.slice(0, 1)) { await p.fill('#card .numr input', v); await p.click('#card .numr .b'); if (!/Not yet/.test(await p.textContent('#card .fb'))) fail(s.id + ' ' + v); } } await p.fill('#card .numr input', String(s.n)); await p.click('#card .numr .b'); if (!/Yes|got it/.test(await p.textContent('#card .fb'))) fail(s.id + ' right answer not taken'); }
      }
      if (s.k === 'sort') for (const r of s.balls) { if (wrong) { await B(r ? 1 : 0).click(); await p.waitForTimeout(1000); } await B(r ? 0 : 1).click(); await p.waitForTimeout(640); }
      if (s.k === 'elev') for (let j = 0; j < 5; j++) await p.click('#dn');
      if (s.k === 'dec') for (let j = 0; j < 5; j++) await p.click('#hl');
      if (s.k === 'scale') { if (wrong) { await B(2).click(); await p.waitForTimeout(300); await shot('scale-tip'); await p.waitForTimeout(1400); } await B(1).click(); await B(0).click(); await B(0).click(); await B(3).click(); }
      if (s.k === 'race') for (let j = 0; j < 3; j++) { await B(j).click(); await p.waitForTimeout(1750); if (j === 0) await shot('race1'); }
      if (s.k === 'flip') { await p.focus('#fr'); for (let j = 0; j < 3; j++) await p.keyboard.press('ArrowLeft'); }
      if (s.k === 'lines') await p.locator('#lsv [data-a="0-0"]').click();
      await p.waitForTimeout(250); await shot(String(i).padStart(2, '0') + 'b');
      const t = await p.textContent('#nx'); if (t !== 'Next') fail(tag + ' step ' + i + ' ' + s.id + ' not ready: ' + t);
      const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (ov > 1) fail(tag + ' sideways scroll ' + ov + ' at ' + s.id);
      await p.click('#nx');
    }
    await p.waitForTimeout(900); await shot('end'); if (SH) await p.screenshot({ path: `${SH}/${w}-endfull.png`, fullPage: true });
    const links = await p.$$eval('.nx a', a => a.map(x => x.getAttribute('href') + (x.className ? '*' : ''))); console.log(tag, 'end links', links.join(' '));
    await p.click('#ssbtn'); await p.waitForTimeout(1800); const P = p.posts.filter(x => x.kind === 'practice');
    console.log(tag, 'posts', P.map(x => x.page + ' | ' + x.items.length + ' items, first-try ' + x.items.reduce((a, i) => a + i.first, 0) + ', final ' + x.items.reduce((a, i) => a + i.final, 0) + ', skipped ' + x.skipped.length).join('  ||  ')); if (P[1]) console.log('   ', P[1].items.map(i => i.label).join(' ; ')); if (P.length !== 2) fail(tag + ' expected 2 posts, got ' + P.length);
    await p.reload(); await p.waitForTimeout(600); if (!/Keep going/.test(await p.textContent('#card'))) fail(tag + ' spot not kept'); await p.click('#card .b.gold'); await p.waitForTimeout(300); if (await p.evaluate(() => __WB.S.i) !== N - 1) fail(tag + ' came back to the wrong place'); await p.waitForTimeout(1500);
    if (p.posts.filter(x => /Break/.test(x.page)).length > 1) fail('break answers sent twice'); if (p.errs.length) fail(tag + ' errors ' + p.errs.slice(0, 3));
  }
  { const p = await open(1366, 768, 'welcome-back-review.html', { reducedMotion: 'reduce' }); await p.fill('#wn', 'Test Student'); await p.click('#card .b.gold'); for (let i = 0; i < 25; i++) await p.click('#nx'); if (p.errs.length) fail('reduced motion ' + p.errs[0]); if (!/You built it|Keep going|All done/.test(await p.textContent('#wbk'))) fail('skip to end'); }
  { const p = await open(1366, 900, 'welcome-back-bonus.html'); await p.evaluate(() => { localStorage.setItem('oat-mode', 'all-test'); localStorage.setItem('fluencyLabStudentName', 'Test Student'); }); await p.reload(); await p.waitForTimeout(1500);
    const r = await p.evaluate(async () => { const out = []; for (const [si, sec] of PRACTICE.data.secs.entries()) for (const pr of sec.probs) { const c = document.getElementById('s' + si + 'p' + pr.n), n = t => String(t).replace(/<[^>]+>/g, '').replace(/\s+/g, '').toLowerCase(), tb = [...c.querySelectorAll('.ta-btn')], rt = tb.filter(x => n(x.dataset.t || x.innerHTML) === n(pr.ans) || n(x.textContent) === n(pr.ans)); let h = ''; if (tb.length) { if (rt.length !== 1) { out.push(sec.title[0] + pr.n + ' taps ' + tb.map(x => x.textContent).join('|')); continue; } rt[0].click(); } else { const i = c.querySelector('input'); i.value = String(pr.ans).replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/, '$1/$2'); i.dispatchEvent(new Event('input', { bubbles: true })); } const k = [...c.querySelectorAll('button')].find(x => /^Check/.test(x.textContent)); if (k && !tb.length) k.click(); await new Promise(r => setTimeout(r, 60)); h = (c.querySelector('.pr-fb') || {}).textContent || ''; if (!/✓|correct|yes|right|nice/i.test(h) || /not yet/i.test(h)) out.push(sec.title[0] + pr.n + ' → ' + h.slice(0, 80)); } return { out, n: ScoreSend.order.length, fin: ScoreSend.count().fin }; });
    console.log('bonus', JSON.stringify(r)); if (r.out.length || r.n !== 21 || r.fin !== 21) fail('bonus'); if (p.errs.length) fail('bonus ' + p.errs[0]); }
  { const p = await open(390, 780, 'welcome-back-bonus.html'); const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (ov > 1) fail('bonus phone scroll ' + ov); if (SH) await p.screenshot({ path: SH + '/bonus390.png' }); }
  await b.close(); console.log(bad ? bad + ' problems' : 'All good.'); process.exit(bad ? 1 : 0);
})();
