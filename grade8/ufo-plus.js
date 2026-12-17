/* UFO Blaster add-on (Dec 17, 2026, Zach: "incorporate Systems of Equations into the UFO Blaster game as a higher level"
   and "upgrade the graphics").
   1) SECTOR 2: CROSSFIRE. Six more levels. Two squadrons fly two different lines. Clear both (the same typing as Sector 1),
      then find the cloaked mothership where the two flight paths cross: tap how many times they cross, then type x and y
      (two number boxes). Every wrong answer says what went wrong. Three tries, then the game shows the point.
   2) Looks only: moving star field, fancier saucers by wave, a cannon with a charge-up, bigger blasts, wave banner.
   Nothing in Sector 1 changes: same levels, same answers, same points. The game still runs if this file is missing. */
(function () {
  'use strict';
  if (typeof LEVELS === 'undefined' || typeof state === 'undefined') return;
  var NS = 'http://www.w3.org/2000/svg';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  var SYS_START = LEVELS.length;
  var COL = ['#ff2dbb', '#2fff6a'], CNAME = ['pink', 'green'];

  /* ---------- Sector 2 levels: [x, y, squadron] ---------- */
  var SYS = [
    { name: 'First Contact', desc: 'Two squadrons, two flight paths.', lines: [[1, 1], [-1, 3]], kind: 'one', pt: [1, 2],
      ufos: [[-3, -2, 0], [-1, 0, 0], [3, 4, 0], [-2, 5, 1], [0, 3, 1], [4, -1, 1]] },
    { name: 'Pincer Move', desc: 'They are closing in from both sides.', lines: [[2, -1], [-1, 5]], kind: 'one', pt: [2, 3],
      ufos: [[-2, -5, 0], [0, -1, 0], [1, 1, 0], [3, 5, 0], [0, 5, 1], [1, 4, 1], [4, 1, 1], [5, 0, 1]] },
    { name: 'Dive Bombers', desc: 'One squadron dives. One climbs.', lines: [[-2, 2], [1, -4]], kind: 'one', pt: [2, -2],
      ufos: [[-2, 6, 0], [0, 2, 0], [1, 0, 0], [3, -4, 0], [-1, -5, 1], [0, -4, 1], [4, 0, 1], [5, 1, 1]] },
    { name: 'Ghost Signal', desc: 'Something is odd about these two paths.', lines: [[2, 1], [2, -3]], kind: 'none', pt: null,
      ufos: [[-3, -5, 0], [-1, -1, 0], [0, 1, 0], [2, 5, 0], [-1, -5, 1], [0, -3, 1], [2, 1, 1], [4, 5, 1]] },
    { name: 'Slow Burn', desc: 'A gentle climb meets a steady fall.', lines: [[0.5, 1], [-1, 4]], kind: 'one', pt: [2, 2],
      ufos: [[-4, -1, 0], [-2, 0, 0], [0, 1, 0], [4, 3, 0], [-1, 5, 1], [0, 4, 1], [3, 1, 1], [5, -1, 1]] },
    { name: 'Mothership Prime', desc: 'The last one. It is hiding left of the y-axis.', lines: [[-3, -1], [1, 3]], kind: 'one', pt: [-1, 2],
      ufos: [[-2, 5, 0], [0, -1, 0], [1, -4, 0], [-5, -2, 1], [-3, 0, 1], [0, 3, 1], [2, 5, 1]] }
  ];
  var frac = function (m) { var a = Math.abs(m); return a === 0.5 ? '½' : a === 1 ? '' : String(a); };
  var rule = function (m, b) { return (m < 0 ? '−' : '') + frac(m) + 'x' + (b === 0 ? '' : (b > 0 ? ' + ' : ' − ') + Math.abs(b)); };
  var num = function (v) { return (v < 0 ? '−' : '') + Math.abs(v); };
  var plug = function (m, b, x) { var a = Math.abs(m), mx = m * x;       // "2(3) − 1 = 5"
    return (a === 1 ? (m < 0 ? '−(' + num(x) + ')' : num(x)) : (m < 0 ? '−' : '') + frac(m) + '(' + num(x) + ')') + (b === 0 ? '' : (b > 0 ? ' + ' : ' − ') + Math.abs(b)) + ' = ' + num(mx + b); };
  SYS.forEach(function (L) {
    L.sys = true;
    L.hint = 'Clear one squadron at a time. Pick two saucers of the same color. How far up or down for each step right? That is the slope.';
    LEVELS.push(L);
  });

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent =
    '#ufo-sky{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}' +
    '#coord-svg{position:relative;z-index:1}' +
    '.playfield .overlay{z-index:5}.sound-toggle{z-index:4}' +
    '#ufo-crt{position:absolute;inset:0;z-index:2;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.10) 0 1px,transparent 1px 3px),radial-gradient(ellipse at center,transparent 62%,rgba(3,4,18,.55) 100%)}' +
    '#ufo-wave{position:absolute;left:0;right:0;top:38%;z-index:3;text-align:center;pointer-events:none;font-family:"Press Start 2P",monospace;color:#ffe94a;text-shadow:3px 3px 0 #ff2dbb,0 0 18px #ffe94a;opacity:0}' +
    '#ufo-wave b{display:block;font-size:clamp(16px,3vw,30px);letter-spacing:3px}#ufo-wave span{display:block;margin-top:10px;font-size:clamp(9px,1.4vw,13px);color:#00f0ff;text-shadow:0 0 8px #00f0ff}' +
    '#ufo-wave.go{animation:ufo-wave 1.9s ease-out}' +
    '@keyframes ufo-wave{0%{opacity:0;transform:translateY(18px) scale(.9)}15%{opacity:1;transform:none}75%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}' +
    '@keyframes ufo-in{0%{opacity:0;transform:scale(.1) rotate(-25deg)}70%{opacity:1;transform:scale(1.15)}100%{transform:none}}' +
    '.ufo .ux{transform-box:fill-box;transform-origin:center}.ufo.warp .ux{animation:ufo-in .55s cubic-bezier(.2,1.4,.4,1) backwards}' +
    '@keyframes ufo-blink{0%,60%{opacity:1}70%,100%{opacity:.15}}@keyframes ufo-eng{0%,100%{opacity:.35}50%{opacity:.9}}' +
    '@keyframes ufo-ring{0%{opacity:.95;transform:scale(.15)}100%{opacity:0;transform:scale(1)}}' +
    '.ufo-ring{transform-box:fill-box;transform-origin:center;animation:ufo-ring .7s ease-out forwards}' +
    '@keyframes ufo-flash{0%{opacity:.55}100%{opacity:0}}#ufo-flash{position:absolute;inset:0;z-index:3;pointer-events:none;background:#fff;opacity:0}#ufo-flash.go{animation:ufo-flash .35s ease-out}' +
    '@keyframes ufo-charge{0%{opacity:0;transform:scale(2.6)}100%{opacity:1;transform:scale(.4)}}.ufo-charge{transform-box:fill-box;transform-origin:center;animation:ufo-charge .35s ease-in forwards}' +
    '@keyframes ufo-cloak{0%{opacity:0;transform:scale(.2)}60%{opacity:1;transform:scale(1.2)}100%{opacity:1;transform:none}}.ufo-mother{transform-box:fill-box;transform-origin:center;animation:ufo-cloak .7s ease-out both}' +
    '@keyframes ufo-flee{0%{transform:none;opacity:1}100%{transform:translate(520px,-420px) scale(.2);opacity:0}}.ufo-mother.flee{animation:ufo-flee 1.2s ease-in .7s forwards}' +
    '.ufo-sectors{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.ufo-sectors button{font-family:"Press Start 2P",monospace;font-size:8px;letter-spacing:.5px;padding:6px 8px;border-radius:3px;cursor:pointer;background:rgba(5,6,25,.5);color:#00f0ff;border:1px solid #00f0ff;min-height:30px}' +
    '.ufo-sectors button[aria-pressed="true"]{background:#00f0ff;color:#050619}' +
    '#xf{display:none;margin-top:6px}#xf.on{display:block}#xf .xf-eq{font-family:"VT323",monospace;font-size:22px;margin:6px 0;line-height:1.25}' +
    '#xf .xf-q{font-family:"VT323",monospace;font-size:21px;color:#e8ecff;margin:8px 0 6px}' +
    '#xf .xf-taps{display:grid;gap:6px}#xf .xf-taps button{font-family:"VT323",monospace;font-size:21px;text-align:left;padding:8px 12px;border-radius:4px;cursor:pointer;background:rgba(5,6,25,.6);color:#ffe94a;border:2px solid #ffe94a;min-height:44px}' +
    '#xf .xf-taps button:hover:not(:disabled){background:#ffe94a;color:#050619}#xf .xf-taps button:disabled{opacity:.4;text-decoration:line-through;cursor:default}' +
    '#xf .xf-pt{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-family:"VT323",monospace;font-size:26px;color:#00f0ff}' +
    '#xf .xf-pt input{width:74px;font-family:"VT323",monospace;font-size:26px;text-align:center;padding:6px;border-radius:4px;border:2px solid #00f0ff;background:#050619;color:#ffe94a}' +
    '#xf .btn-row{margin-top:10px}' +
    '@media (prefers-reduced-motion: reduce){.ufo.warp .ux,.ufo-ring,.ufo-charge,.ufo-mother,#ufo-wave.go,#ufo-flash.go{animation-duration:.01s}}';
  document.head.appendChild(css);

  /* ---------- the sky behind the grid ---------- */
  var field = document.querySelector('.playfield'), svg = $('coord-svg');
  var sky = document.createElement('canvas'); sky.id = 'ufo-sky'; field.insertBefore(sky, field.firstChild);
  ['ufo-crt', 'ufo-flash', 'ufo-wave'].forEach(function (id) { var d = document.createElement('div'); d.id = id; field.appendChild(d); });
  var sx = sky.getContext('2d'), stars = [], shoot = null, skyT = 0;
  function sizeSky() { var r = field.getBoundingClientRect(); sky.width = Math.max(200, Math.round(r.width)); sky.height = Math.max(200, Math.round(r.height));
    stars = []; for (var i = 0; i < 150; i++) stars.push({ x: Math.random() * sky.width, y: Math.random() * sky.height, z: 1 + (i % 3), p: Math.random() * 6.28, c: i % 11 === 0 ? '#ff9de0' : i % 7 === 0 ? '#9ff3ff' : '#ffffff' }); }
  function drawSky(dt) {
    var w = sky.width, h = sky.height; sx.clearRect(0, 0, w, h); skyT += dt;
    var g = sx.createRadialGradient(w * .78, h * .2, 0, w * .78, h * .2, w * .5); g.addColorStop(0, 'rgba(120,60,200,.20)'); g.addColorStop(1, 'rgba(120,60,200,0)'); sx.fillStyle = g; sx.fillRect(0, 0, w, h);
    g = sx.createRadialGradient(w * .15, h * .85, 0, w * .15, h * .85, w * .45); g.addColorStop(0, 'rgba(0,200,220,.14)'); g.addColorStop(1, 'rgba(0,200,220,0)'); sx.fillStyle = g; sx.fillRect(0, 0, w, h);
    // a far planet with a ring, kept faint so the grid stays easy to read
    var px = w * .88, py = h * .13, pr = Math.min(w, h) * .07; sx.globalAlpha = .32;
    g = sx.createRadialGradient(px - pr * .4, py - pr * .4, pr * .1, px, py, pr); g.addColorStop(0, '#ffb86b'); g.addColorStop(1, '#6b2a5e'); sx.fillStyle = g; sx.beginPath(); sx.arc(px, py, pr, 0, 6.3); sx.fill();
    sx.strokeStyle = '#ffd9a8'; sx.lineWidth = 2; sx.beginPath(); sx.ellipse(px, py, pr * 1.7, pr * .38, -.35, 0, 6.3); sx.stroke(); sx.globalAlpha = 1;
    for (var i = 0; i < stars.length; i++) { var s = stars[i]; if (!RM) { s.x -= dt * 4 * s.z; if (s.x < -2) { s.x = w + 2; s.y = Math.random() * h; } }
      sx.globalAlpha = (.25 + .2 * s.z) * (RM ? 1 : .7 + .3 * Math.sin(skyT * 2 + s.p)); sx.fillStyle = s.c; sx.fillRect(s.x, s.y, s.z > 2 ? 2 : 1.3, s.z > 2 ? 2 : 1.3); }
    sx.globalAlpha = 1;
    if (!RM) { if (!shoot && Math.random() < dt / 9) shoot = { x: Math.random() * w * .6, y: Math.random() * h * .4, t: 0 };
      if (shoot) { shoot.t += dt; var k = shoot.t / .7, x = shoot.x + k * 260, y = shoot.y + k * 120; g = sx.createLinearGradient(x - 60, y - 28, x, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,' + (.8 * (1 - k)) + ')'); sx.strokeStyle = g; sx.lineWidth = 2; sx.beginPath(); sx.moveTo(x - 60, y - 28); sx.lineTo(x, y); sx.stroke(); if (k >= 1) shoot = null; } }
  }
  var lastSky = 0;
  function skyLoop(t) { var dt = Math.min(.1, (t - lastSky) / 1000 || 0); lastSky = t; if (!document.hidden) drawSky(dt); requestAnimationFrame(skyLoop); }
  sizeSky(); if (RM) drawSky(0); else requestAnimationFrame(skyLoop);
  window.addEventListener('resize', function () { sizeSky(); if (RM) drawSky(0); });

  /* ---------- fancier saucers (looks only; the labels and the spots never change) ---------- */
  var warp = false;
  function decorate() {
    var sys = !!LEVELS[state.levelIdx].sys, tier = sys ? 1 : state.levelIdx < 3 ? 0 : state.levelIdx < 6 ? 1 : 2;
    state.ufos.forEach(function (u, i) {
      var g = $('ufo-' + i); if (!g || g.dataset.ux) return; g.dataset.ux = 1;
      var kids = Array.prototype.slice.call(g.children), wrap = el('g', { 'class': 'ux' });
      // everything except the coordinate label goes in a wrapper so the saucer can warp in while the label stays put
      kids.forEach(function (k) { if (k.tagName.toLowerCase() !== 'text') wrap.appendChild(k); }); g.insertBefore(wrap, g.firstChild);
      var c = sys ? COL[u.squad || 0] : tier === 2 ? '#ff5a4a' : tier === 1 ? '#ffb347' : '#ff2dbb';
      el('ellipse', { cx: 0, cy: 14, rx: 12, ry: 3, fill: sys && u.squad ? '#2fff6a' : '#7fe9ff', opacity: .5, style: 'animation:ufo-eng 1.1s ease-in-out infinite;animation-delay:' + (i * .17) + 's' }, wrap);
      el('line', { x1: 0, y1: -13, x2: 0, y2: -21, stroke: '#c8d2ff', 'stroke-width': 1.5 }, wrap);
      el('circle', { cx: 0, cy: -22, r: 2.2, fill: c, filter: 'url(#glow-cyan)', style: 'animation:ufo-blink 1.4s steps(1) infinite;animation-delay:' + (i * .23) + 's' }, wrap);
      if (tier >= 1) { el('path', { d: 'M -26 4 L -38 9 L -27 9 Z', fill: c, opacity: .9 }, wrap); el('path', { d: 'M 26 4 L 38 9 L 27 9 Z', fill: c, opacity: .9 }, wrap); }
      if (tier >= 2) { el('ellipse', { cx: 0, cy: 5, rx: 28, ry: 9, fill: 'none', stroke: c, 'stroke-width': 2, opacity: .85 }, wrap); el('line', { x1: -7, y1: -11, x2: -11, y2: -19, stroke: '#c8d2ff', 'stroke-width': 1.5 }, wrap); el('line', { x1: 7, y1: -11, x2: 11, y2: -19, stroke: '#c8d2ff', 'stroke-width': 1.5 }, wrap); }
      if (sys) { var dome = wrap.querySelector('path'); if (dome && u.squad) { dome.setAttribute('stroke', '#2fff6a'); dome.setAttribute('fill', '#1f7a45'); }
        var sh = wrap.querySelector('ellipse'); if (sh) sh.setAttribute('fill', c); var lbl = g.querySelector('text'); if (lbl) lbl.setAttribute('fill', u.squad ? '#2fff6a' : '#ff8fdc'); }
      if (warp && !RM) { g.classList.add('warp'); wrap.style.animationDelay = (i * .07) + 's'; }
    });
  }

  /* ---------- cannon and blasts ---------- */
  var oDrawLaser = drawLaser;
  drawLaser = function (m, b) {
    oDrawLaser(m, b);
    try {
      var layer = $('laser-layer'), x1 = GRID_MIN, y1 = m * x1 + b, x2 = GRID_MAX, y2 = m * x2 + b;
      var ax = toSvgX(x1), ay = toSvgY(y1), bx = toSvgX(x2), by = toSvgY(y2), ang = Math.atan2(by - ay, bx - ax) * 180 / Math.PI;
      var t = el('g', { transform: 'translate(' + ax + ',' + ay + ') rotate(' + ang + ')' }, layer);
      el('circle', { cx: 0, cy: 0, r: 22, fill: 'none', stroke: '#00f0ff', 'stroke-width': 3, 'class': 'ufo-charge' }, t);
      el('rect', { x: -4, y: -6, width: 30, height: 12, rx: 3, fill: '#2a3580', stroke: '#00f0ff', 'stroke-width': 2 }, t);
      el('rect', { x: 22, y: -8, width: 8, height: 16, rx: 2, fill: '#00f0ff' }, t);
      el('circle', { cx: 0, cy: 0, r: 11, fill: '#1a2048', stroke: '#ffe94a', 'stroke-width': 2 }, t);
      if (!RM) { var p = el('circle', { cx: ax, cy: ay, r: 7, fill: '#ffffff', filter: 'url(#glow-strong)' }, layer), t0 = performance.now();
        (function go(now) { var k = Math.min(1, (now - t0) / 320); p.setAttribute('cx', ax + (bx - ax) * k); p.setAttribute('cy', ay + (by - ay) * k); if (k < 1 && p.parentNode) requestAnimationFrame(go); else if (p.parentNode) p.remove(); })(t0); }
    } catch (e) {}
  };
  function ring(x, y, col, big) {
    var layer = $('particle-layer'), made = [];
    made.push(el('circle', { cx: x, cy: y, r: big ? 150 : 70, fill: 'none', stroke: col, 'stroke-width': big ? 6 : 4, 'class': 'ufo-ring' }, layer));
    made.push(el('circle', { cx: x, cy: y, r: big ? 95 : 44, fill: 'none', stroke: '#ffffff', 'stroke-width': 2, 'class': 'ufo-ring', style: 'animation-delay:.08s' }, layer));
    if (!RM) for (var i = 0; i < (big ? 16 : 8); i++) { var a = i / (big ? 16 : 8) * 6.283, r1 = big ? 30 : 16, r2 = big ? 120 : 58;
      made.push(el('line', { x1: x + Math.cos(a) * r1, y1: y + Math.sin(a) * r1, x2: x + Math.cos(a) * r2, y2: y + Math.sin(a) * r2, stroke: i % 2 ? '#ffe94a' : col, 'stroke-width': 2, 'class': 'ufo-ring', style: 'transform-origin:' + x + 'px ' + y + 'px;transform-box:view-box' }, layer)); }
    setTimeout(function () { made.forEach(function (n) { if (n.parentNode) n.remove(); }); }, 900);
    if (!RM) { var f = $('ufo-flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
  }
  var oExplode = explodeUfo;
  explodeUfo = function (idx) { var u = state.ufos[idx], x = u ? toSvgX(u.x) : 0, y = u ? toSvgY(u.y) : 0, c = u && LEVELS[state.levelIdx].sys ? COL[u.squad || 0] : '#ff2dbb'; oExplode(idx); try { if (u) ring(x, y, c, false); } catch (e) {} };

  /* ---------- Sector 2: flight paths, then the crossfire ---------- */
  var X = null;                                            // { phase, miss, pts, args }
  var pathLayer = el('g', { id: 'path-layer' }); svg.insertBefore(pathLayer, $('ufo-layer'));
  function drawPath(k) {
    var L = LEVELS[state.levelIdx], m = L.lines[k][0], b = L.lines[k][1], x1 = GRID_MIN, x2 = GRID_MAX;
    // keep the labelled end inside the grid
    var g = el('g', { 'data-k': k }, pathLayer);
    el('line', { x1: toSvgX(x1), y1: toSvgY(m * x1 + b), x2: toSvgX(x2), y2: toSvgY(m * x2 + b), stroke: COL[k], 'stroke-width': 3, 'stroke-dasharray': '10 6', opacity: .9, 'clip-path': 'url(#ufo-clip)' }, g);
    var lx = null; for (var x = GRID_MAX - 1; x >= GRID_MIN + 1; x--) { var y = m * x + b; if (y <= GRID_MAX - .8 && y >= GRID_MIN + .8 && !(L.pt && Math.abs(x - L.pt[0]) < 1.5)) { lx = x; break; } }
    if (lx === null) lx = 0;
    var t = el('text', { x: toSvgX(lx) + 8, y: toSvgY(m * lx + b) - 10, 'font-family': 'VT323', 'font-size': 22, 'font-weight': 'bold', fill: COL[k], stroke: '#050619', 'stroke-width': 4, 'paint-order': 'stroke' }, g); t.textContent = 'y = ' + rule(m, b);
  }
  var defs = svg.querySelector('defs'), clip = el('clipPath', { id: 'ufo-clip' }, defs);
  el('rect', { x: toSvgX(GRID_MIN), y: toSvgY(GRID_MAX), width: toSvgX(GRID_MAX) - toSvgX(GRID_MIN), height: toSvgY(GRID_MIN) - toSvgY(GRID_MAX) }, clip);
  function checkPaths() {
    var L = LEVELS[state.levelIdx]; if (!L.sys || !X) return;
    [0, 1].forEach(function (k) { if (pathLayer.querySelector('[data-k="' + k + '"]')) return;
      if (state.ufos.every(function (u) { return u.squad !== k || !u.alive; })) { drawPath(k);
        if (X && X.phase === 'squads' && state.ufos.some(function (u) { return u.alive; })) setTimeout(function () { if (X && X.phase === 'squads') setFeedback('ok', 'FLIGHT PATH LOGGED', 'The ' + CNAME[k] + ' squadron flew along <b>y = ' + rule(L.lines[k][0], L.lines[k][1]) + '</b>. Now clear the ' + CNAME[1 - k] + ' squadron.'); }, 1500); } });
  }
  // the crossfire panel
  var form = $('eq-form'), panel = form.parentNode, prompt = panel.querySelector('.prompt');
  var xf = document.createElement('div'); xf.id = 'xf';
  xf.innerHTML = '<div class="prompt">&gt; CLOAKED MOTHERSHIP DETECTED</div><div class="xf-eq" id="xf-eq"></div>' +
    '<div id="xf-q1"><div class="xf-q">How many times do the two flight paths cross?</div><div class="xf-taps">' +
    '<button type="button" data-a="one">One time</button><button type="button" data-a="none">Never. They are parallel.</button><button type="button" data-a="same">Everywhere. They are the same line.</button></div></div>' +
    '<div id="xf-q2" hidden><div class="xf-q">Where do they cross? Aim both cannons at that point.</div>' +
    '<div class="xf-pt">( x = <input id="xf-x" type="text" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="x"> , y = <input id="xf-y" type="text" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="y"> )</div>' +
    '<div class="btn-row"><button type="button" class="btn btn-fire" id="xf-fire">🔥 CROSSFIRE!</button></div></div>' +
    '<div class="btn-row"><button type="button" class="btn btn-hint" id="xf-hint">HINT</button></div>';
  panel.insertBefore(xf, form.nextSibling);
  var brief = panel.querySelector('.desc'), brief2 = panel.querySelectorAll('.desc')[1], brief0 = brief.innerHTML, brief20 = brief2.innerHTML;
  function showSquadsUI(on) { form.style.display = on ? '' : 'none'; prompt.style.display = on ? '' : 'none'; xf.classList.toggle('on', !on); }
  function startCross(args) {
    var L = LEVELS[state.levelIdx]; X.phase = 'tap'; X.args = args; checkPaths(); showSquadsUI(false);
    $('xf-eq').innerHTML = '<span style="color:' + COL[0] + '">Pink path: y = ' + rule(L.lines[0][0], L.lines[0][1]) + '</span><br><span style="color:' + COL[1] + '">Green path: y = ' + rule(L.lines[1][0], L.lines[1][1]) + '</span>';
    $('xf-q1').hidden = false; $('xf-q2').hidden = true; $('xf-x').value = ''; $('xf-y').value = '';
    Array.prototype.forEach.call(xf.querySelectorAll('.xf-taps button'), function (b) { b.disabled = false; });
    setFeedback('info', 'BOTH SQUADRONS DOWN', 'A cloaked mothership is hiding where the two flight paths meet. A point on BOTH lines is the <b>solution</b> of the system.');
    var first = xf.querySelector('.xf-taps button'); if (first) first.focus();
  }
  function miss(big, note) {
    X.miss++; try { if (window.ArcadeSend) ArcadeSend.answer(false); } catch (e) {} sfxMiss();
    setFeedback('miss', big, note);
  }
  var sl = function (m) { return (m < 0 ? '−' : '') + (Math.abs(m) === 0.5 ? '½' : Math.abs(m)); };
  function slopes(L) { return sl(L.lines[0][0]) + ' and ' + sl(L.lines[1][0]); }
  xf.querySelector('.xf-taps').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled || !X || X.phase !== 'tap') return;
    var L = LEVELS[state.levelIdx], a = b.dataset.a, m1 = L.lines[0][0], m2 = L.lines[1][0], b1 = L.lines[0][1], b2 = L.lines[1][1];
    if (a === L.kind) {
      try { if (window.ArcadeSend) ArcadeSend.answer(true); } catch (e2) {}
      if (L.kind === 'one') { X.phase = 'point'; $('xf-q1').hidden = true; $('xf-q2').hidden = false; $('xf-x').focus();
        setFeedback('ok', 'ONE CROSSING', 'Right. The slopes are different (' + slopes(L) + '), so the paths cross exactly one time. Find that point.'); }
      else win(true);
      return;
    }
    b.disabled = true;
    if (L.kind === 'one') miss('NOT QUITE', a === 'none' ? 'Parallel paths have the SAME slope. These slopes are ' + slopes(L) + '. Are those the same?' : 'The same line needs the same slope AND the same y-intercept. These slopes are ' + slopes(L) + '. Can they be one line?');
    else miss('NOT QUITE', a === 'one' ? 'Look at the slopes. Both are ' + num(m1) + '. Paths with the same slope stay the same distance apart. Will they ever meet?' : 'Same slope, yes. But the y-intercepts are ' + num(b1) + ' and ' + num(b2) + '. Does one line cross the y-axis in two places?');
    if (X.miss >= 3) reveal();
  });
  var toInt = function (v) { v = String(v).trim().replace(/[−–]/g, '-'); return /^-?\d+$/.test(v) ? parseInt(v, 10) : null; };
  function firePoint() {
    if (!X || X.phase !== 'point') return;
    var L = LEVELS[state.levelIdx], x = toInt($('xf-x').value), y = toInt($('xf-y').value);
    if (x === null || y === null) { sfxError(); setFeedback('warn', 'TWO NUMBERS', 'Type a whole number for x and a whole number for y. Use − for negatives.'); return; }
    var px = L.pt[0], py = L.pt[1], A = L.lines[0], B = L.lines[1], onA = A[0] * x + A[1] === y, onB = B[0] * x + B[1] === y;
    if (x === px && y === py) { try { if (window.ArcadeSend) ArcadeSend.answer(true); } catch (e) {} win(false); return; }
    try { if (x >= GRID_MIN && x <= GRID_MAX && y >= GRID_MIN && y <= GRID_MAX) { var c = el('circle', { cx: toSvgX(x), cy: toSvgY(y), r: 16, fill: 'none', stroke: '#ffe94a', 'stroke-width': 3, 'class': 'ufo-ring' }, $('particle-layer')); setTimeout(function () { if (c.parentNode) c.remove(); }, 800); } } catch (e) {}
    var note;
    if (x === py && y === px && px !== py) note = 'You have the right numbers in the wrong order. x (left and right) comes first, then y (up and down).';
    else if (onA && !onB) note = '(' + num(x) + ', ' + num(y) + ') is on the pink path, but not on the green one: ' + plug(B[0], B[1], x) + ', not ' + num(y) + '. The point must be on BOTH paths.';
    else if (onB && !onA) note = '(' + num(x) + ', ' + num(y) + ') is on the green path, but not on the pink one: ' + plug(A[0], A[1], x) + ', not ' + num(y) + '. The point must be on BOTH paths.';
    else if ((x === -px && y === py && px !== 0) || (x === px && y === -py && py !== 0)) note = 'Check the sign. Left of the y-axis, x is negative. Below the x-axis, y is negative.';
    else note = '(' + num(x) + ', ' + num(y) + ') is not on either path. Find the spot where the two dashed lines cross, then read x and y.';
    miss('NOTHING THERE', note + (X.miss >= 1 ? '<br>Or use the rules. Both equal y, so set them equal: <b>' + rule(A[0], A[1]) + ' = ' + rule(B[0], B[1]) + '</b>. Solve for x.' : ''));
    if (X.miss >= 3) reveal();
  }
  $('xf-fire').addEventListener('click', firePoint);
  xf.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); if (e.target.id === 'xf-x' && !$('xf-y').value) $('xf-y').focus(); else firePoint(); } });
  xf.addEventListener('input', function (e) { var t = e.target; if (t.tagName === 'INPUT') { var v = t.value.replace(/[−–]/g, '-').replace(/[^\d-]/g, '').replace(/(?!^)-/g, ''); if (v !== t.value) t.value = v; } });
  function crossHint() {
    var L = LEVELS[state.levelIdx]; sfxHint();
    if (X.phase === 'tap') setFeedback('info', 'RECON INTEL', 'Compare the slopes: ' + slopes(L) + '. Different slopes cross one time. The same slope with different y-intercepts never cross.');
    else setFeedback('info', 'RECON INTEL', 'Find where the pink and green dashed lines cross. Go straight down to read x. Go straight across to read y. Then check: does your point work in BOTH rules?');
  }
  $('xf-hint').addEventListener('click', crossHint);
  function reveal() {
    var L = LEVELS[state.levelIdx], A = L.lines[0], B = L.lines[1]; X.miss = 9;
    if (L.kind === 'one') setFeedback('info', 'TARGETING COMPUTER', 'They cross at <b>(' + num(L.pt[0]) + ', ' + num(L.pt[1]) + ')</b>. Check: ' + plug(A[0], A[1], L.pt[0]) + ' and ' + plug(B[0], B[1], L.pt[0]) + '. Both give y = ' + num(L.pt[1]) + '.');
    else setFeedback('info', 'TARGETING COMPUTER', 'Both slopes are ' + num(A[0]) + ' and the y-intercepts are different, so the paths are parallel. They never cross. This system has <b>no solution</b>.');
    setTimeout(function () { win(L.kind !== 'one', true); }, 2600);
  }
  function mother(x, y, flee) {
    var g = el('g', { transform: 'translate(' + x + ',' + y + ')' }, $('ufo-layer')), m = el('g', { 'class': 'ufo-mother' + (flee ? ' flee' : '') }, g);
    el('ellipse', { cx: 0, cy: 16, rx: 60, ry: 8, fill: '#ffe94a', opacity: .35, filter: 'url(#glow-strong)' }, m);
    el('ellipse', { cx: 0, cy: 8, rx: 64, ry: 18, fill: 'url(#ufo-body)', stroke: '#ffe94a', 'stroke-width': 3 }, m);
    el('ellipse', { cx: 0, cy: 4, rx: 58, ry: 4, fill: '#2a3580', opacity: .8 }, m);
    el('path', { d: 'M -30 6 Q -30 -30 0 -32 Q 30 -30 30 6 Z', fill: 'url(#ufo-dome)', stroke: '#ffe94a', 'stroke-width': 2.5 }, m);
    el('ellipse', { cx: -10, cy: -16, rx: 8, ry: 5, fill: '#fff', opacity: .55 }, m);
    for (var i = -3; i <= 3; i++) el('circle', { cx: i * 16, cy: 18, r: 3.2, fill: i % 2 ? '#ff2dbb' : '#2fff6a', filter: 'url(#glow-cyan)', style: 'animation:ufo-blink .8s steps(1) infinite;animation-delay:' + ((i + 3) * .1) + 's' }, m);
    return g;
  }
  function win(none, helped) {
    var L = LEVELS[state.levelIdx], pts = helped ? 0 : X.miss === 0 ? 400 : X.miss === 1 ? 200 : 100; X.phase = 'done'; X.pts = pts;
    $('xf-x').disabled = $('xf-y').disabled = true;
    if (none) {
      var g = mother(toSvgX(0), toSvgY(0), !RM);
      setFeedback('ok', 'NO SOLUTION', 'Right. Same slope, different y-intercepts: the paths are parallel and never meet. The mothership has nowhere to hide, so it runs.' + (pts ? ' +' + pts + ' pts.' : ''));
      sfxHint(); setTimeout(function () { if (g.parentNode) g.remove(); finish(); }, RM ? 900 : 2000); return;
    }
    var x = toSvgX(L.pt[0]), y = toSvgY(L.pt[1]), g2 = mother(x, y, false); sfxLaser();
    try { var layer = $('laser-layer'); L.lines.forEach(function (ln, k) { el('line', { x1: toSvgX(GRID_MIN), y1: toSvgY(ln[0] * GRID_MIN + ln[1]), x2: toSvgX(GRID_MAX), y2: toSvgY(ln[0] * GRID_MAX + ln[1]), stroke: '#ffffff', 'stroke-width': 7, opacity: .9, filter: 'url(#glow-strong)', 'clip-path': 'url(#ufo-clip)' }, layer); }); setTimeout(function () { layer.innerHTML = ''; }, 800); } catch (e) {}
    setTimeout(function () {
      sfxExplosion(); ring(x, y, '#ffe94a', true); if (g2.parentNode) g2.remove();
      try { fxDo(function (A) { var p = fxSvgPoint($('ufo-layer'), x, y); A.boom(p[0], p[1], { size: 1.8 }); A.shake(10); A.sfx.boom(); }); } catch (e) {}
      setFeedback('ok', 'MOTHERSHIP DESTROYED', '(' + num(L.pt[0]) + ', ' + num(L.pt[1]) + ') is on both paths, so it is the solution of the system.' + (pts ? ' +' + pts + ' pts.' : ''));
      setTimeout(finish, 1100);
    }, RM ? 300 : 800);
  }
  function finish() {
    state.score += X.pts; $('stat-score').textContent = state.score;
    var a = X.args || [0, 0, 0], L = LEVELS[state.levelIdx]; oShowLevelClear.apply(null, a);
    $('overlay-title').textContent = L.kind === 'one' ? 'SYSTEM SOLVED!' : 'NO SOLUTION!';
    $('overlay-sub').textContent = (L.kind === 'one' ? 'Mothership destroyed at (' + num(L.pt[0]) + ', ' + num(L.pt[1]) + ').' : 'Parallel paths never cross.') + (X.pts ? ' Crossfire bonus: +' + X.pts + '.' : '') + ' Shots used: ' + state.shots + '.';
  }

  /* ---------- hooks into the game ---------- */
  var oRender = renderUfos;
  renderUfos = function () { oRender(); try { decorate(); checkPaths(); } catch (e) {} };
  var oShowLevelClear = showLevelClear;
  showLevelClear = function () {
    var L = LEVELS[state.levelIdx], args = arguments;
    if (L.sys && X && X.phase === 'squads') { startCross(args); return; }
    oShowLevelClear.apply(null, args);
    if (state.levelIdx === SYS_START - 1) $('overlay-sub').textContent += ' Next up: Sector 2, Crossfire (systems of equations).';
  };
  var oHint = showHint;
  showHint = function () { if (X && (X.phase === 'tap' || X.phase === 'point')) crossHint(); else oHint(); };
  var oLoad = loadLevel;
  loadLevel = function (idx) {
    pathLayer.innerHTML = ''; X = null; showSquadsUI(true); warp = true;
    Array.prototype.forEach.call(xf.querySelectorAll('button,input'), function (n) { n.disabled = false; });
    oLoad(idx); warp = false;
    if (idx >= LEVELS.length) return;
    var L = LEVELS[idx], sys = !!L.sys;
    if (sys) {
      X = { phase: 'squads', miss: 0, pts: 0, args: null };
      state.ufos.forEach(function (u, i) { u.squad = L.ufos[i][2]; });
      renderUfos(); $('stat-level').textContent = '2-' + (idx - SYS_START + 1);
      brief.innerHTML = 'Two squadrons guard a <b style="color:var(--yellow)">cloaked mothership</b>. Each squadron flies along its own line. Clear the <b style="color:#ff8fdc">pink</b> squadron and the <b style="color:var(--green)">green</b> squadron with lines in <b style="color:var(--cyan)">y = mx + b</b> form.';
      brief2.innerHTML = 'The mothership hides at the point that is on BOTH flight paths. That point is the solution of the <b>system of equations</b>.';
      setFeedback('info', 'SECTOR 2-' + (idx - SYS_START + 1) + ': ' + L.name.toUpperCase(), L.desc + ' Clear each squadron, then find where the two paths cross.');
    } else { brief.innerHTML = brief0; brief2.innerHTML = brief20; }
    Array.prototype.forEach.call(document.querySelectorAll('.ufo-sectors button'), function (b) { b.setAttribute('aria-pressed', String((b.dataset.s === '2') === sys)); });
    var w = $('ufo-wave'); w.innerHTML = '<b>' + (sys ? 'SECTOR 2-' + (idx - SYS_START + 1) : 'WAVE ' + (idx + 1)) + '</b><span>' + L.name.toUpperCase() + '</span>'; w.classList.remove('go'); void w.offsetWidth; w.classList.add('go');
  };
  // pick a sector (nothing is locked)
  var title = document.querySelector('.hdr .title'), sec = document.createElement('div'); sec.className = 'ufo-sectors';
  sec.innerHTML = '<button type="button" data-s="1" aria-pressed="true">SECTOR 1: SLOPE-INTERCEPT</button><button type="button" data-s="2" aria-pressed="false">SECTOR 2: CROSSFIRE (SYSTEMS)</button>';
  if (title) title.appendChild(sec);
  sec.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; state.busy = false; $('laser-layer').innerHTML = ''; loadLevel(b.dataset.s === '2' ? SYS_START : 0); });

  if (/[?&]debug\b/.test(location.search)) window.__UFO = { SYS: SYS, SYS_START: SYS_START, X: function () { return X; }, rule: rule, plug: plug };
})();
