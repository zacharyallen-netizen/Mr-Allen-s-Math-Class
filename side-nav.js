/* ==========================================================================
   Mr. Allen's Math Class — side menu (PREVIEW, Nov 13, 2026)
   Zach asked for a vertical menu on the left instead of the top bar: a slim rail of icons that a
   student clicks to open; each section opens to show what it is for and its pages.
   Turned on only for a person who visits any page with ?nav=side (remembered on that browser);
   ?nav=top goes back to the top bar. site-bar.js loads this file when it is on.
   Styles live in a shadow root, so pages never change the menu and the menu never changes pages.
   ========================================================================== */
(function () {
  if (document.getElementById('side-nav')) return;
  var me = document.currentScript, root = (me && me.src || '').replace(/side-nav\.js(\?.*)?$/, '');
  var here = location.href.split('#')[0].split('?')[0], rel = here.indexOf(root) === 0 ? here.slice(root.length) : '';
  if (rel === '' || /\/$/.test(rel)) rel += 'index.html';

  // icon paths (simple line icons, 24×24)
  var I = {
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
    book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7',
    m1: 'M4 19V5h4l4 8 4-8h4v14',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    game: 'M6 9h12a4 4 0 0 1 4 4v1a3 3 0 0 1-5.4 1.8L15 14H9l-1.6 1.8A3 3 0 0 1 2 14v-1a4 4 0 0 1 4-4zM7 11v3M5.5 12.5h3M16 12h.01M18 13.5h.01',
    wave: 'M2 12c2.5-3 5-3 7.5 0s5 3 7.5 0 4-2 5-1M2 17c2.5-3 5-3 7.5 0s5 3 7.5 0 4-2 5-1M9 4v4M15 6v2',
    calc: 'M6 2h12a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM8 6h8v4H8zM8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
    info: 'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20zM12 11v6M12 7h.01',
    note: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
    puzzle: 'M10 3h4v3a2 2 0 1 0 4 0V3h3v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3V3z',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
    gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    steps: 'M3 20h5v-5h5v-5h5V5h3', bolt: 'M13 2L4 14h7l-1 8 9-12h-7z', check: 'M9 4H6a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-3M9 2.500h6v3.500H9zM8.500 14l2.500 2.500 4.500-5',
    flask: 'M9 3h6M10 3v6L4.500 18.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7.500 14.500h9', coin: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM15 9c-.500-1.200-1.600-1.700-3-1.700-1.700 0-3 .800-3 2.200 0 3.200 6 1.600 6 4.900 0 1.500-1.300 2.300-3 2.300-1.500 0-2.700-.600-3.200-1.900M12 5.500v13',
    ruler: 'M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v4', sprout: 'M12 21v-9M12 12c0-4 3-6.500 8-6.500 0 4.500-3 6.500-8 6.500zM12 15c0-3-2.500-5-7-5 0 3.500 2.500 5 7 5zM7 21h10',
    menu: 'M4 6h16M4 12h16M4 18h16', close: 'M6 6l12 12M18 6L6 18', chev: 'M9 6l6 6-6 6'
  };
  var U = [['unit1.html', 'Unit 1', 'Real Numbers'], ['unit2.html', 'Unit 2', 'Exponents & Scientific Notation'], ['unit3.html', 'Unit 3', 'Linear Equations'],
    ['unit4.html', 'Unit 4', 'Angles & Geometry'], ['units3-4.html', 'Units 3–4', 'Pre-Test & Tutorial'], ['unit5.html', 'Unit 5', 'Pythagorean Theorem'],
    ['unit6.html', 'Unit 6', 'Functions, Slope & Systems'], ['unit7.html', 'Unit 7', 'Data Analysis'], ['unit8.html', 'Unit 8', 'Transformations'], ['unit9.html', 'Unit 9', 'Volume']];
  /* Jan 1, 2027 (Zach): one tab for each part of the site. Learn is now "Units & Materials" (vocabulary, Vocab Flashcards &
     Blitz, and Graphing Practice under Unit 6 moved in); Skill Builders, Math Fluency, NC Check-Ins & EOG, Math in Science
     and Financial Literacy have their own tabs; "Additional Practice and Review" keeps the Welcome Back and Winter Break
     reviews. The 8th Grade home has the same groups. "This unit" comes from site-config.js (thisUnit). A search box at the
     top of the drawer searches search-index.js (built by _build/search_index.py). */
  var X = function (t, h, n, sub) { return { t: t, h: h, n: n, sub: sub }; };
  var S = [
    { id: 'gr', icon: 'star', label: 'My Progress', title: 'My Progress', desc: 'See your scores and find out what to work on next.',
      links: [{ t: 'Ask Digit', dg: 1 }, { t: 'Open my folder', n: 'Google Drive ↗ tap the folder with your name', h: 'https://drive.google.com/drive/shared-with-me', nt: 1 },
        X('Video: your folder and your tracker', 'grade8/index.html#video-trackers', '2 minutes with Digit')] },
    { id: 'le', icon: 'book', label: 'Units & Materials', title: 'Units & Materials', desc: 'Your units. Each unit page has the notes, practice, Targeted Practice (homework) and pre-test in order, plus games for that unit.',
      links: [{ t: 'This unit', h: 'grade8/index.html', tu: 1 }, { t: 'Ask Digit', dg: 1 }, X('8th Grade home', 'grade8/index.html')]
        .concat(U.reduce(function (a, u) { a.push(X(u[1], 'grade8/' + u[0], u[2])); if (u[1] === 'Unit 6') a.push(X('Graphing Practice', 'grade8/graphing.html', 'for Unit 6', 1)); return a; }, []))
        .concat([X('Vocabulary', 'grade8/vocabulary.html', 'key words for every unit'), X('Vocab Flashcards & Blitz', 'grade8/vocab-flashcards.html', 'learn the words, then race the Blitz'),
          X('Anchor Charts', 'grade8/anchor_charts.html', 'one chart for each unit'), X('Formula Sheet', 'grade8/formulas.html'), X('Interactive Tools', 'grade8/tools.html'),
          X('Materials Index', 'grade8/materials_index.html', 'every PDF and answer key')]),   // last (Dec 11, 2026, Zach)
      sec: ['grade8/unit', 'grade8/units', 'grade8/index.html', 'grade8/homework_turn_in', 'grade8/anchor', 'grade8/formulas', 'grade8/vocab', 'grade8/graphing', 'grade8/tools', 'grade8/materials_index', 'grade8/volume'] },
    { id: 'sk', icon: 'steps', label: 'Skill Builders', title: 'Skill Builders', desc: 'Short lessons and videos on the core skills. Watch, walk through an example, then practice with help.',
      links: [X('All Skill Builders', 'grade8/skill-builders.html', 'find a skill')].concat(U.filter(function (u) { return /^Unit [1-8]$/.test(u[1]); }).map(function (u) { return X(u[1], 'grade8/skill-builders-' + u[0], u[2]); })),
      sec: ['grade8/skill'] },
    { id: 'fl', icon: 'bolt', label: 'Math Fluency', title: 'Math Fluency', desc: 'Make your basic math fast and easy: facts, integers, fractions, decimals and more.',
      links: [X('Fluency Lab', 'grade8/Fluency-Lab-Package/fluency-lab/index.html', 'practice and quizzes for 8 skills'), X('Fluency games', 'grade8/arcade.html#fluency', 'in the Math Arcade')], sec: ['grade8/Fluency-Lab'] },
    { id: 'pr', icon: 'puzzle', label: 'Additional Practice and Review', title: 'Additional Practice and Review', desc: 'Extra reviews that mix skills from many units.',
      links: [X('Welcome Back Review', 'grade8/welcome-back-review.html', 'start here after the break'), X('Welcome Back Bonus Review', 'grade8/welcome-back-bonus.html'),
        X('Winter Break Review', 'grade8/winter-break-review.html'), X('Winter Break Review — Version 2', 'grade8/winter-break-review-v2.html')],
      sec: ['grade8/winter', 'grade8/welcome-back'] },
    { id: 'ck', icon: 'check', label: 'NC Check-Ins & EOG', title: 'NC Check-Ins & EOG', desc: 'Get ready for the state tests.',
      links: [X('NC Check-Ins / Benchmarks', 'grade8/benchmarks.html', 'state practice tests'), X('EOG Prep', 'grade8/8th_grade_eog_hub.html', 'the end-of-year state test')],
      sec: ['grade8/benchmark', 'grade8/checkin', 'grade8/8th_grade_eog', 'grade8/eog', 'grade8/q1_benchmark'] },
    { id: 'ar', icon: 'game', label: 'Arcade, Music & Reset Room', title: 'Arcade, Music & Reset Room', desc: 'Finished your work? Math games, focus music and the Reset Room (a calm-down space).',
      links: [X('Math Arcade', 'grade8/arcade.html', 'every math game'), X('Reset Room', 'grade8/reset-room.html', 'calm-down activities'), { t: 'Chill Math Music', n: 'small player that keeps playing', music: true }],
      sec: ['grade8/arcade', 'grade8/reset-room', 'grade8/ripples', 'grade8/drift'] },
    { id: 'gs', icon: 'ruler', label: 'Grading & Standards', title: 'Grading & Standards', desc: 'How your grade works, the 1–5 scale, and the I can targets for every standard.',
      links: [X('Grading & Standards', 'grade8/grading.html', 'how your grade works'), X('I Can Targets', 'grade8/targets/index.html', 'small steps for every standard')], sec: ['grade8/grading', 'grade8/targets/'] },
    { id: 'ds', icon: 'sprout', label: 'Durable Skills', title: 'Durable Skills', desc: 'Good work habits: sticking with it, working with others and self-control.',
      links: [X('Durable Skills', 'grade8/durable-skills.html', 'what each level looks like, and a self-check')], sec: ['grade8/durable'] },
    { id: 'ca', icon: 'calc', label: 'Calculators', title: 'Calculators', desc: 'Use these only when the problem says "Calculator OK".',
      links: [{ t: 'Desmos Scientific Calculator', n: 'new tab ↗', h: 'https://www.desmos.com/scientific', nt: 1 }, { t: 'Desmos Graphing Calculator', n: 'new tab ↗', h: 'https://www.desmos.com/calculator', nt: 1 }] },
    { id: 'sc', icon: 'flask', label: 'Math in Science', title: 'Math in Science', desc: 'See how 8th grade math explains science. Short lessons, labs and games.',
      links: [X('All lessons, labs and games', 'grade8/math-science/index.html')].concat(['How Big Is an Atom?', 'Mass In, Mass Out', 'Patterns in the Periodic Table', 'Outbreak: Linear or Not?', 'Energy Pyramid: Powers of 10', 'Survival Tables', 'Deep Time', 'Fault Lines', 'Is It Safe to Drink?', 'Warming Trend', 'Solar Payback']
        .map(function (t, i) { return X('Lesson ' + (i + 1), 'grade8/math-science/lesson' + (i + 1) + '.html', t); })), sec: ['grade8/math-science'] },
    { id: 'fi', icon: 'coin', label: 'Financial Literacy', title: 'Math in Financial Literacy', desc: 'Use 8th grade math to budget, save and borrow wisely. Short lessons and games.',
      links: [X('All lessons and games', 'grade8/math-finlit/index.html')].concat(['Budgeting with Functions', 'The Cost of Credit', 'Simple vs. Compound Interest', 'Comparing Loan Offers', 'Saving Toward a Goal', 'Risk and Return', 'Does Education Pay?', 'Dream Life Break-Even']
        .map(function (t, i) { return X('Lesson ' + (i + 1), 'grade8/math-finlit/lesson' + (i + 1) + '.html', t); })), sec: ['grade8/math-finlit'] },
    { id: 'ci', icon: 'info', label: 'Class Info', title: 'Class Info', desc: 'Syllabus, Google Classroom links and family resources. New here? Watch the website tour.',
      links: [X('Class Information', 'class-information.html'), X('Website tour video', 'index.html#video-tour', '2 minutes with Digit'), X('Home page', 'index.html')], sec: ['class-information'] }
  ];
  /* Jan 1, 2027 (Zach): the 8th Grade menu has no Math 1 (Math 1 opens only from the home page), and Math 1 has its own menu in the
     same order, without the tabs it has nothing for. Shared pages (Fluency Lab, Skill Builders, Arcade ...) keep the menu of the course the student came
     from. The home page and the Math 1 password page have no menu: the student picks a course first. */
  var BARE = rel === 'index.html' || rel === 'math1/gate.html', course = 'g8';
  try { if (/^math1\//.test(rel) && !BARE) course = 'm1'; else if (!BARE && !/^grade8\/(index|unit\d|units\d)/.test(rel)) course = sessionStorage.getItem('sn-course') === 'm1' && sessionStorage.getItem('m1ok') === '1' ? 'm1' : 'g8';
    if (!BARE) sessionStorage.setItem('sn-course', course); } catch (e) { }
  if (BARE) return;
  if (course === 'm1') (function () {
    var M = ['Equations, Inequalities & Reasoning', 'Functions & Linear Functions', 'Linear Systems', 'Sequences & Exponential Functions', 'Statistics', 'Quadratic Expressions & Equations', 'Quadratic Functions', 'Coordinate Geometry'];
    var per = function (path, t) { return M.map(function (m, i) { return X((t || 'Unit ') + (i + 1), 'math1/' + path.replace('#', i + 1), m); }); };
    var by = {}; S.forEach(function (x) { by[x.id] = x; });
    var put = function (id, o) { for (var k in o) by[id][k] = o[k]; };
    put('le', { desc: 'Your units. Each unit page has the notes, practice, pre-test and a game.', links: [X('NC Math 1 home', 'math1/index.html')].concat(per('unit#.html'), [X('NC Math 1 Study Guide', 'math1/nc_math1_study_guide.html', 'review all 8 units')]), sec: ['math1/'] });
    put('pr', { desc: 'Extra practice for every unit.', links: per('unit#-practice.html', 'Practice: Unit '), sec: [] });
    put('ck', { label: 'NC Check-Ins & EOC', title: 'NC Check-Ins & EOC', desc: 'Get ready for the Math 1 state test (the EOC).', links: [X('EOC Practice', 'math1/eoc_practice.html', '50 questions, every one explained'), X('NC Math 1 Study Guide', 'math1/nc_math1_study_guide.html', 'review all 8 units')], sec: [] });
    by.ar.links = [X('Math 1 Arcade', 'math1/arcade.html', 'a game for every unit')].concat(by.ar.links.slice(1));
    by.ar.sec = by.ar.sec.concat(['math1/arcade', 'math1/equation-master', 'math1/function-invaders', 'math1/drone-intercept', 'math1/number-stations', 'math1/data-dive', 'math1/factor-forge', 'math1/firework-finale', 'math1/island-survey']);
    put('gs', { desc: 'How your grade works and what the 1–5 scale means.', links: [X('Grading & Standards', 'grade8/grading.html', 'how your grade works')] });
    S = S.filter(function (x) { return x.id !== 'gr' && x.id !== 'sk'; });   // Math 1 has no tracker, Ask Digit or Skill Builders (Zach: leave out what it does not have; no new Math 1 material without his OK)
  })();
  /* Dec 13, 2026: the 7th grade site moved to its own repo (7th-Grade-Math); nothing 7th grade is on this site. */
  var cur = null, best = 0;
  S.forEach(function (s) { (s.links || []).forEach(function (l) { if (l.h === rel) { cur = s.id; best = 999; } }); });
  if (!cur) S.forEach(function (s) { (s.sec || []).forEach(function (p) { if (rel.indexOf(p) === 0 && p.length > best) { best = p.length; cur = s.id; } }); });

  function svg(p, sz) { return '<svg viewBox="0 0 24 24" width="' + (sz || 22) + '" height="' + (sz || 22) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>'; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function url(h) { return /^https?:/.test(h) ? h : root + h; }

  var host = document.createElement('div'); host.id = 'side-nav'; host.setAttribute('role', 'navigation'); host.setAttribute('aria-label', 'Site');
  var sr = host.attachShadow({ mode: 'open' });
  /* Jan 1, 2027 (Zach: "replace the sidebar with the menu"): ONE menu. On laptops (1200px and wider) the menu itself is always
     there (class "dock"): tap a tab and its links open under it, no pop-up. Phones, small windows and the games keep the slim bar
     or the Menu button, and the same menu slides over the page. */
  var W = 76, WIDE = 240, DOCK = matchMedia('(min-width:1200px)');
  var css =
    ':host{all:initial}*{box-sizing:border-box}' +
    '.rail{position:fixed;left:0;top:0;bottom:0;width:' + W + 'px;background:linear-gradient(180deg,#1E3160 0,#14203F 60%,#0E1730 100%);color:#fff;font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column;align-items:stretch;z-index:2147483000;padding:6px 0;box-shadow:1px 0 0 rgba(0,0,0,.08)}' +
    '.rail button,.rail a.home{background:none;border:0;color:#DDE3EE;text-decoration:none;font:600 11px/1.15 Inter,system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 3px;cursor:pointer;position:relative;width:100%;flex:none;transition:background .15s,color .15s}' +
    '.rail button span,.rail a.home span{text-align:center;max-width:72px}.rail button svg{width:20px;height:20px;flex:none}.rail a.home svg{width:24px;height:24px;flex:none}' +
    '.rail button:hover,.rail a.home:hover,.rail a.home:focus-visible{color:#fff;background:rgba(255,255,255,.08)}.rail a.home{color:#FFC107}' +
    '.rail button.cur,.rail button.cur:hover{color:#14203F;background:#FFC107;border-radius:10px;width:calc(100% - 12px);margin:0 6px}' +
    '.rail .tabs{flex:1;min-height:0;overflow-y:auto;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.3) transparent;border-top:1px solid rgba(255,255,255,.14);border-bottom:1px solid rgba(255,255,255,.14);margin:4px 0;padding:4px 0}' +
    '.rail .mus.on{color:#FFC107}' +
    '.scrim{position:fixed;inset:0;background:rgba(15,23,42,.35);z-index:2147483001}.scrim[hidden],.drawer[hidden],.rail[hidden]{display:none}' +
    /* Jan 1, 2027 (Zach: the side bar and the open menu should look as close to identical as possible): the menu has the
       same colors, order, names and icons as the slim bar, plus an arrow on each tab and the links under it. */
    '.drawer{position:fixed;left:0;top:0;bottom:0;width:min(300px,92vw);background:linear-gradient(180deg,#1E3160 0,#14203F 60%,#0E1730 100%);color:#fff;font-family:Inter,system-ui,sans-serif;z-index:2147483002;box-shadow:8px 0 30px rgba(15,23,42,.35);display:flex;flex-direction:column;padding:6px 0}' +
    '.drawer .row,.sh{display:flex;align-items:center;gap:10px;width:100%;flex:none;background:none;border:0;text-align:left;text-decoration:none;padding:0 10px 0 14px;min-height:34px;color:#DDE3EE;font:600 13px/1.15 Inter,system-ui,sans-serif;cursor:pointer;transition:background .15s,color .15s}' +
    '.drawer .row svg,.sh .ic svg{width:18px;height:18px;flex:none;display:block}.drawer .dhome{display:flex;align-items:center;gap:10px;min-height:34px;padding:0 10px 0 14px;color:#FFC107;text-decoration:none;font:600 13px/1.15 Inter,system-ui,sans-serif;flex:none}.drawer .dhome svg{width:20px;height:20px;flex:none}' +
    '.drawer .row:hover,.drawer .dhome:hover,.sh:hover{color:#fff;background:rgba(255,255,255,.08)}' +
    '.list{overflow-y:auto;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.3) transparent;border-top:1px solid rgba(255,255,255,.14);border-bottom:1px solid rgba(255,255,255,.14);margin:4px 0;padding:4px 0;flex:1;min-height:0}' +
    '.sh{min-height:36px}.sh .tx{flex:1}.sh .chev{transition:transform .15s;color:#9FB0D0;display:flex}.sec.open .sh .chev{transform:rotate(90deg)}' +
    '.sec.cur .sh,.sec.cur .sh:hover{color:#14203F;background:#FFC107;border-radius:10px;width:calc(100% - 12px);margin:0 6px;padding-left:8px}.sec.cur .sh .chev{color:#14203F}' +
    '.sb{padding:4px 12px 10px 42px}.sb[hidden]{display:none}.sb p{margin:0 0 6px;font:400 12.5px/1.45 Inter,sans-serif;color:#C3CDE2}.sb p b{color:#fff}' +
    '.sb a,.sb .lk{display:block;width:100%;text-align:left;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:8px;padding:7px 10px;margin:4px 0;color:#fff;text-decoration:none;font:600 13px/1.3 Inter,sans-serif;cursor:pointer}' +
    '.sb a:hover,.sb .lk:hover{border-color:#FFC107;background:rgba(255,255,255,.14)}.sb a[aria-current]{border-color:#FFC107;box-shadow:inset 3px 0 0 #FFC107}.sb small{display:block;font-weight:500;color:#B7C3DC;font-size:11.5px;margin-top:1px}' +
    '.drawer.dock{width:' + WIDE + 'px;z-index:2147483000;box-shadow:1px 0 0 rgba(0,0,0,.08)}.drawer.dock .x{display:none}.drawer.dock .sb{padding-right:8px}.mus3.on{color:#FFC107!important}' +
    '.mob{display:none;position:fixed;left:10px;top:10px;z-index:2147483000;background:#1E2D4F;color:#fff;border:0;border-radius:10px;height:42px;padding:0 14px;font:600 14px Inter,sans-serif;align-items:center;gap:8px;box-shadow:0 4px 14px rgba(15,23,42,.25);cursor:pointer}' +
    'button:focus-visible,a:focus-visible{outline:2px solid #FFC107;outline-offset:2px}.drawer .row:focus-visible,.drawer .dhome:focus-visible,.sh:focus-visible{outline-offset:-2px}' +
    '.srch{padding:0 10px 0 14px;flex:none}.srch label{display:flex;align-items:center;gap:10px;min-height:34px;color:#DDE3EE;cursor:text}.srch svg{width:18px;height:18px;flex:none}.srch input{flex:1;min-width:0;height:28px;font:500 13px Inter,sans-serif;padding:0 10px;border:1px solid rgba(255,255,255,.28);border-radius:8px;color:#fff;background:rgba(255,255,255,.08);outline:none}.srch input::placeholder{color:#B7C3DC;opacity:1}' +
    '.srch input:focus{border-color:#FFC107;box-shadow:0 0 0 2px rgba(255,193,7,.3)}.res{max-height:52vh;overflow:auto;padding:2px 0 4px}.res:empty{display:none}' +
    '.res a{display:block;text-decoration:none;color:#fff;background:rgba(255,255,255,.07);padding:7px 10px;border-radius:8px;margin:4px 0;font:600 13px/1.3 Inter,sans-serif;border:1px solid rgba(255,255,255,.14)}.res a:hover,.res a:focus{border-color:#FFC107;background:rgba(255,255,255,.14)}' +
    '.res a small{display:block;font:500 11.5px/1.35 Inter,sans-serif;color:#B7C3DC;margin-top:2px}.res a em{font-style:normal;font:700 10px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#FFC107;margin-left:6px}.res p{margin:8px 4px;font:500 13px Inter,sans-serif;color:#C3CDE2}' +
    '.sb a.under{margin-left:16px;width:calc(100% - 16px);border-left:3px solid #FFC107}' + '.sb a.tu{border-color:#FFC107;background:#FFC107;color:#14203F}.sb a.tu small{color:#3B3205}.sb a.tu:hover{background:#FFD24A}' + '.sb a.dg[hidden]{display:none}' +
    '@media (min-width:1200px) and (max-height:680px){.drawer{padding:3px 0}.drawer .row,.drawer .dhome,.srch label{min-height:29px;font-size:12.5px}.srch input{height:25px}.sh{min-height:31px;font-size:12.5px}.list{margin:2px 0;padding:2px 0}}' +
    '@media (max-width:760px){.drawer .row,.drawer .dhome,.srch label,.sh{min-height:44px;font-size:15px}.srch input{height:38px;font-size:16px}.sb a,.sb .lk{padding:11px 12px;font-size:14.5px}.sb p{font-size:14px}.sb small{font-size:12.5px}}' +
    '@media (max-width:760px){.rail{display:none}.mob{display:inline-flex}}' +
    '@media print{.rail,.mob,.drawer,.scrim{display:none!important}}';
  var rail = '<div class="rail"><a class="home" href="' + root + 'index.html" aria-label="Home page: Mr. Allen\'s Math Class">' + svg(I.home, 26) + '<span>Home</span></a>' +
    '<button type="button" class="menu" data-open="" aria-label="Open the menu">' + svg(I.menu) + '<span>Menu</span></button><button type="button" class="sbtn" aria-label="Search the site">' + svg(I.search) + '<span>Search</span></button><div class="tabs">' +
    S.map(function (s) { return '<button type="button" data-open="' + s.id + '" class="' + (s.id === cur ? 'cur' : '') + '" aria-label="' + esc(s.title) + '">' + svg(I[s.icon]) + '<span>' + esc(s.label) + '</span></button>'; }).join('') +
    '</div><button type="button" class="set" aria-label="Settings: language, reading help, Digit">' + svg(I.gear) + '<span>Settings</span></button><button type="button" class="mus" aria-label="Music player">' + svg(I.note) + '<span>Music</span></button></div>';
  var drawer = '<div class="scrim" hidden></div><div class="drawer" hidden role="dialog" aria-label="Menu"><a class="dhome" href="' + root + 'index.html" aria-label="Home page: Mr. Allen\'s Math Class">' + svg(I.home) + '<span>Home</span></a><button type="button" class="row x" aria-label="Close the menu">' + svg(I.close) + '<span>Close menu</span></button><div class="srch"><label>' + svg(I.search) + '<input type="search" placeholder="Search" aria-label="Search the site: slope, exponents, games"></label><div class="res" role="list"></div></div><div class="list">' +
    S.map(function (s) {
      return '<div class="sec' + (s.id === cur ? ' cur' : '') + '" data-id="' + s.id + '"><button type="button" class="sh" aria-expanded="false">' + '<span class="ic">' + svg(I[s.icon]) + '</span><span class="tx">' + esc(s.label) + '</span><span class="chev">' + svg(I.chev, 16) + '</span></button>' +
        '<div class="sb" hidden><p>' + esc(s.desc) + '</p>' + s.links.map(function (l) {
          if (l.music) return '<button type="button" class="lk mus2">' + esc(l.t) + (l.n ? '<small>' + esc(l.n) + '</small>' : '') + '</button>';
          if (l.dg) return '<a class="dg" hidden target="_blank" rel="noopener" href="#">\uD83E\uDD16 Ask Digit<small>what should I work on next?</small></a>';
          if (l.tu) return '<a class="tu" href="' + url(l.h) + '">★ This unit<small>the unit we are working on now</small></a>';
          return '<a href="' + url(l.h) + '"' + (l.sub ? ' class="under"' : '') + (l.nt ? ' target="_blank" rel="noopener"' : '') + (l.h === rel ? ' aria-current="page"' : '') + '>' + esc(l.t) + (l.n ? '<small>' + esc(l.n) + '</small>' : '') + '</a>';
        }).join('') + '</div></div>';
    }).join('') + '</div><button type="button" class="row set2">' + svg(I.gear) + '<span>Settings</span></button><button type="button" class="row mus3">' + svg(I.note) + '<span>Music</span></button></div>';
  sr.innerHTML = '<style>' + css + '</style>' + rail + '<button type="button" class="mob" data-open="">' + svg(I.menu, 18) + 'Menu</button>' + drawer;
  document.body.insertBefore(host, document.body.firstChild);

  // make room for the rail on wide screens
  var pad = document.createElement('style'); pad.id = 'side-nav-pad';
  var railEl = sr.querySelector('.rail'), docked = false;
  function fitRail() {   // the games keep the narrow rail; --side-nav-w is for pages that need the number (UFO Blaster)
    var game = !!document.querySelector('script[src*="arcade-send"]') && !/vocab-flashcards|arcade\.html/.test(rel);
    docked = !game && DOCK.matches; document.documentElement.classList.toggle('sn-wide', !game);
    var d = sr.querySelector('.drawer'); d.classList.toggle('dock', docked); railEl.hidden = docked; sr.querySelector('.scrim').hidden = true; d.hidden = !docked;
    if (docked) { d.removeAttribute('role'); d.removeAttribute('aria-label'); } else { d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Menu'); }
  }
  pad.textContent = '@media screen and (min-width:761px){html{--side-nav-w:' + W + 'px;padding-left:var(--side-nav-w)}}@media screen and (min-width:1200px){html.sn-wide{--side-nav-w:' + WIDE + 'px}}@media screen and (max-width:760px){html{padding-top:58px}}@media print{html{padding:0}}';
  document.head.appendChild(pad); fitRail(); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fitRail); DOCK.addEventListener('change', fitRail);
  { var ct = sr.querySelector('.tabs .cur'); if (ct) { var tb = sr.querySelector('.tabs'); if (ct.offsetTop + ct.offsetHeight > tb.offsetTop + tb.clientHeight) tb.scrollTop = ct.offsetTop - tb.offsetTop - 60; } }

  var $ = function (s) { return sr.querySelector(s); }, dr = $('.drawer'), sc = $('.scrim'), li = $('.list');
  function openSec(id) {
    [].forEach.call(sr.querySelectorAll('.sec'), function (x) { var on = x.getAttribute('data-id') === id; x.classList.toggle('open', on); x.querySelector('.sb').hidden = !on; x.querySelector('.sh').setAttribute('aria-expanded', String(on)); });
    var o = id && sr.querySelector('.sec.open');                            // keep the tab and its links in view
    if (o) { var t = o.offsetTop - li.offsetTop, b = t + o.offsetHeight; if (b > li.scrollTop + li.clientHeight) li.scrollTop = Math.min(t - 4, b - li.clientHeight); if (t < li.scrollTop) li.scrollTop = t - 4; }
  }
  function open(id) { if (!docked) { dr.hidden = false; sc.hidden = false; } openSec(id || ''); var f = sr.querySelector('.sec.open .sh') || $('.x'); f.focus(); }
  function close() { if (docked) return; dr.hidden = true; sc.hidden = true; }
  [].forEach.call(sr.querySelectorAll('[data-open]'), function (b) { b.addEventListener('click', function () { open(b.getAttribute('data-open')); }); });
  [].forEach.call(sr.querySelectorAll('.sh'), function (b) { b.addEventListener('click', function () { var s = b.parentNode, on = !s.classList.contains('open'); openSec(on ? s.getAttribute('data-id') : ''); }); });
  $('.x').addEventListener('click', close); sc.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dr.hidden) close(); });

  // "This unit" (site-config.js): load it if the page did not, then point the gold link at the unit
  var UN = { 1: 'unit1.html', 2: 'unit2.html', 3: 'unit3.html', 4: 'unit4.html', 5: 'unit5.html', 6: 'unit6.html', 7: 'unit7.html', 8: 'unit8.html', 9: 'unit9.html' };
  function setTU() {
    var n = +((window.SITE_CONFIG || {}).thisUnit) || 0, a = sr.querySelector('a.tu'); if (a && UN[n]) { a.href = root + 'grade8/' + UN[n]; a.firstChild.textContent = '★ This unit: Unit ' + n; }
    var T = ((window.SITE_CONFIG || {}).together || []).map(Number);       // units taught at the same time (site-config.js)
    if (a && T.length > 1 && T.indexOf(n) > -1) { a.href = root + 'grade8/units' + T.join('-') + '.html';
      a.firstChild.textContent = '★ This unit: Units ' + T.join(' & '); a.querySelector('small').textContent = 'we are working on both at the same time';
      var lp = sr.querySelector('.sec[data-id="le"] .sb p'); if (lp && !lp.querySelector('b')) lp.insertAdjacentHTML('afterbegin', '<b>Right now we are working on Units ' + T.join(' and ') + ' at the same time.</b> '); }
    var du = String((window.SITE_CONFIG || {}).digitUrl || '');            // Ask Digit (Digit.gs): only a script.google.com address
    if (/^https:\/\/script\.google\.com\//.test(du)) sr.querySelectorAll('a.dg').forEach(function (d) { d.href = du + '?digit=1' + (n ? '&u=' + n : ''); d.hidden = false; }); }
  if (window.SITE_CONFIG) setTU(); else { var cs = document.createElement('script'); cs.src = root + 'site-config.js'; cs.onload = setTU; document.head.appendChild(cs); }

  // Search (search-index.js, loaded the first time the box is used)
  var sIn = sr.querySelector('.srch input'), sRes = sr.querySelector('.res'), IDX = null, waiting = false;
  function loadIdx(cb) {
    if (IDX) return cb(); if (window.SITE_SEARCH) { IDX = window.SITE_SEARCH; return cb(); }
    if (waiting) return; waiting = true; var sc2 = document.createElement('script'); sc2.src = root + 'search-index.js?v=' + (window.__SNV || '20270102e');
    sc2.onload = function () { IDX = window.SITE_SEARCH || []; waiting = false; cb(); }; document.head.appendChild(sc2);
  }
  function norm(t) { return String(t).toLowerCase().replace(/[^a-z0-9√π ]+/g, ' '); }
  function find() {
    var q = norm(sIn.value).trim(); if (!q) { sRes.innerHTML = ''; return; }
    var words = q.split(/\s+/).filter(Boolean);
    var hits = IDX.filter(function (r) { return course === 'm1' || r[2].indexOf('math1/') !== 0; }).map(function (r) {
      var T = norm(r[0]), D = norm(r[1] + ' ' + (r[3] || '')), sc = 0;
      for (var i = 0; i < words.length; i++) { var w = words[i], st = w.replace(/s$/, ''); if (T.indexOf(st) >= 0) sc += T.indexOf(st) === 0 ? 4 : 3; else if (D.indexOf(st) >= 0) sc += 1; else return null; }
      if (r[4] === 'PDF' || r[4] === 'Answer key') sc -= 1.5;
      if (r[2].indexOf('math1/') === 0) sc += 3;
      return { r: r, sc: sc };
    }).filter(Boolean).sort(function (a, b) { return b.sc - a.sc || a.r[0].length - b.r[0].length; }).slice(0, 12);
    sRes.innerHTML = hits.length ? hits.map(function (h) { var r = h.r; return '<a role="listitem" href="' + url(r[2]) + '">' + esc(r[0]) + (r[4] ? '<em>' + esc(r[4]) + '</em>' : '') + '<small>' + esc(r[1]) + '</small></a>'; }).join('')
      : '<p>No matches. Try a shorter word, like “slope” or “angle”.</p>';
  }
  sIn.addEventListener('input', function () { loadIdx(find); });
  sIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = sRes.querySelector('a'); if (a) location.href = a.href; } });
  sr.querySelector('.sbtn').addEventListener('click', function () { open(''); setTimeout(function () { sIn.focus(); }, 30); });

  // ♪ Music: the same small pop-out player as the top bar
  function music() {
    var w = null; try { w = window.open('', 'mathmusic', 'popup,width=420,height=700'); } catch (e) { }
    if (!w) { location.href = root + 'grade8/drift.html'; return; }
    var fresh = true; try { fresh = !w.location.href || w.location.href === 'about:blank'; } catch (e) { fresh = false; }
    if (fresh) w.location.href = root + 'grade8/drift.html?mini=1'; w.focus();
  }
  // Dec 15, 2026: Settings (site-settings.js: Español, help me read, Digit helper)
  function settings() { close(); if (window.SiteSettings) return SiteSettings.open(); var s = document.createElement('script'); s.src = root + 'site-settings.js?v=' + (window.__SSV || '20261216a'); s.onload = function () { if (window.SiteSettings) SiteSettings.open(); }; document.head.appendChild(s); }
  $('.rail .set').addEventListener('click', settings); $('.set2').addEventListener('click', settings);
  $('.rail .mus').addEventListener('click', music); [$('.mus2'), $('.mus3')].forEach(function (b) { b.addEventListener('click', function () { close(); music(); }); });
  setInterval(function () { var on = false; try { on = Date.now() - Number(localStorage.getItem('mm-beat') || 0) < 4000; } catch (e) { } $('.rail .mus').classList.toggle('on', on); $('.rail .mus span').textContent = $('.mus3 span').textContent = on ? 'Playing' : 'Music'; $('.mus3').classList.toggle('on', on); }, 2500);
})();
