# Mr. Allen's review rules (the checklist every review and every automatic check uses)

Collected from Zach's own words. Every fix he asks for adds a rule here, so it cannot come back.
A page FAILS if any rule fails anywhere on it (screen, key view `?key=1`, or printed PDF).

## A. Worked steps (equations and inequalities)
A1. Each step is a new line, written horizontally, one move per line.
A2. Lines line up on the = (or <, >, ≤, ≥) sign.
A3. A move done to both sides (add/subtract) is written UNDER THE MATCHING LIKE TERM on BOTH sides
    (x-term under x-term, number under number). Never tacked on at the end of a side.
A4. Terms that cancel are shown cancelling (crossed out, with the move under them).
A5. Dividing/multiplying both sides is shown on both sides (fraction bar under each side, or the reciprocal in front).
A6. Inequality: when multiplying/dividing by a negative, the sign flip is shown and said.
A7. Every line is mathematically equivalent to the one before (exact check), and the final answer is right.
A8. Labels name the move in plain words ("Subtract 3x"), at a 5th-grade reading level.

## B. Answers and choices
B1. Every answer is a number box or a multiple-choice tap (no typed words/sentences/expressions as the ANSWER).
B2. A choice with more than one value says WHAT EACH VALUE IS (e.g. "x = 25; 4x° = 100°, (2x + 30)° = 80°"),
    using the names printed in the problem. No unlabeled "12 and 2" or "6, 8 and 13".
B3. Exactly one choice is right (unless "select all"), and it is marked right by the page.
B4. Every wrong choice is a common mistake, and picking it shows a note that NAMES that mistake.
B5. Every problem has a Hint button, and the answer is checked right away.
B6. Choices are readable: not cut off, not overlapping, no raw code/HTML, no "undefined"/"NaN".

## C. Help when a student is stuck (no loops)
C1. A wrong answer gets feedback that names the specific mistake (not just "try again").
C2. Repeating the SAME wrong answer/move must not get the same message forever: by the 2nd miss the student
    is shown the correct next move; by the 3rd, a way forward ("Show me this step"), recorded for the teacher.
C3. The step-by-step tool never shows the final answer before the student finishes, but it never leaves a student stuck.
C4. When "Show me this step" is used, the teacher's sheet says "(used step help)" for that question.
C5. The first two wrong-answer notes name the mistake but do not give the answer (3 tries; the answer may show after the 3rd miss, Nov 13, 2026).
C6. This holds at every stage of the step tool: "Write an equation" (template after the 2nd miss, "Show me the equation" after
    the 3rd), squares and roots, π, and solve-for-y. A true move that goes the wrong way is not praised.

## D. Layout and flow
D1. One problem on the screen at a time (practice, pre-tests, notes practice, homework), with Back/Next.
D2. Nothing overlaps, nothing is cut off, no sideways scrolling on a 1366-wide laptop or a 375-wide phone.
D3. Figures match the numbers (angles drawn to scale, acute looks acute).
D4. No page errors in the browser console.
D5. No emoji in headings (site look).
D6. The step-by-step tool never jumps or centers the page (Nov 13, 2026): it scrolls only as far as needed to show the next
    thing to use, keeping the line just worked on in view (`calmScroll()` in step-work.js; no plain `.focus()` that scrolls).

## E. Math content
E1. Every answer, key and explanation is mathematically correct.
E2. Repeating decimals → fractions use the 9's rule only.
E3. Exponent answers use positive exponents.
E4. NC standard codes are real (no NC.8.G.1).
E5. Printed PDFs and answer keys match the interactive page (same problems, same answers).

## F. Sending work
F1. "Send my work" / homework Send still sends name, answers and right/wrong to the Sheet.
F2. Student names never appear in the repo.

## G. Names and layout decisions (Nov 13, 2026)
G1. Homework is called **"Targeted Practice"** everywhere students see it ("Targeted Practice 3.1 — One- and Two-Step Equations").
    The numbers match the printed sheets. Data sent to the Sheet still says kind "homework" (Sheet tabs unchanged).
G2. Unit pages have NO big gold "Start here / Keep going / Next" button and no fold. (Nov 13, 2026: the "Start here" strip was replaced too, see G9.)
G3. Units 3 and 4 keep their own pages. The combined Units 3–4 page holds ONLY the Units 3–4 Pre-Test and the Units 3–4 Tutorial.
G4. Every page with the top bar has the ♪ Music button (top right); it opens the small pop-out player (drift.html?mini=1).
G5. One problem on the screen (Nov 13, 2026): no "Show all problems" switch for students (one-at-a-time.js ignores a saved "all";
    ?all=1 is for teachers/tests) and no "See the whole page" on Targeted Practice.
G6. A finished step-by-step puts the answer in the answer box AND checks it (matching tap choice is tapped). No
    "Put this answer in the answer box" button, no scrolling to the top.
