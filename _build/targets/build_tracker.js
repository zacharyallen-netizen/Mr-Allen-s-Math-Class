// My Math Standards and Targets Tracker (Dec 11, 2026, Zach: consolidate the I Can Tracker and the Standards w/ Targets
// Tracker into ONE student document; keep the I Can Tracker design (Start Here tab, a tab per unit with a child tab per
// standard, gold score box, Approaching / Proficient / Mastery targets); every link goes to the class website only.
//
//   node _build/targets/build_tracker.js sample  → _build/targets/out/Tracker_Sample_NS1.docx  (Start Here + Unit 1 + NC.8.NS.1)
//   node _build/targets/build_tracker.js full    → _build/targets/out/Tracker_Template_Preview.docx (every tab, in order)
//   node _build/targets/build_tracker.js data    → _build/targets/out/tracker_data.json (what the Apps Script writes into the tabs)
//
// Data: data/targets.json (218 targets), data/labels_*.json (short labels + examples), data/links.json (links.py),
// data/edits.json (approved wording edits, Dec 11, 2026; applied by apply_edits.py, which also added target F.4-10).
const fs = require('fs'), path = require('path');
const D = require('docx');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle,
  AlignmentType, HeadingLevel, VerticalAlign, TableLayoutType, ExternalHyperlink, PageBreak } = D;

const HERE = __dirname, DATA = path.join(HERE, 'data'), OUT = path.join(HERE, 'out');
const SITE = 'https://zacharyallen-netizen.github.io/Mr-Allen-s-Math-Class/';
const J = f => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
const targets = J('targets.json'), links = J('links.json');
const LAB = Object.assign({}, J('labels_nse.json'), J('labels_fsp.json'), J('labels_geo.json'));
// data/edits.json is applied INTO targets.json / labels_*.json by apply_edits.py; here we only check it was.
const EDITS = fs.existsSync(path.join(DATA, 'edits.json')) ? J('edits.json') : {};
targets.forEach(t => { const e = EDITS[t.code]; if (e && e.ican && t.ican !== e.ican) throw new Error('edits.json not applied: run python3 _build/targets/apply_edits.py (' + t.code + ')'); });

const UNITS = [
  ['Unit 1: Real Numbers', ['NC.8.NS.1', 'NC.8.EE.2', 'NC.8.NS.2']],
  ['Unit 2: Exponents & Scientific Notation', ['NC.8.EE.1', 'NC.8.EE.3', 'NC.8.EE.4']],
  ['Unit 3: Equations & Inequalities', ['NC.8.EE.7']],
  ['Unit 4: Angles & Triangles', ['NC.8.G.5']],
  ['Unit 5: The Pythagorean Theorem', ['NC.8.G.6', 'NC.8.G.7', 'NC.8.G.8']],
  ['Unit 6: Functions, Slope & Systems', ['NC.8.F.1', 'NC.8.F.3', 'NC.8.F.4', 'NC.8.F.2', 'NC.8.F.5', 'NC.8.EE.8']],
  ['Unit 7: Data Analysis', ['NC.8.SP.1', 'NC.8.SP.2', 'NC.8.SP.3', 'NC.8.SP.4']],
  ['Unit 8: Transformations', ['NC.8.G.3', 'NC.8.G.2', 'NC.8.G.4']],
  ['Unit 9: Volume', ['NC.8.G.9']],
];
const SLUG = { NS: 'number-system-equations', EE: 'number-system-equations', F: 'functions', G: 'geometry', SP: 'statistics-probability' };
const meta = {}, byStd = {};
targets.forEach(t => { meta[t.standard] = meta[t.standard] || { type: t.type, title: t.title, unit: t.unit }; (byStd[t.standard] = byStd[t.standard] || []).push(t); });
const LEVELS = ['Approaching', 'Proficient', 'Mastery'], LVN = { Approaching: 3, Proficient: 4, Mastery: 5 };
const LVC = { Approaching: '8A6100', Proficient: '1D4ED8', Mastery: '15803D' };

// every link must be on the class website (Zach, Dec 11, 2026: "ONLY come from my website")
function site(u) { if (!u || u.indexOf(SITE) !== 0) throw new Error('not a class-website link: ' + u); return u; }

