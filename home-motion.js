/* Math in Motion (Jan 2027): five moving math pictures for the home page, all drawn by code. <div id="math-motion"></div> + this file.
   Changes by itself every 13 s; dots pick one, Pause stops it. Stops when off the screen. Reduced motion = still pictures. */
(function () {
  var host = document.getElementById('math-motion'); if (!host) return;
  var G = '#FFC107', B = '#7DB4FF', W = '#FFFFFF', D = 'rgba(255,255,255,.28)', TAU = Math.PI * 2, LEN = 13;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  host.innerHTML = '<style>#math-motion{position:relative;border-radius:18px;overflow:hidden;background:linear-gradient(160deg,#16213F,#101A35 60%,#0D152C);border:1px solid rgba(255,255,255,.16);box-shadow:0 8px 28px rgba(0,0,0,.28);margin:22px 0 4px;color:#fff;font-family:Inter,system-ui,sans-serif}' +
    '#math-motion canvas{display:block;width:100%;height:clamp(260px,30vw,360px)}#math-motion .mm-bar{display:flex;align-items:center;gap:14px;padding:10px 18px 14px;min-height:62px;flex-wrap:wrap}' +
    '#math-motion .mm-cap{flex:1 1 300px;font-size:16px;line-height:1.4;color:#DCE4F4}#math-motion .mm-cap b{display:block;font:600 19px "Source Serif 4",Georgia,serif;color:#fff}' +
    '#math-motion .mm-dots{display:flex}#math-motion button{background:none;border:0;cursor:pointer;color:#fff;font:600 14px Inter,sans-serif}#math-motion .mm-d{width:32px;height:44px;display:flex;align-items:center;justify-content:center}#math-motion .mm-d i{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.35);transition:.2s}#math-motion .mm-d[aria-current=true] i{background:' + G + ';width:22px;border-radius:6px}' +
    '#math-motion .mm-p{border:1px solid rgba(255,255,255,.35);border-radius:10px;height:44px;min-width:84px;padding:0 14px}#math-motion button:hover{color:' + G + '}#math-motion button:focus-visible{outline:2px solid ' + G + ';outline-offset:-2px;border-radius:10px}</style>' +
    '<canvas role="img"></canvas><div class="mm-bar"><div class="mm-cap" aria-live="off"></div><div class="mm-dots"></div><button type="button" class="mm-p">Pause</button></div>';
  var cv = host.querySelector('canvas'), c = cv.getContext('2d'), cap = host.querySelector('.mm-cap'), dots = host.querySelector('.mm-dots'), pb = host.querySelector('.mm-p'), w = 0, h = 0;
  function cl(x, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x)); }
  function ease(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function ring(x, y, r, col, lw) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = col; c.lineWidth = lw || 1.5; c.stroke(); }
  function dot(x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); }
  function line(x1, y1, x2, y2, col, lw) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = lw || 1.5; c.stroke(); }
  function text(t, x, y, px, col, font, al) { c.font = px + 'px ' + (font || '"JetBrains Mono",monospace'); c.fillStyle = col; c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y); }

  // 1. a pen on a rolling circle draws a flower: R : r = p : q
  var FL = [[5, 2, .9, G], [7, 3, .95, B], [8, 3, .95, W]];
  function flowers(t) {
    var n = w > 820 ? 3 : w > 540 ? 2 : 1, k = ease(t / (LEN - 2.2));
    for (var i = 0; i < n; i++) {
      var f = FL[i], cx = w * (i + .5) / n, cy = h / 2, R = Math.min(h * .44, w / n * .44), r = R * f[1] / f[0], d = r * f[2], end = TAU * f[1] * k, x, y, th;
      ring(cx, cy, R, D);
      c.beginPath(); for (th = 0; th <= end; th += .025) { x = cx + (R - r) * Math.cos(th) + d * Math.cos((R - r) / r * th); y = cy + (R - r) * Math.sin(th) - d * Math.sin((R - r) / r * th); th ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.strokeStyle = f[3]; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke();
      if (k < 1) { var a = cx + (R - r) * Math.cos(end), b = cy + (R - r) * Math.sin(end); x = a + d * Math.cos((R - r) / r * end); y = b - d * Math.sin((R - r) / r * end); ring(a, b, r, 'rgba(255,255,255,.55)'); line(a, b, x, y, 'rgba(255,255,255,.7)', 2); dot(x, y, 5.5, W); }
    }
  }
  // 2. three spinning circles add up to a wave
  function wave(t) {
    var R = Math.min(h * .31, w * .15), cx = Math.max(R * 1.75, w * .16), cy = h / 2, sp = 1.5, K = [1, 3, 5], x = cx, y = cy, x0 = cx + R * 1.75, L = w - x0 - 14, s, i, v;
    for (i = 0; i < 3; i++) { var r = R / K[i], nx = x + r * Math.cos(K[i] * sp * t), ny = y - r * Math.sin(K[i] * sp * t); ring(x, y, r, i ? B : 'rgba(255,255,255,.5)', 1.8); line(x, y, nx, ny, W, 2); x = nx; y = ny; }
    line(x0, cy, x0 + L, cy, D, 1);
    c.beginPath(); for (s = 0; s <= L; s += 2) { var q = t - s / L * 8.5; if (q < 0) break; v = 0; for (i = 0; i < 3; i++) v += Math.sin(K[i] * sp * q) / K[i]; s ? c.lineTo(x0 + s, cy - R * v) : c.moveTo(x0, cy - R * v); } c.strokeStyle = G; c.lineWidth = 3.2; c.lineJoin = 'round'; c.stroke();
    c.setLineDash([5, 5]); line(x, y, x0, y, 'rgba(255,193,7,.7)', 1.5); c.setLineDash([]); dot(x, y, 5.5, G); dot(x0, y, 4.5, G);
  }
  // 3. 3-4-5: the small tiles on the two legs exactly fill the square on the longest side
  function pyth(t) {
    var u = h * .9 / 11, wide = w > 720, ox = (wide ? w * .36 : w / 2) - 2 * u, oy = h * .5 + 1.5 * u, i, j, n = 0;
    var P = function (a, b) { return [ox + a * u, oy - b * u]; };
    var A = P(0, 0), E = P(4, 0), F = P(0, 3), ex = [-4 / 5, 3 / 5], nn = [3 / 5, 4 / 5];
    var H = function (a, b) { return P(4 + ex[0] * a + nn[0] * b, ex[1] * a + nn[1] * b); };
    c.beginPath(); [H(0, 0), H(5, 0), H(5, 5), H(0, 5)].forEach(function (p, k) { k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = 'rgba(255,255,255,.05)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = D; c.lineWidth = 1.5; c.strokeRect(A[0], A[1], 4 * u, 4 * u); c.strokeRect(A[0] - 3 * u, A[1] - 3 * u, 3 * u, 3 * u);
    var tiles = []; for (j = 0; j < 3; j++) for (i = 0; i < 3; i++) tiles.push([-2.5 + i, .5 + j, B]); for (j = 0; j < 4; j++) for (i = 0; i < 4; i++) tiles.push([.5 + i, -.5 - j, G]);
    tiles.forEach(function (q, k) {
      var z = ease((t - 1.2 - k * .27) / 1.3), s = P(q[0], q[1]), e = H(k % 5 + .5, Math.floor(k / 5) + .5), x = s[0] + (e[0] - s[0]) * z, y = s[1] + (e[1] - s[1]) * z - Math.sin(z * Math.PI) * h * .1; if (z > .98) n++;
      c.save(); c.translate(x, y); c.rotate(z * (Math.PI - Math.atan2(3, 4)) * -1 + z * Math.PI); c.fillStyle = q[2]; c.fillRect(-u * .45, -u * .45, u * .9, u * .9); c.restore();
    });
    c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(E[0], E[1]); c.lineTo(F[0], F[1]); c.closePath(); c.fillStyle = '#F7F7F4'; c.fill(); c.strokeStyle = '#1E2D4F'; c.lineWidth = 1.5; c.strokeRect(A[0], A[1] - u * .5, u * .5, u * .5);
    if (wide) { var X = w * .76; text('3² + 4² = 5²', X, h * .4, Math.min(42, w * .038), W, '"Source Serif 4",Georgia,serif'); text('9 + 16 = 25', X, h * .57, Math.min(28, w * .026), n === 25 ? G : 'rgba(255,255,255,.35)'); }
  }
  // 4. falling balls pile up in a bell shape
  var ROWS = 12, BALLS = []; (function () { var s = 20270104; function rnd() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; } for (var i = 0; i < 260; i++) { var a = [0]; for (var k = 0; k < ROWS; k++) a.push(a[k] + (rnd() < .5 ? 0 : 1)); BALLS.push(a); } })();
  function bell(t) {
    var dx = Math.min(w / (ROWS + 2.5), 58), dy = h * .46 / ROWS, top = h * .08, cx = w / 2, base = h - 10, i, k, cnt = [], sp = .11, gap = (LEN - 3.2 - ROWS * sp) / BALLS.length, unit = h * .36 / 62;
    for (k = 0; k < ROWS; k++) for (i = 0; i <= k; i++) dot(cx + (i - k / 2) * dx, top + k * dy, 2.6, 'rgba(255,255,255,.5)');
    for (i = 0; i <= ROWS; i++) cnt.push(0);
    BALLS.forEach(function (a, j) {
      var q = (t - .2 - j * gap) / sp; if (q < 0) return; if (q >= ROWS + 2.5) { cnt[a[ROWS]]++; return; }
      var r = Math.min(Math.floor(q), ROWS - 1), f = cl(q - r, 0, 1), xa = a[r] - r / 2, xb = a[r + 1] - (r + 1) / 2, x = cx + (xa + (xb - xa) * f) * dx, y = q < ROWS ? top + (r + f) * dy - Math.sin(f * Math.PI) * dy * .5 - 5 : top + ROWS * dy + Math.pow((q - ROWS) / 2.5, 2) * h * .3;
      dot(x, y, 4.2, j % 3 ? G : B);
    });
    for (i = 0; i <= ROWS; i++) { var hh = cnt[i] * unit; c.fillStyle = G; c.fillRect(cx + (i - ROWS / 2) * dx - dx * .4, base - hh, dx * .8, hh); }
    line(cx - (ROWS / 2 + .6) * dx, base, cx + (ROWS / 2 + .6) * dx, base, D, 2);
    var z = ease((t - (LEN - 3)) / 1.2); if (z > 0) { c.beginPath(); for (i = -ROWS / 2 - .5; i <= ROWS / 2 + .5; i += .1) { var v = BALLS.length * .2303 * Math.exp(-i * i / 6) * unit; i > -ROWS / 2 - .45 ? c.lineTo(cx + i * dx, base - v) : c.moveTo(cx + i * dx, base - v); } c.globalAlpha *= z; c.strokeStyle = W; c.lineWidth = 3; c.stroke(); }
  }
  // 5. only straight lines
  function string(t) {
    var N = w > 620 ? 26 : 18, cx = w / 2, cy = h / 2, X = Math.min(w * .46, h * 1.5), Y = h * .46, tot = 4 * N, k = ease(t / (LEN - 4)) * tot, ph = t > LEN - 4 ? (t - LEN + 4) * .9 : 0, i, q;
    var S = [[1, -1], [-1, -1], [-1, 1], [1, 1]]; c.lineCap = 'round';
    for (q = 0; q < 4; q++) for (i = 0; i <= N; i++) { var id = q * (N) + i; if (id > k) break; var f = cl(id === Math.floor(k) ? k - id + .15 : 1), g = i / N, x1 = cx + S[q][0] * X * g, y2 = cy + S[q][1] * Y * (1 - g), m = .5 + .5 * Math.sin(ph * 2 + g * 5);
      c.globalAlpha = A0 * (.55 + .45 * (ph ? m : 1)); line(x1, cy, x1 + (cx - x1) * f, cy + (y2 - cy) * f, q % 2 ? B : G, 1.6); } c.globalAlpha = A0;
  }
  var SC = [[flowers, 'Rolling circles draw stars', 'A pen on a rolling circle makes every one of these shapes.'], [wave, 'Spinning circles make a wave', 'Add three spinning circles and you get this wave. Music works this way too.'],
    [pyth, 'The Pythagorean Theorem', 'In a right triangle, the two smaller squares always fill the biggest one.'], [bell, 'Chance makes a pattern', 'Each ball goes left or right by luck. All together, they make a bell shape.'], [string, 'A curve made of straight lines', 'Every line here is straight. Your eyes see the curve.']];
  var cur = 0, t0 = 0, t = 0, last = 0, on = !still, seen = true, A0 = 1;
  SC.forEach(function (s, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'mm-d'; b.setAttribute('aria-label', s[1]); b.innerHTML = '<i></i>'; b.onclick = function () { go(i); if (still) { t = LEN - .7; draw(); } }; dots.appendChild(b); });
  function go(i) { cur = i; t = 0; cap.innerHTML = '<b>' + SC[i][1] + '</b>' + SC[i][2]; cv.setAttribute('aria-label', SC[i][1] + '. ' + SC[i][2]); [].forEach.call(dots.children, function (d, k) { d.setAttribute('aria-current', String(k === i)); }); draw(); }
  function size() { var r = Math.min(window.devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * r; cv.height = h * r; c.setTransform(r, 0, 0, r, 0, 0); draw(); }
  function draw() { if (!w) return; c.clearRect(0, 0, w, h); A0 = still ? 1 : Math.min(cl(t / .5), cl((LEN - t) / .5)); c.globalAlpha = A0; SC[cur][0](t); c.globalAlpha = 1; }
  function tick(ts) { var dt = Math.min(.05, (ts - last) / 1000); last = ts; if (on && seen && !document.hidden) { t += dt; if (t >= LEN) go((cur + 1) % SC.length); else draw(); } requestAnimationFrame(tick); }
  pb.onclick = function () { if (still) { still = false; go(cur); } on = !on; pb.textContent = on ? 'Pause' : 'Play'; }; if (still) pb.textContent = 'Play';   // device asks for less motion: still picture until the student taps Play
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }).observe(cv);
  addEventListener('resize', size); go(0); size(); if (still) { t = LEN - .7; draw(); } requestAnimationFrame(tick);
  if (/[?&]debug/.test(location.search)) window.__MM = { go: go, set: function (i, s) { on = false; go(i); t = s; draw(); }, n: SC.length };
})();
