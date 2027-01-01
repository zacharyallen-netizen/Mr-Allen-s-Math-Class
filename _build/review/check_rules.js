/* Automatic checks for Mr. Allen's review rules (_build/review/RULES.md). Run before every push:
     node _build/review/check_rules.js            (exit code 1 = a rule failed; nothing should be published)
   Each check names its rule. Add a check every time Zach reports a problem, so it cannot come back. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const fails = [];
const fail = (rule, where, what) => fails.push(`${rule}  ${where}: ${what}`);

/* B2: a homework choice with 2+ values must say what each value is (Zach, Nov 12, 2026).
   Unlabeled = two or more numbers (not inside an ordered pair) joined by "and" / "," / ";" with no "=" or ":" label,
   unless the question asks for an ORDER, a "between", or select-all of number sets (those lists are the answer itself). */
{
  global.window = {};
  require(path.join(ROOT, 'grade8/homework/choices.js'));
  const MC = window.HW_MC;
  for (const hw in MC) for (const n in MC[hw]) {
    const e = MC[hw][n], cs = Array.isArray(e) ? e : e && e.c, q = (e && e.q) || '';
    if (!Array.isArray(cs)) continue;
    if (/order|least|greatest|between|Tap ALL|consecutive|side lengths make|Which set/i.test(q)) continue;
    cs.forEach((c, i) => {
      const t = typeof c === 'string' ? c : (c && c.t) || '';
      if (!t || /[=:<>≤≥≈]/.test(t)) return;   // a relation sign or a colon labels the value
      const bare = t.replace(/(\d),(\d{3})/g, '$1$2').replace(/\([^)]*\)/g, ' P ').replace(/\{[^}]*\}/g, ' S ');
      const nums = bare.match(/−?\d+(\.\d+)?(\/\d+)?°?/g) || [];
      if (nums.length >= 2 && /\band\b|,|;/.test(bare) && !/[a-z]{3,}/i.test(bare.replace(/\band\b/g, ''))) fail('B2', `HW ${hw} #${n} choice ${'ABCDEF'[i]}`, `"${t}" does not say what each value is`);
    });
  }
}

/* A3/C2 machinery present: the step-by-step tool lines moves up and has the no-loop coach. */
{
  const sw = fs.readFileSync(path.join(ROOT, 'grade8/step-work.js'), 'utf8');
  for (const [rule, needle, what] of [['A3', 'function alignSide', 'moves under matching like terms'], ['A2', 'function alignTrail', 'lined-up written solutions'],
       ['C2', 'function nextMove', 'next good move after repeated misses'], ['C2', "Show me this step", 'way forward after the 3rd miss'], ['C4', 'swHelped', '"(used step help)" record'],
       ['C2', 'function nextMovePow', 'next move for squares / roots / π'], ['C2', 'function nextMoveLine', 'next move for solve-for-y'], ['C2', 'Show me the equation', 'way forward in Write an equation'],
       ['C2', 'You tried this same equation before', 'repeat check in Write an equation'], ['C1', 'moves <i>', 'a true but wrong-way move is not praised']])
    if (!sw.includes(needle)) fail(rule, 'grade8/step-work.js', `missing ${what}`);
}

/* A7: the lined-up redraw of written solutions stays OFF until it passes a check on every solution (review, Nov 12, 2026). */
{
  const fx = fs.readFileSync(path.join(ROOT, 'student-fx.js'), 'utf8');
  if (/aligned-steps\.js\?v=/.test(fx)) fail('A7', 'student-fx.js', 'loads aligned-steps.js again before it passed the every-solution check');
  const sw = fs.readFileSync(path.join(ROOT, 'grade8/step-work.js'), 'utf8');
  if (!/piPart\(inv\)/.test(sw)) fail('A5', 'grade8/step-work.js', 'trail can show the hidden π stand-in (113/355) instead of ÷ kπ');
}

/* E1/C1/B4 (review Nov 12, 2026): homework help must fit the problem.
   - sphere problems never get "square the radius" notes; cube problems never get the cylinder hint
   - "The order is switched" only when the choice really is the right point with x and y switched
   - no note blames "making vertical angles add to 180" (it named the wrong mistake) */
{
  const W = {}; const load = f => new Function('window', fs.readFileSync(path.join(ROOT, f), 'utf8'))(W);   // fresh copies every run (no require cache)
  ['grade8/homework/choices.js', 'grade8/homework/check.js', 'grade8/homework/help.js', 'grade8/homework-check.js'].forEach(load);
  const window = W; let checked = 0;
  const MC = window.HW_MC, HC = window.HWCheck, TX = require(path.join(__dirname, 'hw_problem_text.json'));
  const pair = s => { const m = String(s).replace(/−/g, '-').match(/\((-?[\d.]+),\s*(-?[\d.]+)\)/); return m ? [+m[1], +m[2]] : null; };
  for (const hw in MC) for (const n in MC[hw]) {
    const e = MC[hw][n], cs = Array.isArray(e) ? e : e && e.c, text = ((TX[hw] || {})[n] || '') + ' ' + ((e && e.q) || ''), hint = HC.hint(hw, n);
    if (/cube-shaped|a cube has|the cube has/i.test(text) && /Cylinder/.test(hint)) fail('E1', `HW ${hw} #${n}`, 'cube problem has the cylinder hint');
    if (!Array.isArray(cs)) continue;
    const right = 'ABCDEF'.split('').slice(0, cs.length).filter(L => HC.tap(hw, n, L)); checked++;
    cs.forEach((c, i) => {
      const L = 'ABCDEF'[i]; if (right.includes(L)) return;
      const note = HC.whyTap(hw, n, L) || '', t = typeof c === 'string' ? c : (c.t || '');
      if (/sphere|hemisphere/i.test(text) && /Square it \(r × r\)|HALF the diameter\. Then square|You doubled the radius/.test(note)) fail('E1', `HW ${hw} #${n} ${L}`, 'sphere note says to square the radius');
      if (/making vertical angles add to 180/.test(note)) fail('C1', `HW ${hw} #${n} ${L}`, 'note blames a mistake the student may not have made');
      if (/^The order is switched/.test(note) && right.length === 1) { const a = pair(t), r = pair(typeof cs['ABCDEF'.indexOf(right[0])] === 'string' ? cs['ABCDEF'.indexOf(right[0])] : ''); if (!(a && r && a[0] === r[1] && a[1] === r[0])) fail('C1', `HW ${hw} #${n} ${L}`, '"order is switched" on a choice that is not switched'); }
    });
  }
  if (checked < 400) fail('B4', 'check_rules.js', 'homework help check did not load the homework (' + checked + ' tap problems)');
}
/* (the homework check above must have looked at the problems) */
/* C1: practice/notes/pre-test help picks the right topic for these known questions (tap-answers.js HINTS order). */
{
  global.window = {}; global.document = { createElement: () => ({}), head: { appendChild() {} }, querySelector: () => null, getElementById: () => null };
  delete require.cache[require.resolve(path.join(ROOT, 'grade8/tap-answers.js'))]; require(path.join(ROOT, 'grade8/tap-answers.js'));
  const T = window.TapAnswers;
  for (const [q, want] of [['Estimate √30 (Hint: 25 < 30 < 36)', /perfect squares/], ['A 25-ft ladder slides down a wall. How far is the base from the wall?', /a² \+ b²/],
       ['A baseball diamond is a square with 90-ft sides. How far from home plate to second base?', /a² \+ b²/], ['A can holds 72π in³ and has radius 3 in. How tall is it?', /Cylinder/],
       ['Solve: 3x + 2 > 11', /flip the sign/], ['Of the 50 adults, what percent chose coffee?', /Divide the part/]])
    if (!want.test(T.hint('', q))) fail('C1', 'tap-answers.js', `wrong-topic hint for "${q}"`);
  const l = T.choices('a⁸', { q: 'Simplify a²·a⁵·a' });
  if (/You added the exponents/.test(T.why(l, 'a⁷'))) fail('E1', 'tap-answers.js', 'a²·a⁵·a → a⁷ is told "you added the exponents" (the mistake is forgetting a = a¹)');
}

/* C2: every homework "write an equation" problem has an equation to show after the 3rd miss. */
{
  const vm = require('vm'), ctx = { window: {} }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'grade8/homework-steps.js'), 'utf8'), ctx);
  const M = ctx.window.HW_STEPS || {};
  for (const id in M) for (const n in M[id]) { const c = M[id][n]; if (!Array.isArray(c) && c.setup != null && !c.ps && !c.eq) fail('C2', `HW ${id} #${n}`, 'no "Show me the equation" equation (add it to SETUP in _build/test_homework_steps.js and EQ in homework-steps.js)'); }
}

