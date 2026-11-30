"""Rebuild the landing page (index.html template, assets/css/bravr.css, assets/js/page.js) from the B board.

usage: python3 port_index.py OwnVenue.dc.html REPO_DIR [RESOLVED_SCRIPT.js]

page.js is the board's Component plus site-only changes (Dutch via T(), the real booking flow).
Those changes are kept with a three-way merge: base = tools/ported/OwnVenue.script.js (the board
script last ported), ours = the current page.js, theirs = the new board script. If the merge has
conflicts the script stops and writes them to tools/ported/merge-conflicts.js: fix that file and pass
it as RESOLVED_SCRIPT.js."""
import re, sys, os, json, subprocess, html, tempfile
BOARD, R = sys.argv[1], sys.argv[2]
RESOLVED = sys.argv[3] if len(sys.argv) > 3 else None
BLOB = {
 'aa6ac257a64b8770866cd2b8d079af93': 'assets/img/bravr-logo.svg',
 'df8039cf425c0b2bef7a969a5e2ee820': 'assets/img/hero-shot.jpg',
 '57452a94fadd53b07732c3029bf720be': 'assets/img/hero-stage.jpg',
 '6f8812930fb7ab237257eceea453fe74': 'assets/img/hero-golf.jpg',
 '68d69550a0f6c988413cde81f6419d56': 'assets/img/hero-wraps.jpg',
 'cd14cf07a6f5a4d5d692760b39ef1a51': 'assets/img/hero-interview.jpg',
 'ee860929c7cd93815f423f2392598f46': 'assets/img/hero-boiling.jpg',
 'bc85dd6290ea04ecc907c5519c4faf13': 'assets/img/hero-climb.jpg',
 '501864b8a0b60980cc37f6bf05f439d7': 'assets/video/stressed-steady.mp4',
 '1a3728c0d78fac8b74d412d3ed599ded': 'assets/img/stressed-steady-poster.jpg',
 'd47d12db54a1016534c4906886b93e58': 'assets/img/graph-1.png',
 '94699890906a16d1b1de29ba8cb1d8c2': 'assets/img/graph-2.png',
 '46e6a8d0c239c72b3c7bf63e07b09c59': 'assets/img/graph-3.png',
 '8288e0ccff4899dc8a9a9e454224d7e3': 'assets/img/police-pilot.jpg',
 '1e3885b6a27372f31a84b76d81b9b206': 'assets/img/police-pilot-2.jpg',
 'c86d5033c753a0024f7e66dc01363f7e': 'assets/img/police-pilot-3.jpg',
 'b40082a8dd351894c31118eb32ffd8a0': 'assets/img/microlab-1.jpg',
 'd746ed08a6e669ec027aaf4330031ddf': 'assets/img/police-pilot-2.jpg',
 '348153e0d2895ac27d700328728c8038': 'assets/img/microlab-2.jpg',
 '4c9b28b7c8293bd0a6aeecd6e5df7e28': 'assets/video/teaser.mp4',
 '4163f0132000000882146b9a35919cfe': 'assets/img/hero-disagreement.jpg',
}
GRAIN = 'da2da537b2a99bc3085fbf6c9232a065'
def blobs(s):
    def f(m):
        if m.group(1) not in BLOB: sys.exit('unknown blob ' + m.group(1) + ': add it to BLOB')
        return BLOB[m.group(1)]
    return re.sub(r'/_blob/(\w{32})', f, s)
b = open(BOARD).read()

# --- css: the fixed head of bravr.css (fonts etc.) + the board's styles
cssp = R + '/assets/css/bravr.css'
old = open(cssp).read().split('\n')
head = old[:old.index(next(l for l in old if l.startswith('body{')))]
style = b[b.index('<style>') + 7:b.index('</style>')].strip().replace('/_blob/' + GRAIN, '../img/grain.png')
style = blobs(style)
open(cssp, 'w').write('\n'.join(head) + '\n' + style + '\n')

# --- template: the board markup + site-only bits (slot clash message, spam trap)
body = blobs(b[b.index('<div class="pg"'):b.index('</x-dc>')].rstrip())
def after(line_start, insert, optional=False):
    global body
    lines = body.split('\n'); hits = [i for i, l in enumerate(lines) if l.startswith(line_start)]
    if optional and not hits: return
    assert len(hits) == 1, (line_start[:60], len(hits))
    lines.insert(hits[0] + 1, insert); body = '\n'.join(lines)
after('<div style="background: #0A1C2C; border: 1px solid #17304A; border-radius: 20px; padding: var(--s-card); box-sizing: border-box; display: flex; flex-wrap: wrap; gap: 16px 32px; align-items: center; justify-content: space-between">',
      '<sc-if value="{{clashErr}}"><p role="alert" style="flex: 1 1 100%; color: #F86C73; font-weight: 600">Someone just booked that slot. Nothing was charged. Pick another time and you are back on track.</p></sc-if>', optional=True)
after('<form onSubmit="{{submitBooking}}"',
      '<div aria-hidden="true" style="position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off" value="{{fWebsite}}" onChange="{{onWebsite}}"></label></div>')
ip = R + '/index.html'; s = open(ip).read()
a = s.index('<template id="page-tpl">') + len('<template id="page-tpl">\n'); e = s.index('</template>')
open(ip, 'w').write(s[:a] + body + '\n' + s[e:])

# --- script
new_script = b[b.index('class Component'):b.rindex('</script>')].strip() + '\n'
pj = R + '/assets/js/page.js'; js = open(pj).read()
pre, post = js[:js.index('class Component')], js[js.index('const PROPS'):]
# board helpers above the class (e.g. the .ics builder) replace the previous copy in page.js
_c = b.index('class Component'); _o = b.index('>', b.rindex('<script', 0, _c)) + 1
helpers = b[_o:_c].strip()
if '// launch event calendar file' in pre: pre = pre[:pre.index('// launch event calendar file')]
if helpers: pre = pre.rstrip('\n') + '\n' + helpers + '\n'
basep = R + '/tools/ported/OwnVenue.script.js'
if RESOLVED:
    merged = open(RESOLVED).read()
else:
    ours = js[js.index('class Component'):js.index('const PROPS')].strip() + '\n'
    with tempfile.TemporaryDirectory() as d:
        for n, t in [('ours', ours), ('theirs', new_script)]: open(d + '/' + n, 'w').write(t)
        r = subprocess.run(['git', 'merge-file', '-p', d + '/ours', basep, d + '/theirs'], capture_output=True, text=True)
        merged = r.stdout
    if '<<<<<<<' in merged:
        open(R + '/tools/ported/merge-conflicts.js', 'w').write(merged)
        sys.exit('merge conflicts: fix tools/ported/merge-conflicts.js and pass it as the third argument')
props = json.loads(html.unescape(re.search(r'data-props="([^"]*)"', b).group(1)))
defaults = {k: v.get('default') for k, v in props.items() if isinstance(v, dict) and 'default' in v}
post = re.sub(r'const PROPS = \{.*?\};', 'const PROPS = ' + json.dumps(defaults) + ';', post, count=1)
open(pj, 'w').write(pre + merged.rstrip() + '\n\n' + post)
open(basep, 'w').write(new_script)
print('ok')
