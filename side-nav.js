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
    { id: 'sc', icon: 'flask', label: 'Math in Science', title: 'Math in Science', desc: 'See how 8th grade math explains science. Short lessons, labs and games.',
      links: [X('All lessons, labs and games', 'grade8/math-science/index.html')].concat(['How Big Is an Atom?', 'Mass In, Mass Out', 'Patterns in the Periodic Table', 'Outbreak: Linear or Not?', 'Energy Pyramid: Powers of 10', 'Survival Tables', 'Deep Time', 'Fault Lines', 'Is It Safe to Drink?', 'Warming Trend', 'Solar Payback']
        .map(function (t, i) { return X('Lesson ' + (i + 1), 'grade8/math-science/lesson' + (i + 1) + '.html', t); })), sec: ['grade8/math-science'] },
    { id: 'fi', icon: 'coin', label: 'Financial Literacy', title: 'Math in Financial Literacy', desc: 'Use 8th grade math to budget, save and borrow wisely. Short lessons and games.',
      links: [X('All lessons and games', 'grade8/math-finlit/index.html')].concat(['Budgeting with Functions', 'The Cost of Credit', 'Simple vs. Compound Interest', 'Comparing Loan Offers', 'Saving Toward a Goal', 'Risk and Return', 'Does Education Pay?', 'Dream Life Break-Even']
        .map(function (t, i) { return X('Lesson ' + (i + 1), 'grade8/math-finlit/lesson' + (i + 1) + '.html', t); })), sec: ['grade8/math-finlit'] },
    { id: 'gr', icon: 'star', label: 'Progress', title: 'My Progress', desc: 'How grades work: the 1–5 scale, your Standards and Targets Tracker, the I Can targets, and how to raise a score.',
      links: [{ t: 'Ask Digit', dg: 1 }, X('Grading & Standards', 'grade8/grading.html'), X('Video: your folder and your tracker', 'grade8/grading.html#video-trackers', '2 minutes with Digit'),
        X('Durable Skills', 'grade8/durable-skills.html', 'good work habits')], sec: ['grade8/grading', 'grade8/targets/', 'grade8/durable'] },
    { id: 'ar', icon: 'game', label: 'Arcade, Music & Reset Room', title: 'Arcade, Music & Reset Room', desc: 'Finished your work? Math games, focus music and the Reset Room (a calm-down space).',
      links: [X('Math Arcade', 'grade8/arcade.html', 'every math game'), X('Reset Room', 'grade8/reset-room.html', 'calm-down activities'), { t: 'Chill Math Music', n: 'small player that keeps playing', music: true }],
      sec: ['grade8/arcade', 'grade8/reset-room', 'grade8/ripples', 'grade8/drift'] },
    { id: 'm1', icon: 'm1', label: 'Math 1', title: 'NC Math 1', desc: 'For students in NC Math 1. Your teacher gives you the password.', links: [X('NC Math 1 home', 'math1/index.html'), X('Math 1 Arcade', 'math1/arcade.html', 'a game for every Math 1 unit')], sec: ['math1/'] },
    { id: 'ca', icon: 'calc', label: 'Calculators', title: 'Calculators', desc: 'Use these only when the problem says "Calculator OK".',
      links: [{ t: 'Desmos Scientific Calculator', n: 'new tab ↗', h: 'https://www.desmos.com/scientific', nt: 1 }, { t: 'Desmos Graphing Calculator', n: 'new tab ↗', h: 'https://www.desmos.com/calculator', nt: 1 }] },
    { id: 'ci', icon: 'info', label: 'Class Info', title: 'Class Info', desc: 'Syllabus, Google Classroom links and family resources. New here? Watch the website tour.',
      links: [X('Class Information', 'class-information.html'), X('Website tour video', 'index.html#video-tour', '2 minutes with Digit'), X('Home page', 'index.html')], sec: ['class-information'] }
  ];
  /* Dec 13, 2026: the 7th grade site moved to its own repo (7th-Grade-Math); nothing 7th grade is on this site. */
  var cur = null, best = 0;   // the home page is no tab
  S.forEach(function (s) { (s.links || []).forEach(function (l) { if (l.h === rel) { cur = s.id; best = 999; } }); });
  if (!cur) S.forEach(function (s) { (s.sec || []).forEach(function (p) { if (rel.indexOf(p) === 0 && p.length > best) { best = p.length; cur = s.id; } }); });

  if (rel === 'index.html') cur = null;
  function svg(p, sz) { return '<svg viewBox="0 0 24 24" width="' + (sz || 22) + '" height="' + (sz || 22) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>'; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function url(h) { return /^https?:/.test(h) ? h : root + h; }

  var host = document.createElement('div'); host.id = 'side-nav'; host.setAttribute('role', 'navigation'); host.setAttribute('aria-label', 'Site');
  var sr = host.attachShadow({ mode: 'open' });
  /* Jan 1, 2027: 12 tabs do not fit in the old narrow rail on a Chromebook, so on laptops (1200px and wider) each tab is one
     short row: icon, then words. Small windows and the games keep the narrow 76px rail (its middle part scrolls). */
  var W = 76, WIDE = 186;
  var css =
    ':host{all:initial}*{box-sizing:border-box}' +
    '.rail{position:fixed;left:0;top:0;bottom:0;width:' + W + 'px;background:linear-gradient(180deg,#24365F 0,#1E2D4F 38%,#18243F 100%);color:#fff;font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column;align-items:stretch;z-index:2147483000;padding:6px 0;box-shadow:1px 0 0 rgba(0,0,0,.08)}' +
    '.rail button,.rail a.home{background:none;border:0;color:#DDE3EE;text-decoration:none;font:600 11px/1.15 Inter,system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 3px;cursor:pointer;position:relative;width:100%;flex:none;transition:background .15s,color .15s}' +
    '.rail button span,.rail a.home span{text-align:center;max-width:72px}.rail button svg{width:20px;height:20px;flex:none}.rail a.home svg{width:24px;height:24px;flex:none}' +
    '.rail button:hover,.rail a.home:hover,.rail a.home:focus-visible{color:#fff;background:rgba(255,255,255,.08)}.rail a.home{color:#FFC107}' +
    '.rail button.cur{color:#FFC107;background:rgba(255,193,7,.13)}.rail button.cur::before{content:"";position:absolute;left:0;top:5px;bottom:5px;width:3px;border-radius:0 3px 3px 0;background:#FFC107}' +
    '.rail .tabs{flex:1;min-height:0;overflow-y:auto;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.3) transparent;border-top:1px solid rgba(255,255,255,.14);border-bottom:1px solid rgba(255,255,255,.14);margin:4px 0;padding:4px 0}' +
    '.rail .mus.on{color:#FFC107}' +
    '@media (min-width:1200px){.rail.wide{width:' + WIDE + 'px}.rail.wide button,.rail.wide a.home{flex-direction:row;gap:10px;padding:0 8px 0 14px;min-height:34px;font-size:13px;text-align:left}.rail.wide button span,.rail.wide a.home span{text-align:left;max-width:none}.rail.wide button svg{width:18px;height:18px}.rail.wide a.home svg{width:20px;height:20px}.rail.wide .tabs button{min-height:36px}}' +
    '@media (min-width:1200px) and (max-height:680px){.rail.wide button,.rail.wide a.home{min-height:29px;font-size:12.5px}.rail.wide .tabs button{min-height:31px}.rail.wide .tabs{margin:2px 0;padding:2px 0}.rail{padding:3px 0}}' +
    '.scrim{position:fixed;inset:0;background:rgba(15,23,42,.35);z-index:2147483001}.scrim[hidden],.drawer[hidden]{display:none}' +
    '.drawer{position:fixed;left:0;top:0;bottom:0;width:min(380px,92vw);background:#fff;color:#1E2D4F;font-family:Inter,system-ui,sans-serif;z-index:2147483002;box-shadow:8px 0 30px rgba(15,23,42,.25);display:flex;flex-direction:column}' +
    '.dh{display:flex;align-items:center;justify-content:space-between;background:#1E2D4F;color:#fff;padding:14px 16px}.dh b{font:600 19px "Source Serif 4",Georgia,serif}.dh span{font-size:12px;color:#AEB7C8;display:block}' +
    '.dh a.dhome{color:#fff;text-decoration:none}.dh a.dhome:hover b,.dh a.dhome:focus-visible b{color:#FFC107}' +
    '.dh button{background:none;border:1px solid rgba(255,255,255,.3);color:#fff;border-radius:8px;width:36px;height:36px;cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.list{overflow:auto;padding:8px 10px 20px;flex:1}' +
    '.sec{border-radius:12px;margin:4px 0}.sec.open{background:#F7F7F4}' +
    '.sh{width:100%;display:flex;align-items:center;gap:12px;background:none;border:0;text-align:left;padding:12px 10px;border-radius:12px;cursor:pointer;color:#1E2D4F;font:600 16px Inter,system-ui,sans-serif}' +
    '.sh:hover{background:#FFF6D6}.sh .ic{width:38px;height:38px;border-radius:10px;background:#EEF1F6;display:flex;align-items:center;justify-content:center;flex:none}' +
    '.sec.cur .sh .ic{background:#FFC107;color:#1E2D4F}.sh .tx{flex:1}.sh .chev{transition:transform .15s;color:#8A93A3}.sec.open .sh .chev{transform:rotate(90deg)}' +
    '.sb{padding:0 12px 12px 60px}.sb[hidden]{display:none}.sb p{margin:0 0 8px;font:400 14px/1.45 Inter,sans-serif;color:#46506A}' +
    '.sb a,.sb .lk{display:block;width:100%;text-align:left;background:#fff;border:1px solid #E3E5EA;border-radius:10px;padding:9px 12px;margin:6px 0;color:#1E2D4F;text-decoration:none;font:600 14.5px Inter,sans-serif;cursor:pointer}' +
    '.sb a:hover,.sb .lk:hover{border-color:#E0A800;background:#FFFBEB}.sb a[aria-current]{border-color:#FFC107;box-shadow:inset 3px 0 0 #FFC107}.sb small{display:block;font-weight:500;color:#6B7280;font-size:12.5px;margin-top:1px}' +
    '.mob{display:none;position:fixed;left:10px;top:10px;z-index:2147483000;background:#1E2D4F;color:#fff;border:0;border-radius:10px;height:42px;padding:0 14px;font:600 14px Inter,sans-serif;align-items:center;gap:8px;box-shadow:0 4px 14px rgba(15,23,42,.25);cursor:pointer}' +
    'button:focus-visible,a:focus-visible{outline:2px solid #FFC107;outline-offset:2px}' +
    '.srch{padding:10px 12px 4px;border-bottom:1px solid #EEF0F4}.srch input{width:100%;font:500 15px Inter,sans-serif;padding:10px 12px;border:1.5px solid #C9D1E3;border-radius:10px;color:#1E2D4F;outline:none}' +
    '.srch input:focus{border-color:#E0A800;box-shadow:0 0 0 3px rgba(255,193,7,.25)}.res{max-height:52vh;overflow:auto}.res:empty{display:none}' +
    '.res a{display:block;text-decoration:none;color:#1E2D4F;padding:9px 10px;border-radius:10px;margin:4px 0;font:600 14.5px Inter,sans-serif;border:1px solid #E3E5EA}.res a:hover,.res a:focus{border-color:#E0A800;background:#FFFBEB}' +
    '.res a small{display:block;font:500 12.5px Inter,sans-serif;color:#6B7280;margin-top:2px}.res a em{font-style:normal;font:700 10.5px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#8A6100;margin-left:6px}.res p{margin:8px 4px;font:500 14px Inter,sans-serif;color:#6B7280}' +
    '.sb a.under{margin-left:22px;width:calc(100% - 22px);border-left:3px solid #FFC107}' + '.sb a.tu{border-color:#FFC107;background:#FFF6D6}' + '.sb a.dg[hidden]{display:none}' +
    '@media (max-width:760px){.rail{display:none}.mob{display:inline-flex}}' +
    '@media print{.rail,.mob,.drawer,.scrim{display:none!important}}';
  var rail = '<div class="rail"><a class="home" href="' + root + 'index.html" aria-label="Home page: Mr. Allen\'s Math Class">' + svg(I.home, 26) + '<span>Home</span></a>' +
    '<button type="button" class="menu" data-open="" aria-label="Open the menu">' + svg(I.menu) + '<span>Menu</span></button><button type="button" class="sbtn" aria-label="Search the site">' + svg(I.search) + '<span>Search</span></button><div class="tabs">' +
    S.map(function (s) { return '<button type="button" data-open="' + s.id + '" class="' + (s.id === cur ? 'cur' : '') + '" aria-label="' + esc(s.title) + '">' + svg(I[s.icon]) + '<span>' + esc(s.label) + '</span></button>'; }).join('') +
    '</div><button type="button" class="set" aria-label="Settings: language, reading help, Digit">' + svg(I.gear) + '<span>Settings</span></button><button type="button" class="mus" aria-label="Music player">' + svg(I.note) + '<span>Music</span></button></div>';
  var drawer = '<div class="scrim" hidden></div><div class="drawer" hidden role="dialog" aria-label="Menu"><div class="dh"><a class="dhome" href="' + root + 'index.html" aria-label="Home page: Mr. Allen\'s Math Class"><b>Mr. Allen</b><span>Mathematics · Home page</span></a><button type="button" class="x" aria-label="Close the menu">' + svg(I.close, 18) + '</button></div><div class="srch"><input type="search" placeholder="Search: slope, exponents, games…" aria-label="Search the site"><div class="res" role="list"></div></div><div class="list">' +
    S.map(function (s) {
      return '<div class="sec' + (s.id === cur ? ' cur' : '') + '" data-id="' + s.id + '"><button type="button" class="sh" aria-expanded="false">' + '<span class="ic">' + svg(I[s.icon]) + '</span><span class="tx">' + esc(s.title) + '</span><span class="chev">' + svg(I.chev, 16) + '</span></button>' +
        '<div class="sb" hidden><p>' + esc(s.desc) + '</p>' + s.links.map(function (l) {
          if (l.music) return '<button type="button" class="lk mus2">' + esc(l.t) + (l.n ? '<small>' + esc(l.n) + '</small>' : '') + '</button>';
          if (l.dg) return '<a class="dg" hidden target="_blank" rel="noopener" href="#">\uD83E\uDD16 Ask Digit<small>what should I work on next?</small></a>';
          if (l.tu) return '<a class="tu" href="' + url(l.h) + '">★ This unit<small>the unit we are working on now</small></a>';
          return '<a href="' + url(l.h) + '"' + (l.sub ? ' class="under"' : '') + (l.nt ? ' target="_blank" rel="noopener"' : '') + (l.h === rel ? ' aria-current="page"' : '') + '>' + esc(l.t) + (l.n ? '<small>' + esc(l.n) + '</small>' : '') + '</a>';
        }).join('') + '</div></div>';
    }).join('') + '<button type="button" class="sh set2"><span class="ic">' + svg(I.gear) + '</span><span class="tx">Settings<small style="display:block;font:500 12.5px Inter,sans-serif;color:#6B7280">Español · help me read · Digit</small></span></button></div></div>';
  sr.innerHTML = '<style>' + css + '</style>' + rail + '<button type="button" class="mob" data-open="">' + svg(I.menu, 18) + 'Menu</button>' + drawer;
  document.body.insertBefore(host, document.body.firstChild);

  // make room for the rail on wide screens
  var pad = document.createElement('style'); pad.id = 'side-nav-pad';
  var railEl = sr.querySelector('.rail');
  function fitRail() {   // the games keep the narrow rail; --side-nav-w is for pages that need the number (UFO Blaster)
    var game = !!document.querySelector('script[src*="arcade-send"]') && !/vocab-flashcards|arcade\.html/.test(rel);
    railEl.classList.toggle('wide', !game); document.documentElement.classList.toggle('sn-wide', !game);
  }
  pad.textContent = '@media screen and (min-width:761px){html{--side-nav-w:' + W + 'px;padding-left:var(--side-nav-w)}}@media screen and (min-width:1200px){html.sn-wide{--side-nav-w:' + WIDE + 'px}}@media screen and (max-width:760px){html{padding-top:58px}}@media print{html{padding:0}}';
  document.head.appendChild(pad); fitRail(); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fitRail);
  { var ct = sr.querySelector('.tabs .cur'); if (ct) { var tb = sr.querySelector('.tabs'); if (ct.offsetTop + ct.offsetHeight > tb.offsetTop + tb.clientHeight) tb.scrollTop = ct.offsetTop - tb.offsetTop - 60; } }

  var $ = function (s) { return sr.querySelector(s); }, dr = $('.drawer'), sc = $('.scrim');
  function openSec(id) {
    [].forEach.call(sr.querySelectorAll('.sec'), function (x) { var on = x.getAttribute('data-id') === id; x.classList.toggle('open', on); x.querySelector('.sb').hidden = !on; x.querySelector('.sh').setAttribute('aria-expanded', String(on)); });
  }
  function open(id) { dr.hidden = false; sc.hidden = false; openSec(id || cur || ''); var f = sr.querySelector('.sec.open .sh') || $('.x'); f.focus(); }
  function close() { dr.hidden = true; sc.hidden = true; }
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
    if (waiting) return; waiting = true; var sc2 = document.createElement('script'); sc2.src = root + 'search-index.js?v=' + (window.__SNV || '20270102a');
    sc2.onload = function () { IDX = window.SITE_SEARCH || []; waiting = false; cb(); }; document.head.appendChild(sc2);
  }
  function norm(t) { return String(t).toLowerCase().replace(/[^a-z0-9√π ]+/g, ' '); }
  function find() {
    var q = norm(sIn.value).trim(); if (!q) { sRes.innerHTML = ''; return; }
    var words = q.split(/\s+/).filter(Boolean);
    var hits = IDX.map(function (r) {
      var T = norm(r[0]), D = norm(r[1] + ' ' + (r[3] || '')), sc = 0;
      for (var i = 0; i < words.length; i++) { var w = words[i], st = w.replace(/s$/, ''); if (T.indexOf(st) >= 0) sc += T.indexOf(st) === 0 ? 4 : 3; else if (D.indexOf(st) >= 0) sc += 1; else return null; }
      if (r[4] === 'PDF' || r[4] === 'Answer key') sc -= 1.5;
      return { r: r, sc: sc };
    }).filter(Boolean).sort(function (a, b) { return b.sc - a.sc || a.r[0].length - b.r[0].length; }).slice(0, 12);
    sRes.innerHTML = hits.length ? hits.map(function (h) { var r = h.r; return '<a role="listitem" href="' + url(r[2]) + '">' + esc(r[0]) + (r[4] ? '<em>' + esc(r[4]) + '</em>' : '') + '<small>' + esc(r[1]) + '</small></a>'; }).join('')
      : '<p>No matches. Try a shorter word, like “slope” or “angle”.</p>';
  }
  sIn.addEventListener('input', function () { loadIdx(find); });
  sIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = sRes.querySelector('a'); if (a) location.href = a.href; } });
  sr.querySelector('.sbtn').addEventListener('click', function () { open(cur); setTimeout(function () { sIn.focus(); }, 30); });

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
  $('.rail .mus').addEventListener('click', music); $('.mus2').addEventListener('click', function () { close(); music(); });
  setInterval(function () { var on = false; try { on = Date.now() - Number(localStorage.getItem('mm-beat') || 0) < 4000; } catch (e) { } $('.rail .mus').classList.toggle('on', on); $('.rail .mus span').textContent = on ? 'Playing' : 'Music'; }, 2500);
})();