const NAVY = '1E2D4F', GOLD = 'FFC107', GOLD_BG = 'FFF1C2', BLUE_BG = 'DCE8F8', MUTED = '5B6475', LINE = 'B8C0CF', PANEL = 'F7F7F4';
const FONT = 'Arial';
const run = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 22, bold: o.bold, color: o.color, italics: o.italics });
const para = (children, o = {}) => new Paragraph({ children, spacing: { before: o.before || 0, after: o.after == null ? 80 : o.after },
  alignment: o.align, heading: o.heading, pageBreakBefore: o.pageBreak, keepNext: o.keepNext,
  shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined });
const link = (text, url, o = {}) => new ExternalHyperlink({ link: site(url), children: [new TextRun({ text, font: FONT, size: o.size || 20, bold: true, color: o.color || '1155CC', underline: {} })] });
const bord = () => ({ style: BorderStyle.SINGLE, size: 6, color: LINE });
const borders = { top: bord(), bottom: bord(), left: bord(), right: bord() };
const cell = (children, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders, verticalAlign: o.va || VerticalAlign.TOP,
  margins: { top: 80, bottom: 80, left: 120, right: 120 }, shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, children });
const W = 9720; // 6.75 in

/* ─────────────── Start Here tab ─────────────── */
function startHere() {
  const k = [];
  k.push(para([run('My Math Standards and Targets Tracker', { size: 40, bold: true, color: NAVY })], { after: 40 }));
  k.push(para([run('8th Grade Math  ·  Mr. Allen  ·  2026–27', { size: 22, color: MUTED })], { after: 160 }));
  k.push(para([run('Name: ______________________________     Period: ________', { size: 24 })], { after: 200 }));
  k.push(para([run('How to use this tracker', { size: 28, bold: true, color: NAVY })], { after: 60 }));
  [['Pick a standard.', ' Tap it in "My focus right now" or in the table below. You can also click ☰ at the top left and choose it from the menu.'],
   ['Read the gold box.', ' It shows your score and which targets to work on next.'],
   ['Work on those targets.', ' Each target has a short video and a worked example. Then tap "Practice" to check yourself.'],
   ['Check it off.', ' When you can do a target on your own, click its box. Tap "← Back to Start Here" to pick another standard.']]
    .forEach((s, i) => k.push(para([run(`${i + 1}.  `, { bold: true, color: NAVY }), run(s[0], { bold: true }), run(s[1])], { after: 50 })));
  k.push(para([run('Key', { size: 28, bold: true, color: NAVY })], { before: 160, after: 60 }));
  k.push(para([run('⭐ Priority standard (gold)      🔹 Supporting standard (blue)', { bold: true })], { after: 40 }));
  k.push(para([run('Levels:  1 Beginning → 2 Developing → 3 Approaching → 4 Proficient → 5 Mastery', { bold: true })], { after: 40 }));
  k.push(para([run('Links on every target:  ▶ Video · Example · Practice — all on our class website.', { color: MUTED, size: 20 })], { after: 160 }));
  k.push(para([run('My focus right now', { size: 28, bold: true, color: NAVY })], { after: 60 }));
  k.push(para([run('When Mr. Allen scores a standard below 4, it shows up here so you know where to focus.', { color: MUTED })], { after: 60 }));
  k.push(para([run('(Your focus list goes here.)', { italics: true, color: MUTED })], { after: 160 }));
  k.push(para([run('My progress at a glance', { size: 28, bold: true, color: NAVY })], { after: 60 }));
  k.push(para([run('Tap a standard to open it. When you finish every target in a level, check that level’s box.  Mr. Allen writes your score (1–5) in the matching column.', { color: MUTED })], { after: 80 }));
  const cols = [1380, 2940, 1080, 1080, 1080, 1080, 1080];
  const hdr = new TableRow({ tableHeader: true, children: ['Standard', 'Topic', 'Beginning (1)', 'Developing (2)', 'Approaching (3)', 'Proficient (4)', 'Mastery (5)']
    .map((h, i) => cell([para([run(h, { bold: true, size: 18, color: NAVY })], { after: 0, align: i > 1 ? AlignmentType.CENTER : undefined })], cols[i], { fill: 'EEF1F6' })) });
  const rows = [hdr];
  UNITS.forEach(([uname, stds]) => {
    rows.push(new TableRow({ children: [cell([para([run(uname, { bold: true, size: 20, color: NAVY })], { after: 0 })], cols[0] + cols[1], { fill: PANEL }), ...cols.slice(2).map(w => cell([para([run('')], { after: 0 })], w, { fill: PANEL }))].slice(0, 6) }));
    stds.forEach(std => rows.push(new TableRow({ children: [
      cell([para([link(std, `${SITE}grade8/targets/${SLUG[std.split('.')[2]]}.html#${std}`, { color: NAVY })], { after: 0 })], cols[0]),
      cell([para([run(meta[std].title, { size: 20 })], { after: 0 })], cols[1]),
      ...cols.slice(2).map(w => cell([para([run('')], { after: 0 })], w))] })));
  });
  // the unit row spans: build it as a 6-cell row (first cell = standard + topic merged)
  const fixed = rows.map(r => r);
  k.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cols, layout: TableLayoutType.FIXED, rows: fixed.map(r => r) }));
  k.push(para([link('All practice problems online →', `${SITE}grade8/targets/index.html`)], { before: 120 }));
  return k;
}

