/* look3d.js (Jan 2027): small shared 3D toolbox for Nitro Numbers, Integer Knockout and UFO Blaster. Needs lib-three.min.js (three.js, MIT; see
   lib-three.LICENSE.txt). LOOKS ONLY: no questions, answers or scores in here. Every game keeps its old 2D drawing and uses it when a device has no WebGL
   or when the page is opened with ?flat=1. Everything is built by code: no model or picture files. */
(function () {
  'use strict';
  var T = window.T3; if (!T) return;
  var L = window.Look3D = {};
  L.RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  /* a renderer, or null when 3D is not possible */
  L.renderer = function (canvas, opt) {
    if (/[?&]flat=1/.test(location.search)) return null;
    try {
      var r = new T.WebGLRenderer(Object.assign({ canvas: canvas, antialias: true, powerPreference: 'high-performance' }, opt || {}));
      r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; return r;
    } catch (e) { return null; }
  };
  /* keeps the picture smooth on slow Chromebooks: lowers sharpness a step at a time when frames take too long */
  L.pacer = function (apply) {
    var steps = [Math.min(1.75, window.devicePixelRatio || 1), 1, 0.8, 0.62].filter(function (v, i, a) { return !i || v < a[i - 1]; }), k = 0, n = 0, sum = 0, last = 0;
    apply(steps[0], 0);
    return { tick: function (now) { var d = now - last; last = now; if (d > 200 || d <= 0) return; sum += d; n++; if (n >= 45) { var avg = sum / n; n = sum = 0; if (avg > 27 && k < steps.length - 1) { k++; apply(steps[k], k); } } }, get level() { return k; }, get ratio() { return steps[k]; } };
  };
  /* soft studio light for shiny paint: a tiny room of glowing panels turned into a reflection map */
  L.env = function (r, top, mid, low, lamps) {
    var s = new T.Scene(), box = new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: new T.Color(top) }, b: { value: new T.Color(mid) }, c: { value: new T.Color(low) } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b,c;void main(){vec3 k=p.y>0.?mix(b,a,pow(p.y,.5)):mix(b,c,pow(-p.y,.35));gl_FragColor=vec4(k,1.);}' })); s.add(box);
    (lamps || [[0, 8, 2, 5, 2.4, '#ffffff', 9], [-7, 3, -2, 1.2, 5, '#ffffff', 5], [7, 3, 2, 1.2, 5, '#ffffff', 4]]).forEach(function (q) { var m = new T.Mesh(new T.PlaneGeometry(q[3], q[4]), new T.MeshBasicMaterial({ color: new T.Color(q[5]).multiplyScalar(q[6]), side: T.DoubleSide })); m.position.set(q[0], q[1], q[2]); m.lookAt(0, 0, 0); s.add(m); });
    var g = new T.PMREMGenerator(r), t = g.fromScene(s, 0.03).texture; g.dispose(); return t;
  };
  L.col = function (h) { return new T.Color(h); };
  L.std = function (c, rough, metal, more) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: rough == null ? 0.6 : rough, metalness: metal || 0 }, more || {})); };
  L.glow = function (c, k) { return new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k || 1.6), toneMapped: true }); };
  L.mesh = function (g, m, x, y, z, rx, ry, rz) { var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0); return o; };
  L.tex = function (w, h, draw, rep) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  /* round soft light, used for glows, lamps, shadows and sparks */
  var soft = null; L.soft = function () { return soft || (soft = L.tex(128, 128, function (c) { var g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.22, 'rgba(255,255,255,.62)'); g.addColorStop(0.5, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); })); };
  L.flare = function (c, size, op) { var s = new T.Sprite(new T.SpriteMaterial({ map: L.soft(), color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: op == null ? 1 : op, fog: false })); s.scale.set(size, size, 1); return s; };
  L.shadow = function (w, d, op) { var m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: L.soft(), color: 0x000000, transparent: true, opacity: op == null ? 0.7 : op, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; return m; };
  /* smooth box with round edges */
  L.rbox = function (w, h, d, r) { r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001); var s = new T.Shape(), x = -w / 2 + r, y = -h / 2 + r, X = w / 2 - r, Y = h / 2 - r, b = Math.min(r * 0.7, d * 0.3); s.moveTo(x, -h / 2); s.lineTo(X, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, y); s.lineTo(w / 2, Y); s.quadraticCurveTo(w / 2, h / 2, X, h / 2); s.lineTo(x, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, Y); s.lineTo(-w / 2, y); s.quadraticCurveTo(-w / 2, -h / 2, x, -h / 2); var g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; };
  /* a smooth skin stretched over cross-sections along z: [z, halfWidth, bottom, top, squareness, shoulder]. shoulder < 1 pulls the top in, like a car body */
  L.loft = function (secs, seg) {
    seg = seg || 28; var pos = [], idx = [], uv = [];
    secs.forEach(function (q, k) { var n = q[4] || 3.2, sh = q[5] == null ? 1 : q[5]; for (var i = 0; i <= seg; i++) { var a = i / seg * Math.PI * 2 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), x = Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y = Math.sign(s) * Math.pow(Math.abs(s), 2 / n), ty = (y + 1) / 2; pos.push(x * q[1] * (1 + (sh - 1) * ty), q[2] + (q[3] - q[2]) * ty, q[0]); uv.push(i / seg, k / (secs.length - 1)); } });
    for (var k = 0; k < secs.length - 1; k++) for (var i = 0; i < seg; i++) { var a = k * (seg + 1) + i, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    [0, secs.length - 1].forEach(function (k, e) { var q = secs[k], c = pos.length / 3; pos.push(0, (q[2] + q[3]) / 2, q[0]); uv.push(0.5, 0.5); var st = pos.length / 3; for (var i = 0; i <= seg; i++) { var j = (k * (seg + 1) + i) * 3; pos.push(pos[j], pos[j + 1], pos[j + 2]); uv.push(0, 0); } for (i = 0; i < seg; i++) e ? idx.push(c, st + i, st + i + 1) : idx.push(c, st + i + 1, st + i); });
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    if (secs[0][0] > secs[secs.length - 1][0]) { var ix = g.index.array; for (i = 0; i < ix.length; i += 3) { var h = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = h; } }
    g.computeVertexNormals(); return g;
  };
  /* join many colored parts into one mesh (fast): parts = [geometry, color, x, y, z, rx, ry, rz, scale] */
  L.merge = function (parts) {
    return T.mergeGeometries(parts.map(function (p) { var g = p[0].index ? p[0].toNonIndexed() : p[0].clone(); g.deleteAttribute('uv'); if (!g.attributes.normal) g.computeVertexNormals(); var m = new T.Matrix4().compose(new T.Vector3(p[2] || 0, p[3] || 0, p[4] || 0), new T.Quaternion().setFromEuler(new T.Euler(p[5] || 0, p[6] || 0, p[7] || 0)), new T.Vector3(1, 1, 1).multiplyScalar(p[8] || 1)); g.applyMatrix4(m); var n = g.attributes.position.count, c = new T.Color(p[1]), a = new Float32Array(n * 3); for (var i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }));
  };
  /* glowing sparks: one draw call, any number of bursts */
  L.sparks = function (max) {
    var g = new T.BufferGeometry(), P = new Float32Array(max * 3), C = new Float32Array(max * 3), S = new Float32Array(max), V = new Float32Array(max * 3), A = new Float32Array(max), M = new Float32Array(max), G = new Float32Array(max), B = new Float32Array(max), K = new Float32Array(max * 3), at = 0, c = new T.Color();
    g.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('color', new T.BufferAttribute(C, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('size', new T.BufferAttribute(S, 1).setUsage(T.DynamicDrawUsage));
    var m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { map: { value: L.soft() }, k: { value: 600 } }, vertexShader: 'attribute float size;attribute vec3 color;varying vec3 c;uniform float k;void main(){c=color;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=min(160.,size*k*projectionMatrix[1][1]/(projectionMatrix[3][3]>.5?1.:-v.z));gl_Position=projectionMatrix*v;}', fragmentShader: 'varying vec3 c;uniform sampler2D map;void main(){gl_FragColor=vec4(c,1.)*texture2D(map,gl_PointCoord).a;}' });
    var o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 5;
    o.add1 = function (x, y, z, vx, vy, vz, col, size, life, grav) { var i = at; at = (at + 1) % max; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; V[i * 3] = vx; V[i * 3 + 1] = vy; V[i * 3 + 2] = vz; c.set(col); K[i * 3] = c.r; K[i * 3 + 1] = c.g; K[i * 3 + 2] = c.b; B[i] = size; A[i] = M[i] = life; G[i] = grav || 0; };
    o.burst = function (x, y, z, col, n, sp, size, life, grav) { if (L.RM) n = Math.min(n, 8); for (var i = 0; i < n; i++) { var u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - u * u), v = sp * (0.3 + Math.random() * 0.7); o.add1(x, y, z, Math.cos(a) * r * v, u * v, Math.sin(a) * r * v, Array.isArray(col) ? col[i % col.length] : col, size * (0.5 + Math.random()), life * (0.5 + Math.random() * 0.6), grav); } };
    o.step = function (dt) { for (var i = 0; i < max; i++) { if (A[i] <= 0) { S[i] = 0; continue; } A[i] -= dt; var k = Math.max(0, A[i] / M[i]); V[i * 3 + 1] -= G[i] * dt; P[i * 3] += V[i * 3] * dt; P[i * 3 + 1] += V[i * 3 + 1] * dt; P[i * 3 + 2] += V[i * 3 + 2] * dt; S[i] = B[i] * (0.35 + 0.65 * k); var b = Math.min(1, k * 1.8); C[i * 3] = K[i * 3] * b; C[i * 3 + 1] = K[i * 3 + 1] * b; C[i * 3 + 2] = K[i * 3 + 2] * b; } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.size.needsUpdate = true; };
    return o;
  };
})();
