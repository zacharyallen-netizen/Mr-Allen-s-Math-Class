/* Deep Dive (Dec 22, 2026): WHY integer rules work. The sub's height = floats (+1 each) − weights (−1 each).
   Adding = the crew puts cargo on. Subtracting = the crew takes cargo off. Taking off weights makes the sub RISE, so −5 − (−3) = −2.
   Levels 1–4: pick the crew's move, then predict where the sub stops. Level 5 (Night Dive): no crew step, no cargo picture.
   Dec 23, 2026 (Zach: "subs typically are not airborne"): the craft is the SKY SUB. Below 0 it is a submarine, at 0 it rests on the water, above 0 its
   balloon opens and carries it (TOP leaves room for the balloon at the highest number). Treasure above 0 sits on a cloud.
   The sub always starts with extra float/weight pairs (they cancel), so there is always enough cargo to take off. */
(function () {
  'use strict';
  var ri = GK.ri, m = GK.m, p = GK.p, S, cv, cx, W, H, R = 12, raf = 0, TOP = 70, BOT = 26;
  var FINDS = ['a gold coin', 'a lost flip-flop', 'a pirate hat', 'a grumpy crab', 'a glowing pearl', 'a rubber duck', 'an old map', 'a silver key', 'a message in a bottle', 'a left sock', 'a tiny crown', 'a disco ball', 'a brass telescope', 'a pizza box', 'a shark tooth', 'a very confused octopus'];
  function nz(a, b) { var v; do v = ri(a, b); while (!v); return v; }
  function build(L, i, G) {
    var t = L.id, a, b, op, r, k = 0, times = 0, g, tries = 0;
    do {
      op = '+'; times = 0;
      if (t === 'add') { a = nz(-8, 8); b = nz(-8, 8); if (i % 3 === 0) { a = -Math.abs(a); b = Math.abs(b); } }
      else if (t === 'sub') { op = '−'; a = nz(-8, 8); b = i % 2 ? -ri(1, 8) : ri(1, 8); }
      else if (t === 'mix') { op = i % 2 ? '−' : '+'; a = nz(-12, 12); b = nz(-10, 10); }
      else if (t === 'mul') { op = '×'; a = i % 2 ? -ri(2, 4) : ri(2, 4); b = (i % 4 < 2 ? -1 : 1) * ri(1, 4); }
      else { op = GK.pick(['+', '−', '−', '×']); if (op === '×') { a = nz(-4, 4); b = nz(-4, 4); } else { a = nz(-12, 12); b = nz(-10, 10); } }
      r = op === '+' ? a + b : op === '−' ? a - b : a * b; g = a + op + b; tries++;
    } while (Math.abs(r) > L.R || (G.seen && G.seen[g] && tries < 80));
    (G.seen = G.seen || {})[g] = 1;
    var q = '<span class="m">' + m(a) + ' ' + op + ' ' + p(b) + '</span>', st = op === '×' ? 0 : a, n = op === '×' ? Math.abs(a) * Math.abs(b) : Math.abs(b);
    var on = op === '+' || (op === '×' && a > 0), kind = b > 0 ? 'float' : 'weight', up = r > st;
    if (!on) k = Math.max(0, n - (kind === 'float' ? Math.max(st, 0) : Math.max(-st, 0)));
    else k = op === '×' ? 0 : ri(0, 2);
    return { a: a, b: b, op: op, r: r, R: L.R, night: t === 'night', st: st, n: n, on: on, kind: kind, up: up, F: Math.max(st, 0) + k, Wt: Math.max(-st, 0) + k, k: k, tag: m(a) + ' ' + op + ' ' + p(b), q: q,
      recap: (op === '×' ? 'Start at 0. ' + (on ? 'Put on ' : 'Take off ') + Math.abs(b) + ' ' + kind + s(b) + ', ' + Math.abs(a) + ' times. ' : 'Start at ' + m(a) + '. ' + (on ? 'Put on ' : 'Take off ') + n + ' ' + kind + s(n) + '. ') + 'The sub goes ' + (up ? 'up ' : 'down ') + n + ', so ' + q + ' = <b>' + m(r) + '</b>.' };
  }
  function s(n) { return Math.abs(n) === 1 ? '' : 's'; }
  function play(P, api) {
    R = P.R; S = { v: P.st, g: null, P: P, F: P.F, W: P.Wt, chest: null, ping: 0, pv: null, t: 0, drops: [], bub: S ? S.bub : [] };
    if (!cv || !document.body.contains(cv)) {
      api.stage.innerHTML = '<canvas role="img"></canvas>'; cv = api.stage.firstChild; cx = cv.getContext('2d'); size();
      cv.addEventListener('pointerdown', drag); cv.addEventListener('pointermove', function (e) { if (e.buttons) drag(e); });
      cancelAnimationFrame(raf); loop(); api.G.stop = function () { cancelAnimationFrame(raf); };
    }
    cv.setAttribute('aria-label', 'The Sky Sub at ' + P.st + ' on a number line. Zero is the top of the water. Above zero it hangs from a balloon.');
    if (P.night) return aim(P, api);
    var mult = P.op === '×', c = Math.abs(P.b), T = mult ? ', ' + Math.abs(P.a) + ' times' : '';
    var opt = function (on, kind) { return (on ? 'Put on ' : 'Take off ') + c + ' ' + kind + s(c) + T; };
    api.ask(P.q, mult ? 'The sub is at 0. What does the crew do?' : 'The sub is at ' + m(P.st) + '. What does the crew do?', mult
      ? 'The first number tells how many times. Positive = put on. Negative = take off. The second number is the cargo: positive = floats, negative = weights.'
      : '+ means put cargo on. − means take cargo off. A positive number is floats. A negative number is weights.');
    api.tap([true, false].reduce(function (l, on) {
      return l.concat(['float', 'weight'].map(function (kd) {
        var why = on !== P.on && kd !== P.kind ? 'Two things to check. Look at the ' + (mult ? 'sign of the first number' : 'operation sign') + ', and look at the sign of ' + m(P.b) + '.'
          : on !== P.on ? (mult ? 'The first number is ' + m(P.a) + '. ' + (P.a < 0 ? 'A negative count means take off.' : 'A positive count means put on.') : 'Look at the sign between the numbers. ' + (P.op === '+' ? 'Adding means put on.' : 'Subtracting means take off.'))
          : 'Look at ' + m(P.b) + '. It is ' + (P.b < 0 ? 'negative, so it is weights.' : 'positive, so it is floats.');
        return { h: opt(on, kd), ok: on === P.on && kd === P.kind, why: why };
      }));
    }, []), { wide: true, then: function () { aim(P, api); } });
  }
  var cur = null;
  function aim(P, api) {
    var plan = P.night ? 'Lights out. No cargo picture this time.' : 'The crew will ' + (P.on ? 'put on ' : 'take off ') + (P.op === '×' ? Math.abs(P.b) + ' ' + P.kind + s(P.b) + ', ' + Math.abs(P.a) + ' times' : P.n + ' ' + P.kind + s(P.n)) + '.';
    var b = api.ask(P.q + ' = ?', plan + ' Move the marker to where the sub will stop.', function () {
      return P.night ? (P.op === '×' ? 'Same signs make a positive. Different signs make a negative.' : 'Start at ' + m(P.a) + '. ' + (P.op === '−' ? 'Taking off ' : 'Putting on ') + (P.b < 0 ? 'weights' : 'floats') + ': does the sub go up or down?')
        : (P.kind === 'float' ? 'Floats pull the sub up. ' : 'Weights pull the sub down. ') + (P.on ? '' : 'Take them off and the opposite happens. ') + 'Start at ' + m(P.st) + ' and count.';
    });
    var row = document.createElement('div'); row.className = 'gk-row'; b.appendChild(row);
    var st = api.stepper(row, { min: -R, max: R, v: P.st, name: 'marker', on: function (v) { S.g = v; } }); S.g = P.st;
    cur = st; var used = {};
    var go = api.btn(row, 'Go!', function () {
      if (st.v === P.r) { cur = null; st.off(); go.disabled = true; api.good(); run(P, api); return; }
      S.ping = 1; S.pv = st.v; GK.sfx('zap');
      var n = api.miss('Sonar says: nothing at ' + m(st.v) + '. ' + why(P, st.v, used[st.v])); used[st.v] = 1;
      if (n >= 3) { st.set(P.r); st.node.classList.add('glow'); api.note(P.recap + ' The marker is set. Press Go.', 'bad'); }
    });
    api.G.right = function () { st.set(P.r); setTimeout(function () { go.click(); }, 720); };
    api.G.wrong = function () { st.set(P.r === R ? P.r - 1 : P.r + 1); go.click(); };
  }
  function why(P, g, again) {
    var dir = 'It should go ' + (P.up ? 'up' : 'down') + ' from ' + m(P.st) + '.';
    if (P.op === '×') {
      if (again) return 'Count by ' + Math.abs(P.b) + ', ' + Math.abs(P.a) + ' times. ' + dir;
      if (g === -P.r) return 'Right distance, wrong direction. ' + (P.a < 0 && P.b < 0 ? 'Taking off weights makes the sub rise.' : P.a < 0 ? 'Taking off floats makes the sub sink.' : 'Putting on ' + P.kind + 's moves the sub ' + (P.up ? 'up.' : 'down.'));
      if (g === P.a + P.b) return 'You added the numbers. × means that many groups.';
      return 'Count by ' + Math.abs(P.b) + ', ' + Math.abs(P.a) + ' times. ' + dir;
    }
    if (g === P.st) return 'The cargo changed, so the sub has to move.';
    if (Math.abs(g - P.r) === 1 && (g > P.st) === P.up) return 'So close. Count the moves, not the starting spot.';
    if (g === 2 * P.st - P.r) return 'Right number of moves, wrong direction. ' + (P.kind === 'weight' ? (P.on ? 'Weights pull the sub down.' : 'Taking off weights makes the sub rise.') : P.on ? 'Floats pull the sub up.' : 'Taking off floats makes the sub sink.');
    if (g === -P.r) return 'Right distance from 0, wrong side. Check the sign.';
    if ((g > P.st) !== P.up) return 'The sub went the wrong way. ' + dir;
    return 'Right direction. Now count the moves: start at ' + m(P.st) + ' and move ' + P.n + '.';
  }
  function run(P, api) {
    var i = 0, d = P.up ? 1 : -1, total = P.n; S.pv = null; S.moving = true;
    (function one() {
      if (i >= total) {
        S.moving = false; S.chest = P.r; var f = GK.pick(FINDS), G = api.G; if (!G) return; (G.finds = G.finds || []).push(f); GK.sfx('coin');
        var r = cv.getBoundingClientRect(); GK.fx('sparks', null, { color: '#ffd166', count: 26 }, r.left + r.width * .62, r.top + y(P.r) * r.height / H);
        api.done(P.recap + ' You found ' + f + '.'); return;
      }
      i++; var from = S.v; if (P.kind === 'float') S.F += P.on ? 1 : -1; else S.W += P.on ? 1 : -1;
      if ((from === 0 || from + d === 0) && !GK.RM) for (var z = 0; z < 16; z++) S.drops.push([(Math.random() - .5) * 84, 0, (Math.random() - .5) * 2.6, -1.6 - Math.random() * 3]);
      GK.tween(Math.max(110, 1500 / total), function (t) { S.v = from + d * t; }, one);
    })();
  }
  function y(v) { return TOP + (R - v) * (H - TOP - BOT) / (2 * R); }
  function drag(e) { if (!cur) return; var r = cv.getBoundingClientRect(), v = Math.round(R - ((e.clientY - r.top) * H / r.height - TOP) * 2 * R / (H - TOP - BOT)); cur.set(v); }
  addEventListener('keydown', function (e) { if (cur && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); cur.set(cur.v + (e.key === 'ArrowUp' ? 1 : -1)); } });
  addEventListener('resize', function () { if (cv && document.body.contains(cv)) size(); });
  function size() { W = Math.max(300, cv.parentNode.clientWidth); H = innerWidth < 700 ? 330 : Math.max(330, Math.min(480, innerHeight - 330)); var d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; cv.style.height = H + 'px'; cx.setTransform(d, 0, 0, d, 0, 0); }
  function rr(x, yy, w, h, r) { cx.beginPath(); cx.roundRect(x, yy, w, h, r); }
  function loop() { raf = requestAnimationFrame(loop); if (!document.hidden) draw(); }
  function draw() {
    if (!S) return; var P = S.P, t = GK.RM ? 0 : performance.now() / 1000, y0 = y(0), g, i;
    g = cx.createLinearGradient(0, 0, 0, y0); g.addColorStop(0, P.night ? '#0b1030' : '#6ec3ea'); g.addColorStop(1, P.night ? '#1b2458' : '#d8f3fb'); cx.fillStyle = g; cx.fillRect(0, 0, W, y0 + 4);
    cx.fillStyle = P.night ? '#f4efc9' : '#fff3b0'; cx.beginPath(); cx.arc(W * .3, 40, 17, 0, 7); cx.fill();
    cx.fillStyle = P.night ? 'rgba(150,165,220,.25)' : 'rgba(255,255,255,.8)'; [[.44, 34, 1], [.8, 60, .8]].forEach(function (c) { var X = W * c[0] + Math.sin(t / 9 + c[1]) * 12; [[0, 0, 14], [15, -5, 17], [32, 0, 13]].forEach(function (b) { cx.beginPath(); cx.arc(X + b[0] * c[2], c[1] + b[1], b[2] * c[2], 0, 7); cx.fill(); }); });
    g = cx.createLinearGradient(0, y0, 0, H); g.addColorStop(0, P.night ? '#0d3054' : '#1b95bd'); g.addColorStop(1, P.night ? '#020a18' : '#05283f'); cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, H);
    for (i = 0; i <= W; i += 12) cx.lineTo(i, y0 + Math.sin(i / 34 + t * 1.6) * 2.4); cx.lineTo(W, H); cx.fill();
    if (!P.night) { cx.fillStyle = 'rgba(255,255,255,.055)'; for (i = 0; i < 5; i++) { var X0 = W * (.12 + i * .2) + Math.sin(t / 3 + i) * 14; cx.beginPath(); cx.moveTo(X0, y0 + 4); cx.lineTo(X0 + 34, y0 + 4); cx.lineTo(X0 - 30, H); cx.lineTo(X0 - 110, H); cx.fill(); } }
    cx.fillStyle = P.night ? '#0a1626' : '#0d3a45'; cx.beginPath(); cx.moveTo(0, H); for (i = 0; i <= W; i += 26) cx.lineTo(i, H - 13 - Math.sin(i / 53) * 7 - Math.sin(i / 17) * 3); cx.lineTo(W, H); cx.fill();
    for (i = 0; i < 9; i++) { var kx = W * (.07 + i * .115), kh = 22 + (i * 37 % 26); cx.strokeStyle = P.night ? '#12323a' : '#1f7a62'; cx.lineWidth = 4; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(kx, H); cx.quadraticCurveTo(kx + Math.sin(t + i) * 9, H - kh / 2, kx + Math.sin(t * .9 + i) * 11, H - kh); cx.stroke(); }
    for (i = 0; i < 5; i++) { var fx = ((t * (14 + i * 5) + i * 190) % (W + 80)) - 40, fy = y0 + 24 + (i * 71 % Math.max(40, H - y0 - 60)); cx.fillStyle = ['#ff9f6e', '#ffe08a', '#8be9e0', '#f7a8c4', '#b9c6ff'][i]; cx.globalAlpha = P.night ? .35 : .75; cx.beginPath(); cx.ellipse(fx, fy, 9, 5, 0, 0, 7); cx.moveTo(fx - 8, fy); cx.lineTo(fx - 16, fy - 5); cx.lineTo(fx - 16, fy + 5); cx.fill(); } cx.globalAlpha = 1;
    // number line
    var nx = W - 58; cx.fillStyle = 'rgba(2,18,32,.72)'; rr(nx - 8, 8, 58, H - 16, 10); cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(nx, y(R)); cx.lineTo(nx, y(-R)); cx.stroke(); cx.textBaseline = 'middle'; cx.textAlign = 'left';
    var gap = (H - TOP - BOT) / (2 * R), ev = gap > 14 ? 1 : gap > 7 ? 2 : 5;
    for (i = -R; i <= R; i++) { var big = i % 5 === 0; cx.lineWidth = i === 0 ? 3 : 1.5; cx.beginPath(); cx.moveTo(nx, y(i)); cx.lineTo(nx + (big ? 11 : 6), y(i)); cx.stroke(); if (i % ev === 0 || big && ev !== 2) { cx.fillStyle = i === 0 ? '#ffd166' : '#fff'; cx.font = (big ? '700 13px' : '500 11.5px') + ' "JetBrains Mono",monospace'; cx.fillText(m(i), nx + 15, y(i)); } }
    var sx = W * (W < 600 ? .52 : .55), sy = y(S.v) + (S.moving ? 0 : Math.sin(t * 1.4) * 1.2);
    // start line and marker
    cx.setLineDash([3, 6]); cx.strokeStyle = 'rgba(255,255,255,.65)'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(sx + 40, y(P.st)); cx.lineTo(nx, y(P.st)); cx.stroke();
    if (S.g != null) { var gy = y(S.g); cx.strokeStyle = '#ffd166'; cx.lineWidth = 2.5; cx.setLineDash([8, 6]); cx.beginPath(); cx.moveTo(sx + 48, gy); cx.lineTo(nx, gy); cx.stroke(); cx.setLineDash([]); cx.fillStyle = '#ffd166'; cx.beginPath(); cx.moveTo(nx - 2, gy); cx.lineTo(nx - 16, gy - 9); cx.lineTo(nx - 16, gy + 9); cx.fill(); rr(nx - 60, gy - 14, 42, 28, 8); cx.fill(); cx.fillStyle = '#08263a'; cx.font = '700 17px "JetBrains Mono",monospace'; cx.textAlign = 'center'; cx.fillText(m(S.g), nx - 39, gy + 1); }
    cx.setLineDash([]);
    if (S.ping > 0 && S.pv != null) { var pr = (1 - S.ping) * 70; cx.strokeStyle = 'rgba(255,140,150,' + S.ping + ')'; cx.lineWidth = 3; cx.beginPath(); cx.arc(sx + 80, y(S.pv), 8 + pr, 0, 7); cx.stroke(); S.ping -= GK.RM ? 1 : .018; }
    if (S.chest != null) { var hx = sx + 74, hy = y(S.chest); if (S.chest > 0) { cx.fillStyle = P.night ? '#8f9bd0' : '#fff'; [[-19, 14, 10], [-7, 17, 12], [8, 16, 12], [20, 14, 9]].forEach(function (b) { cx.beginPath(); cx.arc(hx + b[0], hy + b[1], b[2], 0, 7); cx.fill(); }); } cx.fillStyle = '#ffd166'; cx.globalAlpha = .25; cx.beginPath(); cx.arc(hx, hy, 24, 0, 7); cx.fill(); cx.globalAlpha = 1; cx.fillStyle = '#7a4a1d'; rr(hx - 14, hy - 4, 28, 15, 3); cx.fill(); cx.fillStyle = '#9c6228'; rr(hx - 14, hy - 13, 28, 11, [8, 8, 0, 0]); cx.fill(); cx.fillStyle = '#ffd166'; cx.fillRect(hx - 3, hy - 6, 6, 8); }
    // the Sky Sub: a submarine in the water; above 0 its balloon opens
    var air = Math.max(0, Math.min(1, S.v)); cx.save(); cx.translate(sx, sy); if (air > 0) balloon(air, P.night); if (P.night) { g = cx.createLinearGradient(38, 0, 190, 0); g.addColorStop(0, 'rgba(255,240,170,.5)'); g.addColorStop(1, 'rgba(255,240,170,0)'); cx.fillStyle = g; cx.beginPath(); cx.moveTo(36, 0); cx.lineTo(190, -34); cx.lineTo(190, 34); cx.fill(); }
    cx.fillStyle = '#c98a12'; cx.fillRect(-48, -3, 10, 6); cx.fillStyle = '#e9eef2'; cx.save(); cx.translate(-49, 0); cx.scale(1, S.moving ? Math.sin(t * 30) : 1); cx.beginPath(); cx.ellipse(0, 0, 3, 13, 0, 0, 7); cx.fill(); cx.restore();
    cx.fillStyle = '#f2a71b'; rr(-10, -28 + air * 6, 24, 16, 5); cx.fill(); if (air < 1) { cx.strokeStyle = '#f2a71b'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(4, -24); cx.lineTo(4, -38 + air * 14); cx.lineTo(12, -38 + air * 14); cx.stroke(); }
    g = cx.createLinearGradient(0, -18, 0, 18); g.addColorStop(0, '#ffd45c'); g.addColorStop(1, '#e08f0c'); cx.fillStyle = g; cx.beginPath(); cx.ellipse(0, 0, 42, 18, 0, 0, 7); cx.fill();
    [-16, 4, 23].forEach(function (x, k) { cx.fillStyle = '#7a4a05'; cx.beginPath(); cx.arc(x, -1, 7.5, 0, 7); cx.fill(); cx.fillStyle = '#bff0ff'; cx.beginPath(); cx.arc(x, -1, 5.5, 0, 7); cx.fill(); if (k === 2) { cx.fillStyle = '#26343c'; cx.beginPath(); cx.arc(x + 1, 0, 2, 0, 7); cx.fill(); } }); cx.restore();
    if (S.v === 0 && !S.moving) { cx.strokeStyle = 'rgba(255,255,255,.75)'; cx.lineWidth = 2; [-1, 1].forEach(function (q) { cx.beginPath(); cx.moveTo(sx + q * 40, y0 + 2); cx.quadraticCurveTo(sx + q * 52, y0 - 3, sx + q * 64, y0 + 2); cx.stroke(); }); }
    cx.fillStyle = P.night ? '#9fc4ea' : '#e9faff'; S.drops = S.drops.filter(function (b) { b[0] += b[2]; b[1] += b[3]; b[3] += .16; cx.beginPath(); cx.arc(sx + b[0], y0 + b[1], 2.4, 0, 7); cx.fill(); return b[1] < 4; });
    if (S.moving && S.v < 0 && Math.random() < .5) S.bub.push([sx - 40 + Math.random() * 60, sy, 2 + Math.random() * 4]);
    cx.strokeStyle = 'rgba(255,255,255,.7)'; cx.lineWidth = 1.3; S.bub = S.bub.filter(function (b) { b[1] -= 1.4; cx.beginPath(); cx.arc(b[0], b[1], b[2], 0, 7); cx.stroke(); return b[1] > y0; });
    // cargo picture
    if (!P.night) {
      var n = Math.max(P.F, P.Wt, S.F, S.W, P.F + (P.on && P.kind === 'float' ? P.n : 0), P.Wt + (P.on && P.kind === 'weight' ? P.n : 0)), per = W < 600 ? 4 : 6, rows = Math.ceil(n / per), c = Math.min(20, (H - 84) / (2 * rows)), bw = per * c + 22; cx.fillStyle = 'rgba(2,18,32,.8)'; rr(8, 8, Math.max(bw, 112), 62 + rows * 2 * c, 10); cx.fill();
      cx.textAlign = 'left'; cx.font = '700 13px Inter,sans-serif'; cx.fillStyle = '#ffd166'; cx.fillText('Floats (+1): ' + S.F, 17, 23); cx.fillStyle = '#c9d8e2'; cx.fillText('Weights (−1): ' + S.W, 17, 44 + rows * c);
      for (i = 0; i < S.F; i++) { cx.fillStyle = '#ffb703'; cx.beginPath(); cx.arc(19 + c / 2 + (i % per) * c, 35 + c / 2 + Math.floor(i / per) * c, c * .4, 0, 7); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.6)'; cx.beginPath(); cx.arc(17 + c / 2 + (i % per) * c, 33 + c / 2 + Math.floor(i / per) * c, c * .12, 0, 7); cx.fill(); }
      for (i = 0; i < S.W; i++) { cx.fillStyle = '#8fa3b1'; rr(19 + (i % per) * c + 1.5, 55 + rows * c + Math.floor(i / per) * c + 1.5, c - 4, c - 4, 3); cx.fill(); }
    }
  }
  // k = 0 (packed away) to 1 (open). Lines first, then a wide striped balloon that fits above the hull.
  function balloon(k, night) {
    var bw = 50 * (.35 + .65 * k), bh = 19 * (.3 + .7 * k), by = -18 - 28 * k; cx.strokeStyle = night ? '#c9d2f5' : '#5a4632'; cx.lineWidth = 1.4;
    [-30, -12, 12, 30].forEach(function (x) { cx.beginPath(); cx.moveTo(x * .8, -10); cx.lineTo(x * k * 1.15, by + bh * .6); cx.stroke(); });
    cx.save(); cx.beginPath(); cx.ellipse(0, by, bw, bh, 0, 0, 7); cx.fillStyle = '#e4483b'; cx.fill(); cx.clip(); cx.fillStyle = '#fff3dc';
    [-.62, 0, .62].forEach(function (f) { cx.beginPath(); cx.ellipse(f * bw, by, bw * .15, bh * 1.05, 0, 0, 7); cx.fill(); });
    var g = cx.createLinearGradient(0, by - bh, 0, by + bh); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(60,0,20,.38)'); cx.fillStyle = g; cx.fillRect(-bw, by - bh, bw * 2, bh * 2); cx.restore();
    cx.strokeStyle = 'rgba(90,20,20,.6)'; cx.lineWidth = 1.5; cx.beginPath(); cx.ellipse(0, by, bw, bh, 0, 0, 7); cx.stroke();
  }
  GK.run({
    name: 'Deep Dive', key: 'dd', build: build, play: play,
    intro: '<p>You run the <b>Sky Sub</b>. Below zero, it dives like a submarine. Zero is the top of the water. Above zero, its balloon opens and it flies!</p><p>Each <b>float</b> pulls it up 1. Each <b>weight</b> pulls it down 1.</p><ol><li>Read the problem. <b>+</b> means put cargo on. <b>−</b> means take cargo off.</li><li>Pick what the crew should do.</li><li>Predict where the sub will stop. Get it right and you find treasure.</li></ol><p>Think about this one: if you take <b>off</b> 3 weights, which way does the sub go?</p>',
    levels: [
      { id: 'add', name: '1. Shallow Water', desc: 'Adding integers', n: 8, R: 12 }, { id: 'sub', name: '2. The Reef', desc: 'Subtracting integers, with taking off weights', n: 8, R: 12 },
      { id: 'mix', name: '3. The Trench', desc: 'Adding and subtracting, bigger numbers', n: 8, R: 15 }, { id: 'mul', name: '4. Cargo Runs', desc: 'Multiplying: why negative × negative is positive', n: 8, R: 16 },
      { id: 'night', name: '5. Night Dive', desc: 'All mixed, with no cargo picture to help', n: 10, R: 16 }],
    onEnd: function (G) { cur = null; return G.finds ? '<p>Treasure on board: ' + G.finds.join(', ') + '.</p>' : ''; }
  });
})();