/* ─────────────── Unit tab ─────────────── */
function unitTab(uname, stds) {
  const k = [para([run(uname, { size: 34, bold: true, color: NAVY })], { pageBreak: true, after: 80 }),
    para([run('Tap a standard to open it:')], { after: 60 })];
  stds.forEach(std => k.push(para([run('•  '), run(`${std} · ${meta[std].title}`, { bold: true, color: NAVY }),
    run(`   ${meta[std].type === 'Priority' ? '⭐ Priority' : '🔹 Supporting'} · ${byStd[std].length} targets`, { color: MUTED, size: 20 })], { after: 40 })));
  k.push(para([run('Tip: you can also click ☰ at the top left to open the menu, then click the arrow ▸ next to this unit.', { italics: true, color: MUTED, size: 20 })], { before: 80 }));
  k.push(para([run('← Back to Start Here', { bold: true, color: NAVY })], { before: 120 }));
  return k;
}

/* ─────────────── Standard tab ─────────────── */
function targetRow(t, i) {
  const L = LAB[t.code], K = links[t.code]; if (!L || !K) throw new Error('missing label/links ' + t.code);
  const parts = [];
  // Zach, Dec 11, 2026: fewer links per target: Video · Example · Practice (Unit 9 has no Skill Builders: Notes · Practice).
  // Example = the lesson opened at its Walk through; Practice = the target's own problem on the I Can Targets page.
  if (K.video) parts.push(link('▶ Video ' + K.lesson_num, K.video), link('Example', K.example));
  else parts.push(link(/notes/i.test(K.notes_name) ? 'Notes' : 'Unit page', K.notes));
  parts.push(link('Practice →', K.try));
  const linkRun = []; parts.forEach((p, j) => { if (j) linkRun.push(run('   ·   ', { color: LINE, size: 20 })); linkRun.push(p); });
  return new TableRow({ cantSplit: true, children: [
    cell([para([run('☐', { size: 34, color: NAVY })], { after: 0, align: AlignmentType.CENTER })], 620, { va: VerticalAlign.CENTER }),
    cell([
      para([run(`Target ${i + 1}: ${L.label}`, { bold: true, color: NAVY })], { after: 30 }),
      para([run(t.ican)], { after: 40 }),
      para([run('Example: ', { size: 20, color: MUTED, italics: true }), run(L.example, { size: 20, color: MUTED })], { after: 60 }),
      para(linkRun, { after: 0 }),
    ], W - 620),
  ] });
}
function standardTab(std, uname) {
  const m = meta[std], ts = byStd[std], pri = m.type === 'Priority';
  const k = [];
  k.push(para([run(`${std} · ${m.title}`, { size: 32, bold: true, color: NAVY })], { pageBreak: true, fill: pri ? GOLD_BG : BLUE_BG, after: 40, keepNext: true }));
  k.push(para([run(uname + '   ·   ', { color: MUTED }), run(pri ? '⭐ Priority standard' : '🔹 Supporting standard', { bold: true, color: pri ? '8A6100' : '1D4ED8' })], { after: 60 }));
  k.push(para([link(`Practice all ${ts.length} targets online →`, `${SITE}grade8/targets/${SLUG[std.split('.')[2]]}.html#${std}`), run('      ← Back to Start Here', { color: NAVY, bold: true, size: 20 })], { after: 120 }));
  // gold score box
  const first = ts.filter(t => t.level === 'Approaching');
  k.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [W], layout: TableLayoutType.FIXED, rows: [new TableRow({ children: [
    cell([para([run('My score: not scored yet', { bold: true, color: NAVY }), run(`   Next step: start with the Approaching targets (Targets 1–${first.length}).`)], { after: 0 })], W, { fill: GOLD_BG })] })] }));
  k.push(para([run('')], { after: 60 }));
  let n = 0;
  LEVELS.forEach(lv => {
    const rows = ts.filter(t => t.level === lv); if (!rows.length) return;
    const a = n + 1, b = n + rows.length;
    k.push(para([run(`${lv} (${LVN[lv]})`, { size: 26, bold: true, color: LVC[lv] }), run(`   Targets ${a === b ? a : a + '–' + b}`, { size: 20, color: MUTED })], { before: 140, after: 60, keepNext: true }));
    k.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [620, W - 620], layout: TableLayoutType.FIXED, rows: rows.map((t, j) => targetRow(t, n + j)) }));
    n += rows.length;
  });
  k.push(para([run('← Back to Start Here', { bold: true, color: NAVY })], { before: 160 }));
  return k;
}

