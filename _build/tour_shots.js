// Retakes the website tour pictures (images/videos/tour/*.jpg, 1280 wide, no student data) and prints the ring boxes for site-video.js.
//   python3 -m http.server 8777 --bind 127.0.0.1   then   NODE_PATH=/opt/npm-tools/node_modules node _build/tour_shots.js
const { chromium } = require('playwright'), path = require('path'), B = process.env.BASE || 'http://127.0.0.1:8777/', OUT = path.join(__dirname, '..', 'images', 'videos', 'tour') + '/';
const J = [
  ['home', 1100, 'index.html', { course: '.course-card.g8', facts: '#math-line .ml-bar' }],
  ['g8', 1900, 'grade8/index.html', { doors: '#this-unit,.doors', units: '#learn .units-grid' }, p => p.click('[data-door="learn"]').then(() => p.evaluate(() => scrollTo(0, 0)))],
  ['nav', 800, 'grade8/index.html', {}, p => p.click('#side-nav .rail [data-open="le"]')],
  ['settings', 800, 'grade8/index.html', { gear: '#side-nav .rail .set', panel: '.ss-panel,#site-settings [role=dialog]' }, p => p.click('#side-nav .rail .set')],
  ['unit', 1400, 'grade8/unit3.html', { goals: '.unit-goals' }],
  ['notes', 1100, 'grade8/unit3-notes.html', { bar: '.nf-top' }],
  ['practice', 900, 'grade8/unit3-practice-1.html', { row: '#s0p1 .pr-row', fb: '#s0p1 .pr-fb' }, async p => { await p.fill('#s0p1 input', '7'); await p.click('#s0p1 .pr-btn'); }],
  ['steps', 950, 'grade8/unit3-practice-1.html', { box: '#s0p1 .sw-host' }, async p => { await p.locator('#s0p1 button', { hasText: /step by step/i }).first().click(); }],
  ['hw', 1034, 'grade8/homework_turn_in.html?hw=3.1', { start: '#hwTop button:has-text("Start")', prob: '.prob' }],
  ['skills', 1100, 'grade8/skill-builders.html', {}], ['eog', 900, 'grade8/8th_grade_eog_hub.html', { path: '.feature-card' }],
  ['arcade', 1500, 'grade8/arcade.html', { games: '#fluency' }], ['reset', 1100, 'grade8/reset-room.html', { ripples: 'text=Ripples >> nth=-1' }],
  ['music', 949, 'grade8/drift.html', { player: 'canvas' }], ['grading', 1300, 'grade8/grading.html', {}]];
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const [n, h, u, R, act] of J) { const p = await b.newPage({ viewport: { width: 1280, height: h } }); await p.route(x => x.hostname !== '127.0.0.1', r => r.abort()); await p.goto(B + u); await p.waitForTimeout(1100); if (act) { await act(p); await p.waitForTimeout(900); }
    const out = {}; for (const k in R) { let x = 1e9, y = 1e9, X = 0, Y = 0; for (const s of R[k].split(',')) { const l = p.locator(s); for (let i = 0; i < Math.min(await l.count(), 4); i++) { const q = await l.nth(i).boundingBox().catch(() => null); if (!q || !q.width || !q.height) continue; x = Math.min(x, q.x); y = Math.min(y, q.y); X = Math.max(X, q.x + q.width); Y = Math.max(Y, q.y + q.height); } } out[k] = X ? [x, y, X - x, Y - y].map(Math.round) : 'none'; }
    console.log(n, JSON.stringify(out)); await p.screenshot({ path: OUT + n + '.jpg', type: 'jpeg', quality: 82 }); await p.close(); }
  await b.close(); })();
