/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  Mr. Allen's Math Class — "My Math Standards and Targets Tracker"
 *  (Dec 11, 2026, Zach: consolidate the I Can Tracker and the Standards w/ Targets Tracker into ONE
 *  document, "carefully organized and streamlined", keep the expandable tabs, link only to the class website.)
 *
 *  What it does — IN PLACE, so every student keeps the same document, link and check boxes:
 *   • Renames each student's "I Can Tracker — Name" to "My Math Standards and Targets Tracker — Name"
 *     and the title inside it. The template is renamed the same way.
 *   • Start Here tab: new title, the 4 "How to use" steps (now mention the links), a "Links on every
 *     target" line in the Key. "My focus right now" and "My progress at a glance" stay.
 *   • Every standard tab: each target's text is rewritten from TrackerData.gs (the reviewed wording +
 *     example) and gets a link row:  ▶ Video 1.1 · Example · Practice →   (Zach, Dec 11, 2026: these names)
 *     — every link on the class website (the Skill Builders video and practice set for that target,
 *     and the target's own practice problem). Unit 9 has no Skill Builders, so its targets get
 *     Notes + Practice.
 *     The check box cell is NOT touched (a student's own check-offs stay). "✔ Checked off" and
 *     "✔ Mr. Allen checked this" marks are kept.
 *   • Then the usual refresh: 1–5 grid, gold score boxes, focus list (same code as updateTrackers).
 *   • If a student still has an old "Standards Tracker — Name", its check-offs are carried over as
 *     "✔ Checked off" and the old document is moved to the Archive folder (never deleted).
 *   • It only READS the teacher tracker. It never changes it.
 *
 *  HOW TO USE  (same script project as StudentFolders / ICanTrackers / MergeTrackers:
 *               Files + → Script → name it RebuildTrackers → paste → Save;
 *               do the same for TrackerData.gs (name it TrackerData);
 *               also paste the updated MergeTrackers.gs over the old one)
 *   1. Run  rebuildTemplate
 *        Rewrites the template document (the one new students are copied from). Open the link in the
 *        Execution log and look it over.
 *   2. (Optional) Run  testRebuiltTracker
 *        Makes ONE test copy in the "2627 Student Standards Data Tracker" folder, filled with one
 *        student's scores. Delete it when done.
 *   3. Run  rebuildTrackers
 *        Rewrites every student's tracker (62 docs). Works a few minutes at a time and continues by
 *        itself. Progress: column I ("New tracker") of the Student Folders tab in the Student Work sheet.
 *   4. From now on, whenever the teacher tracker changes, keep running  updateTrackers  as before.
 *
 *  Uses helpers from StudentFolders, ICanTrackers and MergeTrackers.
 * ═══════════════════════════════════════════════════════════════════════════
 */

var RT = {
  TITLE        : 'My Math Standards and Targets Tracker',
  OLD_TITLES   : ['My I Can Tracker', 'I Can Tracker'],
  PREFIX       : 'My Math Standards and Targets Tracker — ',
  OLD_PREFIX   : 'I Can Tracker — ',
  TEMPLATE_NAME: '2627 My Math Standards and Targets Tracker: Student Template',
  LOG_COL      : 9,                     // column I of the Student Folders tab
  LINK_COLOR   : '#1155CC',
  NAVY         : '#1E2D4F',
  MUTED        : '#5B6475',
  SEP          : '   ·   ',
  KEY_LINE     : 'Links on every target:  ▶ Video · Example · Practice — all on our class website.',
  SITE         : 'https://zacharyallen-netizen.github.io/Mr-Allen-s-Math-Class/'
};

// ───────────────────────────── public ─────────────────────────────

function rebuildTemplate() {
  var doc = DocumentApp.openById(SF.ICAN_DOC_ID);
  var n = rebuildOne_(doc, null, {});
  doc.saveAndClose();
  DriveApp.getFileById(SF.ICAN_DOC_ID).setName(RT.TEMPLATE_NAME);
  var url = 'https://docs.google.com/document/d/' + SF.ICAN_DOC_ID + '/edit';
  Logger.log('Template rewritten (' + n + ' targets): ' + url);
  return url;
}

function testRebuiltTracker() {
  var data = readTracker_();
  var s = data.students.slice().sort(function (a, b) { return Object.keys(b.scores).length - Object.keys(a.scores).length; })[0];
  var f = DriveApp.getFileById(SF.ICAN_DOC_ID).makeCopy('TEST ' + RT.PREFIX + s.name + ' (safe to delete)', DriveApp.getFolderById(SF.TRACKER_FOLDER));
  var doc = DocumentApp.openById(f.getId());
  upgradeICan_(doc);
  var b = doc.getBody();
  b.replaceText('Name: _+', 'Name: ' + s.name); b.replaceText('Period: _+', 'Period: ' + String(s.period || '').replace('Period ', ''));
  fillGrid_(doc, s);
  rebuildOne_(doc, s, {});
  doc.saveAndClose();
  Logger.log('Test copy: ' + f.getUrl());
  return f.getUrl();
}

function rebuildTrackers() {
  var t0 = Date.now(), fn = 'rebuildTrackers';
  clearTriggers_(fn);
  var props = PropertiesService.getScriptProperties(), key = 'sf_done_' + fn;
  var done = JSON.parse(props.getProperty(key) || '{}');
  var data = readTracker_();
  checkSciNot_(data);

  if (!done.__template) { rebuildTemplate(); done.__template = 1; props.setProperty(key, JSON.stringify(done)); }

  var log = logSheet_();
  if (!log.getRange(1, RT.LOG_COL).getValue()) log.getRange(1, RT.LOG_COL).setValue('New tracker').setFontWeight('bold');
  var archiveFolder = childFolder_(childFolder_(DriveApp.getFolderById(SF.TRACKER_FOLDER), SF.ROOT_NAME), MT.ARCHIVE);

  for (var i = 0; i < data.students.length; i++) {
    var s = data.students[i];
    if (done[s.key]) continue;
    if (Date.now() - t0 > SF.MAX_MS) return pause_(props, key, done, fn, 1, 'Paused after ' + (Object.keys(done).length - 1) + ' of ' + data.students.length + ' students; continues in 1 minute.');
    var row = logRow_(log, s);
    try {
      var id = folderIdFromLink_(log.getRange(row, 4).getValue());
      var folder = id ? DriveApp.getFolderById(id) : null;
      var file = folder ? trackerFile_(folder, s.name) : null;
      if (!file) {
        log.getRange(row, RT.LOG_COL).setValue(folder ? 'No tracker in folder' : 'No folder');
      } else {
        var old = firstFile_(folder, 'Standards Tracker — ' + s.name);
        var checks = old ? readChecks_(DocumentApp.openById(old.getId()).getBody()) : {};
        var doc = DocumentApp.openById(file.getId());
        upgradeICan_(doc);
        fillGrid_(doc, s);
        var n = rebuildOne_(doc, s, checks);
        doc.saveAndClose();
        file.setName(RT.PREFIX + s.name);
        var note = n + ' targets rewritten' + (old ? ' · ' + Object.keys(checks).length + ' checks carried over' : '');
        if (old) { old.moveTo(archiveFolder); note += ' · old Standards Tracker archived'; }
        log.getRange(row, RT.LOG_COL).setValue(note + ' · ' + stamp_());
      }
    } catch (e) {
      log.getRange(row, RT.LOG_COL).setValue('Retrying: ' + String(e.message || e).slice(0, 120));
      return pause_(props, key, done, fn, 2, 'Stopped on ' + s.name + ' (' + e.message + '); retrying in 2 minutes.');
    }
    done[s.key] = 1;
    props.setProperty(key, JSON.stringify(done));
  }
  props.deleteProperty(key);
  return 'Rebuilt ' + data.students.length + ' trackers.';
}

// The student's tracker, by its new name or its old one.
function trackerFile_(folder, name) {
  return firstFile_(folder, RT.PREFIX + name) || firstFile_(folder, RT.OLD_PREFIX + name);
}

// ───────────────────────────── one document (safe to run more than once) ─────────────────────────────

// Rewrites the Start Here tab's title + key line and every target on every standard tab, then runs the
// usual score-box / focus / marks refresh (mergeOne_ from MergeTrackers). Returns the number of targets rewritten.
function rebuildOne_(doc, s, checks) {
  var start = doc.getTabs()[0].asDocumentTab().getBody();
  setTitle_(start);
  setKeyLine_(start);
  var n = 0;
  allTabs_(doc).forEach(function (tab) {
    var body = tab.asDocumentTab().getBody(), head = stdHeading_(body);
    if (!head) return;
    n += rewriteTargets_(doc, body, head.std, !s);
  });
  mergeOne_(doc, s, checks || {});       // gold boxes, "How to use", focus list, ✔ marks
  return n;
}

function setTitle_(body) {
  var ps = paragraphs_(body);
  for (var i = 0; i < Math.min(ps.length, 6); i++) {
    var t = ps[i].getText().trim();
    if (t === RT.TITLE) return;
    if (RT.OLD_TITLES.indexOf(t) >= 0) { ps[i].editAsText().setText(RT.TITLE); return; }
  }
}

// One line under "Levels: …" in the Key: what the links on each target are.
function setKeyLine_(body) {
  var ps = paragraphs_(body);
  for (var k = 0; k < ps.length; k++) if (ps[k].getText().indexOf('Links on every target') === 0) { ps[k].editAsText().setText(RT.KEY_LINE); return; }
  for (var i = 0; i < ps.length; i++) {
    if (ps[i].getText().indexOf('Levels:') !== 0) continue;
    var p = body.insertParagraph(body.getChildIndex(ps[i]) + 1, RT.KEY_LINE);
    p.setHeading(DocumentApp.ParagraphHeading.NORMAL);
    p.editAsText().setBold(false).setItalic(false).setFontSize(10).setForegroundColor(RT.MUTED).setLinkUrl(null);
    return;
  }
}

// Target n ↔ code. Numbering used to equal the code suffix; since Dec 11, 2026 a standard can have a target
// inserted in the middle (F.4-10 is Target 5), so marks and ticks are keyed by CODE through TRACKER_DATA.
// With the row's cell: a row this script rewrote names its code in its Practice (was "Try a problem") link; a row that is still the
// old kind (doc not rebuilt yet) is numbered the old way, so the code is just the number.
function codeOf_(std, n, cell) {
  if (cell) return codeInCell_(cell) || std.replace('NC.8.', '') + '-' + n;
  var d = TRACKER_DATA[std], t = d && d.targets[Number(n) - 1];
  return t ? t.code : std.replace('NC.8.', '') + '-' + n;
}

// Every "Target n" row of the standard's level tables: cell 1 is rewritten from TRACKER_DATA; cell 0 (the box) is
// left alone. A target that is new since the doc was made gets a new row (a copy of a template row, so it has the
// same box) at its place. Then the level headings, "Practice all N targets" and the unit tab's "N targets" are fixed.
function rewriteTargets_(doc, body, std, isTemplate) {
  var data = TRACKER_DATA[std];
  if (!data) throw new Error('No tracker data for ' + std);
  var levels = ['Approaching', 'Proficient', 'Mastery'].filter(function (lv) { return data.targets.some(function (t) { return t.level === lv; }); });
  var tables = [];
  for (var i = 0; i < body.getNumChildren(); i++) {
    var el = body.getChild(i);
    if (el.getType() !== DocumentApp.ElementType.TABLE) continue;
    var tb = el.asTable();
    if (tb.getText().indexOf('My score:') === 0 || !/Target \d+/.test(tb.getText())) continue;
    tables.push(tb);
  }
  if (tables.length !== levels.length) throw new Error(std + ': found ' + tables.length + ' target tables, expected ' + levels.length);
  var n = 0;
  levels.forEach(function (lv, li) {
    var table = tables[li], want = data.targets.filter(function (t) { return t.level === lv; });
    var have = [];                                         // codes of the rows now in this table
    for (var r = 0; r < table.getNumRows(); r++) {
      var row = table.getRow(r);
      var m = row.getNumCells() > 1 && row.getCell(1).getText().match(/Target (\d+)/);
      if (!m) continue;
      // a row this script already rewrote carries its code in a link (…targets/page.html#CODE); an older row is numbered the old way
      have.push(codeInCell_(row.getCell(1)) || data.old[Number(m[1]) - 1] || ('?' + m[1]));
    }
    for (var k = 0; k < want.length; k++) {
      if (have[k] === want[k].code) continue;
      if (have.indexOf(want[k].code) >= 0) throw new Error(std + ': target order changed in a way this script cannot follow (' + want[k].code + ')');
      var proto = isTemplate ? table.getRow(0).copy() : templateRow_(std, li);
      table.insertTableRow(k, proto);
      have.splice(k, 0, want[k].code);
    }
    if (have.length !== want.length) throw new Error(std + ' ' + lv + ': ' + have.length + ' rows for ' + want.length + ' targets');
    for (var q = 0; q < want.length; q++) { fillTargetCell_(table.getRow(q).getCell(1), want[q]); n++; }
    // level heading: "Approaching (3)   Targets 1–5"
    var a = want[0].n, b = want[want.length - 1].n, range = 'Targets ' + (a === b ? a : a + '–' + b);
    paragraphs_(body).forEach(function (p) { if (p.getText().indexOf(lv) === 0) p.replaceText('Targets? [0-9][0-9–\\-]*', range); });
  });
  paragraphs_(body).forEach(function (p) { if (p.getText().indexOf('Practice all') >= 0) p.replaceText('Practice all [0-9]+ targets', 'Practice all ' + data.targets.length + ' targets'); });
  fixUnitCount_(doc, std, data.targets.length);
  return n;
}

// "NC.8.F.4 · Model linear relationships   🔹 Supporting · 10 targets" on the unit tab.
function fixUnitCount_(doc, std, count) {
  allTabs_(doc).forEach(function (tab) {
    var body = tab.asDocumentTab().getBody();
    if (stdHeading_(body)) return;                        // a standard tab, not a unit tab
    for (var i = 0; i < body.getNumChildren(); i++) {
      var el = body.getChild(i), ty = el.getType();
      if (ty !== DocumentApp.ElementType.PARAGRAPH && ty !== DocumentApp.ElementType.LIST_ITEM) continue;
      var t = el.getText();
      if (t.indexOf(std) >= 0 && /[0-9]+ targets/.test(t)) el.replaceText('[0-9]+ targets', count + ' targets');
    }
  });
}

// The code written into a rewritten row's targets link (…/targets/page.html#F.4-10; the "Practice →" link, earlier
// "Try a problem →"), or null. Looks at every link in the cell, so the label can change.
function codeInCell_(cell) {
  for (var i = 0; i < cell.getNumChildren(); i++) {
    var el = cell.getChild(i);
    if (el.getType() !== DocumentApp.ElementType.PARAGRAPH) continue;
    var t = el.getText(), tx = el.editAsText(), last = null;
    for (var k = 0; k < t.length; k++) {
      var url = tx.getLinkUrl(k);
      if (!url || url === last) continue;
      last = url;
      var m = url.match(/\/targets\/[\w-]+\.html#([A-Z]+\.\d+-\d+)$/);
      if (m) return m[1];
    }
  }
  return null;
}

// A fresh (unchecked) target row for a student's doc: the first row of the same level table in the template.
function templateRow_(std, li) {
  if (!RT._tpl) RT._tpl = DocumentApp.openById(SF.ICAN_DOC_ID);
  var tabs = allTabs_(RT._tpl);
  for (var i = 0; i < tabs.length; i++) {
    var body = tabs[i].asDocumentTab().getBody(), h = stdHeading_(body);
    if (!h || h.std !== std) continue;
    var k = 0;
    for (var j = 0; j < body.getNumChildren(); j++) {
      var el = body.getChild(j);
      if (el.getType() !== DocumentApp.ElementType.TABLE) continue;
      var tb = el.asTable();
      if (tb.getText().indexOf('My score:') === 0 || !/Target \d+/.test(tb.getText())) continue;
      if (k === li) return tb.getRow(0).copy();
      k++;
    }
  }
  throw new Error('No template row for ' + std + ' level ' + li);
}

function fillTargetCell_(cell, t) {
  // keep the ✔ marks the scripts wrote (teacher / old-tracker check-offs)
  var marks = [];
  for (var k = 0; k < cell.getNumChildren(); k++) {
    var c = cell.getChild(k);
    if (c.getType() !== DocumentApp.ElementType.PARAGRAPH && c.getType() !== DocumentApp.ElementType.LIST_ITEM) continue;
    var txt = c.getText();
    if (/^✔/.test(txt.trim())) marks.push(txt.trim());
  }
  var before = cell.getNumChildren();

  var p1 = cell.appendParagraph('Target ' + t.n + ': ' + t.label);
  plain_(p1).setBold(true).setForegroundColor(RT.NAVY).setFontSize(11);
  p1.setSpacingAfter(1);

  var p2 = cell.appendParagraph(t.ican);
  plain_(p2).setFontSize(11).setForegroundColor('#000000');
  p2.setSpacingAfter(2);

  var p3 = cell.appendParagraph('Example: ' + t.example);
  var t3 = plain_(p3).setFontSize(10).setForegroundColor(RT.MUTED);
  t3.setItalic(0, 7, true);
  p3.setSpacingAfter(3);

  var links = [];
  // Zach, Dec 11, 2026: Video · Example · Practice (Unit 9 has no Skill Builders: Notes · Practice). Example = the lesson's Walk through.
  if (t.video) links.push(['▶ Video ' + t.lessonNum, t.video], ['Example', t.walk]);   // t.walk = the lesson's Walk through; t.example = the example SENTENCE
  else links.push([t.notesName || 'Notes', t.notes]);
  links.push(['Practice →', t['try']]);
  links.forEach(function (l) { if (String(l[1]).indexOf(RT.SITE) !== 0) throw new Error('Link not on the class website: ' + l[1]); });
  var text = links.map(function (l) { return l[0]; }).join(RT.SEP);
  var p4 = cell.appendParagraph(text);
  var tx = plain_(p4).setFontSize(10).setBold(true).setForegroundColor(RT.LINK_COLOR);
  var pos = 0;
  links.forEach(function (l, j) {
    tx.setLinkUrl(pos, pos + l[0].length - 1, l[1]);
    pos += l[0].length;
    if (j < links.length - 1) { tx.setForegroundColor(pos, pos + RT.SEP.length - 1, '#B8C0CF').setBold(pos, pos + RT.SEP.length - 1, false); pos += RT.SEP.length; }
  });
  p4.setSpacingAfter(0);

  marks.forEach(function (m) {
    var pm = cell.appendParagraph(m);
    plain_(pm).setBold(true).setFontSize(9).setForegroundColor(MT.MARK_COLOR);
  });

  while (cell.getNumChildren() > 0 && before > 0) { cell.removeChild(cell.getChild(0)); before--; }
}

// A paragraph's text with every inherited style cleared (no link, not bold/italic/underline).
function plain_(p) {
  p.setHeading(DocumentApp.ParagraphHeading.NORMAL).setAlignment(DocumentApp.HorizontalAlignment.LEFT).setSpacingBefore(0);
  var tx = p.editAsText();
  tx.setLinkUrl(null).setBold(false).setItalic(false).setUnderline(false).setStrikethrough(false);
  return tx;
}