/* ─────────────── build ─────────────── */
function doc(kids) {
  return new Document({ styles: { default: { document: { run: { font: FONT, size: 22 } } } },
    sections: [{ properties: { page: { margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 } } }, children: kids }] });
}
const mode = process.argv[2] || 'sample';
fs.mkdirSync(OUT, { recursive: true });
if (mode === 'sample') {
  const kids = [...startHere(), ...unitTab(UNITS[0][0], UNITS[0][1]), ...standardTab('NC.8.NS.1', UNITS[0][0])];
  Packer.toBuffer(doc(kids)).then(b => { fs.writeFileSync(path.join(OUT, 'Tracker_Sample_NS1.docx'), b); console.log('sample written'); });
} else if (mode === 'full') {
  const kids = [...startHere()];
  UNITS.forEach(([u, stds]) => { kids.push(...unitTab(u, stds)); stds.forEach(s => kids.push(...standardTab(s, u))); });
  Packer.toBuffer(doc(kids)).then(b => { fs.writeFileSync(path.join(OUT, 'Tracker_Template_Preview.docx'), b); console.log('full preview written'); });
} else if (mode === 'data') {
  // what the Apps Script writes: one record per target, plus the unit / standard structure
  const suffix = c => Number(c.split('-')[1]);
  const out = { site: SITE, units: UNITS.map(([name, stds]) => ({ name, standards: stds.map(std => ({ std, title: meta[std].title, type: meta[std].type,
    old: byStd[std].map(t => t.code).sort((a, b) => suffix(a) - suffix(b)),   // the order (= Target numbers) in the docs before Dec 11, 2026
    url: `${SITE}grade8/targets/${SLUG[std.split('.')[2]]}.html#${std}`,
    targets: byStd[std].map((t, i) => { const K = links[t.code], L = LAB[t.code];
      ['video', 'lesson', 'practice', 'notes', 'try'].forEach(f => { if (K[f]) site(K[f]); });
      return { n: i + 1, code: t.code, level: t.level, label: L.label, ican: t.ican, example: L.example,
        video: K.video || '', lesson: K.lesson || '', example: K.example || '', lessonNum: K.lesson_num || '', practice: K.practice || '', notes: K.notes, notesName: /notes/i.test(K.notes_name) ? 'Notes' : 'Unit page', try: K.try }; }) })) })) };
  fs.writeFileSync(path.join(OUT, 'tracker_data.json'), JSON.stringify(out));
  console.log('data written:', out.units.reduce((a, u) => a + u.standards.reduce((b, s) => b + s.targets.length, 0), 0), 'targets');
}