G7. Step-by-step screens stay short (Nov 13, 2026): only the last two lines of work show ("Show all my steps" opens the
    rest), no "Colors" key, no "I read this as" line, wrong-line feedback = one sentence + "Tell me more", and the
    problem's own answer box is hidden while the step-by-step work is open.

## H. Tries and saved work (Nov 13, 2026)
H1. Students get 3 tries before an answer (or Show answer) appears: practice, pre-tests, notes, EOG sets, targets.
H2. Student work is saved: save-work.js (loaded by score-send.js and Targeted Practice) keeps every answer action on the
    Chromebook and in the Student Work Sheet ("Saved Work" tab; StudentWork.gs kind 'save' / 'load') and plays it back
    when the page is opened again on any Chromebook with the same name.
G8. After a right line, the praise comes FIRST, above "What will you do next?" (Nov 13, 2026). When the work is solved,
    the Solved box and "Correct! Your answer … is checked" are on screen without scrolling up.
G9. The top of each unit page shows "What you will learn": learning targets (the notes' "I can" list) + standards with a short
    meaning (_build/unit_start_here.py). The notes hide their own "I can" box on screen (it still prints). No "Start here" strip.
G10. The side menu (side-nav.js) is the site menu on every page (?nav=top on one browser brings back the top bar for checking).
G11. Unit 5: the 5.1–5.4 practice page is listed as "Targeted Practice Problems 5.x — topic" after each Targeted Practice 5.x and
     opens on that topic (page.html#s0p1 …). Unit 6: the interactive practice and review pages sit inside Targeted Practice in order.

## I. Arcade games (Nov 13, 2026)
I1. Equation Master: the equation work is on the LEFT and the fight on the RIGHT (side by side; phones: fight on top, small).
    The fight is cartoon gory (goo splats, flying teeth, K.O. puddle); it never changes questions, feedback or scores.
    It looks like a classic 2-D arcade fighting game (health bars, ROUND n / FIGHT!, combo counter, K.O., PERFECT!), but
    nothing is copied from a real game: no names, characters, logos or catchphrases.
I2. Zero Pair Run is called "Tiles for Miles" everywhere students see it (file name unchanged).
I3. Squeaky Cheeks: the other guests are fancy and polite (monocles, top hats, pearls; "I say!", *titters*); only the player is gassy.
I4. Neon Integer Assault (rebuilt Nov 16, 2026, Zach: "a mashup of Space Invaders and Centipede"): the ship at the bottom
    shoots invaders (they march and step down, drop bombs) and a number centipede that winds through mushrooms. Every
    target carries a number; a right answer looks like every other target (no green glow, no tell). A wrong hit does not
    destroy the target and it fires back. Every open answer is always on a shootable target. Original art only
    (no sprites or names copied). The game sizes itself to the space beside the side menu.
    Nov 16: few ships (1–2 rows, 4–6 columns); they never come below the zig-zag line (45% down) and zig-zag there.
    The Ammo dump power (OBLITERATE) never counts a wrong hit. The boss is original (no Death Star or other film designs).
I6. Integer Knockout trash talk is playful and about the student's MATH only (signs, facts, speed, zero), never about who they are
    (looks, family, intelligence as a person). Boxers are original and battle-worn; nothing from Punch-Out!!.
I7. Arcade High Scores: only entries with a full first and last name count, and the public page shows
    initials only since Dec 22, 2026 (never names, periods or anything else from the sheet).
I5. Equation Master monsters are evil looking and attack every few seconds; Space (or the Block button) blocks. Space never
    presses an answer button. Unblocked attacks and wrong steps hurt the hero (knocked down at 0, gets back up); the beast
    roars, grunts and wails; death = slow motion, cut in two, goo, eyeballs; 6 weapons unlock by beasts defeated (saved per
    device); original dramatic music with Music: on/off. None of this changes questions, feedback, score or what is sent.
I8. Root Rocket uses only numbers where the class 4-step estimate rounds to the true tenth, so a student who uses the
    method always gets a Perfect landing. Every wrong pair and every crash names the mistake; 3 tries per landing.
I9. Laser Vault tells its story: a mission briefing (agent, reach the Core), an agent on the map, doors drawn as red laser
    fences that power down when solved, an objectives list, and a guided first fence. Puzzles and scoring are unchanged.

I10. Equation Master can't be won by mashing buttons (Nov 18, 2026): a wrong move is crossed out with a note that names the
    mistake and the student must pick again (after 2 misses the right move glows, but they still tap it); the buttons unlock
    only after a short read (2 s, 1.2 s after a miss); points only for first-try moves; under 70% first-try the level replays;
    under 50% is sent with score 0 (off the High Scores). Champion + Inequalities levels come from _build/equation_master_levels.py
    (every line checked with exact fractions). Monster trash talk is cartoon and math-flavored, never about a real student.
I11. Nitro Numbers (Nov 18, 2026): the Integer Expressway track (and the Grand Prix mix) asks + − × ÷ with −20 to 20, never
    0 as a number in the problem, and ÷ always comes out even (no remainder). Wrong gates are sign mistakes with a note. Rival
    cars and the blaster only ADD points: ammo comes from right answers, and rivals never change right/wrong, stars or accuracy.
    The road bends and rolls, but it is always straight under the ship; reduced motion = a straight road.
    Rides (Dec 23, 2026): three garages (Hover Cars, Muscle & Sports Cars, Trucks & Monster Trucks), each with one ride open at 0
    stars. Rides are looks only: never speed, points or questions. Original designs in a classic style; no real makes or badges.
## J. Skill Builders
J1. Every Skill Builders lesson has a video (sbvideo.js): built from the lesson itself, original host (Digit), computer voice
    with math read in words, original music, captions always on, and a Your turn question with think time before the answer.
J2. Winter Break Review pages: every section opens with a Quick review (rule, example, On the EOG, In Math 1); only class-level data
    (no student names) appears on the site; the Version 2 page is labeled only "Version 2".
J3. Top Students ticker + High Scores (Nov 17, 2026): a name shows only if it matches the Roster tab (Student or "Also typed as"),
    as initials from the roster spelling (no roster: full names minus a rude-word list); the "Hide from ticker" tab removes a
    student; minutes count only active work (capped per play/page); it shows only on the 8th grade hub pages, never on tests, practice or games.
J4. Site videos (site-video.js, Nov 17, 2026): the website tour (home page) and the student folder / I Can Tracker video
    (Grading & Standards #trackers) are on-page videos with Digit, voice, music and captions always on; screenshots come only from
    the site itself or the blank tracker samples (never real student folders, names or scores).
J5. Vocab Flashcards & Blitz (grade8/vocab-flashcards.html, built by _build/vocab_game.py from vocabulary.html, Nov 18, 2026):
    every glossary word is a card; the Blitz never shows the word inside its own definition (mask); a wrong tap names the word
    that was tapped and what it means; points only on the first try. Winter Break pages have a Print it bar at the TOP.
J6. Skill Builders videos are warm and unhurried (Nov 18, 2026): soft, slower voice (rate about 0.86, pauses between
    sentences), calm music, and the "Your turn" question WAITS for the student ("Show me the answer"); no countdown. Video
    words stay at a 3rd–5th grade level (short sentences, about 15 words or fewer; easier wording lives in VTXT in sbvideo.js),
    and a sentence already said in a video is not said again. Every Skill Builder page has the basic calculator (sbcalc.js).
J7. Winter Break Review notation + pictures (Nov 23, 2026, Zach: "buttons for notation issues such as exponents, radicals ...
    make sure that all geometry problems have visuals"): every typed-answer section has a Tap-to-type key row under each box
    (grade8/math-keys.js, keys per section in make.py: − / xⁿ, minimal), the step-by-step workspace keeps its keys on screen on
    every device (window.SW_KEYS = 'always'), the exponent "Find the value" problems have a workspace that fills the box with the
    VALUE, and every angle problem has a to-scale picture (_build/winter_review/figs.py; no right-angle mark or measure on an
    unknown). The paper copies drop the key rows.
J8. (Jan 1, 2027, Zach: a fun, interactive back-to-school review, one problem at a time, 25 minutes or less, with a "how was your break" questionnaire
  and another review for students who finished the Winter Break Review). `welcome-back-review.html` shows one screen at a time; every question has a hint
  and a note on every wrong choice; the 7 stops cover the 7 Winter Break skills. The break questions are taps only, can be skipped, are never graded, tell the
  student that Mr. Allen sees them, and are sent in their own row. The last screen links both Winter Break pages and the bonus. Angle pictures are to scale.
  Check: `check_rules.js` J8; play-through: `_build/welcome_back/test.js`.

## L. Ownership
L1. Copyright notice (Dec 9, 2026, Zach: "copyright my entire website"): every page ends with "© 2026 Zach Allen · Mr. Allen's Math
    Class. All rights reserved. · Terms of Use" (`copyright.js`, loaded by site-bar.js and brand.js; hub pages show it inside their
    own .site-footer; full-screen games get a small pinned line; never on ?paper=1 / ?key=1 / ?mini=1 or in print, so PDFs are
    unchanged). `terms.html` says who owns the site and what needs permission. The year grows by itself (2026–20xx).
    Dec 15, 2026 (Zach: "Privacy is ok"): the line also links `privacy.html` (what stays on the device, what Send sends, initials
    on the boards, never collected, Desmos); keep it true when a page starts sending or showing something new.
    Every 3 different videos watched to the end = 5 minutes of Arcade time (arcade-pass.js, honor system, never locks).
L2. Less to wade through (Dec 11, 2026, Zach: "Students and parents get overwhelmed easily and are prone to giving up"):
    (a) on every unit page the extra links (anchor chart, Skill Builders lessons + practice, vocab flashcards, glossary) come
    at the END, after the Pre-Tests, as "More for Unit N" (_build/unit_extras.py), and a link already on the page (the games
    are in Games & Extras) is NOT repeated there; the "In this unit" jump row stays right under "What you will learn".
    (b) Side menu, Learn: Materials Index is the LAST link, after Math in Financial Literacy (same on the 8th Grade home).
    (c) EOG Prep (grade8/8th_grade_eog_hub.html) is MATH ONLY: the English and Science tabs, panes and flashcard decks were
    removed (they are in git history). Math in Science / Math in Financial Literacy live under Learn and were not touched.
    (d) The group "Take a Break" is now "Arcade, Music & Reset Room" (side menu title, rail label Arcade, 8th and 7th grade home doors).
    (e) The top left of the side rail is a HOME link (house icon, "Home" → the main home page index.html), then a "Menu" button
        that opens the drawer; the drawer title is a Home link too (phones). The old "MA MENU" button (which only opened the
        menu) is gone.

## K. Finding things (Nov 18, 2026 site rebuild)
K1. Students can find everything: the 8th Grade home starts with "Start here today" (This unit from site-config.js, Get help
    with a skill, Take a break) and "What's new", then the same FOUR groups as the side menu (Learn · Practice & Review ·
    My Progress · Arcade, Music & Reset Room [named "Take a Break" until Dec 11, 2026]); the side menu has a Search box
    (search-index.js); every unit page has a "More for Unit N" section (anchor chart, Skill Builders, vocab; see L2); PDFs and answer keys sit in a Print it bar right under the
    page title (never folded away at the bottom); new cards carry data-new and get a NEW badge for 14 days. No old card or
    page link is removed from the home page.
K2. Ask Digit (_build/student_work/Digit.gs, Nov 18, 2026): a student sees ONLY their own work. The student comes from the
    signed-in school account (Session.getActiveUser) matched to the Student Folders email or the Roster; a name in the
    address (&student=) works only for the script owner (teacher preview). Every sheet value on the page is escaped; the
    page writes nothing. The website button stays hidden until site-config.js digitUrl is a script.google.com address.
K3. Doors and unit paths (Nov 19, 2026; Zach approved the plan "four big doors ... a picture or icon for each door and section",
    "keep things in sequence but allow students to move through different parts", plain meanings in parentheses, one way to get around):
    the 8th Grade home is the gold "This unit" bar + FOUR picture doors (Learn · Practice & Review · My Progress · Arcade, Music & Reset Room);
    a door opens its group below (#learn etc. open it too, so menu links work); the old jump-chip row is gone; What's new is one line.
    Every card is still on the home page (inside its group). Every unit page has an "In this unit" row of numbered jump links in page order (_build/unit_path.py); nothing is
    locked or reordered. Section labels carry an icon; class terms get a plain meaning in parentheses: Targeted Practice
    (homework), Pre-Test (practice test to get ready for the unit test), EOG Practice (practice for the end-of-year state test).
    Same day Zach REMOVED the Quick Checks from the unit pages ("lets remove them"; he wants to come back to a pre-diagnostic
    later). The pages (grade8/unitN-screener.html) and _build/screener/make.py stay in the repo, unlinked; QUICK_CHECK in
    _build/unit_path.py puts them back.
K4. Units taught together (Nov 19, 2026, Zach: "students are working on Unit 3 and 4 at the same time. Make sure that is noted
    in the learn menu"): site-config.js `together: [3, 4]`; while thisUnit is one of them the side menu's Learn section and the
    8th Grade home (gold bar + Learn intro) say so, and "This unit" opens units3-4.html. On units3-4.html the other activities
    come AFTER the Pre-Test & Tutorial, in "More for Units 3–4", grouped, each group with a "Best use" line (_build/unit_extras.py).

M3. Link names on every target (Zach, Dec 11, 2026, 12:22): **▶ Video n.n · Example · Practice →** (Unit 9: Notes ·
    Practice →). Example = the lesson opened at its Walk through (`skill-builders-unitN.html#example-<id>`); Practice =
    the target's own problem on the I Can Targets page (`targets/<page>.html#CODE`, the link `codeInCell_` reads the
    code from). The How-to step 3, the Key line, grading.html, the tracker video caption and the targets hub say the
    same. (He typed "practise"; the site uses the US spelling.)

## N. Unit page order (Dec 11, 2026)
N1. Zach (Dec 11, 2026): no numbered "In this unit" jump row on the unit pages (`PATH_ROW = False` in unit_path.py), and
    sections in THIS order on unit1–9.html: What you will learn → Notes (Unit 2: Part 1 / Part 2) → Tutorials (the
    unit's Skill Builders videos card first, then interactive tutorials; Unit 1's Interactive Review sits here) →
    Targeted Practice → Unit Practice Problems 1 / 2 (was "Practice 1 / 2"; card titles match) → Pre-Test(s) →
    EOG Practice → Games & Extras, Printable Project and other links → More for Unit N. Order and labels are set by
    `rank()` / `RENAME` in `_build/unit_start_here.py`; the builders are rerun-safe and must give identical output on
    a second run. The group "Arcade, Music & Extras" is now "Arcade, Music & Reset Room" (rail label, drawer title,
    home-page doors, 7th grade too).

## M. Student tracker (Dec 11, 2026)
M1. ONE student tracker, "My Math Standards and Targets Tracker" (Zach: consolidate the I Can Tracker and the Standards
    w/ Targets Tracker; keep the expandable tabs; "all notes, videos, etc... on this new document ONLY come from my
    website"). The 219 targets, labels, examples and links live in `_build/targets/data/` (targets.json, labels_*.json,
    links.json from links.py; approved wording edits in edits.json, applied by apply_edits.py) → `node _build/targets/build_tracker.js data` +
    `python3 _build/targets/tracker_gs.py` → `_build/student_work/TrackerData.gs`, which `RebuildTrackers.gs` writes into
    every student's doc IN PLACE (same document, same link, check boxes untouched). Every link in TrackerData.gs is on
    https://zacharyallen-netizen.github.io/Mr-Allen-s-Math-Class/ (never YouTube, albert.io or any other site); every
    target has Practice (its own problem on the targets page; labeled "Try a problem" until Dec 11, 12:22); Units 1–8 targets have ▶ Video + Example (the lesson's Walk through, `#example-<id>`) from Skill Builders, Unit 9 targets Notes
    (Zach, Dec 11, 2026: fewer links per target). The data still carries lesson + notes links for later use.
    Skill Builders deep links the tracker needs: `skill-builders-unitN.html#lesson-<id>` opens that mini-lesson,
    `#video-<id>` its video, `skill-builders-unitN-practice.html#std-<standard>` the first practice problem for that
    standard (skills/sb.js). Target wording is instructional text: change it only with Zach's approval (edits.json).
M2. Target review (Zach approved Dec 11, 2026; project doc "Target review vs NCDPI"): 17 targets reworded (A1–A12, B4,
    B5, B7; B1, B2, B3, B6 kept as stretches) and ONE new target, F.4-10 "Graph a Line" (Approaching, Target 5 of
    NC.8.F.4, so F.4-5…9 are now Targets 6–10). Target NUMBERS in a doc can change, so marks and ticks are keyed by
    CODE: a rewritten row names its code in its targets link (`codeInCell_` scans every link in the cell for …/targets/x.html#CODE), an old row is numbered the old way
    (`codeOf_` in RebuildTrackers.gs; `data.old` in TrackerData.gs = the old order). rewriteTargets_ inserts a missing
    target's row (copy of the template's unchecked row) and fixes the level headings, "Practice all N targets" and the
    unit tab's "N targets". A new target needs: targets.json + labels (apply_edits.py), links.py, a question in q_*.json,
    `python3 _build/targets/build.py` (targets pages), and the mock test `/home/claude/shots/gs_mock_test.js`.


## O. Site review (Dec 12–13, 2026)

- **O1. No formula injection through typed text.** Every Apps Script receiver strips `=`, `+`, `-`, `@` from the start of a student-typed name
  (`tidyName_` / `cleanName_`) and passes every other typed string through `clip_` (which prefixes a `'`). Check: `check_rules.js` O1.
- **O2. 8th grade / Math 1 only.** No 5th or 7th grade pages, builders or switches on this site (Zach, Dec 13, 2026). The 7th grade
  draft lives in its own repo `zacharyallen-netizen/7th-Grade-Math`; the 5th grade Class Cup lives only in Ms. Tesnar's repo.
  Check: `check_rules.js` O2.
- **O3. Stacked fractions on screen.** No typed `3/4` or `5 1/2` in a tap choice, an answer line or a feedback note: choices and notes are
  drawn with `TapAnswers.fill/fmt` (tap-answers.js; homework, practice-engine, notes-practice, notes-flow use it) and the Read button says
  "a over b" / "5 and 1 over 2". Typed answer boxes still accept `3/4` as input. Check: `check_rules.js` O3.
- **O4. Readable on screen and on paper.** Small text that students read is at least 4.5:1 against its background: the NC code chips
  (`.fx-std` #5F687A) and the pre-test question numbers (`--gold-text` #8A6100; bright gold stays for rules, bands and focus).
  Figure labels in pre-test charts are 11 px or more (`pretest_svg.py`); study-guide links are tap-sized (38 px+). Every
  `target="_blank"` link carries `rel="noopener"`; every page has `<html lang>`. Check: `check_rules.js` O4.
- **O5. A picture on every geometry item.** Unit EOG Practice items about angles, triangles, distance on a grid, transformations of a
  point or figure, and solids carry a `fig` drawn from the item's own numbers (never labeling the value asked for). Conceptual items
  (definitions, "which transformation keeps the size") stay text-only so the sets are not overwhelming. Check: `check_rules.js` O5.
- **O6. Fonts are served from this site.** `fonts/fonts.css` (+ woff2 files, OFL/Apache licensed) replaces every Google Fonts link,
  so no page sends a student's request to Google. Builders write `../fonts/fonts.css`; `brand.css` imports it; `site-bar.js` adds it.
  Check: `check_rules.js` O6 (no `fonts.googleapis.com` / `fonts.gstatic.com` in any page, script, style or builder).
- **O7. Math 1 answers are a number or a tap, with the 8th grade supports.** Every Math 1 notes/practice page loads
  `math1/m1-student.js` after its own engine (adapters for the four Math 1 engines): typed expression / inequality / point /
  set / word answers become tap choices built from the page's own common-mistake list (+ `EXTRA_ALL` where a page lists
  fewer than two), a Hint on every problem, "Show full solution" after the 3rd miss, carets drawn as superscripts, one
  problem at a time (practice) / one section at a time (notes), student-fx, Save + Send my work. Math 1 pre-tests carry
  `choices` + `why` in `QS` for every non-number item and load `tap-answers.js` + `pretest-tap.js`. Typing tips
  ("Use ^ for a power…") are stripped from tap items. Check: `check_rules.js` O7 (Unit 4 so far; the list grows per unit).
- **P1. Settings: Español, help me read, Digit helper (Dec 15, 2026, Zach: Spanish "easiest approach possible", "a toggle to
  activate Digit", "the tools for Dyslexia").** `site-settings.js` (loaded by `site-bar.js` on every page; the Settings button in
  the side menu rail and at the end of the drawer opens it; never on `?paper=1` / `?key=1` / `?mini=1` or in print). Everything is
  remembered on the device only (`localStorage ss:*`). Español = Google's website translator loaded on demand (cookie `googtrans`),
  with math, answer choices, the step-by-step workspace and typed boxes marked `notranslate`; every voice on the site follows the
  page language. Help me read = font (Regular / Lexend / OpenDyslexic, self-hosted in `fonts/`), text size (zoom), roomy spacing,
  reading ruler, tap to hear, soft colors. Digit helper (off by default) = `digit-helper.js`: Digit in the corner of any page with
  problems; a tap reads the problem, presses the page's OWN Hint and reads it; a 2nd tap opens the page's own Step by step; it never
  answers, never changes checking, scoring or sending, and sits on `<html>` so one-at-a-time cannot hide it; "Stuck? Tap me." after a
  miss. Digit's drawing is a copy of the one in `grade8/skills/sbvideo.js` (keep both the same). `privacy.html` says what Español
  sends to Google. Check: `check_rules.js` P1.

- **P2 (Dec 16, 2026, Zach, after Site review 2: "Digit should only be on notes, practice, targeted practice, pre-tests, etc BUT
  not on games, music, or reset room").** `digit-helper.js` runs only on pages its `ALLOW` list names (notes, practice, pre-tests,
  EOG sets, Targeted Practice, Skill Builders lessons, tutorials, reviews, targets) and never on `DENY` (benchmark reviews, hubs,
  Arcade) or any other page. The privacy page must say that Save my work sends answers as you go, that Ask Digit opens with the
  school Google account, and the Terms must say the boards show initials only. Calculator tips (EOG / EOC practice)
  show the math the way Desmos shows it (`PM()`), never carets or typed fractions; number-line labels on Targeted Practice stack
  their fractions (`lab()` in homework-graph.js). Settings, Privacy and Terms are in the menu search. Check: `check_rules.js` P2.

- **I12 (Dec 16, 2026, Zach: "fun and cool looking video shots as cut scenes" for Specimen-19 and Orion-7).** `grade8/space-cutscenes.js`
  (`SpaceCut.play(name, opts, done)`): an opening, one scene in the middle (before scene 5 of 7) and an ending for each game, drawn on a
  canvas (original art, no video files), with captions that follow each game's OWN story, a Skip button, Enter / Space / Esc, a Sound
  button, and still pictures for reduced motion. It never changes questions, answers, scoring or logging: the ending plays over the
  results AFTER the round is logged, and the Orion-7 ending follows the game's own good / bad result. Check: `check_rules.js` I12.
- **I13 (Dec 16, 2026, Zach: "taking Squeaky Cheeks and putting the game in a Doom like graphic world. No guns or violence, same premise.
  After one room is cleared a door could open to the next. Upgrade the noises, more active character responses"; "Second version";
  "Options for arrows and automatic").** `grade8/squeaky-mansion.html` is a SECOND game next to Squeaky Cheeks (called **First-Person Pooter: Retro** since Dec 31, 2026; never "The Mansion" on a student screen); the first game is never
  changed or removed by it. Same math, gas meter, beans, fart menu, room goals and answer boxes as the first game. First-person view that is
  all original (no Doom names, art, sounds or monsters), with no guns, no aiming and no violence. Students choose Automatic or Arrow keys
  (phones get buttons), and reduced motion never glides or shakes. The round is logged when a room is cleared, before the door walk.
  **Jan 1, 2027 (Zach: "remove the old style versions from the Arcade and only feature the two new versions"):** Squeaky Cheeks and
  First-Person Pooter: Retro have no Arcade card. Their pages stay in the repo so old links still work.
  Check: `check_rules.js` I13.
- **I19 (Dec 31, 2026, Zach: a cartoon version, then "add it as an extra").** `grade8/squeaky/`: Squeaky Cheeks: Cartoon and First-Person
  Pooter are EXTRA games; the two older Squeaky Cheeks games stay as they are. Same math, fart menu and room goals. Guests and objects never
  react to a tap; only a toot does, and one toot sets off at most one object. No prize hats. Notorious foods come ONLY from right answers in
  a row (3, 5, 7, 10); a wrong answer restarts the count but never takes away gas or beans. First-Person Pooter uses the same five rooms as
  the cartoon Squeaky Cheeks. The round is logged when a room is cleared. Built by `_build/squeaky_cartoon.py`; never edited by hand.
  Check: `check_rules.js` I19.
- **I20 (Jan 1, 2027, Zach: "give the Arcade a Glow Up ... the games to remain the same, simply polish the graphics").** Arcade page: the site's own look
  (navy, gold, white cards, Source Serif), a real picture of each game (`grade8/arcade-pics/NAME.webp`), one short line per card, Fluency Games first, then
  Unit Games in unit order, then All Units. No featured game and no filter buttons (he said no). NEW badges only through `data-new` (they go away after 14 days).
  Nitro Numbers, Integer Knockout and UFO Blaster are drawn in 3D (`lib-three.min.js`, `look3d.js`, `nitro-rides.js`, `nitro-3d.js`, `knockout-3d.js`,
  `ufo-3d.js`). Those files only draw: questions, checking, scoring and logging stay in the game pages. Each game must still run without WebGL (`?flat=1`).
  Nitro stunt stretches (ramps, obstacles, coins) never show during a question and never change right/wrong, stars, accuracy or streak. No ships or
  characters from movies or shows.
  Check: `check_rules.js` I20.
- **I14 (Dec 17, 2026, Zach: "incorporate Systems of Equations into the UFO Blaster game as a higher level" and "upgrade the graphics").**
  `grade8/ufo-plus.js` adds Sector 2: Crossfire (6 levels): two squadrons on two lines, then "how many times do the paths cross?" (tap)
  and the crossing point as two NUMBER boxes, every wrong answer names the mistake, 3 tries then the point is shown and checked.
  Sector 1 levels, answers and points are unchanged, and the game runs without the add-on. Graphics are looks only.
  Check: `check_rules.js` I14.
- **I15 (Dec 17, 2026, Zach: "Proceed with the Scientific Notation Game").** `grade8/warp-courier.html`: every answer is a tap,
  numbers are kept exact (digits × 10^e, never floats) so the right answer is always exactly right, every wrong choice is a named
  common mistake with its own note, 3 tries then the steps, and a score is logged per route. Check: `check_rules.js` I15.
- **I16 (Dec 17, 2026, Zach: "Add the final movies to Integer Knockout and Root Rocket", with a rocket blowing up in Root Rocket).**
  `grade8/finale-movies.js`: Integer Knockout plays a movie only after a WIN (the title belt after the last opponent);
  Root Rocket plays one after every mission (a parade with 7+ perfect landings or the Commander mission) with a cartoon test rocket
  blowing up on Pad 2 (nobody on board). The round is logged BEFORE the movie, Skip / Enter / Space / Esc work, reduced motion =
  still pictures, and every rocket, belt and person is original (no real company, logo or rocket design). Check: `check_rules.js` I16.

- **I17 (Dec 17, 2026, Zach: "Lets go with Slime Factory", a Unit 9 volume game that is "fun/gross but not too much").**
  `grade8/slime-factory.html`: every answer is a tap; volumes are whole multiples of π so the right answer is exact; the slime
  poured is the volume tapped, so a wrong answer overflows onto the floor or leaves the container part full, and the note names the
  mistake (diameter as radius, forgot to square, forgot ⅓, used r² for a sphere, ...). 3 tries, then the steps. Gross means slime,
  burps and splats only (nothing bodily or bloody). A scored round is logged per shift. Check: `check_rules.js` I17.
- **I18 (Dec 22, 2026, Zach: "innovative and engaging games ... operations with integers are a big issue, along with operations with fractions").**
  Six games on one engine (`grade8/game-kit.js` + `.css`): Deep Dive (integers; the craft is the Sky Sub, and a balloon carries it above 0: never a bare submarine in the air), Potion Lab (+ − fractions), Land Grab (× ÷ fractions, 1 or 2
  players), Call the Bluff (find the first wrong line; a deck per unit), Rail Rider (Unit 6), Transformation Mini Golf (Unit 8). They teach WHY,
  so there is no countdown and nothing attacks while a student is thinking. Every step: a Hint, a named mistake, 3 tries, then the right answer
  is set and the student enters it. A bluffed problem must END in a wrong answer. Under 50% first try sends score 0. Call the Bluff points for
  being sure are confidence, never money or bets. Check: `check_rules.js` I18, `_build/games_dec22/`.
- **Q1 (Dec 16, 2026, Zach's answers to the notes review, project doc "Notes review (Dec 16 2026)").** In the notes: the FULL
  standards are listed once at the start ("Standards in these notes", `.std-all`); every later section shows only the code and the
  "I can" line. Keep the math vocabulary (non-repeating, non-terminating, congruent, supplementary, criterion, graphically,
  algebraically); simplify the sentences around it, not the terms. A symbol is explained where it first appears (Δ = "change in").
  No new pictures in the Unit 3 notes. Notes wording changes only with his approval, and the notes PDFs + keys are remade from the
  pages after any change. Check: `check_rules.js` Q1.

- **Q2 (Dec 16, 2026, Zach: "For Unit 4, make sure the labelled angles are easy to read and follow, sometimes those have been
  difficult").** Angle figures are drawn to scale, and a label never sits on a side, on another label or on the caption. In
  `geo-svg.js` a long label such as (x + 20)° is pushed along the angle's middle line until it fits between the two sides (`fitR`),
  and exterior-angle labels get extra room. Hand-drawn SVG diagrams in the notes follow the same rule. In the Volume notes, π
  answers are tap choices, so the tip there never tells students to type π. Check: `check_rules.js` Q2.

## S. New year look and side bar (Jan 1, 2027)
- **S1 (Zach, Jan 1, 2027: the menu order).** The 8th Grade menu and the Math 1 menu follow this order, not numbered (Math 1 leaves out My Progress and Skill Builders, which it does not have; never make new
  Math 1 material to fill a tab unless Zach approves): My Progress, Units & Materials,
  Skill Builders, Math Fluency, Additional Practice and Review, NC Check-Ins & EOG (EOC for Math 1), Arcade, Music & Reset Room, Grading & Standards, Durable Skills,
  Calculators, Math in Science, Financial Literacy, Class Info. The 8th Grade doors follow the same order. Math 1 is not in the 8th Grade menu or its search; it opens only
  from the home page. The home page (and the Math 1 password page) has no menu, because students pick a course first. In the 8th Grade menu, Units & Materials holds the
  units, Graphing Practice under Unit 6, Vocabulary, Vocab Flashcards & Blitz, Anchor Charts, Formula Sheet, Interactive Tools and Materials Index last.
- **S2 (Zach: the math facts page "is a little buried").** A thin scrolling line with math history and fun facts on the MAIN pages only (not notes,
  practice, tests or games), under Top Students as its own line, with a Hide button that is remembered. One list of facts: math-facts.html. Check: K5.
- **S3 (Zach picked "Look A": sleek; "colors that go with the theme already established").** Hub pages use navy, gold, white and the two matching blues
  (#3156B8, #7DB4FF) only. No rainbow of section colors. The title panel's picture fits the topic and is true to its numbers (`_build/hero/make.py`),
  and never sits behind the words. Check: `check_rules.js` S3.

## R. Student privacy (Dec 22, 2026)
- **R1 (Zach: "remove the student names from the public pages").** The Arcade High Scores and the Top Students line show initials only ("J. M.").
  The page makes the initials itself, whatever the script sends, and ArcadeLog.gs sends only initials. This public repo never says which group of
  students a page or version was made for. Check: `check_rules.js` R1.
- **S4 (Zach, Jan 1, 2027: My Progress must be easy to understand).** My Progress holds only three things: Ask Digit (what to work on next), Open my folder
  (Google Drive), and the video about the folder and tracker. Grading & Standards and Durable Skills have their own side bar tabs and doors.
- **S5 (Zach, Jan 1, 2027: one menu, not a side bar plus a pop-up).** On laptops (1200px and wider) the navy menu is always there; tap a tab and its links open
  under it, one tab at a time, nothing pops up over the page. Phones and small windows keep a Menu button or the slim bar, and the games keep the slim bar; there the
  same menu slides over the page, with the same names, order, icons and colors. Settings and Music are at the bottom.
- **S6 (Zach, Jan 1, 2027).** The home page has no Quick Links and no Math Connections (the menus have those pages): the two course cards, the tour video, a Settings button and the moving math picture (`home-motion.js`; Zach said yes the same day): Pause button; reduced motion = a still picture with a Play button; stops off-screen.
