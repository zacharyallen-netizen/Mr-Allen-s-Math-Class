/* nitro-3d.js (Jan 2027, Zach: "make the cars and game play more modern looking ... hills, jumps, obstacles"): the 3D picture for Nitro Numbers.
   nitro-numbers.html still owns every question, gate, score and star. This file only draws (NITRO_3D.render) and runs the STUNT STRETCH: a few seconds
   of open road between some gates with ramps to jump, things to dodge and coins. No question is on screen during a stretch, and nothing in it can
   change right / wrong, stars or accuracy. Without WebGL (or with ?flat=1) the page uses its old 2D road and there are no stunt stretches. */
(function () {
  'use strict';
  var T = window.T3, L = window.Look3D, RD3 = window.NITRO_RIDES; if (!T || !L || !RD3) return;
  var K = 6.5, LANE = 3.8, FAR = 190, SHIP = 1.45, M = L.mesh, rb = L.rbox, RM = L.RM;
  /* ---- seven worlds, one per track ---- */
  var W = {
    A: { name: 'Palm Coast', sky: ['#1b8fe0', '#8fdcff', '#fff0cf'], sun: ['#fff3c0', 0.34, 0.5], fog: '#d5f0f5', ground: ['#f0d9a0', '#8fd07a'], road: '#4a5261', edge: '#ffffff', hemi: ['#dff3ff', '#d9b878', 1.5], dir: ['#fff1cf', 2.9, [-30, 50, 20]], env: ['#8fd0ff', '#ffffff', '#c9a868'], props: ['palm', 'palm', 'hut', 'umbrella', 'bush', 'rock'], hill: 9, water: '#22b3cf' },
    B: { name: 'Storm City', sky: ['#141b3d', '#3d4a86', '#8d86b8'], fog: '#565f94', ground: ['#2d3557', '#39436b'], road: '#262b40', edge: '#7fd4ff', hemi: ['#9fb0ff', '#272b45', 1.35], dir: ['#b9c6ff', 1.5, [20, 40, 10]], env: ['#6c7fd0', '#aab6ff', '#20243c'], props: ['tower', 'tower', 'tower', 'lamp', 'lamp', 'bush'], hill: 3, rain: true, lit: 1 },
    C: { name: 'Red Canyon', sky: ['#4a2a78', '#f0703c', '#ffd28a'], sun: ['#fff0b0', 0.13, 0.62], fog: '#f0a066', ground: ['#c9622f', '#e08a45'], road: '#53404a', edge: '#ffe2a8', hemi: ['#ffd9b0', '#8a3d22', 1.35], dir: ['#ffc27a', 2.8, [25, 22, -30]], env: ['#ff9a5c', '#ffe0b0', '#8a3a20'], props: ['mesa', 'mesa', 'cactus', 'cactus', 'rock', 'arch'], hill: 13 },
    I: { name: 'Neon City', sky: ['#070b2a', '#1b1f66', '#7a2f8f'], fog: '#2c2466', ground: ['#14163a', '#1d1f4d'], road: '#171a30', edge: '#4dffdf', hemi: ['#8aa0ff', '#2a1a55', 1.25], dir: ['#a9b7ff', 1.3, [-20, 40, 15]], env: ['#4a5cff', '#ff6ae0', '#121430'], props: ['neon', 'neon', 'neon', 'sign', 'lamp', 'tower'], hill: 2, stars: 1, lit: 1 },
    S: { name: 'Pine Valley', sky: ['#2b6fb8', '#a9dcf0', '#eaf6dc'], sun: ['#fff6cf', 0.42, 0.34], fog: '#c4e2dc', ground: ['#4f9a4a', '#7dbb54'], road: '#45505a', edge: '#ffffff', hemi: ['#dcf2ff', '#4f7a3a', 1.45], dir: ['#fff3d0', 2.7, [30, 45, 15]], env: ['#9fd4ff', '#f4ffe8', '#3f6a33'], props: ['pine', 'pine', 'pine', 'tree', 'cabin', 'rock'], hill: 15 },
    K: { name: 'Crystal Canyon', sky: ['#170a3a', '#4b2a9c', '#35c9c4'], fog: '#3b2a86', ground: ['#3a2479', '#5636a6'], road: '#2a2050', edge: '#b59bff', hemi: ['#c9b6ff', '#1f6f7a', 1.4], dir: ['#d5c4ff', 1.9, [20, 40, 5]], env: ['#8a6cff', '#7ff5ee', '#26154f'], props: ['crystal', 'crystal', 'cube', 'cube', 'cube', 'rock'], hill: 14, stars: 1 },
    G: { name: 'Grand Prix Night', sky: ['#0a1026', '#22305f', '#5a5f8f'], fog: '#2a3560', ground: ['#1d5a3a', '#2a7048'], road: '#2b303d', edge: '#ffffff', hemi: ['#c9d6ff', '#274a3a', 1.5], dir: ['#eaf0ff', 2.3, [10, 50, 20]], env: ['#8fa6e0', '#ffffff', '#1f3a2c'], props: ['stand', 'stand', 'flood', 'flag', 'flag', 'tree'], hill: 2, stars: 1, lit: 1 }
  };
  var LC = ['#18dfff', '#ff4dd6', '#ffc107'];

  /* ---- road shape: the same gentle curves as before, with real hills ---- */
  var RD = { c: 0, h: 0, s: 0 }, HAMP = 10, CAMP = 9;
  function rc(u) { return Math.sin(u * 0.043) + 0.55 * Math.sin(u * 0.097 + 1.7); }
  function rh(u) { return Math.sin(u * 0.061 + 0.4) + 0.45 * Math.sin(u * 0.13); }
  function ox(d) { var s = RD.s, u = d / K; return CAMP * RD.c * (rc(s + u) - rc(s) - (rc(s + 0.5) - rc(s - 0.5)) * u); }
  function oy(d) { var s = RD.s, u = d / K; return HAMP * RD.h * (rh(s + u) - rh(s)); }
  var U = { uS: { value: 0 }, uC: { value: 0 }, uH: { value: 0 }, uHill: { value: 8 }, uT: { value: 0 } };
  var BEND = 'uniform float uS,uC,uH,uHill,uT;float rcF(float u){return sin(u*.043)+.55*sin(u*.097+1.7);}float rhF(float u){return sin(u*.061+.4)+.45*sin(u*.13);}' +
    'vec2 bendF(float d){float u=d/' + K.toFixed(2) + ';return vec2(uC*' + CAMP.toFixed(1) + '*(rcF(uS+u)-rcF(uS)-(rcF(uS+.5)-rcF(uS-.5))*u),uH*' + HAMP.toFixed(1) + '*(rhF(uS+u)-rhF(uS)));}' +
    'float landF(float x,float d){float w=uS*' + K.toFixed(2) + '+d,a=abs(x);float k=smoothstep(13.,80.,a);return k*uHill*(.55+.6*sin(w*.021+x*.05)+.45*sin(w*.047-x*.083)+.25*sin(w*.11+x*.19))-smoothstep(8.,12.,a)*.25;}';
  function land(x, d) { var w = RD.s * K + d, a = Math.abs(x), ss = function (p, q, v) { v = Math.max(0, Math.min(1, (v - p) / (q - p))); return v * v * (3 - 2 * v); }; return ss(13, 80, a) * U.uHill.value * (0.55 + 0.6 * Math.sin(w * 0.021 + x * 0.05) + 0.45 * Math.sin(w * 0.047 - x * 0.083) + 0.25 * Math.sin(w * 0.11 + x * 0.19)) - ss(8, 12, a) * 0.25; }
  function bend(mat, ground) { mat.onBeforeCompile = function (sh) { for (var k in U) sh.uniforms[k] = U[k]; sh.vertexShader = BEND + '\n' + sh.vertexShader.replace('#include <project_vertex>', 'vec4 wp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;\n#endif\nwp=modelMatrix*wp;float dd=-wp.z;' + (ground ? 'wp.y+=landF(wp.x,dd);' : '') + 'vec2 bb=bendF(dd);wp.x+=bb.x;wp.y+=bb.y;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;').replace('vViewPosition = - mvPosition.xyz;', 'vViewPosition = - mvPosition.xyz;'); }; mat.customProgramCacheKey = function () { return ground ? 'bendG' : 'bend'; }; return mat; }

  /* ---- scenery pieces: each one is a single low-poly mesh ---- */
  var C = function (r1, r2, h, n) { return new T.CylinderGeometry(r1, r2, h, n || 8); }, BX = function (a, b, c) { return new T.BoxGeometry(a, b, c); };
  function windows(w, h, d, cols, base) { var p = []; for (var y = 2.4; y < h - 1.5; y += 2.6) for (var i = 0; i < cols; i++) if (((y * 7 + i * 13 + w * 3) | 0) % 5 > 1) { var x = -w / 2 + (i + 0.5) * w / cols; p.push([BX(w / cols * 0.55, 1.3, 0.1), base, x, y, d / 2 + 0.03]); } return p; }
  var PROPS = {
    palm: function () { var p = []; for (var i = 0; i < 5; i++) p.push([C(0.24 - i * 0.02, 0.28 - i * 0.02, 1.7), i % 2 ? '#a9794a' : '#96683d', i * i * 0.09, 0.8 + i * 1.5, 0, 0, 0, -0.07 * i]); for (i = 0; i < 9; i++) { var a = i / 9 * 6.283, g = BX(3.4, 0.08, 0.85); g.translate(1.6, 0, 0); g.rotateZ(-0.42 - (i % 3) * 0.13); g.rotateY(a); p.push([g, i % 2 ? '#3fae57' : '#58c765', 1.5, 7.7, 0]); } p.push([new T.IcosahedronGeometry(0.32, 0), '#7a4b27', 1.3, 7.3, 0.3], [new T.IcosahedronGeometry(0.3, 0), '#7a4b27', 1.7, 7.2, -0.2]); return p; },
    hut: function () { return [[BX(5, 3, 4), '#ff8f6b', 0, 1.5, 0], [BX(5.1, 0.5, 4.1), '#ffffff', 0, 0.3, 0], [new T.ConeGeometry(4.4, 2.3, 4), '#fff3d0', 0, 4.1, 0, 0, Math.PI / 4], [BX(1, 1.9, 0.1), '#2a7fa8', -1.2, 1.2, 2.05], [BX(1.5, 1, 0.1), '#bff0ff', 1.1, 1.8, 2.05], [BX(5.6, 0.14, 1.4), '#2fb8c9', 0, 2.9, 2.6, 0.3]]; },
    umbrella: function () { var p = [[C(0.06, 0.06, 2.6), '#ffffff', 0, 1.3, 0]]; for (var i = 0; i < 8; i++) p.push([new T.ConeGeometry(1.7, 0.8, 8, 1, true, i / 8 * 6.283, 0.786), i % 2 ? '#ffffff' : '#ff4f6d', 0, 2.7, 0]); p.push([BX(0.8, 0.12, 2), '#ffd34d', 1.5, 0.35, 0.2], [new T.IcosahedronGeometry(0.4, 1), '#ff9f1c', -1.3, 0.4, 0.6]); return p; },
    bush: function () { return [[new T.IcosahedronGeometry(1, 1), '#4fa85a', 0, 0.6, 0], [new T.IcosahedronGeometry(0.75, 1), '#62bd66', 0.9, 0.45, 0.3], [new T.IcosahedronGeometry(0.7, 1), '#439a52', -0.8, 0.4, -0.2]]; },
    rock: function () { return [[new T.DodecahedronGeometry(1.5, 0), '#9a8f8a', 0, 0.6, 0, 0.3, 0.5, 0.2], [new T.DodecahedronGeometry(0.8, 0), '#b0a59d', 1.5, 0.3, 0.5, 0.7, 0.2, 0]]; },
    tower: function () { return [[BX(9, 26, 9), '#39457a', 0, 13, 0], [BX(7, 6, 7), '#45528c', 0, 29, 0], [C(0.12, 0.16, 7), '#8d9ad0', 0, 35, 0], [new T.IcosahedronGeometry(0.4, 0), '#ff5a6e', 0, 38.5, 0]].concat(windows(9, 26, 9, 4, '#ffdf8f')); },
    neon: function () { var p = [[BX(8, 32, 8), '#1b1f4f', 0, 16, 0], [BX(8.3, 0.35, 8.3), '#ff4dd6', 0, 10, 0], [BX(8.3, 0.35, 8.3), '#25e6ff', 0, 20, 0], [BX(8.3, 0.5, 8.3), '#ff4dd6', 0, 32, 0], [BX(0.35, 32, 0.35), '#25e6ff', -4.1, 16, 4.1], [BX(0.35, 32, 0.35), '#ff4dd6', 4.1, 16, 4.1]]; return p.concat(windows(8, 31, 8, 4, '#8fb4ff')); },
    sign: function () { return [[C(0.18, 0.18, 6), '#5a629a', -2, 3, 0], [C(0.18, 0.18, 6), '#5a629a', 2, 3, 0], [BX(7, 3.4, 0.4), '#151842', 0, 7, 0], [BX(7.3, 0.22, 0.5), '#ffd23d', 0, 8.8, 0], [BX(7.3, 0.22, 0.5), '#ffd23d', 0, 5.2, 0], [BX(2.6, 0.45, 0.2), '#25e6ff', -1.5, 7, 0.25], [BX(0.45, 2, 0.2), '#25e6ff', -1.5, 7, 0.25], [BX(2, 0.45, 0.2), '#ff4dd6', 1.8, 7, 0.25]]; },
    lamp: function () { return [[C(0.1, 0.16, 7), '#8c94b8', 0, 3.5, 0], [BX(2, 0.14, 0.16), '#8c94b8', 0.9, 7, 0], [BX(1, 0.16, 0.5), '#fff2c0', 1.6, 6.88, 0]]; },
    mesa: function () { return [[C(6, 8.5, 9, 9), '#b5502a', 0, 4, 0], [C(5.6, 6, 2, 9), '#e08a4d', 0, 9, 0], [C(4.4, 5.6, 7, 9), '#c25a2e', 0.4, 13, 0], [C(4, 4.4, 1.2, 9), '#eca05e', 0.4, 17, 0]]; },
    arch: function () { return [[C(1.6, 2.4, 9, 7), '#c25a2e', -4, 4.4, 0], [C(1.5, 2.2, 9, 7), '#b5502a', 4, 4.4, 0], [new T.TorusGeometry(4, 1.5, 6, 10, Math.PI), '#d8743e', 0, 8.6, 0]]; },
    cactus: function () { return [[new T.CapsuleGeometry(0.45, 3.4, 3, 8), '#4d9a58', 0, 2, 0], [new T.CapsuleGeometry(0.28, 1.1, 3, 8), '#57a862', 1.1, 2.8, 0], [new T.CapsuleGeometry(0.26, 0.7, 3, 8), '#57a862', 0.65, 2.1, 0, 0, 0, 1.57], [new T.CapsuleGeometry(0.26, 0.8, 3, 8), '#57a862', -1, 2.3, 0], [new T.CapsuleGeometry(0.24, 0.6, 3, 8), '#57a862', -0.6, 1.8, 0, 0, 0, 1.57], [new T.IcosahedronGeometry(0.24, 0), '#ff6fa5', 0, 4.25, 0]]; },
    pine: function () { return [[C(0.3, 0.45, 2), '#7a5233', 0, 1, 0], [new T.ConeGeometry(2.7, 3.6, 8), '#2f7d4b', 0, 3.4, 0], [new T.ConeGeometry(2.1, 3.2, 8), '#388d54', 0, 5.3, 0, 0, 0.4], [new T.ConeGeometry(1.4, 2.7, 8), '#46a05f', 0, 7.1, 0, 0, 0.8]]; },
    tree: function () { return [[C(0.3, 0.42, 3), '#7a5233', 0, 1.5, 0], [new T.IcosahedronGeometry(2.1, 1), '#6bb04a', 0, 4.6, 0], [new T.IcosahedronGeometry(1.5, 1), '#7cc257', 1.3, 3.9, 0.4], [new T.IcosahedronGeometry(1.4, 1), '#5da043', -1.3, 4, -0.3]]; },
    cabin: function () { return [[BX(6, 3.2, 5), '#a8683c', 0, 1.6, 0], [BX(6.1, 0.18, 5.1), '#7f4b29', 0, 1, 0], [BX(6.1, 0.18, 5.1), '#7f4b29', 0, 2, 0], [BX(7, 0.35, 3.9), '#c64f3c', 0, 4.2, 1.5, 0.72], [BX(7, 0.35, 3.9), '#a93f30', 0, 4.2, -1.5, -0.72], [BX(1.1, 2.1, 0.1), '#5d361e', -1.4, 1.1, 2.55], [BX(1.4, 1.1, 0.1), '#ffe9a0', 1.3, 1.9, 2.55], [BX(0.9, 2.6, 0.9), '#8d8f98', 1.9, 5, -0.6]]; },
    crystal: function () { var g = function (r, h) { return new T.CylinderGeometry(0.02, r, h, 6); }; return [[g(1.5, 9), '#8a6cff', 0, 4, 0], [g(1, 6), '#5fe3e0', 1.6, 2.6, 0.4, 0, 0, -0.35], [g(0.9, 5), '#c08bff', -1.5, 2.2, 0.3, 0.1, 0, 0.4], [g(0.7, 3.6), '#7ff5ee', 0.4, 1.6, 1.4, 0.5], [new T.DodecahedronGeometry(1.5, 0), '#3b2a7a', 0, 0, 0]]; },
    cube: function () { return [[BX(2.6, 2.6, 2.6), '#35d6cf', 0, 8, 0, 0.5, 0.6, 0.2], [BX(1.5, 1.5, 1.5), '#a98bff', 2.4, 11, 1, 0.9, 0.2, 0.6], [BX(1, 1, 1), '#ff7ad9', -2.2, 5.4, 0.6, 0.2, 0.9, 0.3], [BX(4.5, 4.5, 4.5), '#4a35a0', 0, 1.6, 0, 0, 0.5, 0]]; },
    stand: function () { var p = [], q = ['#ff5a5f', '#ffd23d', '#37c6ff', '#ffffff', '#7ee081', '#ff8fd0']; for (var i = 0; i < 5; i++) { p.push([BX(16, 1.3, 2), i % 2 ? '#5b6690' : '#4d5880', 0, 0.7 + i * 1.3, -i * 2]); for (var k = 0; k < 11; k++) if ((k * 5 + i * 3) % 7) p.push([BX(0.75, 1, 0.5), q[(k * 3 + i) % 6], -7.2 + k * 1.44, 1.85 + i * 1.3, -i * 2]); } p.push([BX(17, 0.3, 11), '#e9eefc', 0, 11, -4, 0.1], [C(0.2, 0.2, 11), '#9aa3c4', -8, 5.5, -8], [C(0.2, 0.2, 11), '#9aa3c4', 8, 5.5, -8]); return p; },
    flood: function () { var p = [[C(0.25, 0.5, 18), '#8d95b5', 0, 9, 0], [BX(5, 2.6, 0.5), '#454e73', 0, 18.6, 0, 0.2]]; for (var i = 0; i < 8; i++) p.push([BX(0.9, 0.9, 0.2), '#fffbe6', -1.7 + (i % 4) * 1.13, 18 + (i / 4 | 0) * 1.2, 0.36, 0.2]); return p; },
    flag: function () { var p = [[C(0.1, 0.12, 7), '#d9def0', 0, 3.5, 0]]; for (var i = 0; i < 12; i++) p.push([BX(0.7, 0.6, 0.06), (i + (i / 4 | 0)) % 2 ? '#15171f' : '#ffffff', 0.4 + (i % 4) * 0.7, 5.2 + (i / 4 | 0) * 0.6, Math.sin(i) * 0.05]); return p; }
  };
  var SIZE = { tower: [26, 62], neon: [24, 58], mesa: [34, 90], arch: [26, 60], stand: [18, 24], hut: [17, 40], cabin: [18, 48], flood: [16, 30], lamp: [9.4, 9.6], flag: [9.6, 10.5], sign: [14, 20] };

  var N = window.NITRO_3D = { ok: false };
  var r, scene, cam, sky, hemi, dir, road, ground, water, props = [], gates = [], worldId = null, env = {}, CW = 1, CH = 1, pace, spark, car = null, carKey = '', cache = {}, clock = 0, camP = { x: 0, y: 3.9, roll: 0, fov: 62, lift: 0 }, rain = null, panels = [], shotPool = [], stuntPool = [], oilTime = 0, flash = 0, lines;

  function skyMat() { return new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, c: { value: new T.Color() }, sc: { value: new T.Color() }, sd: { value: new T.Vector3(0, 0, -1) }, so: { value: 0 }, st: { value: 0 }, t: { value: 0 }, fl: { value: 0 } },
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform vec3 a,b,c,sc,sd;uniform float so,st,t,fl;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 k=mix(c,b,smoothstep(0.,.17,y));k=mix(k,a,smoothstep(.12,.62,y));float s=max(dot(d,sd),0.);k+=sc*so*(pow(s,900.)*2.2+pow(s,60.)*.35+pow(s,9.)*.18);vec2 q=d.xz/(d.y+.16)*1.4+vec2(t*.006,0.);float cl=n(q*1.6)*.55+n(q*3.7)*.3+n(q*8.)*.15;cl=smoothstep(.52,.86,cl)*smoothstep(.03,.2,d.y);k=mix(k,mix(vec3(1.),c,.35),cl*(st>.5?.16:.62));if(st>.5){vec2 g=floor(d.xz/(d.y+.35)*150.);float z=h(g);k+=vec3(step(.9955,z))*(.5+.5*sin(t*2.+z*900.))*smoothstep(.08,.4,d.y);}k+=fl*vec3(.5,.55,.8);gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}' }); }

  N.init = function (canvas) {
    r = L.renderer(canvas, { alpha: false }); if (!r) return false;
    scene = new T.Scene(); scene.fog = new T.Fog('#fff', 70, FAR); cam = new T.PerspectiveCamera(62, 1, 0.3, 700);
    sky = new T.Mesh(new T.SphereGeometry(500, 32, 20), skyMat()); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
    hemi = new T.HemisphereLight('#fff', '#888', 1.2); dir = new T.DirectionalLight('#fff', 2); scene.add(hemi, dir);
    // land: wide low-poly ground that rolls past
    var gg = new T.PlaneGeometry(420, FAR + 50, 56, 60); gg.rotateX(-Math.PI / 2); gg.translate(0, -0.12, -(FAR + 50) / 2 + 30);
    ground = new T.Mesh(gg, bend(new T.MeshStandardMaterial({ roughness: 1, flatShading: true }), true)); ground.frustumCulled = false; scene.add(ground);
    water = new T.Mesh(new T.PlaneGeometry(200, FAR + 50, 6, 40).rotateX(-Math.PI / 2).translate(-135, 0.5, -(FAR + 50) / 2 + 30), bend(new T.MeshStandardMaterial({ color: '#1fb0cc', roughness: 0.12, metalness: 0.35 }))); water.frustumCulled = false; scene.add(water);
    var rg = new T.PlaneGeometry(13.6, FAR + 50, 6, 130); rg.rotateX(-Math.PI / 2); rg.translate(0, 0.02, -(FAR + 50) / 2 + 30);
    road = new T.Mesh(rg, bend(new T.MeshStandardMaterial({ roughness: 0.72, metalness: 0.1 }))); road.frustumCulled = false; scene.add(road);
    road.material.map = null; buildRails(); buildGates(); spark = L.sparks(420); scene.add(spark);
    lines = new T.Group(); for (var i = 0; i < 26; i++) { var q = new T.Mesh(new T.BoxGeometry(0.035, 0.035, 5), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, fog: false, depthWrite: false })); q.position.set((Math.random() - 0.5) * 22, 0.6 + Math.random() * 8, -Math.random() * 60); if (Math.abs(q.position.x) < 3) q.position.x += q.position.x < 0 ? -4 : 4; lines.add(q); } scene.add(lines);
    for (i = 0; i < 9; i++) { var sh = new T.Group(); sh.add(M(new T.CapsuleGeometry(0.1, 3, 4, 10).rotateX(Math.PI / 2), L.glow('#ff9af0', 1.5))); var fl = L.flare('#ff4dd6', 2.4, 0.9); sh.add(fl); sh.visible = false; scene.add(sh); shotPool.push(sh); }
    pace = L.pacer(function (k) { r.setPixelRatio(k); if (CW > 1) r.setSize(CW, CH, false); });
    N.ok = true; return true;
  };
  N.size = function (w, h) { CW = w; CH = h; r.setSize(w, h, false); cam.aspect = w / h; };

  var railMat, railGeo; function buildRails() {
    // bright curb strips and low barriers that follow the road
    [-1, 1].forEach(function (d) { var e = new T.Mesh(new T.PlaneGeometry(0.22, FAR + 40, 1, 110).rotateX(-Math.PI / 2).translate(d * 6.35, 0.05, -(FAR + 40) / 2 + 20), bend(new T.MeshBasicMaterial({ color: '#fff' }))); e.frustumCulled = false; e.userData.edge = 1; scene.add(e); gates.edge = (gates.edge || []).concat(e);
      var b = new T.Mesh(new T.BoxGeometry(0.16, 0.36, FAR + 40, 1, 1, 110).translate(d * 7.15, 0.62, -(FAR + 40) / 2 + 20), bend(new T.MeshStandardMaterial({ color: '#e9eef7', roughness: 0.25, metalness: 0.8 }))); b.frustumCulled = false; scene.add(b); });
    railGeo = L.merge([[BX(0.14, 0.8, 0.14), '#8c94a8', -7.15, 0.3, 0], [BX(0.14, 0.8, 0.14), '#8c94a8', 7.15, 0.3, 0]]); railMat = bend(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })); var im = new T.InstancedMesh(railGeo, railMat, 30); im.frustumCulled = false; scene.add(im); gates.post = im;
  }
  /* three answer gates that stay in their lanes */
  function buildGates() {
    for (var l = 0; l < 3; l++) { var g = new T.Group(), c = LC[l], body = L.std('#f4f7ff', 0.3, 0.3), gl = L.glow(c, 1.25); gl.userData = {};
      [-1, 1].forEach(function (d) { g.add(M(rb(0.34, 4.4, 0.5, 0.12), body, d * 1.68, 2.2, 0)); g.add(M(rb(0.1, 4.0, 0.56, 0.04), gl, d * 1.5, 2.15, 0)); g.add(M(rb(0.7, 0.3, 0.9, 0.1), gl, d * 1.68, 0.16, 0)); });
      g.add(M(rb(3.72, 0.34, 0.56, 0.14), body, 0, 4.5, 0)); g.add(M(rb(3.0, 0.09, 0.6, 0.04), gl, 0, 4.28, 0));
      var cv = document.createElement('canvas'); cv.width = 512; cv.height = 300; var tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
      var p = M(new T.PlaneGeometry(2.9, 1.7), new T.MeshBasicMaterial({ map: tx, transparent: true, fog: false, toneMapped: false }), 0, 3.3, 0.05); g.add(p);
      var beam = new T.Mesh(new T.PlaneGeometry(2.9, 2.4), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.16, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); beam.position.set(0, 1.25, 0); g.add(beam); g.userData = { cv: cv, tx: tx, beam: beam, gl: gl, panel: p }; g.visible = false; scene.add(g); gates.push(g); panels.push(''); }
  }
  function paintPanel(l, txt, on) { var key = txt + '|' + on; if (panels[l] === key) return; panels[l] = key; var g = gates[l].userData, c = g.cv.getContext('2d'), w = 512, h = 300; c.clearRect(0, 0, w, h); c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 44); c.fillStyle = on ? LC[l] : '#0d1430'; c.fill(); c.lineWidth = 14; c.strokeStyle = on ? '#ffffff' : LC[l]; c.stroke(); var f = 190; c.font = '800 ' + f + 'px "JetBrains Mono",monospace'; var m = c.measureText(txt).width; if (m > w - 70) { f *= (w - 70) / m; c.font = '800 ' + f + 'px "JetBrains Mono",monospace'; } c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = on ? '#0d1430' : '#ffffff'; c.fillText(txt, w / 2, h / 2 + f * 0.05); g.tx.needsUpdate = true; }

  function roadTex(w) { return L.tex(512, 512, function (c, W1, H1) { c.fillStyle = w.road; c.fillRect(0, 0, W1, H1); for (var i = 0; i < 5200; i++) { c.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.06)'; c.fillRect(Math.random() * W1, Math.random() * H1, 2, 3); } [0, 1, 2].forEach(function (l) { var x = W1 / 2 + (l - 1) * LANE / 13.6 * W1; c.globalAlpha = 0.07; c.fillStyle = '#000'; c.fillRect(x - 32, 0, 16, H1); c.fillRect(x + 16, 0, 16, H1); c.globalAlpha = 1; }); c.fillStyle = w.edge; c.globalAlpha = 0.85; [-0.5, 0.5].forEach(function (k) { var x = W1 / 2 + k * LANE / 13.6 * W1; c.fillRect(x - 4, 0, 8, 250); }); c.globalAlpha = 1; }, true); }
  N.world = function (id) {
    if (!W[id]) id = 'I'; if (worldId === id) return; worldId = id; var w = W[id], u = sky.material.uniforms; N.worldName = w.name;
    u.a.value.set(w.sky[0]); u.b.value.set(w.sky[1]); u.c.value.set(w.sky[2]); u.st.value = w.stars ? 1 : 0; u.so.value = w.sun ? 1 : 0; if (w.sun) { u.sc.value.set(w.sun[0]); u.sd.value.set(Math.sin(w.sun[2]) * 0.9, w.sun[1], -Math.cos(w.sun[2])).normalize(); }
    scene.fog.color.set(w.fog); scene.fog.near = w.rain ? 45 : 70; hemi.color.set(w.hemi[0]); hemi.groundColor.set(w.hemi[1]); hemi.intensity = w.hemi[2]; dir.color.set(w.dir[0]); dir.intensity = w.dir[1]; dir.position.set(w.dir[2][0], w.dir[2][1], w.dir[2][2]);
    env[id] = env[id] || L.env(r, w.env[0], w.env[1], w.env[2]); scene.environment = env[id]; scene.environmentIntensity = 0.75;
    ground.material.color.set(w.ground[0]); U.uHill.value = w.hill; water.visible = !!w.water; if (w.water) water.material.color.set(w.water);
    if (road.material.map) road.material.map.dispose(); road.material.map = roadTex(w); road.material.map.repeat.set(1, (FAR + 50) / 13.6); road.material.needsUpdate = true; gates.edge.forEach(function (e) { e.material.color.set(w.edge); });
    props.forEach(function (p) { scene.remove(p.m); p.m.geometry.dispose(); }); props = []; var seen = {};
    w.props.forEach(function (k) { seen[k] = (seen[k] || 0) + 1; });
    Object.keys(seen).forEach(function (k, ki) { var geo = L.merge(PROPS[k]()), glow = w.lit && /tower|neon|sign|lamp|flood/.test(k), mat = bend(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, flatShading: true, envMapIntensity: 0.6 })); if (glow) { var old = mat.onBeforeCompile; mat.onBeforeCompile = function (s) { old(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'float lum=max(vColor.r,max(vColor.g,vColor.b));totalEmissiveRadiance+=vColor*smoothstep(.55,.95,lum)*.9;'); }; mat.customProgramCacheKey = function () { return 'bendGlow'; }; }
      var z = SIZE[k] || [10.5, 62], n = Math.min(40, (k === 'stand' ? 8 : /lamp|flag/.test(k) ? 14 : 13) * seen[k]), im = new T.InstancedMesh(geo, mat, n), list = []; im.frustumCulled = false;
      for (var i = 0; i < n; i++) { var side = i % 2 ? 1 : -1, big = /tower|neon|mesa|stand|arch/.test(k), x = side * (z[0] + Math.pow(Math.random(), big ? 1 : 1.7) * (z[1] - z[0])); if (w.water && x < -34) x = -x; list.push({ x: x, d: (i + Math.random() * 0.7) * (FAR + 20) / n + ki * 7, s: /lamp|flag|stand|flood|sign/.test(k) ? 1 : 0.75 + Math.random() * 0.75, a: k === 'stand' ? -side * 1.35 : /lamp/.test(k) ? (side > 0 ? Math.PI : 0) : /neon|tower|sign|hut|cabin/.test(k) ? -side * 0.35 : Math.random() * 6.28 }); }
      scene.add(im); props.push({ m: im, list: list }); });
    if (w.rain && !rain) { var rg = new T.BufferGeometry(), a = []; for (var i = 0; i < 420; i++) { var x = (Math.random() - 0.5) * 50, y = Math.random() * 24, zz = -Math.random() * 60 + 8; a.push(x, y, zz, x + 0.05, y - 0.9, zz + 0.25); } rg.setAttribute('position', new T.Float32BufferAttribute(a, 3)); rain = new T.Mesh(rg, new T.MeshBasicMaterial()); rain = null; var g2 = []; for (i = 0; i < 300; i++) g2.push([BX(0.02, 1.1, 0.02), '#ffffff', (Math.random() - 0.5) * 44, Math.random() * 24, -Math.random() * 55 + 6, 0.2]); rain = new T.Mesh(L.merge(g2), new T.MeshBasicMaterial({ color: '#bcd0ff', transparent: true, opacity: 0.34, depthWrite: false, fog: false })); scene.add(rain); }
    if (rain) rain.visible = !!w.rain && !RM;
  };
  var m4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(), v4 = new T.Vector3(), s4 = new T.Vector3();
  function scroll(dist) { var span = FAR + 20; props.forEach(function (p) { p.list.forEach(function (o, i) { var d = ((o.d - dist) % span + span) % span - 22; e4.set(0, o.a, 0); q4.setFromEuler(e4); m4.compose(v4.set(o.x, land(o.x, d) - 0.25, -d), q4, s4.setScalar(o.s)); p.m.setMatrixAt(i, m4); }); p.m.instanceMatrix.needsUpdate = true; });
    for (var i = 0; i < 30; i++) { var d = ((i * 7 - dist) % 210 + 210) % 210 - 14; m4.makeTranslation(0, 0, -d); gates.post.setMatrixAt(i, m4); } gates.post.instanceMatrix.needsUpdate = true;
    if (road.material.map) road.material.map.offset.y = (dist / 13.6) % 1; }

  /* ---- stunt stretch things ---- */
  var SG = {};
  function stuntMesh(k) { var i, g; for (i = 0; i < stuntPool.length; i++) if (!stuntPool[i].visible && stuntPool[i].userData.k === k) { g = stuntPool[i]; g.visible = true; g.rotation.set(0, 0, 0); g.scale.setScalar(1); return g; }
    g = new T.Group(); g.userData.k = k; var vc = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, flatShading: true });
    if (k === 'ramp') { var s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(3.2, 0.15, 5.2, 1.7); s.lineTo(5.2, 0); s.closePath(); var geo = new T.ExtrudeGeometry(s, { depth: 3.3, bevelEnabled: false, curveSegments: 8 }); geo.rotateY(Math.PI / 2); geo.translate(-1.65, 0, 2.6); g.add(new T.Mesh(geo, L.std('#2b3350', 0.4, 0.4))); for (i = 0; i < 4; i++) { var z = 1.9 - i * 1.15, t = (2.6 - z) / 5.2, y = 0.02 + 1.7 * Math.pow(t, 2.0), a = Math.atan(1.7 * 2 * t / 5.2); [-1, 1].forEach(function (d) { g.add(M(BX(1.1, 0.06, 0.34), SG.y || (SG.y = L.glow('#ffd23d', 1.15)), d * 0.45, y + 0.06, z, a, -d * 0.6, 0)); }); } [-1, 1].forEach(function (d) { g.add(M(BX(0.1, 0.1, 5.4), SG.c || (SG.c = L.glow('#25e6ff', 1.2)), d * 1.66, 0.75, 0, 0.3)); }); }
    else if (k === 'cones') { var pr = []; [-1, 0, 1].forEach(function (x) { pr.push([new T.ConeGeometry(0.34, 1.1, 14), '#ff6a1f', x * 0.95, 0.6, 0], [C(0.2, 0.25, 0.2, 14), '#ffffff', x * 0.95, 0.62, 0], [BX(0.85, 0.1, 0.85), '#d9530f', x * 0.95, 0.05, 0]); }); g.add(new T.Mesh(L.merge(pr), vc)); }
    else if (k === 'wall') { var p2 = [[BX(3.0, 0.75, 0.3), '#ffffff', 0, 1.0, 0], [BX(0.22, 1.1, 0.8), '#39415f', -1.25, 0.5, 0], [BX(0.22, 1.1, 0.8), '#39415f', 1.25, 0.5, 0]]; for (i = 0; i < 5; i++) { var b = BX(0.36, 0.78, 0.33); p2.push([b, '#ff3b4e', -1.2 + i * 0.6, 1.0, 0]); } p2.push([new T.SphereGeometry(0.16, 10, 8), '#ffb52e', -1.25, 1.55, 0], [new T.SphereGeometry(0.16, 10, 8), '#ffb52e', 1.25, 1.55, 0]); g.add(new T.Mesh(L.merge(p2), vc)); }
    else if (k === 'crates') { g.add(new T.Mesh(L.merge([[BX(1.4, 1.4, 1.4), '#c98a4b', -0.75, 0.7, 0, 0, 0.1], [BX(1.3, 1.3, 1.3), '#b87a3d', 0.75, 0.65, 0.1, 0, -0.2], [BX(1.2, 1.2, 1.2), '#dba05f', 0, 2, 0, 0, 0.4], [BX(1.46, 0.18, 1.46), '#8a5a2c', -0.75, 0.7, 0, 0, 0.1], [BX(1.36, 0.18, 1.36), '#8a5a2c', 0.75, 0.65, 0.1, 0, -0.2]]), vc)); }
    else { var cm = new T.MeshStandardMaterial({ color: '#ffc928', roughness: 0.18, metalness: 0.9, emissive: '#a86400', emissiveIntensity: 0.5 }); g.add(M(new T.CylinderGeometry(0.62, 0.62, 0.16, 28).rotateX(Math.PI / 2), cm, 0, 1.3, 0)); g.add(M(new T.TorusGeometry(0.62, 0.08, 10, 28), cm, 0, 1.3, 0)); [-1, 1].forEach(function (d) { g.add(M(BX(0.16, 0.5, 0.04), L.glow('#fff6c8', 1), 0, 1.3, d * 0.09)); }); var f = L.flare('#ffc928', 3, 0.35); f.position.y = 1.3; g.add(f); }
    scene.add(g); stuntPool.push(g); return g; }
  N.stuntThing = function (o) { o.g = stuntMesh(o.k); return o; };
  N.clearStunt = function (list) { list.forEach(function (o) { if (o.g) { o.g.visible = false; o.g = null; } }); };

  function get(sk, n) { var key = sk.id || sk.n; cache[key] = cache[key] || []; while (cache[key].length <= n) { var g = RD3.make(sk); g.visible = false; scene.add(g); cache[key].push(g); } return cache[key][n]; }
  function place(o, x, d, y) { o.position.set(x + ox(d), oy(d) + (y || 0), -d); o.rotation.x = Math.atan2(oy(d + 2) - oy(d - 2), 4); }
  /* game spot (lane units, height, game z) to screen pixels, for score text and sparks */
  N.project = function (x, y, z) { var d = (z - SHIP) * K; v4.set(x * LANE / 2 + ox(d), y * 1.6 + oy(d), -d).project(cam); return [(v4.x + 1) / 2 * CW, (1 - v4.y) / 2 * CH]; };
  N.burst = function (x, y, z, col, n, big) { var d = (z - SHIP) * K; spark.burst(x * LANE / 2 + ox(d), y + oy(d), -d, col, n, big ? 17 : 11, big ? 1.1 : 0.7, 0.9, 13); };
  N.flashSky = function (k) { flash = Math.max(flash, k); };

  /* s: everything the page knows this frame */
  N.render = function (s) {
    var dt = s.dt; clock += dt; RD.c = s.bendC; RD.h = s.bendH; RD.s = s.scroll; U.uS.value = s.scroll; U.uC.value = RD.c; U.uH.value = RD.h;
    scroll(s.scroll * K); var u = sky.material.uniforms; u.t.value = clock; if (W[worldId].rain && !RM && Math.random() < dt / 7) flash = 0.5; flash = Math.max(0, flash - dt * 1.6); u.fl.value = flash;
    // your ride
    var key = s.skin.id; if (carKey !== key) { if (car) car.visible = false; car = get(s.skin, 0); carKey = key; }
    Object.keys(cache).forEach(function (k) { cache[k].forEach(function (g) { g.visible = false; }); }); car.visible = true;
    var px = s.shipX * LANE / 2, h = s.jumpY || 0, hov = car.userData.hover && !RM ? 0.28 + 0.07 * Math.sin(clock * 4) : 0; car.position.set(px, h + hov, 0); var slope = Math.atan2(oy(2) - oy(-2), 4);
    car.rotation.set(slope + (s.jumpV || 0) * 0.035, -s.tilt * 0.26 + (s.spin || 0), -s.tilt * (car.userData.hover ? 0.3 : 0.09), 'YXZ'); car.userData.shade.position.y = 0.04 - h - hov; car.userData.shade.material.opacity = 0.75 / (1 + h * 0.6); RD3.tick(car, clock, dt, s.speed * K, s.boost);
    if (s.boost > 0.5 && !RM) for (var i = 0; i < 2; i++) { var j = car.userData.jets[i % car.userData.jets.length]; spark.add1(px + j[0], h + hov + j[1], j[2] + 0.6, (Math.random() - 0.5) * 2, Math.random() * 1.5, 16 + Math.random() * 8, s.skin.a === 'prism' ? '#ff8cf0' : s.skin.a, 0.55, 0.35, 0); }
    if (!car.userData.hover && !RM && (s.landed || Math.abs(s.tilt) > 0.5)) for (i = 0; i < (s.landed ? 16 : 1); i++) spark.add1(px + (Math.random() < 0.5 ? -0.9 : 0.9), 0.15, 1.6, (Math.random() - 0.5) * 4, 1 + Math.random() * 2, 6, s.landed ? '#ffe2a0' : '#8a8f9f', s.landed ? 0.5 : 0.8, 0.5, 6);
    // rivals
    var used = {}; used[key] = 1; s.rivals.forEach(function (q) { var id = q.sk.n, n = used[id] || 0; used[id] = n + 1; var g = get(q.sk, n), d = (q.z - SHIP) * K; g.visible = d < FAR - 20; place(g, q.x * LANE / 2, d, 0.3); g.rotation.z = -(q.aim - q.x) * 0.2; RD3.tick(g, clock + q.t, dt, 20, 0.25); });
    for (i = 0; i < shotPool.length; i++) { var b = s.shots[i]; shotPool[i].visible = !!b; if (b) { var d = (b.z - SHIP) * K; place(shotPool[i], b.x * LANE / 2, d, 1); } }
    // gates
    for (var l = 0; l < 3; l++) { var g = gates[l]; g.visible = !!s.gate; if (!s.gate) continue; var gd = (s.gate.z - SHIP) * K, on = l === s.lane; place(g, (l - 1) * LANE, gd); var near = Math.max(0, Math.min(1, (118 - gd) / 30)), grow = 1 + Math.max(0, gd - 40) / 150; g.scale.set(near < 1 ? 0.3 + near * 0.7 : 1, 0.3 + near * 0.7, 1); paintPanel(l, s.gate.opts[l].t, on); g.userData.beam.material.opacity = (on ? 0.34 : 0.1) + 0.05 * Math.sin(clock * 7); g.userData.panel.scale.setScalar(Math.min(1.2, grow)); }
    // stunt things
    s.stunt.forEach(function (o) { if (!o.g) return; var d = (o.z - SHIP) * K; o.g.visible = d < FAR - 30 && d > -12; if (o.fly) { o.g.position.x += o.vx * dt; o.g.position.y += o.vy * dt; o.vy -= 24 * dt; o.g.position.z = -d; o.g.rotation.x += dt * 9; o.g.rotation.z += dt * 7; } else { place(o.g, (o.l - 1) * LANE, d); if (o.k === 'coin') { o.g.rotation.y = clock * 3.4; o.g.position.y += 0.15 * Math.sin(clock * 4 + o.z); } } });
    // camera: low and close, leans into curves, widens when you boost, floats up on a jump
    var wide = CW / CH, back = wide < 0.8 ? 13.5 : wide < 1.2 ? 11 : 9.2, up = wide < 0.8 ? 5.6 : 4.3, e = Math.min(1, dt * 5); if (car.userData.tall) { back += 1.6; up += 1.3; }
    camP.x += (px * 0.72 - camP.x) * e; camP.lift += (h * 0.62 - camP.lift) * e; camP.roll += ((RM ? 0 : -s.tilt * 0.045 - RD.c * (rc(RD.s + 4) - rc(RD.s)) * 0.06) - camP.roll) * e; camP.fov += ((RM ? 62 : 62 + s.boost * 15 + (h > 0.3 ? 5 : 0)) - camP.fov) * Math.min(1, dt * 4);
    var cy = Math.max(oy(-back), oy(0) - 1.2), sh = RM ? 0 : (s.shake || 0) * 0.5; cam.position.set(camP.x + ox(-back) + (Math.random() - 0.5) * sh, up + cy + camP.lift + (Math.random() - 0.5) * sh, back); cam.fov = camP.fov + (wide < 0.8 ? 10 : 0);
    cam.up.set(Math.sin(camP.roll), Math.cos(camP.roll), 0); cam.lookAt(camP.x * 0.9 + ox(24) * 0.55, 1.0 + oy(26) * 0.72 + camP.lift * 0.8, -24); cam.setViewOffset(CW, CH, 0, CH * (wide < 0.8 ? 0.13 : 0.085), CW, CH); sky.position.copy(cam.position);
    lines.children.forEach(function (q) { q.position.z += (s.speed * K * 1.5 + 20) * dt; if (q.position.z > 12) q.position.z = -50 - Math.random() * 20; q.material.opacity = RM ? 0 : Math.max(0, s.boost - 0.3) * 0.6; }); if (rain && rain.visible) { rain.position.set(cam.position.x, -(clock * 30 % 8), 0); }
    spark.step(dt); spark.material.uniforms.k.value = CH * pace.ratio * 0.5; r.render(scene, cam); if (s.moving) pace.tick(performance.now());
  };
  /* garage pictures: the real 3D ride, once each */
  var tR = null, tS, tC, done = {};
  N.thumb = function (sk, ctx, w, h) { if (!done[sk.id]) { try { if (!tR) { var c = document.createElement('canvas'); c.width = 400; c.height = 224; tR = L.renderer(c, { alpha: true, preserveDrawingBuffer: true }); tR.setSize(400, 224, false); tS = new T.Scene(); tS.environment = L.env(tR, '#9ecbff', '#ffffff', '#3b4060'); tS.add(new T.HemisphereLight('#ffffff', '#445', 1.4)); var d = new T.DirectionalLight('#fff', 2.4); d.position.set(3, 7, 6); tS.add(d); tC = new T.PerspectiveCamera(24, 400 / 224, 0.1, 60); }
        var g = RD3.make(sk), tall = g.userData.tall; RD3.tick(g, 1, 0, 0, 0.1); tS.add(g); tC.position.set(7.5, tall ? 5 : 4.2, 10.5).multiplyScalar(tall ? 1.12 : 0.9); tC.lookAt(0, tall ? 1.5 : 0.62, 0); tR.render(tS, tC); tS.remove(g); var k = document.createElement('canvas'); k.width = 400; k.height = 224; k.getContext('2d').drawImage(tR.domElement, 0, 0); done[sk.id] = k; } catch (e) { return false; } }
    ctx.clearRect(0, 0, w, h); ctx.drawImage(done[sk.id], 0, 0, w, h); return true; };
})();
