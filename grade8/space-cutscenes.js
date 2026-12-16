/* Space cut scenes for Specimen-19 and Orion-7 (Dec 16, 2026, Zach: "fun and cool looking video shots as cut scenes").
   SpaceCut.play(name, opts, done): a full-screen overlay that plays a short animated scene drawn on a canvas
   (original art, no video files), with a caption line, a Skip button and Enter / Space / Esc (ignored for the
   first 0.9 s). Reduced motion = still pictures. It never touches the game's questions, scoring or logging:
   the games call it at the start, once in the middle and at the ending.
   Scenes: s19-open, s19-mid, s19-end, o7-open, o7-mid, o7-end (opts.good picks the Orion-7 ending).
   ?debug exposes window.__SC (shots, frame(name, shot, t)). */
(function () {
  'use strict';
  var RM = false; try { RM = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var TAU = Math.PI * 2;
  function rnd(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  /* ---------- drawing kit (everything is drawn in a 1600 x 900 space) ---------- */
  var W = 1600, H = 900, STARS = [];
  (function () { var r = rnd(19); for (var i = 0; i < 260; i++) STARS.push([r() * W, r() * H, r() * 1.6 + 0.3, r(), r() * TAU]); })();
  function space(c, time, dx, dy, tint) {
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, tint || '#050914'); g.addColorStop(1, '#01030a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (var i = 0; i < STARS.length; i++) {
      var s = STARS[i], depth = 0.25 + s[3] * 0.9, x = ((s[0] + dx * depth) % W + W) % W, y = ((s[1] + dy * depth) % H + H) % H;
      c.globalAlpha = 0.45 + 0.45 * Math.sin(time * (1 + s[3] * 2) + s[4]); c.fillStyle = s[3] > 0.85 ? '#bfe3ff' : s[3] < 0.12 ? '#ffe2b8' : '#ffffff';
      c.beginPath(); c.arc(x, y, s[2] * depth, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  }
  function glow(c, x, y, r, col, a) {
    var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalAlpha = a == null ? 1 : a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1;
  }
  function nebula(c, x, y, r, col, a) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, r, col, a); glow(c, x + r * 0.5, y - r * 0.2, r * 0.7, col, a * 0.7); c.restore(); }
  function planet(c, x, y, r, c1, c2, rim) {
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    var g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, c1); g.addColorStop(1, c2); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    c.globalAlpha = 0.16; c.fillStyle = '#fff'; for (var i = 0; i < 6; i++) { c.beginPath(); c.ellipse(x, y - r + (i + 0.7) * r * 0.33, r * 1.2, r * 0.05 + (i % 3) * r * 0.02, -0.12, 0, TAU); c.fill(); }
    c.globalAlpha = 1; var sh = c.createRadialGradient(x - r * 0.45, y - r * 0.45, r * 0.2, x + r * 0.2, y + r * 0.2, r * 1.5); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.75, 'rgba(0,0,10,.82)'); c.fillStyle = sh; c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore(); c.strokeStyle = rim || 'rgba(140,200,255,.5)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r + 1, Math.PI * 0.9, Math.PI * 1.75); c.stroke();
  }
  function poly(c, pts, fill, stroke) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); } }
  function hullGrad(c, y0, y1) { var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#c9d3e2'); g.addColorStop(0.45, '#7c899c'); g.addColorStop(1, '#2a3344'); return g; }
  /* research ship Vesta-7: long spine, ring, lit windows (drawn around 0,0, nose to the right) */
  function vesta(c, x, y, s, time, lights, label, engine) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (engine) glow(c, -300, 0, 120 + 12 * Math.sin(time * 9), 'rgba(90,190,255,.75)', 0.9);
    poly(c, [-290, -26, -210, -40, 180, -30, 300, -6, 300, 8, 180, 30, -210, 40, -290, 26], hullGrad(c, -40, 40), '#0c1220');
    poly(c, [-250, -40, -170, -74, -90, -74, -60, -40], '#566175', '#0c1220'); poly(c, [-250, 40, -170, 74, -90, 74, -60, 40], '#39424f', '#0c1220');
    c.strokeStyle = '#8f9bb0'; c.lineWidth = 9; c.beginPath(); c.ellipse(40, 0, 34, 104, 0, 0, TAU); c.stroke(); c.strokeStyle = '#1b2230'; c.lineWidth = 2; c.beginPath(); c.ellipse(40, 0, 39, 109, 0, 0, TAU); c.stroke();
    for (var i = 0; i < 11; i++) { var on = lights == null ? 1 : (Math.sin(time * 7 + i * 2.3) > lights ? 1 : 0.12); c.globalAlpha = on; c.fillStyle = i % 4 === 2 ? '#7ef0c2' : '#ffe9a8'; c.fillRect(-170 + i * 30, -8, 12, 7); }
    c.globalAlpha = 1; c.fillStyle = '#1a2233'; c.fillRect(120, -16, 60, 4); c.fillRect(120, 12, 60, 4);
    c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '700 13px "JetBrains Mono", monospace'; c.fillText(label || 'VESTA-7', -40, 26);
    c.restore();
  }
  /* survey ship Orion-7: wedge body, two solar wings */
  function orion(c, x, y, s, time, veins) {
    c.save(); c.translate(x, y); c.scale(s, s);
    poly(c, [-40, -30, 10, -150, 70, -150, 50, -30], '#24406e', '#0c1220'); poly(c, [-40, 30, 10, 150, 70, 150, 50, 30], '#1b3156', '#0c1220');
    c.strokeStyle = 'rgba(140,190,255,.45)'; c.lineWidth = 1.5; for (var i = 1; i < 5; i++) { c.beginPath(); c.moveTo(-30 + i * 4, -30 - i * 24); c.lineTo(52 + i * 4, -30 - i * 24); c.moveTo(-30 + i * 4, 30 + i * 24); c.lineTo(52 + i * 4, 30 + i * 24); c.stroke(); }
    poly(c, [-200, -34, -120, -46, 150, -30, 250, 0, 150, 30, -120, 46, -200, 34], hullGrad(c, -46, 46), '#0c1220');
    poly(c, [120, -20, 200, -6, 200, 6, 120, 20], '#0f1a2c'); c.fillStyle = '#8fe6ff'; c.globalAlpha = 0.8; poly(c, [130, -12, 190, -3, 190, 3, 130, 12], '#8fe6ff'); c.globalAlpha = 1;
    c.fillStyle = 'rgba(255,255,255,.8)'; c.font = '700 13px "JetBrains Mono", monospace'; c.fillText('ORION-7', -90, 5);
    if (veins > 0) { c.strokeStyle = 'rgba(10,2,16,.95)'; c.lineWidth = 5; c.lineCap = 'round'; var vr = rnd(7); for (var v = 0; v < 9; v++) { var vx = -40 + vr() * 60, vy = (vr() - 0.5) * 30; c.beginPath(); c.moveTo(vx, vy); for (var q = 0; q < Math.round(7 * veins); q++) { vx += (vr() - 0.5) * 90; vy += (vr() - 0.5) * 34; c.lineTo(clamp(vx, -195, 240), clamp(vy, -40, 40)); } c.stroke(); } }
    c.restore();
  }
  function pod(c, x, y, s, flame, time, tint) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (flame > 0) { glow(c, -70, 0, 70 * flame + 8 * Math.sin(time * 30), 'rgba(255,200,120,.95)', 1); poly(c, [-48, -12, -48 - 150 * flame - 20 * Math.sin(time * 40), 0, -48, 12], 'rgba(255,235,190,.9)'); }
    poly(c, [-50, -22, 20, -26, 62, 0, 20, 26, -50, 22], hullGrad(c, -26, 26), '#0c1220'); poly(c, [-50, -22, -66, -40, -30, -24], '#566175'); poly(c, [-50, 22, -66, 40, -30, 24], '#39424f');
    c.fillStyle = tint || '#8fe6ff'; c.beginPath(); c.ellipse(18, 0, 16, 10, 0, 0, TAU); c.fill(); c.strokeStyle = '#0c1220'; c.lineWidth = 2; c.stroke();
    c.restore();
  }
  function station(c, x, y, s, time) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.25);
    c.strokeStyle = '#9aa7bb'; c.lineWidth = 16; c.beginPath(); c.ellipse(0, 0, 190, 70, 0, 0, TAU); c.stroke(); c.strokeStyle = '#1b2230'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 199, 79, 0, 0, TAU); c.stroke();
    c.strokeStyle = '#6f7c90'; c.lineWidth = 6; for (var i = 0; i < 6; i++) { var a = time * 0.5 + i * TAU / 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 185, Math.sin(a) * 66); c.stroke(); }
    c.fillStyle = '#c9d3e2'; c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.fill(); for (var j = 0; j < 14; j++) { var b = time * 0.5 + j * TAU / 14; c.fillStyle = j % 3 ? '#ffe9a8' : '#7ef0c2'; c.fillRect(Math.cos(b) * 190 - 3, Math.sin(b) * 70 - 3, 6, 6); }
    c.restore();
  }
  /* inside the ship: a corridor drawn in one-point perspective */
  function corridor(c, time, red, flick, push) {
    var cx = W / 2, cy = H / 2 + 10, on = flick ? (Math.sin(time * 23) + Math.sin(time * 37.1) > 0.2 ? 1 : 0.25) : 1;
    c.fillStyle = '#04060b'; c.fillRect(0, 0, W, H);
    for (var i = 9; i >= 0; i--) {
      var z = (i + 1 - (push || 0) % 1) / 10, w = W * 0.62 * z + 60, h = H * 0.62 * z + 40, a = 0.25 + 0.75 * z;
      var base = red ? [150, 28, 34] : [34, 62, 96], k = on * a; c.fillStyle = 'rgb(' + Math.round(base[0] * k * 0.5) + ',' + Math.round(base[1] * k * 0.5) + ',' + Math.round(base[2] * k * 0.5) + ')';
      c.fillRect(cx - w, cy - h, w * 2, h * 2);
      c.strokeStyle = red ? 'rgba(255,70,70,' + (0.75 * k) + ')' : 'rgba(120,200,255,' + (0.7 * k) + ')'; c.lineWidth = 2 + 5 * z; c.strokeRect(cx - w, cy - h, w * 2, h * 2);
      c.fillStyle = red ? 'rgba(255,90,80,' + k + ')' : 'rgba(210,240,255,' + k + ')'; c.fillRect(cx - w * 0.35, cy - h, w * 0.7, 5 + 8 * z);
    }
    c.fillStyle = '#020308'; c.fillRect(cx - 62, cy - 42, 124, 84);
    c.strokeStyle = red ? 'rgba(255,90,80,' + (0.45 * on) + ')' : 'rgba(150,210,255,' + (0.4 * on) + ')'; c.lineWidth = 3;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { c.beginPath(); c.moveTo(cx + q[0] * 62, cy + q[1] * 42); c.lineTo(cx + q[0] * (W * 0.62 + 60), cy + q[1] * (H * 0.62 + 40)); c.stroke(); });
    for (var d = 0; d < 3; d++) { var dz = ((d + 0.5 - (push || 0) % 1) / 3), dw = W * 0.62 * dz + 60, dh = H * 0.62 * dz + 40; if (dz <= 0.08) continue; c.fillStyle = red ? 'rgba(60,8,10,.9)' : 'rgba(10,22,38,.9)'; [-1, 1].forEach(function (sd) { c.fillRect(cx + sd * dw - (sd > 0 ? 26 * dz : 0), cy - dh * 0.45, 26 * dz, dh * 1.45); c.fillStyle = red ? 'rgba(255,80,70,' + (0.8 * on) + ')' : 'rgba(126,240,194,' + (0.8 * on) + ')'; c.fillRect(cx + sd * dw - (sd > 0 ? 18 * dz : -8 * dz), cy - dh * 0.1, 10 * dz, 10 * dz); c.fillStyle = red ? 'rgba(60,8,10,.9)' : 'rgba(10,22,38,.9)'; }); }
    var v = c.createRadialGradient(cx, cy, 80, cx, cy, W * 0.65); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.85)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  }
  /* a glass tank with something alive in it */
  function tank(c, x, y, w, h, time, col, crack, empty) {
    c.fillStyle = '#0c1422'; c.fillRect(x - w / 2 - 26, y + h / 2 - 6, w + 52, 46); c.fillRect(x - w / 2 - 26, y - h / 2 - 40, w + 52, 46);
    c.fillStyle = '#273246'; c.fillRect(x - w / 2 - 16, y + h / 2, w + 32, 14); c.fillRect(x - w / 2 - 16, y - h / 2 - 14, w + 32, 14);
    var g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, 'rgba(160,220,255,.22)'); g.addColorStop(0.5, 'rgba(20,50,70,.35)'); g.addColorStop(1, 'rgba(160,220,255,.18)'); c.fillStyle = g; c.fillRect(x - w / 2, y - h / 2, w, h);
    if (!empty) {
      glow(c, x, y + 20, w * 0.95, col, 0.5 + 0.2 * Math.sin(time * 3)); c.fillStyle = col; c.beginPath();
      for (var i = 0; i <= 40; i++) { var a = i / 40 * TAU, r = w * 0.24 * (1 + 0.16 * Math.sin(a * 3 + time * 2.2) + 0.1 * Math.sin(a * 5 - time * 3.1) + 0.06 * Math.sin(time * 5)); var px = x + Math.cos(a) * r, py = y + 20 + Math.sin(a) * r * 1.15; if (i) c.lineTo(px, py); else c.moveTo(px, py); }
      c.fill(); c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.ellipse(x - 12 + 8 * Math.sin(time * 1.3), y + 12, 9, 13, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + 20 + 8 * Math.sin(time * 1.3), y + 14, 7, 10, 0, 0, TAU); c.fill();
      for (var b = 0; b < 9; b++) { var by = y + h / 2 - ((time * 60 + b * 47) % h); c.globalAlpha = 0.5; c.strokeStyle = '#d9fff0'; c.lineWidth = 1.5; c.beginPath(); c.arc(x - w * 0.36 + (b * 53 % (w * 0.72)), by, 3 + b % 3, 0, TAU); c.stroke(); }
      c.globalAlpha = 1;
    } else glow(c, x, y + h * 0.3, w * 0.6, col, 0.15);
    c.strokeStyle = 'rgba(200,235,255,.75)'; c.lineWidth = 3; c.strokeRect(x - w / 2, y - h / 2, w, h); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x - w / 2 + 12, y - h / 2 + 10, 14, h - 20);
    if (crack > 0) { c.strokeStyle = 'rgba(240,250,255,.95)'; c.lineWidth = 2.5; c.beginPath(); var pts = [[0, 0], [22, -40], [-8, -84], [30, -128], [22, -40], [64, -52], [0, 0], [-40, 26], [-34, 70], [-40, 26], [-78, 16], [0, 0], [36, 44], [28, 96]]; var n = Math.max(2, Math.round(pts.length * crack)); c.moveTo(x + 10, y + 30); for (var k = 1; k < n; k++) c.lineTo(x + 10 + pts[k][0], y + 30 + pts[k][1]); c.stroke(); }
  }
  /* the Orion-7 anomaly: turning violet arcs */
  function anomaly(c, x, y, r, time, a) {
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, r * 2.2, 'rgba(150,90,255,.55)', a); glow(c, x, y, r * 0.9, 'rgba(240,210,255,.9)', a);
    for (var i = 0; i < 7; i++) { c.strokeStyle = 'rgba(' + (170 + i * 10) + ',' + (110 + i * 12) + ',255,' + (0.55 * a) + ')'; c.lineWidth = 2 + (i % 3) * 2; c.beginPath(); c.ellipse(x, y, r * (0.5 + i * 0.16), r * (0.22 + i * 0.1), time * (0.5 + i * 0.13) + i, 0.3, TAU * 0.78); c.stroke(); }
    c.restore(); c.fillStyle = 'rgba(8,2,20,' + (0.9 * a) + ')'; c.beginPath(); c.arc(x, y, r * 0.3, 0, TAU); c.fill();
  }
  function mass(c, x, y, r, time, a) {
    c.save(); c.globalAlpha = a == null ? 1 : a; glow(c, x, y, r * 2.6, 'rgba(150,60,200,.55)', 0.5 + 0.3 * Math.sin(time * 4)); c.fillStyle = '#0a0410'; c.beginPath();
    for (var i = 0; i <= 40; i++) { var an = i / 40 * TAU, rr = r * (1 + 0.14 * Math.sin(an * 4 + time * 2.4) + 0.08 * Math.sin(an * 7 - time * 3.3) + 0.07 * Math.sin(time * 4)); if (i) c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.8); else c.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.8); }
    c.fill(); c.strokeStyle = 'rgba(200,120,255,.8)'; c.lineWidth = 2.5; c.stroke(); glow(c, x - r * 0.25, y - r * 0.2, r * 0.5, 'rgba(220,160,255,.5)', 0.4 + 0.4 * Math.sin(time * 4)); c.restore();
  }
  function veins(c, x, y, reach, time, n) {
    var r = rnd(41); c.save(); c.lineCap = 'round';
    for (var i = 0; i < (n || 12); i++) { var an = r() * TAU, px = x, py = y, steps = 14; c.beginPath(); c.moveTo(px, py); for (var k = 0; k < steps; k++) { if (k / steps > reach) break; an += (r() - 0.5) * 1.1; px += Math.cos(an) * 46; py += Math.sin(an) * 30; c.lineTo(px, py); }
      c.strokeStyle = 'rgba(170,90,230,.35)'; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#08030c'; c.lineWidth = 5; c.stroke(); }
    c.restore();
  }
  function crates(c) { var r = rnd(5); for (var i = 0; i < 7; i++) { var w = 170 + r() * 120, h = 130 + r() * 110, x = 60 + i * 225 + r() * 30, y = 640 - h + (i % 2) * 40; c.fillStyle = i % 2 ? '#2b3340' : '#39424f'; c.fillRect(x, y, w, h); c.strokeStyle = '#11161f'; c.lineWidth = 4; c.strokeRect(x, y, w, h); c.strokeStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke(); c.fillStyle = 'rgba(255,220,140,.5)'; c.font = '700 15px "JetBrains Mono", monospace'; c.fillText('DRY FOOD', x + 14, y + 26); } c.fillStyle = '#10151d'; c.fillRect(0, 640, W, 260); }
  function tendril(c, x0, y0, x1, y1, time, a) {
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(180,120,255,' + a + ')'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0);
    for (var i = 1; i <= 24; i++) { var t = i / 24; c.lineTo(lerp(x0, x1, t) + Math.sin(t * 9 + time * 4) * 26 * (1 - t * 0.5), lerp(y0, y1, t) + Math.cos(t * 7 - time * 3) * 22); }
    c.stroke(); c.lineWidth = 2; c.strokeStyle = 'rgba(245,225,255,' + a + ')'; c.stroke(); c.restore();
  }
  function shadow(c, x, y, s, a) { c.save(); c.globalAlpha = a; c.fillStyle = '#000'; c.beginPath(); c.ellipse(x, y - 70 * s, 26 * s, 34 * s, 0, 0, TAU); c.fill(); poly(c, [x - 46 * s, y + 90 * s, x - 30 * s, y - 40 * s, x + 30 * s, y - 40 * s, x + 46 * s, y + 90 * s], '#000'); c.restore(); }
  function panel(c, x, y, w, h, title, lines, col) {
    c.fillStyle = 'rgba(6,12,22,.86)'; c.fillRect(x, y, w, h); c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(x, y, w, h);
    c.fillStyle = col; c.font = '700 20px "JetBrains Mono", monospace'; c.fillText(title, x + 18, y + 32); c.fillStyle = '#d7e3f4'; c.font = '500 19px "JetBrains Mono", monospace';
    for (var i = 0; i < lines.length; i++) c.fillText(lines[i], x + 18, y + 64 + i * 28);
  }
  function title(c, big, small, a, col) {
    c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.shadowColor = col; c.shadowBlur = 30; c.fillStyle = '#fff'; c.font = '700 96px "Source Serif 4", Georgia, serif'; c.fillText(big, W / 2, H / 2 + 20);
    c.shadowBlur = 0; c.fillStyle = col; c.font = '600 24px "JetBrains Mono", monospace'; c.fillText(small, W / 2, H / 2 + 74); c.restore();
  }
  function finish(c, time, red) {
    var v = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.7)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    if (red) { c.fillStyle = 'rgba(255,30,30,' + (0.1 + 0.1 * Math.sin(time * 8)) + ')'; c.fillRect(0, 0, W, H); }
    c.fillStyle = 'rgba(0,0,0,.14)'; for (var y = 0; y < H; y += 4) c.fillRect(0, y, W, 1);
    c.fillStyle = '#000'; c.fillRect(0, 0, W, 70); c.fillRect(0, H - 70, W, 70);
  }

  /* ---------- the scenes: [seconds, caption, draw(c, t 0..1, time), sound] ---------- */
  var GREEN = 'rgba(90,255,170,.9)';
  var SCENES = {
    's19-open': [
      [4.2, 'Research station Vesta-7. Day 142. You are the only one aboard.', function (c, t, tm) { space(c, tm, -tm * 30, 0); nebula(c, 1250, 250, 380, 'rgba(60,120,200,.25)', 0.8); planet(c, 1300, 1020, 620, '#2f7fb8', '#0b2a3a'); vesta(c, lerp(-420, 760, ease(t)), 380 + 10 * Math.sin(tm), 1.25, tm); finish(c, tm); }, 'drone'],
      [3.6, 'A new specimen has arrived. Where it came from is secret.', function (c, t, tm) { corridor(c, tm, false, false, t * 1.6); finish(c, tm); }, 'hum'],
      [4.6, 'The label says Specimen-19. It is alive. It is growing.', function (c, t, tm) { c.fillStyle = '#04070c'; c.fillRect(0, 0, W, H); glow(c, W / 2, H / 2, 700, 'rgba(20,80,70,.5)', 1); var z = lerp(0.82, 1.08, ease(t)); c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2); tank(c, W / 2, H / 2, 300, 440, tm, GREEN, 0); panel(c, 1010, 300, 360, 150, 'SPECIMEN-19', ['origin: REDACTED', 'growth: RISING'], '#7ef0c2'); c.restore(); finish(c, tm); }, 'pulse'],
      [3.2, 'Your math keeps the station running. Begin your shift.', function (c, t, tm) { space(c, tm, -tm * 12, 0); glow(c, W / 2, H / 2, 600, 'rgba(40,150,120,.35)', ease(seg(t, 0, 0.5))); title(c, 'SPECIMEN-19', 'SCIENTIFIC NOTATION · VESTA-7', ease(seg(t, 0.1, 0.55)), '#7ef0c2'); finish(c, tm); }, 'hit']
    ],
    's19-mid': [
      [3.4, 'The lights flicker. Something is wrong in Containment.', function (c, t, tm) { corridor(c, tm, t > 0.55, true, t * 1.2); finish(c, tm, t > 0.55); }, 'alarm'],
      [4.2, 'The glass cracks.', function (c, t, tm) { c.fillStyle = '#0b0406'; c.fillRect(0, 0, W, H); glow(c, W / 2, H / 2, 700, 'rgba(120,20,30,.5)', 1); var sh = t > 0.3 ? Math.sin(tm * 60) * 5 * (1 - t) : 0; c.save(); c.translate(sh, -sh); tank(c, W / 2, H / 2, 300, 440, tm * 1.8, GREEN, seg(t, 0.25, 0.9)); c.restore(); finish(c, tm, true); }, 'crack'],
      [3.8, 'CONTAINMENT BREACH. The tank is empty.', function (c, t, tm) { c.fillStyle = '#0b0406'; c.fillRect(0, 0, W, H); glow(c, W / 2, H / 2, 700, 'rgba(120,20,30,.5)', 1); tank(c, W / 2 - 240, H / 2, 300, 440, tm, GREEN, 1, true); shadow(c, lerp(900, 1500, ease(t)), 560, 1.5, 0.85 * (1 - seg(t, 0.75, 1))); c.save(); c.textAlign = 'center'; c.globalAlpha = 0.6 + 0.4 * Math.sin(tm * 10); c.fillStyle = '#ff5a52'; c.font = '700 54px "JetBrains Mono", monospace'; c.fillText('CONTAINMENT BREACH', W / 2, 170); c.restore(); finish(c, tm, true); }, 'alarm'],
      [2.8, 'Stay calm. Solve fast. Get to the escape pod.', function (c, t, tm) { corridor(c, tm, true, true, t * 2.6); finish(c, tm, true); }, 'run']
    ],
    's19-end': [
      [3.6, 'The escape pod is ready. You launch.', function (c, t, tm) { space(c, tm, -tm * 40, 0); vesta(c, lerp(700, 420, ease(t)), 430, lerp(1.1, 0.8, ease(t)), tm, 0.2); pod(c, lerp(760, 1350, ease(seg(t, 0.25, 1))), lerp(470, 600, ease(seg(t, 0.25, 1))), 1.2, seg(t, 0.25, 0.5), tm); finish(c, tm); }, 'launch'],
      [3.8, 'Vesta-7 gets smaller behind you. Its lights go dark.', function (c, t, tm) { space(c, tm, -tm * 70, 0); vesta(c, lerp(500, 250, t), lerp(380, 330, t), lerp(0.6, 0.18, ease(t)), tm, lerp(-0.5, 1.2, t)); pod(c, 1050, 560 + 8 * Math.sin(tm * 2), 1.7, 0.7, tm); finish(c, tm); }, 'drone'],
      [4.4, 'Eighteen hours later: Tranquility-B station.', function (c, t, tm) { space(c, tm, -tm * 14, 0); planet(c, 260, 900, 480, '#2f7fb8', '#0b2a3a'); station(c, lerp(1250, 1050, ease(t)), 380, lerp(0.9, 1.35, ease(t)), tm); pod(c, lerp(200, 800, ease(t)), lerp(650, 470, ease(t)), lerp(1.3, 0.6, ease(t)), 0.3 * (1 - t), tm); finish(c, tm); }, 'hum'],
      [4.2, 'You made it. But in the pod window, a small green light blinks.', function (c, t, tm) { c.fillStyle = '#03060b'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.scale(4.2, 4.2); pod(c, -10, 0, 1, 0, tm, t > 0.45 && Math.sin(tm * 6) > 0 ? '#5affaa' : '#8fe6ff'); c.restore(); if (t > 0.45) glow(c, W / 2 + 70, H / 2, 120, 'rgba(90,255,170,.7)', 0.5 + 0.5 * Math.sin(tm * 6)); finish(c, tm); }, 'pulse']
    ],
    'o7-open': [
      [4.2, 'Station Orion-7. Day 447. A quiet solo shift.', function (c, t, tm) { space(c, tm, -tm * 22, 0, '#07061a'); nebula(c, 300, 260, 360, 'rgba(120,70,200,.22)', 0.8); planet(c, 1180, 1000, 620, '#9aa0a8', '#1a1c22', 'rgba(230,235,245,.5)'); planet(c, 250, 200, 46, '#2f7fb8', '#0b2a3a'); orion(c, lerp(-300, 640, ease(t)), 360 + 8 * Math.sin(tm), 1.25, tm); finish(c, tm); }, 'drone'],
      [3.8, 'At 1423 hours, the sensors ping. A strange reading in Cargo Bay 3.', function (c, t, tm) { c.fillStyle = '#04060f'; c.fillRect(0, 0, W, H); var cx = W / 2 - 160, cy = H / 2 + 10; c.strokeStyle = 'rgba(120,255,200,.35)'; c.lineWidth = 2; for (var i = 1; i <= 4; i++) { c.beginPath(); c.arc(cx, cy, i * 85, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(cx - 340, cy); c.lineTo(cx + 340, cy); c.moveTo(cx, cy - 340); c.lineTo(cx, cy + 340); c.stroke(); c.save(); c.translate(cx, cy); c.rotate(tm * 2.2); var g = c.createLinearGradient(0, 0, 340, 0); g.addColorStop(0, 'rgba(120,255,200,.55)'); g.addColorStop(1, 'rgba(120,255,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 340, -0.35, 0); c.closePath(); c.fill(); c.restore(); glow(c, cx + 190, cy - 130, 26 + 18 * Math.sin(tm * 8), 'rgba(200,140,255,.95)', seg(t, 0.3, 1)); panel(c, 1010, 330, 420, 120, 'SENSOR ALERT', ['source: CARGO BAY 3', 'type: UNKNOWN'], '#c9a2ff'); finish(c, tm); }, 'ping'],
      [4.4, 'Between the crates: a dark, pulsing mass the size of your fist.', function (c, t, tm) { c.fillStyle = '#070a11'; c.fillRect(0, 0, W, H); var z = lerp(1, 1.5, ease(t)); c.save(); c.translate(820, 640); c.scale(z, z); c.translate(-820, -640); crates(c); mass(c, 820, 650, 34, tm, ease(seg(t, 0.1, 0.4))); c.restore(); finish(c, tm); }, 'pulse'],
      [3.2, 'It was not here yesterday. Use your math to stay ahead of it.', function (c, t, tm) { space(c, tm, -tm * 12, 0, '#07061a'); mass(c, W / 2, H / 2 - 20, 150, tm, 0.5); title(c, 'ORION-7', 'THE ANOMALY · SCIENTIFIC NOTATION', ease(seg(t, 0.1, 0.55)), '#c9a2ff'); finish(c, tm); }, 'hit']
    ],
    'o7-mid': [
      [3.8, 'You sealed it in a jar. Every light on the station dimmed.', function (c, t, tm) { c.fillStyle = '#05060c'; c.fillRect(0, 0, W, H); var dim = t > 0.45 && t < 0.75 ? 0.25 : 1; glow(c, W / 2, H / 2, 700, 'rgba(60,70,120,.5)', dim); tank(c, W / 2, H / 2, 260, 380, tm, 'rgba(0,0,0,0)', 0, true); mass(c, W / 2, H / 2 + 90, 60, tm * 1.5, 1); if (dim < 1) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 0, W, H); } finish(c, tm); }, 'hum'],
      [4.0, 'Now dark lines creep across the floor.', function (c, t, tm) { c.fillStyle = '#0a0c14'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(120,150,200,.18)'; c.lineWidth = 2; for (var gx = 0; gx < W; gx += 160) { c.beginPath(); c.moveTo(gx, 70); c.lineTo(gx, H - 70); c.stroke(); } for (var gy = 70; gy < H; gy += 110) { c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke(); } veins(c, W / 2, H / 2, ease(t), tm, 14); mass(c, W / 2, H / 2, 70, tm * 1.6, 1); finish(c, tm, t > 0.6); }, 'crack'],
      [3.6, 'CONTAINMENT IS FAILING. Your air is running out.', function (c, t, tm) { corridor(c, tm, true, true, t * 1.4); c.save(); c.textAlign = 'center'; c.globalAlpha = 0.6 + 0.4 * Math.sin(tm * 10); c.fillStyle = '#ff5a52'; c.font = '700 54px "JetBrains Mono", monospace'; c.fillText('CONTAINMENT FAILING', W / 2, 190); c.restore(); finish(c, tm, true); }, 'alarm'],
      [2.8, 'Every right answer buys you time. Move.', function (c, t, tm) { corridor(c, tm, true, true, t * 2.8); finish(c, tm, true); }, 'run']
    ],
    'o7-end-good': [
      [3.6, 'The pod breaks free. Engines at full burn.', function (c, t, tm) { space(c, tm, -tm * 40, 0, '#07061a'); orion(c, lerp(620, 380, ease(t)), 400, lerp(1.1, 0.8, ease(t)), tm, 0.6); pod(c, lerp(700, 1400, ease(seg(t, 0.25, 1))), lerp(440, 300, ease(seg(t, 0.25, 1))), 1.2, seg(t, 0.25, 0.5), tm); finish(c, tm); }, 'launch'],
      [4.0, 'Orion-7 shrinks behind you. Dark veins cover it now.', function (c, t, tm) { space(c, tm, -tm * 80, tm * 10, '#07061a'); orion(c, lerp(520, 300, t), lerp(360, 400, t), lerp(0.9, 0.3, ease(t)), tm, 1); pod(c, 1050, 470 + 8 * Math.sin(tm * 2), 1.8, 0.7, tm); finish(c, tm); }, 'drone'],
      [4.4, 'The rescue ship is 50 minutes away. You made it.', function (c, t, tm) { space(c, tm, -tm * 16, 0, '#060a1c'); nebula(c, 1200, 300, 420, 'rgba(80,150,255,.22)', 0.8); vesta(c, lerp(1190, 1130, ease(t)), 380, 1.0, tm, null, 'RESCUE', false); pod(c, lerp(250, 760, ease(t)), lerp(640, 470, ease(t)), lerp(1.3, 0.7, ease(t)), 0.3 * (1 - t), tm); title(c, 'CLEAN ESCAPE', 'MISSION COMPLETE', ease(seg(t, 0.5, 0.9)), '#8fe6ff'); finish(c, tm); }, 'win']
    ],
    'o7-end-bad': [
      [3.6, 'The pod breaks free. For a moment you feel safe.', function (c, t, tm) { space(c, tm, -tm * 40, 0, '#07061a'); orion(c, lerp(620, 380, ease(t)), 400, lerp(1.1, 0.8, ease(t)), tm, 1); pod(c, lerp(700, 1400, ease(seg(t, 0.25, 1))), lerp(440, 300, ease(seg(t, 0.25, 1))), 1.2, seg(t, 0.25, 0.5), tm); finish(c, tm, true); }, 'launch'],
      [4.0, 'Then the cabin lights dim. Like the pod took a breath.', function (c, t, tm) { space(c, tm, -tm * 80, tm * 10, '#07061a'); pod(c, 800, 450 + 8 * Math.sin(tm * 2), 2.4, 0.7, tm, t > 0.5 ? '#3a2a55' : '#8fe6ff'); if (t > 0.5) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, W, H); } finish(c, tm); }, 'pulse'],
      [4.4, 'Something is at the glass. Your log ends here.', function (c, t, tm) { c.fillStyle = '#05030c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#5b667a'; c.lineWidth = 26; c.beginPath(); c.ellipse(W / 2, H / 2, 420, 300, 0, 0, TAU); c.stroke(); c.save(); c.beginPath(); c.ellipse(W / 2, H / 2, 407, 287, 0, 0, TAU); c.clip(); space(c, tm, -tm * 30, 0, '#07061a'); mass(c, lerp(1300, 900, ease(t)), 430, lerp(60, 210, ease(t)), tm, 1); veins(c, lerp(1300, 900, ease(t)), 430, ease(t) * 0.7, tm, 10); c.restore(); title(c, '', 'SOMETHING FOLLOWED', ease(seg(t, 0.5, 0.9)), '#c9a2ff'); finish(c, tm); }, 'lose']
    ]
  };

  /* ---------- sound (small Web Audio synth; follows the Sound button and AFX mute) ---------- */
  var AC = null, master = null, muted = false, live = [];
  try { muted = localStorage.getItem('sc-mute') === '1'; } catch (e) {}
  function isMuted() { return muted || (window.AFX && AFX.muted); }
  function audio() { if (AC) return AC; try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.5; master.connect(AC.destination); } catch (e) { AC = null; } return AC; }
  function tone(type, f0, f1, dur, vol, when) {
    var a = audio(); if (!a || isMuted() || a.state !== 'running') return; var t0 = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05); live.push(o);
  }
  function noise(dur, vol, f, when) {
    var a = audio(); if (!a || isMuted() || a.state !== 'running') return; var t0 = a.currentTime + (when || 0), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); var s = a.createBufferSource(), g = a.createGain(), fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = f; s.buffer = b; g.gain.value = vol; s.connect(fl); fl.connect(g); g.connect(master); s.start(t0); live.push(s);
  }
  var SFX = {
    drone: function (d) { tone('sawtooth', 55, 52, d, 0.10); tone('sine', 82.5, 80, d, 0.12); },
    hum: function (d) { tone('sine', 110, 108, d, 0.10); tone('triangle', 220, 221, d, 0.03); },
    pulse: function (d) { for (var i = 0; i < d / 0.9; i++) tone('sine', 70, 50, 0.5, 0.22, i * 0.9); },
    hit: function () { tone('sine', 60, 30, 1.6, 0.35); tone('triangle', 440, 220, 1.2, 0.08); },
    alarm: function (d) { for (var i = 0; i < d / 0.7; i++) { tone('square', 660, 0, 0.22, 0.06, i * 0.7); tone('square', 520, 0, 0.22, 0.06, i * 0.7 + 0.28); } },
    crack: function () { noise(0.35, 0.5, 5000, 0.9); noise(0.5, 0.4, 3000, 1.6); tone('sawtooth', 90, 40, 2.4, 0.14); },
    run: function (d) { for (var i = 0; i < d / 0.32; i++) tone('sine', 90, 60, 0.12, 0.2, i * 0.32); },
    launch: function (d) { noise(d, 0.45, 900, 0.6); tone('sawtooth', 60, 240, d, 0.10, 0.6); },
    ping: function (d) { for (var i = 0; i < d / 1.1; i++) tone('sine', 1320, 1300, 0.5, 0.10, i * 1.1); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone('triangle', f, 0, 0.5, 0.14, 1.6 + i * 0.16); }); },
    lose: function () { [392, 330, 262].forEach(function (f, i) { tone('triangle', f, 0, 0.6, 0.12, 1.4 + i * 0.3); }); }
  };
  function hush() { live.forEach(function (n) { try { n.stop(); } catch (e) {} }); live = []; }

  /* ---------- player ---------- */
  var CSS = '#space-cut{position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Inter,system-ui,sans-serif}' +
    '#space-cut canvas{width:min(100vw,calc((100vh - 96px) * 16 / 9));aspect-ratio:16/9;display:block;background:#000}' +
    '#space-cut .sc-cap{box-sizing:border-box;width:min(100vw,calc((100vh - 96px) * 16 / 9));min-height:56px;padding:12px 18px;color:#eef4ff;font:600 clamp(15px,2.1vw,21px)/1.35 Inter,system-ui,sans-serif;text-align:center;background:#05070d}' +
    '#space-cut .sc-bar{position:absolute;top:10px;right:12px;display:flex;gap:8px}' +
    '#space-cut button{font:700 14px Inter,system-ui,sans-serif;color:#fff;background:rgba(20,28,44,.85);border:1.5px solid rgba(255,255,255,.55);border-radius:999px;padding:9px 16px;min-height:40px;cursor:pointer}' +
    '#space-cut button:hover,#space-cut button:focus-visible{background:#fff;color:#0b1220;outline:none}' +
    '#space-cut .sc-dots{position:absolute;top:18px;left:16px;display:flex;gap:6px}#space-cut .sc-dots i{width:26px;height:4px;border-radius:2px;background:rgba(255,255,255,.25)}#space-cut .sc-dots i.on{background:#fff}' +
    '@media print{#space-cut{display:none}}';
  var playing = null;
  function play(name, opts, done) {
    opts = opts || {}; if (name === 'o7-end') name = opts.good === false ? 'o7-end-bad' : 'o7-end-good';
    var shots = SCENES[name]; if (!shots || playing) { if (done) done(); return; }
    if (!document.getElementById('space-cut-css')) { var st = document.createElement('style'); st.id = 'space-cut-css'; st.textContent = CSS; document.head.appendChild(st); }
    var host = document.createElement('div'); host.id = 'space-cut'; host.setAttribute('role', 'dialog'); host.setAttribute('aria-label', 'Story scene');
    host.innerHTML = '<div class="sc-dots">' + shots.map(function () { return '<i></i>'; }).join('') + '</div><div class="sc-bar"><button type="button" class="sc-snd"></button><button type="button" class="sc-skip">Skip ▸</button></div><canvas width="1600" height="900" aria-hidden="true"></canvas><div class="sc-cap" aria-live="polite"></div>';
    document.documentElement.appendChild(host);
    var cv = host.querySelector('canvas'), c = cv.getContext('2d'), cap = host.querySelector('.sc-cap'), dots = host.querySelectorAll('.sc-dots i'), snd = host.querySelector('.sc-snd');
    var i = -1, t0 = 0, born = performance.now(), raf = 0, over = false, hold = RM ? 2.6 : 0;
    function sndLabel() { snd.textContent = isMuted() ? 'Sound: off' : 'Sound: on'; }
    sndLabel(); snd.addEventListener('click', function () { muted = !isMuted(); try { localStorage.setItem('sc-mute', muted ? '1' : '0'); } catch (e) {} if (muted) hush(); else { var a = audio(); if (a && a.resume) a.resume(); } sndLabel(); });
    function next(now) {
      i++; if (i >= shots.length) return end();
      t0 = now; cap.textContent = shots[i][1]; for (var k = 0; k < dots.length; k++) dots[k].className = k <= i ? 'on' : '';
      hush(); var a = audio(); if (a && a.state === 'suspended' && a.resume) { try { a.resume(); } catch (e) {} } if (!RM && SFX[shots[i][3]]) { try { SFX[shots[i][3]](shots[i][0]); } catch (e) {} }
    }
    function frame(now) {
      if (over) return; if (i < 0) next(now);
      var dur = (hold || shots[i][0]) * 1000, t = (now - t0) / dur; if (t >= 1) { next(now); if (over) return; t = 0; }
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
      try { shots[i][2](c, RM ? 0.7 : t, RM ? 1.3 : now / 1000); } catch (e) {}
      if (!RM) { var f = Math.min(t * dur / 450, (1 - t) * dur / 450); if (f < 1) { c.fillStyle = 'rgba(0,0,0,' + (1 - clamp(f, 0, 1)) + ')'; c.fillRect(0, 0, W, H); } }
      raf = requestAnimationFrame(frame);
    }
    function end() { if (over) return; over = true; cancelAnimationFrame(raf); hush(); document.removeEventListener('keydown', key, true); if (host.parentNode) host.parentNode.removeChild(host); playing = null; if (done) { try { done(); } catch (e) {} } }
    function key(e) { if (!/^(Enter| |Spacebar|Escape)$/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); if (performance.now() - born > 900) end(); }
    document.addEventListener('keydown', key, true); host.querySelector('.sc-skip').addEventListener('click', end);
    playing = { end: end, name: name }; raf = requestAnimationFrame(frame);
    try { host.querySelector('.sc-skip').focus(); } catch (e) {}
  }
  window.SpaceCut = { play: play, names: Object.keys(SCENES), skip: function () { if (playing) playing.end(); }, playing: function () { return playing ? playing.name : ''; } };
  if (/[?&]debug\b/.test(location.search)) window.__SC = { scenes: SCENES, frame: function (name, shot, t, cv) { var c = cv.getContext('2d'); SCENES[name][shot][2](c, t, 1.3 + t * 3); } };
})();
