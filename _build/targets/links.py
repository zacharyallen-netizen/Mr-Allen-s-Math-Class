#!/usr/bin/env python3
"""Links for the student tracker (Dec 11, 2026, Zach: "instead of links to external resources and videos include
relevant links from the Skills Builder Section on the website ... link videos, notes, and practice problems";
"Try and link to specific videos and files that address that target BUT if not possible, share the videos and files
that are relevant").  For every one of the 218 targets this writes data/links.json:
  video    skill-builders-unitN.html#video-<lesson>   (the lesson's Digit video)
  lesson   skill-builders-unitN.html#lesson-<lesson>  (opens that mini-lesson; hash support added to skills/sb.js)
  practice skill-builders-unitN-practice.html#std-<standard>  (first practice problem for that standard)
  notes    the target's notes link from targets.json (a notes section, or the unit page when there is no section)
  try      grade8/targets/<domain>.html#<code>  (the existing "Try a practice problem")
Unit 9 has no Skill Builders, so G.9 targets get notes + try only.   python3 _build/targets/links.py
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
BASE = 'https://zacharyallen-netizen.github.io/Mr-Allen-s-Math-Class/grade8/'
T = json.load(open(os.path.join(HERE, 'data', 'targets.json'), encoding='utf-8'))
SLUG = {'NS': 'number-system-equations', 'EE': 'number-system-equations', 'F': 'functions', 'G': 'geometry', 'SP': 'statistics-probability'}

# target code (or standard for "all") -> Skill Builders lesson id.  The most relevant lesson; when a target goes past
# what the lessons teach (justify, error analysis, multi-step), the lesson that teaches the underlying skill.
L = {
  'NC.8.NS.1': '1a', 'NS.1-5': '1b',
  'NC.8.EE.2': '1c',
  'NC.8.NS.2': '1d',
  'EE.1-1': '2a', 'EE.1-2': '2b', 'EE.1-3': '2c', 'EE.1-4': '2b', 'EE.1-5': '2c', 'EE.1-6': '2c', 'EE.1-7': '2b', 'EE.1-8': '2c', 'EE.1-9': '2c',
  'NC.8.EE.3': '2d', 'NC.8.EE.4': '2e',
  'EE.7-1': '3a', 'EE.7-2': '3b', 'EE.7-3': '3c', 'EE.7-4': '3d', 'EE.7-5': '3c', 'EE.7-6': '3d', 'EE.7-7': '3e', 'EE.7-8': '3d', 'EE.7-9': '3e',
  'G.5-1': '4a', 'G.5-2': '4b', 'G.5-3': '4c', 'G.5-4': '4d', 'G.5-5': '4c', 'G.5-6': '4b', 'G.5-7': '4b', 'G.5-8': '4b', 'G.5-9': '4d',
  'G.6-1': '5a', 'G.6-2': '5a', 'G.6-3': '5d', 'G.6-4': '5d', 'G.6-5': '5a', 'G.6-6': '5d', 'G.6-7': '5d', 'G.6-8': '5a', 'G.6-9': '5d',
  'G.7-1': '5a', 'G.7-2': '5a', 'G.7-3': '5b', 'G.7-4': '5c', 'G.7-5': '5c', 'G.7-6': '5c', 'G.7-7': '5b', 'G.7-8': '5b',
  'NC.8.G.8': '5e',
  'NC.8.F.1': '6a',
  'F.3-1': '6c', 'F.3-2': '6b', 'F.3-3': '6c', 'F.3-4': '6c', 'F.3-5': '6c', 'F.3-6': '6c', 'F.3-7': '6d', 'F.3-8': '6c', 'F.3-9': '6c',
  'F.4-1': '6d', 'F.4-2': '6d', 'F.4-3': '6b', 'F.4-4': '6c', 'F.4-10': '6c', 'F.4-5': '6b', 'F.4-6': '6c', 'F.4-7': '6d', 'F.4-8': '6c', 'F.4-9': '6a',
  'NC.8.F.2': '6d',
  'NC.8.F.5': '6a',          # no qualitative-graphs lesson yet: the functions lesson (graphs) is the nearest
  'NC.8.EE.8': '6e',
  'NC.8.SP.1': '7a', 'NC.8.SP.2': '7b', 'NC.8.SP.3': '7b', 'NC.8.SP.4': '7c',
  'G.3-1': '8d', 'G.3-2': '8a', 'G.3-3': '8b', 'G.3-4': '8d', 'G.3-5': '8d', 'G.3-6': '8c', 'G.3-7': '8c', 'G.3-8': '8d', 'G.3-9': '8d',
  'G.2-1': '8a', 'G.2-2': '8b', 'G.2-3': '8a', 'G.2-4': '8d', 'G.2-5': '8c', 'G.2-6': '8d', 'G.2-7': '8c', 'G.2-8': '8c', 'G.2-9': '8d',
  'NC.8.G.4': '8d',
  'NC.8.G.9': None,          # Unit 9: no Skill Builders (notes only)
}
# lesson ids that exist, read from the Skill Builders data files
LESSONS = {}
for n in range(1, 9):
    s = open(os.path.join(ROOT, 'grade8', 'skills', f'u{n}.js'), encoding='utf-8').read()
    for m in re.finditer(r"\{ id: '(\d[a-z])',(?: prac: \[[^\]]*\],)? title: '([^']+)'", s): LESSONS[m.group(1)] = (n, m.group(2).replace('’', "'"))
assert len(LESSONS) == 35, len(LESSONS)
PRACTICE_STD = {}   # unit -> standards that have a practice problem
for n in range(1, 9):
    s = open(os.path.join(ROOT, 'grade8', 'skills', f'u{n}.js'), encoding='utf-8').read()
    PRACTICE_STD[n] = set(re.findall(r"std: (?:'(NC\.8\.[A-Z]+\.\d)[a-z]?'|(STD\w*|G[2-8]|SP[1-4]))", s))

out = {}
for t in T:
    code, std = t['code'], t['standard']
    lid = L.get(code, L.get(std, 'MISSING')); assert lid != 'MISSING', code
    rec = {'try': f"{BASE}targets/{SLUG[code.split('.')[0]]}.html#{code}", 'notes': t['lesson_url'], 'notes_name': t['lesson']}
    if lid:
        n, title = LESSONS[lid]
        assert int(t['unit'][1]) == n, (code, lid)
        rec.update({'lesson_id': lid, 'lesson_title': title, 'lesson_num': f'{n}.{"abcde".index(lid[1]) + 1}',
                    'video': f'{BASE}skill-builders-unit{n}.html#video-{lid}', 'lesson': f'{BASE}skill-builders-unit{n}.html#lesson-{lid}', 'example': f'{BASE}skill-builders-unit{n}.html#example-{lid}',
                    'practice': f'{BASE}skill-builders-unit{n}-practice.html#std-{std}'})
    out[code] = rec
json.dump(out, open(os.path.join(HERE, 'data', 'links.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
from collections import Counter
print(len(out), 'targets;', Counter(r.get('lesson_id', '-') for r in out.values()).most_common())