/* C2/C3 (review batch 3, Nov 12, 2026): every kind of page escalates after a miss and never just shows the answer first. */
{
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const need = [
    ['C2', 'grade8/one-at-a-time.js', 'TRY AGAIN ON UNITS 7–9 PRACTICE', 'Units 7–9 practice lets students try again (no lock after one tap)'],
    ['C2', 'grade8/practice/practice-engine.js', 'the 2nd miss opens the hint', 'practice pages open the hint on the 2nd miss'],
    ['C2', 'grade8/homework_turn_in.html', 'You tapped this one before', 'homework taps say when a choice was already tried'],
    ['C2', 'grade8/homework_turn_in.html', 'You tried this same answer before', 'homework numbers say when an answer was already tried'],
    ['C5', 'grade8/eog/eog-unit.js', 'function hideAns', 'EOG first-miss note does not give the answer'],
    ['C1', 'grade8/eog_review.html', 'TapAnswers.miss(correct', 'EOG review names the mistake'],
  ];
  for (const [r, f, needle, what] of need) if (!rd(f).includes(needle)) fail(r, f, 'missing: ' + what);
  for (const f of ['unit1-notes', 'unit2-notes-sci-notation', 'unit2-notes-exponents', 'unit3-notes', 'unit4-notes', 'unit5-notes', 'unit7-notes', 'unit8-notes', 'unit1-tutorial-cube-roots'])
    if (/the correct answer is highlighted in green\. ' \+ \(fb\.dataset\.hint/.test(rd('grade8/' + f + '.html'))) fail('C1', 'grade8/' + f + '.html', 'wrong multiple-choice answer does not name the mistake');
  if (/'√' \+ qHtml\(k\) \+ ' = ' \+ rt/.test(rd('grade8/step-work.js'))) fail('C3', 'grade8/step-work.js', 'square-root preview prints the answer before the student writes it');
  const EM = /<h[1-4][^>]*>[^<]*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  for (const f of fs.readdirSync(path.join(ROOT, 'grade8'))) if (/^unit8.*\.html$/.test(f) && EM.test(rd('grade8/' + f))) fail('D5', 'grade8/' + f, 'emoji in a heading');
}

/* C1/C5/C6 (review batch 4, Nov 12, 2026, "do the rest"). */
{
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const f of ['unit7-practice', 'unit7-practice-1', 'unit7-practice-2', 'unit8-practice', 'unit8-practice-1', 'unit8-practice-2', 'unit9-practice']) {
    const h = rd('grade8/' + f + '.html'); const re = /<button[^>]*onclick="mc\(this,\s*'([^']+)',\s*'((?:[^'\\]|\\.)*)'\)"[^>]*>([\s\S]*?)<\/button>/g; let m, n = 0;
    while ((m = re.exec(h))) { const txt = m[3].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(), right = m[2].replace(/\\'/g, "'").replace(/\s+/g, ' ').trim();
      if (txt !== right && !/data-why="/.test(m[0])) { n++; if (n < 4) fail('C1', 'grade8/' + f + '.html', `wrong choice "${txt}" (${m[1]}) has no note of its own`); } }
  }
  const need = [['C5', 'grade8/notes-tap.js', 'FIRST MISS', 'notes: the first wrong answer names the mistake and lets the student try again'],
    ['C5', 'notes-practice.js', 'tw && tries === 2', 'notes practice: answer + twin only after the 3rd miss'],
    ['C6', 'grade8/step-work.js', 'function guessEq', '"Show me the equation" on practice, notes and pre-tests'],
    ['C6', 'grade8/step-work.js', 'function monoText', '"Show me this step" in the exponent tool'],
    ['A1', 'paper.js', "closest('.np-sol')", 'lined-up notes solutions stay in the answer key']];
  for (const [r, f, needle, what] of need) if (!rd(f).includes(needle)) fail(r, f, 'missing: ' + what);
}

/* E4: no made-up NC standard codes. */
{
  const bad = /NC\.8\.G\.1\b/;
  for (const f of fs.readdirSync(path.join(ROOT, 'grade8'))) {
    if (!/\.(html|js)$/.test(f)) continue;
    const t = fs.readFileSync(path.join(ROOT, 'grade8', f), 'utf8');
    if (bad.test(t)) fail('E4', 'grade8/' + f, 'uses NC.8.G.1 (not a real NC standard; use NC.8.G.2)');
  }
}

/* G1–G4 (Nov 13, 2026): Targeted Practice label, no big gold button, Units 3–4 page = pre-test + tutorial, ♪ Music button. */
{
  const rd = f => fs.readFileSync(path.join(ROOT, f), "utf8");
  const units = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => 'grade8/unit' + n + '.html').concat(['grade8/units3-4.html', 'grade8/8th_grade_eog_hub.html']);
  for (const f of units) { const t = rd(f).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
    if (/\bHomework\b/.test(t)) fail('G1', f, 'still says "Homework" (use "Targeted Practice")'); }
  const hw = rd('grade8/homework_turn_in.html');
  if (/textContent = 'Homework '|<h1 id="ttl">Homework</.test(hw)) fail('G1', 'grade8/homework_turn_in.html', 'title still says "Homework"');
  if (/un-next'|"un-next"|className = 'un-next'/.test(rd('grade8/unit-next.js').replace(/st\.textContent[^;]*;/, ''))) fail('G2', 'grade8/unit-next.js', 'still draws the big gold button');
  if (/details\.className = 'un-all'|createElement\('details'\)/.test(rd('grade8/unit-next.js'))) fail('G2', 'grade8/unit-next.js', 'still folds the unit page');
  const u34 = rd('grade8/units3-4.html'), links = (u34.match(/href="([^"#]+)" class="feature-card"/g) || []).map(x => x.slice(6, x.indexOf("\"", 6)));
  if (links.join() !== 'units3-4-pretest.html,units3-4-review-tutorial.html') fail('G3', 'grade8/units3-4.html', 'should hold only the Units 3–4 pre-test and tutorial, has: ' + links.join(', '));
  if (!/homework_turn_in\.html\?hw=3\.1/.test(rd('grade8/unit3.html')) || !/homework_turn_in\.html\?hw=4\.1/.test(rd('grade8/unit4.html'))) fail('G3', 'grade8/unit3.html / unit4.html', 'Unit 3 / Unit 4 pages must keep their own items');
  const sb = rd('site-bar.js');
  if (!/class="mus"/.test(sb) || !/drift\.html\?mini=1/.test(sb)) fail('G4', 'site-bar.js', 'missing the ♪ Music pop-out button');
  if (!/MINI/.test(rd('grade8/drift.html'))) fail('G4', 'grade8/drift.html', 'missing the small player (?mini=1)');
}

/* D6: the step tool scrolls calmly (no centering, no focus jumps). */
{
  const t = fs.readFileSync(path.join(ROOT, 'grade8/step-work.js'), 'utf8');
  if (!/function calmScroll\(target, anchor, focusEl\)/.test(t)) fail('D6', 'grade8/step-work.js', 'missing calm() scrolling');
  const bad = (t.replace(/catch \(e\) \{ inp\.focus\(\); \}/g, '').match(/\b(?:inp|a)\.focus\(\)/g) || []).length;
  if (bad) fail('D6', 'grade8/step-work.js', bad + ' plain .focus() call(s) that can jump the page (use calm() or preventScroll)');
}

/* G5–G6 (Nov 13, 2026): one problem on screen; finished step work is submitted automatically. */
{
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const oat = rd('grade8/one-at-a-time.js');
  if (/Show all ' \+ WORD/.test(oat)) fail('G5', 'grade8/one-at-a-time.js', 'still has the "Show all problems" switch');
  if (/See the whole page/.test(rd('grade8/homework_turn_in.html'))) fail('G5', 'grade8/homework_turn_in.html', 'still has "See the whole page"');
  const sw = rd('grade8/step-work.js');
  if (/Put this answer in the answer box/.test(sw)) fail('G6', 'grade8/step-work.js', 'still asks students to put the answer in the box');
  if (!/function submitBox\(inp, text\)/.test(sw)) fail('G6', 'grade8/step-work.js', 'missing submitBox (auto check)');
}

/* G7 (Nov 13, 2026): short step-by-step screens. */
{
  const sw = fs.readFileSync(path.join(ROOT, 'grade8/step-work.js'), 'utf8');
  if (!/function shortTrail\(/.test(sw)) fail('G7', 'grade8/step-work.js', 'missing the last-two-lines trail');
  if (/'I read this as: <span class="sw-ln">' \+ eqHtml/.test(sw)) fail('G7', 'grade8/step-work.js', 'still shows "I read this as" for equations');
  if (/'Colors: ' \+ out\.join/.test(sw)) fail('G7', 'grade8/step-work.js', 'still shows the Colors key');
  if (!/function brief\(h\)/.test(sw) || !/function hideAns\(host, hide\)/.test(sw)) fail('G7', 'grade8/step-work.js', 'missing short feedback or hidden answer box');
  if ((sw.match(/function calm\(/g) || []).length > 1) fail('G7', 'grade8/step-work.js', 'two functions named calm()');
}

/* H1–H2 (Nov 13, 2026): 3 tries before an answer shows; work is saved to the Sheet. */
{
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const need3 = [['grade8/practice/practice-engine.js', "if (tries >= 3) card.querySelector('.pr-show').hidden = false;"],
    ['grade8/eog/eog-unit.js', 'if (st.tries >= 3) d.querySelector(".reveal")'], ['notes-practice.js', 'tw && tries === 2'],
    ['grade8/notes-tap.js', '(+host.dataset.nm1 || 0) >= 2'], ['grade8/pretest-tap.js', 'MISS[q.id] < 3'], ['grade8/targets/targets.js', 'misses >= 3 && showBtn']];
  need3.forEach(([f, t]) => { if (!rd(f).includes(t)) fail('H1', f, 'must give 3 tries before the answer shows'); });
  if (!/save-work\.js/.test(rd('score-send.js'))) fail('H2', 'score-send.js', 'must load save-work.js');
  if (!/save-work\.js/.test(rd('grade8/homework_turn_in.html'))) fail('H2', 'grade8/homework_turn_in.html', 'must load save-work.js');
  const gs = rd('_build/student_work/StudentWork.gs');
  if (!/kind === 'save'/.test(gs) || !/kind === 'load'/.test(gs)) fail('H2', '_build/student_work/StudentWork.gs', 'missing save/load');
  if (!/SaveWork\.note\('sw'/.test(rd('grade8/step-work.js'))) fail('H2', 'grade8/step-work.js', 'finished step work must be saved');
}

/* G8: praise above the next question */
{ const sw = fs.readFileSync(path.join(ROOT, 'grade8/step-work.js'), 'utf8');
  if ((sw.match(/work\.insertBefore\(pz2?, work\.firstChild\)/g) || []).length < 2) fail('G8', 'grade8/step-work.js', 'praise must go above "What will you do next?"'); }

/* G9–G11 (Nov 13, 2026) */
{
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (let u = 1; u <= 9; u++) { const t = rd('grade8/unit' + u + '.html');
    if (/class="start-here"/.test(t)) fail('G9', 'grade8/unit' + u + '.html', 'still has the Start here strip');
    if (!/class="unit-goals"/.test(t) || !/class="ug-t"/.test(t) || !/class="ug-s"/.test(t)) fail('G9', 'grade8/unit' + u + '.html', 'missing What you will learn (targets + standards)'); }
  ['unit1-notes', 'unit2-notes-exponents', 'unit2-notes-sci-notation', 'unit3-notes', 'unit4-notes', 'unit5-notes', 'unit6-notes', 'unit7-notes', 'unit8-notes', 'volume'].forEach(n => { const t = rd('grade8/' + n + '.html');
    if (!/id="ican-hide"/.test(t)) fail('G9', 'grade8/' + n + '.html', 'the I can box must be hidden on screen');
    if ((t.match(/<body/g) || []).length !== 1 || (t.match(/class="ican-box"/g) || []).length !== 1) fail('G9', 'grade8/' + n + '.html', 'page content is doubled or the I can box is missing'); });
  if (!/getItem\("nav-style"\) !== "top"/.test(rd('site-bar.js'))) fail('G10', 'site-bar.js', 'the side menu must be the default');
  const u5 = rd('grade8/unit5.html');
  if (!/unit5-practice-problems\.html#s0p1/.test(u5) || /Practice Problems 5\.1–5\.4 — Interactive/.test(u5)) fail('G11', 'grade8/unit5.html', 'Targeted Practice Problems 5.x cards');
  const u6 = rd('grade8/unit6.html');
  if (/More Practice &amp; Review/.test(u6) || u6.indexOf('unit6-review.html') < u6.indexOf('id="homework"')) fail('G11', 'grade8/unit6.html', 'practice and review must sit inside Targeted Practice');
}

/* I1–I4: arcade games (Nov 13, 2026) */
{
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const ea = rd('grade8/equation-arena.js');
  if (!/em-split/.test(ea) || !/em-work/.test(ea) || !/em-fight/.test(ea)) fail('I1', 'grade8/equation-arena.js', 'Equation Master: work on the left, fight on the right');
  const zp = rd('grade8/zero-pair-run.html');
  if (!/Tiles for Miles/.test(zp) || /<title>[^<]*Zero Pair Run/.test(zp)) fail('I2', 'grade8/zero-pair-run.html', 'game is named Tiles for Miles');
  ['grade8/arcade.html', 'grade8/unit3.html', 'grade8/materials_index.html'].forEach(f => { if (/>Zero Pair Run/.test(rd(f))) fail('I2', f, 'card must say Tiles for Miles'); });
  const sq = rd('grade8/squeaky-cheeks.html');
  if (/'burp'|'achoo'/.test(sq) || !/acc:/.test(sq)) fail('I3', 'grade8/squeaky-cheeks.html', 'background guests are polite and fancy (no burps/sneezes)');
  if (!/id="ar-bb"/.test(ea) || !/'ROUND ' \+/.test(ea) || /FATALITY|FINISH HIM|FLAWLESS|Kombat/i.test(ea.replace(/\/\*[\s\S]*?\*\//g, ''))) fail('I1', 'grade8/equation-arena.js', 'fighting-game look (health bars, ROUND / FIGHT) with nothing copied from a real game');
  { const em = rd('grade8/equation_master.html');
    if (!/var THINK_MS = /.test(em) || !/PASS_PCT = 70/.test(em) || !/function lockFor\(/.test(em) || /Still show transformation after wrong answer/.test(em) || !/champion: \[/.test(em) || !/inequalities: \[/.test(em) || !/LEVEL_ORDER = \[0, 1, 2, 4, 5, 3\]/.test(em)) fail('I10', 'grade8/equation_master.html', 'no mashing: retry, think time, 70% gate, new levels');
    { const nn = rd('grade8/nitro-numbers.html');
      if (!/function genInt\(\)/.test(nn) || !/a=b\*q;ans=q;/.test(nn) || !/id:'I',tag:'Integers'/.test(nn) || !/genInt,genSquare,genCube/.test(nn)) fail('I11', 'grade8/nitro-numbers.html', 'integer operations track, even division, in the mix');
      if (!/function fire\(\)/.test(nn) || !/R\.ammo\+\+/.test(nn) || !/var grow=RM\?0:/.test(nn)) fail('I11', 'grade8/nitro-numbers.html', 'rivals + ammo from right answers; straight road for reduced motion');
      const ng = rd('grade8/nitro-garage.js');
      if (!/nitro-garage\.js\?v=/.test(nn) || !/id="gtabs"/.test(nn) || (ng.match(/need: 0,[^}]*g: 'cars'/g) || []).length < 1 || (ng.match(/need: 0,[^}]*g: 'trucks'/g) || []).length < 1) fail('I11', 'grade8/nitro-garage.js', 'three garages, each with a ride open at 0 stars'); }
    { const sv = rd('grade8/skills/sbvideo.js'), ap = rd('arcade-pass.js'), as = rd('arcade-send.js');
      if (!/u\.rate = 0\.8\d/.test(sv) || !/wait: true/.test(sv) || /count: 5/.test(sv) || !/var VTXT = /.test(sv) || !/function same\(/.test(sv)) fail('J6', 'grade8/skills/sbvideo.js', 'gentle voice, Your turn waits, easy words, no repeats');
      if (!/PER = 3, MIN = 5/.test(sv) || !/ArcadePass/.test(ap) || !/arcade-pass\.js/.test(as)) fail('J6', 'arcade-pass.js', '3 videos = 5 minutes of Arcade time, shown on the Arcade and games');
      for (let n = 1; n <= 8; n++) for (const f of ['grade8/skill-builders-unit' + n + '.html', 'grade8/skill-builders-unit' + n + '-practice.html']) if (!/skills\/sbcalc\.js/.test(rd(f))) fail('J6', f, 'basic calculator on every Skill Builder page'); }
    if (!/var TAUNT = /.test(ea) || /hp = Math\.max\(0, hp - 1\); pips\(\); if \(hp === 0 && beastAlive\) gore\(false\)/.test(ea)) fail('I10', 'grade8/equation-arena.js', 'trash talk; a wrong move costs the beast nothing'); }
  if (!/e\.code !== 'Space'/.test(ea) || !/var WEAPONS = /.test(ea) || !/var MUS = /.test(ea) || !/function gore\(/.test(ea) || !/keyup/.test(ea)) fail('I5', 'grade8/equation-arena.js', 'Space to block (never picks an answer), weapons, music, slow-motion death');
  const ik = rd('grade8/integer-knockout.html');
  if (!/var TRASH = /.test(ik) || /Little Mac|Glass Joe|Punch-Out|Bald Bull|King Hippo|Soda Popinski|Mr\. Sandman|Doc Louis/i.test(ik.replace(/\/\*[\s\S]*?\*\//g, ''))) fail('I6', 'grade8/integer-knockout.html', 'math trash talk, nothing from a real boxing game');
  const al = rd('_build/student_work/ArcadeLog.gs'), ar = rd('grade8/arcade.html');
  if (!/function fullName_\(/.test(al) || !/show: w\[0\]\.charAt\(0\)\.toUpperCase\(\) \+ '\. '/.test(al) || !/id="lbRow"/.test(ar)) fail('I7', 'grade8/arcade.html', 'high scores: full names only, shown as initials');
  const ni = rd('grade8/neon-integer-assault.html');
  if (/box\.correct \? colors\.green/.test(ni)) fail('I4', 'grade8/neon-integer-assault.html', 'right answers must not glow green');
  if (!/function makeInvaders\(/.test(ni) || !/function makeCentipede\(/.test(ni) || !/function balance\(/.test(ni) || !/function GW\(\)/.test(ni) || /window\.innerWidth/.test(ni.slice(ni.indexOf('const canvas')))) fail('I4', 'grade8/neon-integer-assault.html', 'invaders + centipede, every answer kept shootable, game sized beside the side menu');
  if (!/function floorY\(/.test(ni) || !/function obliterate\(/.test(ni) || /hurt\('The invaders reached you/.test(ni) || /death ?star/i.test(ni)) fail('I4', 'grade8/neon-integer-assault.html', 'ships stay above the zig-zag line, ammo dump, original boss');
  if (!/var COACH = /.test(ik) || /Doc Louis/i.test(ik)) fail('I6', 'grade8/integer-knockout.html', 'original corner trainer with the integer rules');
  const sv = rd('grade8/skills/sbvideo.js');
  if (!/var HOOK = /.test(sv) || !/SB\.say = say/.test(sv) || !/wait: true/.test(sv)) fail('J1', 'grade8/skills/sbvideo.js', 'lesson videos: hook, voice in words, think time');
  for (let n = 1; n <= 8; n++) if (!/skills\/sbvideo\.js/.test(rd('grade8/skill-builders-unit' + n + '.html'))) fail('J1', 'grade8/skill-builders-unit' + n + '.html', 'loads the lesson videos');
  { const t = rd('ticker.js'), g = rd('_build/student_work/ArcadeLog.gs'), sb = rd('site-bar.js');
    if (!/SHOW = /.test(t) || /practice|pretest|eog\b/.test((t.match(/var SHOW = [^;]*/) || [''])[0]) || !/ticker\.js/.test(sb)) fail('J3', 'ticker.js', 'hub pages only, loaded by site-bar.js');
    if (!/Hide from ticker/.test(g) || !/who_\(who\)/.test(g) || !/who_\(r\[1\]\)/.test(g) || !/getSheetByName\('Roster'\)/.test(g) || !/Math\.min\(60/.test(g)) fail('J3', 'ArcadeLog.gs', 'roster names only, hide list, capped minutes'); }
  { const v = rd('site-video.js');
    if (!/tour: \{/.test(v) || !/trackers: \{/.test(v) || !/stv-cap/.test(v) || !/images\/trackers\//.test(v) || /speechSynthesis/.test(v) === false) fail('J4', 'site-video.js', 'tour + trackers videos with voice and captions');
    if (!/data-site-video="tour"/.test(rd('index.html')) || !/site-video\.js/.test(rd('index.html'))) fail('J4', 'index.html', 'website tour video');
    if (!/data-site-video="trackers"/.test(rd('grade8/grading.html')) || !/site-video\.js/.test(rd('grade8/grading.html'))) fail('J4', 'grade8/grading.html', 'tracker video in Your tracker'); }
  { const vf = rd('grade8/vocab-flashcards.html'), vc = (rd('grade8/vocabulary.html').match(/class="vcard"/g) || []).length;
    if (!/function mask\(/.test(vf) || (vf.match(/"t": ?"/g) || []).length !== vc || !/vocab-flashcards\.html/.test(rd('grade8/vocabulary.html'))) fail('J5', 'grade8/vocab-flashcards.html', 'every glossary word, masked Blitz prompts, linked from the glossary (rerun _build/vocab_game.py)'); }
  { const fx = rd('student-fx.js'), home = rd('grade8/index.html'), sn = rd('side-nav.js'), cfg = rd('site-config.js'), si = rd('search-index.js');
    if (!/fx-print/.test(fx) || /'Printables ▾'/.test(fx)) fail('K1', 'student-fx.js', 'PDF / answer key buttons in a Print it bar at the TOP, not folded at the bottom');
    for (const id of ['today', 'learn', 'practice-review', 'my-progress', 'take-a-break']) if (!new RegExp('id="' + id + '"').test(home)) fail('K1', 'grade8/index.html', 'Start here today + the four groups (' + id + ')');
    if (!/site-config\.js/.test(home) || !/thisUnit:\s*\d/.test(cfg)) fail('K1', 'site-config.js', 'thisUnit drives the This unit button');
    for (const t of ["title: 'Units & Materials'", "title: 'Skill Builders'", "title: 'Math Fluency'", "title: 'Additional Practice and Review'", "title: 'NC Check-Ins & EOG'", "title: 'Math in Science'", "title: 'Math in Financial Literacy'", "title: 'My Progress'", "title: 'Arcade, Music & Reset Room'", 'class="srch"']) if (sn.indexOf(t) < 0) fail('K1', 'side-nav.js', 'one tab for each part of the site + search (' + t + ')');
    { const dg = rd('_build/student_work/Digit.gs'), sw = rd('_build/student_work/StudentWork.gs');
      if (!/getActiveUser\(\)/.test(dg) || !/teacher = owner && email === owner/.test(dg) || !/if \(teacher\) \{\s*if \(!p\.student\)/.test(dg)) fail('K2', 'Digit.gs', 'student only from the signed-in account; &student= only for the owner');
      if (!/digitEsc_/.test(dg) || /appendRow|setValue|insertSheet/.test(dg)) fail('K2', 'Digit.gs', 'escape sheet values; never write');
      if (!/p\.digit\) return digitPage_/.test(sw)) fail('K2', 'StudentWork.gs', 'doGet sends ?digit=1 to Digit.gs');
      if (!/script\\\.google\\\.com/.test(home)) fail('K2', 'grade8/index.html', 'Ask Digit link only for a script.google.com address'); }
    for (let n = 1; n <= 9; n++) {   // L2 (Dec 11, 2026): "More for Unit N" at the END, after the Pre-Tests, with no link the page already has; jump row under the goals
      const u = rd('grade8/unit' + n + '.html'), m = /<!--unit-extras-->([\s\S]*?)<!--\/unit-extras-->/.exec(u);
      if (!m) { fail('K1', 'grade8/unit' + n + '.html', 'More for this unit section (python3 _build/unit_extras.py)'); continue; }
      const rest = u.replace(m[0], '');
      if (m.index < u.lastIndexOf('id="pretest"') || !/More for Unit \d/.test(m[1])) fail('L2', 'grade8/unit' + n + '.html', '"More for Unit N" must come after the Pre-Tests');
      for (const h of m[1].match(/href="[^"]+"/g) || []) if (rest.indexOf(h) >= 0) fail('L2', 'grade8/unit' + n + '.html', 'link repeated in More for Unit N: ' + h);
      // (the In this unit row was removed Dec 11, 2026: rule N1)
      if (/section-label"[^>]*>Games[\s\S]*section-label"[^>]*>Games/.test(u)) fail('L2', 'grade8/unit' + n + '.html', 'two Games & Extras sections');
    }
    { const li = sn.indexOf("X('Materials Index'"), fl = sn.indexOf("{ id: 'sk'"), le = sn.slice(sn.indexOf("{ id: 'le'"), fl);   // L2(b), Jan 1, 2027: last link of Units & Materials
      if (li < 0 || fl < 0 || li > fl || /X\(/.test(sn.slice(li + 2, fl)) || /math-science|math-finlit/.test(le) || !/vocab-flashcards/.test(le) || !/'Unit 6'\) a\.push\(X\('Graphing Practice'/.test(le)) fail('L2', 'side-nav.js', 'Units & Materials: Materials Index last; Vocab Flashcards here; Graphing Practice under Unit 6; no Science or Financial Literacy');
      const hm = home.indexOf('href="materials_index.html"'), hf = home.indexOf('href="math-finlit/index.html"');
      if (hm < hf) fail('L2', 'grade8/index.html', 'Materials Index card after Math in Financial Literacy');
      const eog = rd('grade8/8th_grade_eog_hub.html');   // L2(c)
      if (/show\('ela'|show\('sci'|id="ela"|id="sci"|ELA Q\d|Sci Q\d/.test(eog)) fail('L2', 'grade8/8th_grade_eog_hub.html', 'EOG Prep is math only (no English / Science tabs)');
      for (const f of ['grade8/index.html']) if (/door-t">Take a Break</.test(rd(f))) fail('L2', f, 'group is "Arcade, Music & Reset Room" now');   // L2(d)
      if (!/class="home" href="' \+ root \+ 'index\.html"/.test(sn) || !/class="menu" data-open=""/.test(sn) || /class="logo"/.test(sn) || !/class="dhome"/.test(sn)) fail('L2', 'side-nav.js', 'rail: Home link to index.html, then a Menu button; drawer title is a Home link');   // L2(e)
    }
    if (!/window\.SITE_SEARCH = /.test(si) || si.indexOf('vocab-flashcards.html') < 0) fail('K1', 'search-index.js', 'rebuild with python3 _build/search_index.py');
    const homeLinks = (home.match(/href="([^"#]+)/g) || []).map(h => h.slice(6)); for (const h of ['anchor_charts.html', 'vocab-flashcards.html', 'skill-builders.html', 'arcade.html', 'reset-room.html', 'grading.html', 'benchmarks.html', '8th_grade_eog_hub.html', 'materials_index.html', 'winter-break-review-v2.html']) if (homeLinks.indexOf(h) < 0) fail('K1', 'grade8/index.html', 'missing card ' + h); }
  { const home = rd('grade8/index.html');   /* K3: doors + unit paths + Quick Checks */
    if ((home.match(/class="door [^"]*" href="#[^"]+" data-door=/g) || []).length !== 5 || (home.match(/<a class="door /g) || []).length !== 11 || !/id="this-unit"/.test(home) || /class="jump"/.test(home)) fail('K3', 'grade8/index.html', 'gold This unit bar + eleven picture doors (same groups as the side bar; 5 open a group, 6 go to a page), no jump chips');
    for (const id of ['learn', 'practice-review', 'check-ins', 'my-progress', 'take-a-break']) if (!new RegExp('<section class="door-panel" id="' + id + '"').test(home)) fail('K3', 'grade8/index.html', 'door panel ' + id);
    for (let n = 1; n <= 9; n++) { const u = rd('grade8/unit' + n + '.html');
      // (the In this unit row was removed Dec 11, 2026: rule N1)
      if (/-screener\.html/.test(u)) fail('K3', 'grade8/unit' + n + '.html', 'Quick Checks were removed (Nov 19, 2026); keep them off unless Zach asks');
      if (!/Targeted Practice <span class="plain">\(homework\)<\/span>/.test(u)) fail('K3', 'grade8/unit' + n + '.html', 'plain meaning for Targeted Practice');
      const sc = rd('grade8/unit' + n + '-screener.html'); const m = sc.match(/window\.SCREENER = (\{.*\});<\/script>/);
      if (!m) { fail('K3', 'grade8/unit' + n + '-screener.html', 'missing (python3 _build/screener/make.py)'); continue; }
      const D = JSON.parse(m[1]);
      if (D.qs.length !== 5 || D.qs.some(q => !q.hint || !q.review || !q.review.h || q.wrong.length !== 3 || q.wrong.some(w => !w.why))) fail('K3', 'grade8/unit' + n + '-screener.html', '5 questions, each with a hint, a review link and a note on every wrong choice');
      if (!/score-send\.js/.test(sc)) fail('K3', 'grade8/unit' + n + '-screener.html', 'Send my work'); } }
  { const u = rd('grade8/units3-4.html'), i = u.indexOf('id="pretest"'), j = u.indexOf('<!--units34-more-->');   /* K4 */
    if (i < 0 || j < i || /<!--unit-extras-->/.test(u) || (u.match(/class="mx-best"/g) || []).length < 4) fail('K4', 'grade8/units3-4.html', 'activities after the Pre-Test & Tutorial, each group with Best use (python3 _build/unit_extras.py)');
    if (!/together:\s*\[/.test(rd('site-config.js')) || !/SITE_CONFIG \|\| \{\}\)\.together/.test(rd('side-nav.js')) || !/SITE_CONFIG \|\| \{\}\)\.together/.test(rd('grade8/index.html'))) fail('K4', 'site-config.js', 'together setting read by side-nav.js and the 8th Grade home'); }
  for (const f of ['grade8/winter-break-review.html', 'grade8/winter-break-review-v2.html']) { const w = rd(f); if (!/"intro":/.test(w) || (w.match(/wb-box/g) || []).length < 7 || new RegExp("\\bE" + "C\\b").test(w)) fail('J2', f, 'Quick review boxes, no extra labels'); }
  /* J7 (Nov 23, 2026): Winter Break pages: a to-scale picture on every angle problem, math keys for every typed-answer section, keys kept on in the workspace */
  for (const f of ['grade8/winter-break-review.html', 'grade8/winter-break-review-v2.html']) {
    const w = rd(f), P = JSON.parse((w.match(/window\.PRACTICE = (\{.*\});<\/script>/) || [])[1] || '{}');
    (P.data && P.data.secs || []).forEach(sec => {
      if (/8\.G\.5/.test(sec.std || '')) sec.probs.forEach(p => { if (!p.fig || !fs.existsSync(path.join(ROOT, 'grade8', p.fig))) fail('J7', f, sec.title + ' problem ' + p.n + ': no picture (python3 _build/winter_review/figs.py)'); });
      const typed = sec.probs.some(p => /^\s*[-−]?\d[\d,]*(\.\d+)?\s*$/.test(String(p.ans)) || /class="fr"/.test(String(p.ans)));
      if (typed && !(sec.keys && sec.keys.length)) fail('J7', f, sec.title + ': typed answers but no math keys');
    });
    if (!/math-keys\.js\?v=/.test(w) || !/SW_KEYS = 'always'/.test(w)) fail('J7', f, 'math-keys.js + SW_KEYS always');
  }
  if (!/SW_KEYS === 'always'/.test(rd('grade8/step-work.js'))) fail('J7', 'grade8/step-work.js', 'SW_KEYS = always keeps the workspace keys on screen');
  /* J8 (Jan 1, 2027): Welcome Back Review */
  { const w = rd('grade8/welcome-back.js'), h = rd('grade8/welcome-back-review.html'), P = JSON.parse((rd('grade8/welcome-back-bonus.html').match(/window\.PRACTICE = (\{.*\});<\/script>/) || [])[1] || '{}');
    const qs = (w.match(/\{ k: 'q',.*/g) || []); if (qs.length !== 13 || qs.some(q => !/hint: '/.test(q) || !/why: /.test(q))) fail('J8', 'grade8/welcome-back.js', '13 questions, each with a hint and its steps');
    if (!/not graded/.test(w) || !/Mr\. Allen will see/.test(w) || !/winter-break-review\.html/.test(w) || !/winter-break-review-v2\.html/.test(w) || !/welcome-back-bonus\.html/.test(w)) fail('J8', 'grade8/welcome-back.js', 'break questions say who sees them and are not graded; the end links both Winter Break pages and the bonus');
    if (!/score-send\.js/.test(h) || !/Welcome Back Review also asks/.test(rd('privacy.html'))) fail('J8', 'grade8/welcome-back-review.html', 'Send my work + the privacy page line');
    if (!P.data || P.data.secs.length !== 7 || P.data.secs.some(s => !s.hint || s.probs.length !== 3 || (/8\.G\.5/.test(s.std) && s.probs.some(p => !p.fig)))) fail('J8', 'grade8/welcome-back-bonus.html', '7 sections of 3, hints, a picture on every angle problem'); }
  /* K5 (Jan 1, 2027): math facts line on the main pages, built from math-facts.html */
  { const ml = rd('math-line.js'), md = rd('math-line-data.js'), mf = rd('math-facts.html');
    if (!/math-line\.js\?v=/.test(rd('site-bar.js')) || !/class="ml-x"/.test(ml) || !/class="ml-tab"/.test(ml) || !/prefers-reduced-motion/.test(ml) || /pretest|notes/.test((ml.match(/var SHOW = .*/) || [''])[0])) fail('K5', 'math-line.js', 'loaded by site-bar.js, can be folded, no motion for reduced motion, main pages only');
    const D = JSON.parse((md.match(/MATH_LINE = (\{.*\});/) || [])[1] || '{}'); if (!D.facts || D.facts.length < 30 || D.hist.length !== (mf.match(/\{m:\s*\d+,\s*d:/g) || []).length || !/#fact-/.test(mf)) fail('K5', 'math-line-data.js', 'out of date (node _build/math_line/make.js)'); }
  { const sn = rd('side-nav.js'), h = rd('grade8/index.html'); if (!/var S = \[\s*\{ id: 'gr', icon: 'star', label: 'My Progress'/.test(sn) || h.indexOf('door d-progress') > h.indexOf('door d-learn')) fail('S1', 'side-nav.js', 'My Progress is the first tab and the first door'); }
  { const sn = rd('side-nav.js'), h = rd('grade8/index.html'), mp = h.slice(h.indexOf('id="my-progress"'), h.indexOf('id="take-a-break"')), gr = sn.slice(sn.indexOf("{ id: 'gr'"), sn.indexOf("{ id: 'le'"));
    if (!/id: 'gs'[^\n]*title: 'Grading & Standards'/.test(sn) || !/id: 'ds'[^\n]*title: 'Durable Skills'/.test(sn) || /grading\.html|durable-skills/.test(gr + mp)) fail('S4', 'side-nav.js', 'Grading & Standards and Durable Skills have their own tabs and doors, not inside My Progress');
    if (!/id="digit-ask"/.test(mp) || !/id="my-folder"/.test(mp) || !/data-site-video="trackers"/.test(mp) || !/dg: 1/.test(gr) || !/Open my folder/.test(gr)) fail('S4', 'grade8/index.html', 'My Progress = Ask Digit, Open my folder, the tracker video'); }
  { const sn = rd('side-nav.js'); if (!/class="tx">' \+ esc\(s\.label\)/.test(sn) || !/\.drawer\{[^}]*linear-gradient\(180deg,#1E3160/.test(sn) || !/mus3/.test(sn) || !/classList\.toggle\('dock', docked\)/.test(sn) || /rail\.wide/.test(sn)) fail('S5', 'side-nav.js', 'one menu: always open on laptops (dock), same colors and names as the slim bar, Settings + Music at the bottom'); }
  { const sn = rd('side-nav.js'), L = sn.slice(sn.indexOf('var S = ['), sn.indexOf('\n  ];\n')), ids = (L.match(/^    \{ id: '\w+'/gm) || []).map(x => x.slice(11, -1)).join(' ');
    if (ids !== 'gr le sk fl pr ck ar gs ds ca sc fi ci' || /math1\//.test(L)) fail('S1', 'side-nav.js', 'tab order, and no Math 1 in the 8th Grade menu: ' + ids);
    if (!/if \(BARE\) return;/.test(sn) || !/rel === 'index\.html' \|\| rel === 'math1\/gate\.html'/.test(sn)) fail('S1', 'side-nav.js', 'no menu on the home page');
    const dr = (rd('grade8/index.html').match(/class="door d-\w+/g) || []).map(x => x.slice(14)).join(' '); if (dr !== 'progress learn skill fluency practice check break grade durable sci fin') fail('S1', 'grade8/index.html', 'doors follow the menu order: ' + dr); }
  if (!/id="math-motion"/.test(rd('index.html')) || !/home-motion\.js/.test(rd('index.html')) || !/prefers-reduced-motion/.test(rd('home-motion.js')) || !/Pause/.test(rd('home-motion.js')) || /pb\.hidden/.test(rd('home-motion.js'))) fail('S6', 'index.html', 'the moving math picture, with Pause and reduced motion');
  if (/Quick Links|Math Connections/.test(rd('index.html')) || !/math-facts\.html/.test(rd('math-line.js') + rd('side-nav.js'))) fail('S6', 'index.html', 'no Quick Links list (the menu has those pages); math facts stay reachable');
  /* S3 (Jan 1, 2027): Look A title panels, site colors only */
  { const css = rd('site.css'), look = css.slice(css.indexOf('Look A: Sleek')), dir = path.join(ROOT, 'images', 'hero'), ok = ['#FFC107', '#7DB4FF', '#FFFFFF', '#3156B8', '#14203F'];
    for (const m of look.match(/images\/hero\/[\w-]+\.svg/g) || []) if (!fs.existsSync(path.join(ROOT, m))) fail('S3', 'site.css', 'missing ' + m);
    if (!/--art/.test(look)) fail('S3', 'site.css', 'title panel pictures');
    for (const f of fs.readdirSync(dir)) for (const c of fs.readFileSync(path.join(dir, f), 'utf8').match(/#[0-9A-Fa-f]{6}/g) || []) if (ok.indexOf(c.toUpperCase()) < 0) fail('S3', 'images/hero/' + f, 'color outside the theme: ' + c); }
  /* L1 (Dec 9, 2026): the ownership notice on every page: copyright.js is loaded by site-bar.js and brand.js, links to terms.html, and stays off paper copies */
  {
    const c = rd('copyright.js');
    if (!/All rights reserved/.test(c) || !/terms\.html/.test(c) || !/privacy\.html/.test(c) || !/paper\|key\|mini/.test(c)) fail('L1', 'copyright.js', 'notice text, Terms + Privacy links, off for paper/key/mini');
    if (!fs.existsSync(path.join(ROOT, 'privacy.html')) || !/never collected/i.test(rd('privacy.html'))) fail('L1', 'privacy.html', 'Privacy page missing (Dec 15, 2026)');
    if (!/copyright\.js\?v=/.test(rd('site-bar.js'))) fail('L1', 'site-bar.js', 'does not load copyright.js');
    if (!/copyright\.js\?v=/.test(rd('brand.js'))) fail('L1', 'brand.js', 'does not load copyright.js');
    if (!fs.existsSync(path.join(ROOT, 'terms.html')) || !/All rights reserved/.test(rd('terms.html'))) fail('L1', 'terms.html', 'Terms of Use page missing');
  }
  const lvh = rd('grade8/laser-vault.html');
  if (!/id="brief"/.test(lvh) || !/function fence\(/.test(lvh) || !/function drawObj\(/.test(lvh) || !/lv-tut/.test(lvh) || !/AGENT_MAP/.test(lvh)) fail('I9', 'grade8/laser-vault.html', 'briefing, agent, laser fences, objectives, guided first fence');
  const rr = rd('grade8/root-rocket.html');
  if (!/function good\(k, n\)/.test(rr) || !/function whyLand\(/.test(rr) || !/G\.tries >= 3/.test(rr) || !/score: G\.score/.test(rr)) fail('I8', 'grade8/root-rocket.html', 'Root Rocket: method-friendly numbers, named mistakes, 3 tries, score logged');
  if (/glint > 0 \? C\.green|val === .*answer.*C\.green/.test(ni)) fail('I4', 'grade8/neon-integer-assault.html', 'right answers must look like every other target');
}

{ // M3 (Dec 11, 2026, 12:22, Zach): tracker link labels are Video · Example · Practice (no "Try a problem")
  const rd = f => fs.readFileSync(path.join(ROOT, f), "utf8"), rt = rd('_build/student_work/RebuildTrackers.gs'), bt = rd('_build/targets/build_tracker.js');
  for (const [f, s] of [['RebuildTrackers.gs', rt], ['build_tracker.js', bt]]) {
    if (/Try a problem →'/.test(s) || !/'Example'/.test(s) || !/'Practice →'/.test(s)) fail('M3', f, 'link row must be ▶ Video n.n · Example · Practice → (Unit 9: Notes · Practice →)');
  }
  if (!/#(lesson|example)-/.test(rd('grade8/skills/sb.js'))) fail('M3', 'grade8/skills/sb.js', '#example-<id> must open the lesson at its Walk through');
}
{ // N1: unit page order, no jump row, renamed practice sections, group name (Dec 11, 2026)
  const rd = f => fs.readFileSync(path.join(ROOT, f), "utf8");
  const RANK = l => { l = l.toLowerCase(); if (l === 'notes' || l.startsWith('part ')) return 0; if (l.startsWith('tutorial') || l === 'interactive review') return 1;
    if (l.startsWith('targeted practice')) return 2; if (l.startsWith('unit practice problems')) return 3; if (l.includes('pre-test')) return 4;
    if (l.startsWith('eog')) return 5; if (l.startsWith('games')) return 6; if (l.startsWith('more for')) return 8; return 7; };
  for (let n = 1; n <= 9; n++) {
    const s = rd('grade8/unit' + n + '.html');
    if (/class="unit-path"/.test(s)) fail('N1', 'grade8/unit' + n + '.html', 'the "In this unit" jump row must be gone');
    const labels = [...s.matchAll(/<div class="section-label"[^>]*>([^<]*)/g)].map(m => m[1].replace(/&amp;/g, '&').trim());
    const ranks = labels.map(RANK);
    for (let i = 1; i < ranks.length; i++) if (ranks[i] < ranks[i - 1]) fail('N1', 'grade8/unit' + n + '.html', 'section out of order: ' + labels[i - 1] + ' → ' + labels[i]);
    if (/>Practice( \d)?<\/div>/.test(s) || /<div class="ft">Practice( \d)?( —|\s\()/.test(s)) fail('N1', 'grade8/unit' + n + '.html', 'practice sections are "Unit Practice Problems"');
    if (n !== 9 && !new RegExp('skill-builders-unit' + n + '\\.html" class="feature-card" data-sb').test(s)) fail('N1', 'grade8/unit' + n + '.html', 'Tutorials section needs the Skill Builders videos card');
  }
  const sn = rd('side-nav.js');
  if (!/label: 'Arcade, Music & Reset Room', title: 'Arcade, Music & Reset Room'/.test(sn)) fail('N1', 'side-nav.js', 'group is "Arcade, Music & Reset Room" (rail label + title)');
  for (const f of ['grade8/index.html']) if (!/door-t">Arcade, Music &amp; Reset Room</.test(rd(f))) fail('N1', f, 'door is "Arcade, Music & Reset Room"');
}
{ // M1: student tracker links only on the class website; 219 targets (218 + F.4-10, Dec 11, 2026); Skill Builders deep links
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const SITE = 'https://zacharyallen-netizen.github.io/Mr-Allen-s-Math-Class/';
  const td = rd('_build/student_work/TrackerData.gs'), m = /var TRACKER_DATA = (\{[\s\S]*\});\s*$/.exec(td);
  if (!m) fail('M1', 'TrackerData.gs', 'missing TRACKER_DATA');
  else {
    let data = null; try { data = JSON.parse(m[1]); } catch (e) { fail('M1', 'TrackerData.gs', 'TRACKER_DATA is not JSON'); }
    if (data) {
      let n = 0;
      for (const std of Object.keys(data)) for (const t of data[std].targets) {
        n++;
        for (const f of ['video', 'lesson', 'walk', 'practice', 'notes', 'try']) if (t[f] && t[f].indexOf(SITE) !== 0) fail('M1', 'TrackerData.gs', std + ' target ' + t.n + ': ' + f + ' link is not on the class website: ' + t[f]);
        if (!t.notes || !t['try']) fail('M1', 'TrackerData.gs', std + ' target ' + t.n + ': needs Notes + Practice (try) link');
        if (!/^NC\.8\.G\.9$/.test(std) && !(t.video && t.lesson && t.walk && t.practice)) fail('M1', 'TrackerData.gs', std + ' target ' + t.n + ': needs Video / Lesson / Walk (Example link) / Practice');
        if (/^https?:/.test(t.example)) fail('M1', 'TrackerData.gs', std + ' target ' + t.n + ': the example text is a URL');
        if (!/^I (can|have|understand) /.test(t.ican)) fail('M1', 'TrackerData.gs', std + ' target ' + t.n + ': not an "I can" statement');
      }
      if (n !== 219) fail('M1', 'TrackerData.gs', 'expected 219 targets, found ' + n);
      if (/youtube|albert\.io|khanacademy/i.test(td)) fail('M1', 'TrackerData.gs', 'outside site named');
    }
  }
  const sb = rd('grade8/skills/sb.js');
  if (!/#\(lesson\|example\)-\(\[\\w\]\+\)\$/.test(sb) || !/\(problem\|std\)-/.test(sb)) fail('M1', 'grade8/skills/sb.js', 'deep links #lesson-<id> and #problem-/#std- must open that lesson / problem');
  const rt = rd('_build/student_work/RebuildTrackers.gs');
  if (!/indexOf\(RT\.SITE\) !== 0\) throw/.test(rt)) fail('M1', 'RebuildTrackers.gs', 'must refuse any link that is not on the class website');
}

{ // O1 (Dec 13, 2026 site review S1): every Apps Script name cleaner strips a leading = + - @ so a typed name can never become a formula
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const f of ['_build/student_work/StudentWork.gs', '_build/student_work/teacher-kit/MathClassTracker.gs', '_build/FluencyLab_ScoreTracker.gs', '_build/benchmark/BenchmarkTracker.gs']) {
    const s = rd(f), m = /function (tidyName_?|cleanName_)\(s\) \{([\s\S]{0,400}?)\n\}/.exec(s);
    if (!m) { fail('O1', f, 'no tidyName_/cleanName_ function found'); continue; }
    if (!/\[\^?[^\]]*=[^\]]*\+[^\]]*@/.test(m[2]) && !/\[<>=\+@"\]/.test(m[2])) fail('O1', f, m[1] + ' must strip = + - @ at the start of a name');
  }
  const sw = rd('_build/student_work/StudentWork.gs');
  if (/String\(d\.page \|\| ''\)\.slice/.test(sw)) fail('O1', 'StudentWork.gs', 'the saved-work page name must go through clip_');
}

{ // O2 (Dec 13, 2026): nothing 5th or 7th grade on this site, and no switch for them in the shared code
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const d of ['grade7', 'grade5', '_build/grade7']) if (fs.existsSync(path.join(ROOT, d))) fail('O2', d, 'must not exist on the 8th grade / Math 1 site');
  for (const f of ['side-nav.js', 'tracker-config.js', 'site-config.js', 'search-index.js', 'index.html', 'grade8/index.html', 'grade8/arcade.html'])
    if (/grade7\/|grade5\/|SITE_G7|TRACKER_CONFIG_7|thisUnit7|[?&]g=7\b/.test(rd(f))) fail('O2', f, 'still refers to the 7th or 5th grade site');
}

{ // O3 (Dec 13, 2026): stacked fractions in tap choices and notes
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const ta = rd('grade8/tap-answers.js');
  if (!/function fmt\(text\)/.test(ta) || !/fill\(b, t\)/.test(ta) || !/fmt: fmt, fill: fill/.test(ta)) fail('O3', 'grade8/tap-answers.js', 'needs fmt/fill and must draw every choice with fill');
  if (!/TapAnswers\.fill\(b, one\(L\)\)/.test(rd('grade8/homework_turn_in.html'))) fail('O3', 'homework_turn_in.html', 'choice buttons must be drawn with TapAnswers.fill');
  if (!/TapAnswers\.fill\(b, c\)/.test(rd('notes-practice.js'))) fail('O3', 'notes-practice.js', 'np choices must be drawn with TapAnswers.fill');
  if (!/TapAnswers\.fmt\(c\)/.test(rd('notes-flow.js'))) fail('O3', 'notes-flow.js', 'twin choices must be drawn with TapAnswers.fmt');
  if (!/\(sf\|ta-fr\)/.test(rd('student-fx.js')) || !/ta-btn\|mcbtn/.test(rd('student-fx.js'))) fail('O3', 'student-fx.js', 'Read must say stacked fractions and read tap choices');
}

{ // O4 (Dec 13, 2026): contrast + small text + noopener + lang
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  if (/\.fx-std\{[^}]*color:#8A93A3/.test(rd('student-fx.js'))) fail('O4', 'student-fx.js', '.fx-std gray must be #5F687A (4.5:1)');
  const pc = rd('_build/pretest_style.css');
  if (!/--gold-text:#8A6100/.test(pc) || !/\.q \.n\{[^}]*var\(--gold-text\)/.test(pc)) fail('O4', 'pretest_style.css', 'question numbers use --gold-text');
  if (/font-size="(9|9\.5|10|10\.5)"/.test(rd('_build/pretest_svg.py'))) fail('O4', 'pretest_svg.py', 'chart labels under 11 px');
  const walk = d => fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.html')).map(f => d + '/' + f);
  for (const f of [...walk('grade8'), ...walk('math1'), ...fs.readdirSync(ROOT).filter(f => f.endsWith('.html'))]) {
    const s = rd(f);
    if (!/<html[^>]*\slang=/.test(s)) fail('O4', f, 'no lang attribute');
    const m = s.match(/<a\s[^>]*target="_blank"[^>]*>/g) || [];
    for (const a of m) if (!/rel="[^"]*noopener/.test(a)) { fail('O4', f, 'target=_blank without rel=noopener: ' + a.slice(0, 60)); break; }
  }
}

{ // O5 (Dec 13, 2026): figures on the geometry EOG items
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const need = { 'grade8/eog/u4.js': ['u4a3', 'u4a5', 'u4a7', 'u4a10', 'u4b9'], 'grade8/eog/u5.js': ['u5a5', 'u5a9', 'u5a10'],
    'grade8/eog/u8.js': ['u8a1', 'u8a3', 'u8a7', 'u8a8', 'u8a9', 'u8a10', 'u8b1', 'u8b2', 'u8b8', 'u8b9'], 'grade8/eog/u9.js': ['u9a2', 'u9a3', 'u9a7', 'u9a9', 'u9a10', 'u9b3', 'u9b4'],
    'grade8/eog/s5.js': ['u4s2', 'u4t1', 'u4t2', 'u5s2', 'u5t1', 'u5t2', 'u8t2', 'u9s1', 'u9t1', 'u9t2'] };
  for (const f of Object.keys(need)) { const s = rd(f); for (const id of need[f]) if (!new RegExp('\\{ id: "' + id + '", fig: function').test(s)) fail('O5', f, id + ' needs a fig'); }
}

{ // O6 (Dec 13, 2026): self-hosted fonts, no Google Fonts requests
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const walk = (d, out) => { for (const f of fs.readdirSync(path.join(ROOT, d))) { const p = d ? d + '/' + f : f; if (/^(\.git|node_modules)$/.test(f)) continue; const st = fs.statSync(path.join(ROOT, p)); if (st.isDirectory()) walk(p, out); else if (/\.(html|js|css|py)$/.test(f)) out.push(p); } return out; };
  for (const f of walk('', [])) { if (/_build\/review\/|check_page\.py|check_v2\.py/.test(f)) continue; if (/fonts\.g(oogleapis|static)\.com/.test(rd(f))) fail('O6', f, 'still loads Google Fonts'); }
  if (!fs.existsSync(path.join(ROOT, 'fonts/fonts.css')) || !/font-family:"Inter"/.test(rd('fonts/fonts.css'))) fail('O6', 'fonts/fonts.css', 'missing');
}

{ // O7 (Dec 13, 2026): Math 1 = number or tap + the 8th grade supports (units done so far)
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const DONE = [1, 2, 3, 4, 5, 6, 7, 8];
  for (const n of DONE) {
    for (const f of ['math1/unit' + n + '-practice.html', 'math1/unit' + n + '-notes.html']) if (!/m1-student\.js\?v=/.test(rd(f))) fail('O7', f, 'must load m1-student.js');
    const pt = rd('math1/M1_Unit' + n + '_PreTest.html');
    if (!/pretest-tap\.js\?v=/.test(pt) || !/tap-answers\.js\?v=/.test(pt)) fail('O7', 'M1_Unit' + n + '_PreTest.html', 'must load tap-answers.js + pretest-tap.js');
    const m = /const QS=(\[[\s\S]*?\]);\n/.exec(pt); if (m) { const QS = JSON.parse(m[1]); for (const q of QS) if (q.chk && q.chk[0] !== 'n' && !(q.choices && q.choices.length >= (/^(yes|no|median|mean|up|down|minimum|maximum)$/i.test(q.choices[0]) ? 2 : 3) && q.why)) fail('O7', 'M1_Unit' + n + '_PreTest.html', 'question ' + q.id + ' (' + q.chk[0] + ') needs choices + why'); }
  }
  const ms = rd('math1/m1-student.js');
  if (!/function adapt\(\)/.test(ms) || !/m1s-gated/.test(ms) || !/function stripTips/.test(ms)) fail('O7', 'm1-student.js', 'adapters, 3-miss gate and tip stripping must stay');
}

{ // P1 (Dec 15, 2026): Settings (Español, help me read, Digit helper)
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const ss = rd('site-settings.js'), dh = rd('digit-helper.js'), sb = rd('site-bar.js'), sn = rd('side-nav.js');
  if (!/site-settings\.js\?v=/.test(sb)) fail('P1', 'site-bar.js', 'must load site-settings.js');
  if (!/paper\|key\|mini/.test(ss) || !/@media print/.test(ss)) fail('P1', 'site-settings.js', 'must stay off paper/key/mini and print');
  if (!/googtrans/.test(ss) || !/notranslate/.test(ss) || !/\.sw-host/.test(ss) || !/\.ta-btn/.test(ss)) fail('P1', 'site-settings.js', 'Español: cookie + notranslate on math/choices/step tool');
  if (!/OpenDyslexic/.test(ss) || !/Lexend/.test(ss) || !/ss-ruler/.test(ss) || !/ss-tap/.test(ss) || !/ss-tint/.test(ss)) fail('P1', 'site-settings.js', 'reading supports missing');
  for (const f of ['fonts/opendyslexic.css', 'fonts/OpenDyslexic-Regular.woff2', 'fonts/OpenDyslexic-Bold.woff2', 'fonts/OFL-OpenDyslexic.txt', 'fonts/Lexendwght.woff2']) if (!fs.existsSync(path.join(ROOT, f))) fail('P1', f, 'missing');
  if (!/\.rail \.set/.test(sn) || !/SiteSettings\.open/.test(sn)) fail('P1', 'side-nav.js', 'Settings button must open the panel');
  if (!/documentElement\.appendChild\(host\)/.test(dh)) fail('P1', 'digit-helper.js', 'Digit must sit on <html> (one-at-a-time hides body children)');
  if (!/hint\|pista/.test(dh) || !/step by step\|paso a paso/i.test(dh)) fail('P1', 'digit-helper.js', 'must press the page\'s own Hint / Step by step');
  if (/HWCheck\.check|\.click\(\)[^;]*check/i.test(dh)) fail('P1', 'digit-helper.js', 'must never press Check or answer');
  const svgA = /var DIGIT = ([\s\S]*?'<\/svg>';)/.exec(rd('grade8/skills/sbvideo.js')), svgB = /var DIGIT = '([\s\S]*?<\/svg>)';/.exec(dh);
  if (svgA && svgB && eval('(' + svgA[1].replace(/;\s*$/, '') + ')') !== svgB[1]) fail('P1', 'digit-helper.js', 'Digit drawing differs from sbvideo.js');
  if (!/Google Translate|traductor|translat/i.test(rd('privacy.html'))) fail('P1', 'privacy.html', 'must say what Español sends to Google');
}

{ // P2 (Dec 16, 2026): Digit helper only on learning pages; privacy/terms wording; no typed math in calculator tips
  const dh = fs.readFileSync(path.join(ROOT, 'digit-helper.js'), 'utf8');
  if (!/var ALLOW = \/\(notes\|practice\|pretest/.test(dh) || !/DENY = \/\(benchmark_review\|eog_hub\|arcade\)/.test(dh) || !/if \(!allowed\(\)\)/.test(dh)) fail('P2', 'digit-helper.js', 'the allow-list is missing (Digit must not show on games, music, Reset Room or hubs)');
  const pv = fs.readFileSync(path.join(ROOT, 'privacy.html'), 'utf8'), tm = fs.readFileSync(path.join(ROOT, 'terms.html'), 'utf8');
  if (/Nothing is sent until you press/.test(pv) || !/Save my work/.test(pv) || !/Ask Digit/.test(pv)) fail('P2', 'privacy.html', 'must describe Save my work and Ask Digit truthfully');
  if (/No student names or scores are published/.test(tm) || !/is initials with a score/.test(tm)) fail('P2', 'terms.html', 'must say the boards show initials');
  for (const f of ['grade8/eog_practice.html', 'math1/eoc_practice.html']) { const t = fs.readFileSync(path.join(ROOT, f), 'utf8'); if (!/function PM\(s\)/.test(t) || /<code class="(k|dz)">[^<]*(\^|sqrt)[^<]*<\/code>/.test(t)) fail('P2', f, 'calculator tips must show rendered math (PM)'); }
  if (!/function lab\(x, y, t\)/.test(fs.readFileSync(path.join(ROOT, 'grade8/homework-graph.js'), 'utf8'))) fail('P2', 'homework-graph.js', 'number-line labels must stack fractions');
  const si = fs.readFileSync(path.join(ROOT, 'search-index.js'), 'utf8');
  if (!/index\.html#settings/.test(si) || !/privacy\.html/.test(si)) fail('P2', 'search-index.js', 'Settings and Privacy must be in the search');
}

{ // I12 (Dec 16, 2026): cut scenes for Specimen-19 and Orion-7
  const sc = fs.readFileSync(path.join(ROOT, 'grade8/space-cutscenes.js'), 'utf8');
  for (const n of ['s19-open', 's19-mid', 's19-end', 'o7-open', 'o7-mid', 'o7-end-good', 'o7-end-bad']) if (!sc.includes("'" + n + "'")) fail('I12', 'space-cutscenes.js', 'scene missing: ' + n);
  if (!/sc-skip/.test(sc) || !/prefers-reduced-motion/.test(sc) || !/Escape/.test(sc)) fail('I12', 'space-cutscenes.js', 'needs Skip, Esc and reduced motion');
  const s19 = fs.readFileSync(path.join(ROOT, 'grade8/specimen-19.html'), 'utf8'), o7 = fs.readFileSync(path.join(ROOT, 'grade8/orion-7.html'), 'utf8');
  for (const [f, t, a, b, c] of [['specimen-19.html', s19, "'s19-open'", "'s19-mid'", "'s19-end'"], ['orion-7.html', o7, "'o7-open'", "'o7-mid'", "'o7-end'"]]) {
    if (!/space-cutscenes\.js\?v=/.test(t) || !t.includes(a) || !t.includes(b) || !t.includes(c)) fail('I12', f, 'cut scene hooks missing');
    if (!/if \(window\.SpaceCut/.test(t)) fail('I12', f, 'the game must still run without space-cutscenes.js');
  }
  if (s19.indexOf("SpaceCut.play('s19-end'") > s19.indexOf("ArcadeSend.round({ level: 'Full mission'") + 400 || o7.indexOf("ArcadeSend.round({ level: 'Full mission'") > o7.indexOf("SpaceCut.play('o7-end'")) fail('I12', 'endings', 'the round must be logged before / with the ending scene');
}

{ // I13 (Dec 16, 2026): First-Person Pooter: Retro (squeaky-mansion.html, once "The Mansion") is a second game with the same math and no violence
  const sm = fs.readFileSync(path.join(ROOT, 'grade8/squeaky-mansion.html'), 'utf8'), sq = fs.readFileSync(path.join(ROOT, 'grade8/squeaky-cheeks.html'), 'utf8');
  const cut = (t, a, b) => { const i = t.indexOf(a), j = t.indexOf(b, i); return i < 0 || j < 0 ? '' : t.slice(i, j); };
  for (const [a, b] of [['function genInt(lv){', 'const PAIRS='], ['function genFrac(lv){', 'const gen=lv'], ['function submit(){', 'function addBeans'], ['function offerBonus(){', 'function skipBonus']])
    if (!cut(sq, a, b) || cut(sq, a, b) !== cut(sm, a, b)) fail('I13', 'squeaky-mansion.html', 'the math must match Squeaky Cheeks: ' + a);
  if (cut(sq, 'const FARTS=[', 'const FART=') !== cut(sm, 'const FARTS=[', 'const FART=')) fail('I13', 'squeaky-mansion.html', 'the fart menu must match Squeaky Cheeks');
  if (!/data-game="First-Person Pooter: Retro"/.test(sm) || !/data-m="auto"/.test(sm) || !/data-m="keys"/.test(sm) || !/id="pad"/.test(sm)) fail('I13', 'squeaky-mansion.html', 'needs its own game name, Automatic and Arrow keys, and phone buttons');
  if (!/prefers-reduced-motion/.test(sm) || !/if\(RM\)\{P\.fade=1/.test(sm)) fail('I13', 'squeaky-mansion.html', 'reduced motion must jump, not glide');
  if (/\b(doom|imp|cacodemon|shotgun|bfg|gun|weapon|blood|kill)\b/i.test(sm.replace(/<style[\s\S]*?<\/style>/, ''))) fail('I13', 'squeaky-mansion.html', 'no guns, violence or names from other games');
  if (sm.indexOf('ArcadeSend.round(') > sm.indexOf("$('#bNextRoom').addEventListener")) fail('I13', 'squeaky-mansion.html', 'log the round when the room is cleared');
  const ar = fs.readFileSync(path.join(ROOT, 'grade8/arcade.html'), 'utf8');
  if (/The Mansion|whole mansion/.test(sm.replace(/\/\*[\s\S]*?\*\//g, '') + ar)) fail('I13', 'squeaky-mansion.html', 'the name is First-Person Pooter: Retro on every student screen');
  if (/href="squeaky-(cheeks|mansion)\.html"/.test(ar)) fail('I13', 'arcade.html', 'the two pixel Squeaky games are off the Arcade (Zach, Jan 1, 2027); their pages stay so old links work');
}

{ // I19 (Dec 31, 2026): Squeaky Cheeks: Cartoon + First-Person Pooter (extras; same math; foods from right answers in a row; no tapping)
  const R = f => fs.readFileSync(path.join(ROOT, 'grade8/' + f), 'utf8'), sq = R('squeaky-cheeks.html'), ar = R('arcade.html');
  const cut = (t, a, b) => { const i = t.indexOf(a), j = t.indexOf(b, i); return i < 0 || j < 0 ? '' : t.slice(i, j); };
  for (const [f, n] of [['squeaky/classic-cartoon.html', 'Squeaky Cheeks: Cartoon'], ['squeaky/first-person-pooter.html', 'First-Person Pooter']]) {
    const t = R(f);
    for (const [a, b] of [['function genInt(lv){', 'const PAIRS='], ['function genFrac(lv){', 'const gen=lv'], ['function submit(){', 'function addBeans'], ['function offerBonus(){', 'function skipBonus'], ['const FARTS=[', 'const FART=']])
      if (!cut(sq, a, b) || cut(sq, a, b) !== cut(t, a, b)) fail('I19', f, 'the math and fart menu must match Squeaky Cheeks: ' + a);
    if (!t.includes('data-game="' + n + '"') || !ar.includes('<h3>' + n + '</h3>') || !ar.includes('href="' + f + '"')) fail('I19', f, 'the logged name and the Arcade card name must match');
    if (!/FOOD\.at\(G\.streak\)/.test(t) || !/G\.wrong\+\+;G\.streak=0/.test(t) || !/slice\(0,1\)/.test(t)) fail('I19', f, 'foods come from right answers in a row; one toot sets off at most one object');
    if (/function poke|save\.hats/.test(t)) fail('I19', f, 'no tapping guests, no prize hats');
    if (!/prefers-reduced-motion/.test(t) || !/ArcadeSend\.round\(/.test(t)) fail('I19', f, 'reduced motion and round logging');
  }
}

{ // I20 (Jan 1, 2027): Arcade page look + 3D pictures for three games
  const R = f => fs.readFileSync(path.join(ROOT, 'grade8/' + f), 'utf8'), ar = R('arcade.html');
  if (!(ar.indexOf('id="fluency"') > 0 && ar.indexOf('id="fluency"') < ar.indexOf('id="units"') && ar.indexOf('id="units"') < ar.indexOf('id="all-units"'))) fail('I20', 'arcade.html', 'Fluency Games first, then Unit Games, then All Units');
  const cs = ar.match(/<a class="card"[\s\S]*?<\/a>/g) || [];
  cs.forEach(c => { const m = c.match(/src="(arcade-pics\/[^"]+)"/); if (!m || !fs.existsSync(path.join(ROOT, 'grade8', m[1]))) fail('I20', 'arcade.html', 'every card needs a real game picture: ' + c.slice(0, 80)); });
  if (/newbadge/.test(ar) || cs.filter(c => /data-new=/.test(c)).length > 8) fail('I20', 'arcade.html', 'few NEW badges, only through data-new');
  const un = ar.slice(ar.indexOf('id="units"'), ar.indexOf('id="all-units"')).match(/class="tag">Units? (\d)/g).map(x => +x.slice(-1)); if (un.some((v, i) => i && v < un[i - 1])) fail('I20', 'arcade.html', 'unit games in unit order');
  for (const [f, j] of [['nitro-numbers.html', 'nitro-3d.js'], ['integer-knockout.html', 'knockout-3d.js'], ['ufo_blaster.html', 'ufo-3d.js']]) { const t = R(f), d = R(j); if (!t.includes('<script src="' + j + '?v=') || !t.includes('lib-three.min.js') || !t.includes('look3d.js')) fail('I20', f, 'loads its 3D picture'); if (/ArcadeSend|\.score\s*[+*-]?=|millenn?ium|tardis|star ?wars|star ?trek/i.test(d)) fail('I20', j, 'looks only: no scoring, no movie names'); }
  if (!/flat=1/.test(R('look3d.js')) || !/prefers-reduced-motion/.test(R('look3d.js'))) fail('I20', 'look3d.js', '2D backup and reduced motion');
  const nn = R('nitro-numbers.html'), st = nn.slice(nn.indexOf('function startStunt'), nn.indexOf('function newRace()')); if (!/R\.gate=null/.test(st) || /R\.(right|streak|missed|n)\b\s*(\+\+|=)/.test(st)) fail('I20', 'nitro-numbers.html', 'stunt stretches never touch right/wrong, streak or gates');
}

{ // I14 (Dec 17, 2026): UFO Blaster Sector 2 (systems) is an add-on; Sector 1 unchanged
  const ub = fs.readFileSync(path.join(ROOT, 'grade8/ufo_blaster.html'), 'utf8'), up = fs.readFileSync(path.join(ROOT, 'grade8/ufo-plus.js'), 'utf8');
  if (!/ufo-plus\.js\?v=/.test(ub)) fail('I14', 'ufo_blaster.html', 'must load ufo-plus.js');
  if ((ub.match(/ufos: \[\[/g) || []).length !== 8 || !ub.includes('ufos: [[-2, -3], [0, 1], [2, 5]]')) fail('I14', 'ufo_blaster.html', 'Sector 1 levels must stay the same');
  if (!/typeof LEVELS === 'undefined'/.test(up) || !/data-a="none"/.test(up) || !/id="xf-x"/.test(up) || !/X\.miss >= 3\) reveal/.test(up)) fail('I14', 'ufo-plus.js', 'needs the guard, the how-many tap, number boxes for the point and the 3-try reveal');
}

{ // I15 (Dec 17, 2026): Warp Courier (scientific notation game)
  const wc = fs.readFileSync(path.join(ROOT, 'grade8/warp-courier.html'), 'utf8'), ar = fs.readFileSync(path.join(ROOT, 'grade8/arcade.html'), 'utf8');
  if (!/data-game="Warp Courier"/.test(wc) || !/ArcadeSend\.round\(\{ level: R\.name, score: G\.score/.test(wc)) fail('I15', 'warp-courier.html', 'must log through arcade-send.js with a score per route');
  if (!/function norm\(I, e\)/.test(wc) || !/G\.tries >= 3/.test(wc) || /<input/.test(wc)) fail('I15', 'warp-courier.html', 'exact numbers, 3 tries, taps only');
  if (!/<h3>Warp Courier<\/h3>/.test(ar)) fail('I15', 'arcade.html', 'Warp Courier needs its card (the card name is the High Scores name)');
}

{ // I16 (Dec 17, 2026): finale movies for Integer Knockout and Root Rocket
  const fm = fs.readFileSync(path.join(ROOT, 'grade8/finale-movies.js'), 'utf8'), ik = fs.readFileSync(path.join(ROOT, 'grade8/integer-knockout.html'), 'utf8'), rr = fs.readFileSync(path.join(ROOT, 'grade8/root-rocket.html'), 'utf8');
  if (!/prefers-reduced-motion/.test(fm) || !/'Escape'/.test(fm) || !/> 900\) finish\(\)/.test(fm)) fail('I16', 'finale-movies.js', 'needs Skip/Esc after 0.9 s and reduced motion');
  if (/space ?x|falcon|starship|punch-out|mike tyson/i.test(fm)) fail('I16', 'finale-movies.js', 'no real company, rocket or game names');
  if (!/finale-movies\.js\?v=/.test(ik) || !/if \(won && window\.Finale\)/.test(ik) || ik.indexOf("Finale.play('ik'") < ik.indexOf('ArcadeSend.round({ level: G.o.name')) fail('I16', 'integer-knockout.html', 'movie only after a win, after the round is logged');
  if (!/finale-movies\.js\?v=/.test(rr) || !/if \(window\.Finale\) Finale\.play\('rr'/.test(rr) || rr.indexOf("Finale.play('rr'") < rr.indexOf('ArcadeSend.round({ level: G.L.name')) fail('I16', 'root-rocket.html', 'movie after the round is logged');
}

{ // I17 (Dec 17, 2026): Slime Factory (Unit 9 volume game)
  const sf = fs.readFileSync(path.join(ROOT, 'grade8/slime-factory.html'), 'utf8');
  if (!/data-game="Slime Factory" data-unit="9"/.test(sf)) fail('I17', 'slime-factory.html', 'logs as Slime Factory, unit 9');
  if (!/G\.tries >= 3/.test(sf) || !/ArcadeSend\.round\(\{ level: R\.name, score: G\.score/.test(sf)) fail('I17', 'slime-factory.html', '3 tries, then a scored round');
  if (!/prefers-reduced-motion/.test(sf)) fail('I17', 'slime-factory.html', 'reduced motion');
  if (/<input[^>]+type="(text|number)"/.test(sf)) fail('I17', 'slime-factory.html', 'every answer is a tap');
  if (/blood|vomit|puke|gore|booger|snot|barf/i.test(sf)) fail('I17', 'slime-factory.html', 'gross, not too gross: slime only');
  const arc = fs.readFileSync(path.join(ROOT, 'grade8/arcade.html'), 'utf8'), u9 = fs.readFileSync(path.join(ROOT, 'grade8/unit9.html'), 'utf8');
  if (!/href="slime-factory\.html"/.test(arc) || !/href="slime-factory\.html"/.test(u9)) fail('I17', 'arcade.html / unit9.html', 'Slime Factory card on the Arcade and Unit 9');
}

{ // I18 (Dec 22, 2026): Deep Dive, Potion Lab, Land Grab, Call the Bluff, Rail Rider, Transformation Mini Golf
  if (!/if \(air > 0\) balloon\(air/.test(require('fs').readFileSync(require('path').join(__dirname, '../../grade8/deep-dive.js'), 'utf8'))) fail('I18', 'grade8/deep-dive.js', 'above 0 the Sky Sub hangs from its balloon');
  const R8 = f => fs.readFileSync(path.join(ROOT, 'grade8', f), 'utf8'), kit = R8('game-kit.js'), arc = R8('arcade.html');
  if (!/api\.miss\(c\.why\) >= 3/.test(kit) || !/pct < 50 \? 0 : sc/.test(kit) || !/prefers-reduced-motion/.test(kit) || !/data-hint/.test(kit)) fail('I18', 'game-kit.js', 'hint, 3 tries, no score for guessing, reduced motion');
  for (const [f, t] of [['deep-dive', 'Deep Dive'], ['potion-lab', 'Potion Lab'], ['land-grab', 'Land Grab'], ['call-the-bluff', 'Call the Bluff'], ['rail-rider', 'Rail Rider'], ['mini-golf', 'Transformation Mini Golf']]) {
    const h = R8(f + '.html'); if (h.indexOf('data-game="' + t + '"') < 0 || arc.indexOf('<h3>' + t + '</h3>') < 0) fail('I18', f + '.html', 'the logged name and the Arcade card name must match');
    if (/<input/.test(h + R8(f + '.js')) || /setInterval/.test(R8(f + '.js'))) fail('I18', f + '.js', 'taps only, no countdown');
  }
  if (!/href="rail-rider\.html"/.test(R8('unit6.html')) || !/href="mini-golf\.html"/.test(R8('unit8.html'))) fail('I18', 'unit6 / unit8', 'missing game card');
}

{ // R1 (Dec 22, 2026): no student names on public pages, no notes about student groups in the public repo
  const R = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  if (!/esc\(initials\(p\.name\)\)/.test(R('ticker.js')) || !/esc\(initials\(r\.name\)\)/.test(R('grade8/arcade.html'))) fail('R1', 'ticker.js / arcade.html', 'show initials only');
  const group = new RegExp('\\bE' + 'C\\b|need more ' + 'support');
  for (const f of ['CLAUDE.md', 'HOW_TO_UPDATE.txt', '_build/review/RULES.md', '_build/winter_review/make.py', 'grade8/skills/sb.js', 'grade8/skill-builders.html']) if (group.test(R(f))) fail('R1', f, 'do not say who a page or version was made for');
}

{ // Q1 (Dec 16, 2026): notes review answers
  const u6 = fs.readFileSync(path.join(ROOT, 'grade8/unit6-notes.html'), 'utf8'), u7 = fs.readFileSync(path.join(ROOT, 'grade8/unit7-notes.html'), 'utf8');
  for (const [f, t] of [['unit6-notes.html', u6], ['unit7-notes.html', u7]]) {
    if ((t.match(/class="[^"]*std-all/g) || []).length !== 1) fail('Q1', f, 'the full standards are listed once, at the start');
    if (/<p class="sec-standard">NC\.8\.[A-Z]+\.\d — /.test(t) || /<div class="key"><strong>📌 NC\.8\.SP[^<]*:<\/strong> [A-Z]/.test(t)) fail('Q1', f, 'section boxes show the code and the I can line only');
  }
  const ts = fs.readFileSync(path.join(ROOT, 'grade8/unit6-notes-tables-systems.html'), 'utf8');
  if (!/\(delta\) means/.test(ts) || ts.indexOf('(delta) means') > ts.indexOf('Δy = 6')) fail('Q1', 'unit6-notes-tables-systems.html', 'Δ must be explained before it is used');
  const u1 = fs.readFileSync(path.join(ROOT, 'grade8/unit1-notes.html'), 'utf8');
  if (!/[Nn]on-repeating, non-terminating/.test(u1)) fail('Q1', 'unit1-notes.html', 'keep the vocabulary (non-repeating, non-terminating)');
  if (!/Same-Side Exterior: \(1, 7\), \(2, 8\)/.test(fs.readFileSync(path.join(ROOT, 'grade8/unit4-notes.html'), 'utf8'))) fail('Q1', 'unit4-notes.html', 'the pair list under the picture needs all six types');
  if (!/id="si-summary"/.test(fs.readFileSync(path.join(ROOT, 'grade8/unit6-notes-slope-intercept.html'), 'utf8'))) fail('Q1', 'unit6-notes-slope-intercept.html', 'summary box missing');
}

{ // Q2 (Dec 16, 2026): Unit 4 angle labels readable and to scale; Volume tip matches the tap answers
  const g = fs.readFileSync(path.join(ROOT, 'geo-svg.js'), 'utf8');
  if (!/var fitR = function/.test(g) || !/labelR: fitR\(k/.test(g)) fail('Q2', 'geo-svg.js', 'long angle labels must be fitted between the sides (fitR)');
  const u4 = fs.readFileSync(path.join(ROOT, 'grade8/unit4-notes.html'), 'utf8');
  if (!/polygon points="124\.4,45\.4 80,182 220,182"/.test(u4) || !/polygon points="105,83\.5 60,180 220,180"/.test(u4)) fail('Q2', 'unit4-notes.html', 'the Triangle Angle Sum and Exterior Angle diagrams must stay to scale');
  if (/To type π/.test(fs.readFileSync(path.join(ROOT, 'grade8/volume.html'), 'utf8'))) fail('Q2', 'volume.html', 'π answers are taps: do not tell students to type π');
}

if (fails.length) { console.log(fails.length + ' rule check(s) FAILED:\n' + fails.join('\n')); process.exit(1); }
console.log('All rule checks passed.');
