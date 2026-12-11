#!/usr/bin/env python3
"""Applies data/edits.json (Zach's approved wording, Dec 11, 2026) into data/targets.json and data/labels_*.json, and adds
the approved new target C1 (F.4-10, "Graph a Line") right after F.4-4. Safe to rerun.   python3 _build/targets/apply_edits.py
Afterwards: python3 links.py  →  python3 build.py (targets pages)  →  node build_tracker.js data  →  python3 tracker_gs.py."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, 'data')
J = lambda f: json.load(open(os.path.join(D, f), encoding='utf-8'))
def W(f, obj): json.dump(obj, open(os.path.join(D, f), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
E = J('edits.json'); T = J('targets.json')
LABF = {'labels_nse.json': J('labels_nse.json'), 'labels_fsp.json': J('labels_fsp.json'), 'labels_geo.json': J('labels_geo.json')}
def labfile(code):
    for f, L in LABF.items():
        if code in L: return f
    return 'labels_fsp.json' if code.startswith('F.') else 'labels_geo.json' if code.startswith('G.') else 'labels_nse.json'
n = 0
for t in T:
    e = E.get(t['code'])
    if not e: continue
    if 'ican' in e and t['ican'] != e['ican']: t['ican'] = e['ican']; n += 1
    L = LABF[labfile(t['code'])][t['code']]
    for k in ('label', 'example'):
        if k in e and L[k] != e[k]: L[k] = e[k]; n += 1
# C1: new Approaching target for NC.8.F.4, after F.4-4
NEW = {"standard": "NC.8.F.4", "type": "Supporting", "unit": "U6", "code": "F.4-10", "level": "Approaching", "score": 3,
       "ican": "I can graph a line from y = mx + b: plot the y-intercept, then use the slope (rise over run) to find more points.",
       "scale": "3.0", "lesson": "Slope-Intercept Notes",
       "lesson_url": "https://zacharyallen-netizen.github.io/Mr-Allen-s-Math-Class/grade8/unit6-notes-slope-intercept.html",
       "title": "Model linear relationships", "domain": "Functions (28-32% of EOG)",
       "old_question": "Graph y = 2x − 1.", "old_answer": "Start at (0, −1). Go up 2, right 1 to (1, 1). Draw the line through them."}
codes = [t['code'] for t in T]
if 'F.4-10' not in codes:
    T.insert(codes.index('F.4-4') + 1, NEW); n += 1
    # its domain text must match the other F.4 targets
    NEW['domain'] = [t for t in T if t['code'] == 'F.4-4'][0]['domain']
LABF['labels_fsp.json'].setdefault('F.4-10', {"label": "Graph a Line", "example": "y = 2x − 1: start at (0, −1), go up 2 and right 1 to (1, 1), then draw the line."})
W('targets.json', T)
for f, L in LABF.items(): W(f, L)
print('applied', n, 'changes;', len(T), 'targets')
