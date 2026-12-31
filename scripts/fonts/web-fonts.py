# The website's own copies of the letters: the same faces as assets/fonts, pressed as WOFF2 (about a third of the size), and
# asked for only when a page draws with one. Run after a font in assets/fonts or the icon set changes:
#   pip install fonttools brotli && python3 scripts/fonts/web-fonts.py
# It writes public/assets/web-fonts/ and the lines between "web-fonts" and "/web-fonts" in public/index.html, and prints what it did.
# Nothing is taken out of a face: every letter, joining rule and hint stays, so Gurbani looks the same (docs/WEB-START.md).
# The icon set is two files: the icons the app names, and all the others, each asked for only when one of its icons is drawn.
# The phone apps go on using assets/fonts. scripts/test-design-rules.mjs fails when the page and the files are out of step.
import hashlib, io, json, os, re
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'assets', 'web-fonts')
FACES = os.path.join(ROOT, 'assets', 'fonts')
ICONS = 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons'
FIRST = ['TiroGurmukhi_400Regular', 'MuktaMahee_400Regular', 'MuktaMahee_600SemiBold']  # asked for with the page: every page draws with them


def md5(b): return hashlib.md5(b).hexdigest()
def read(p, how='rb'):
    with open(os.path.join(ROOT, p), how, **({} if 'b' in how else {'encoding': 'utf-8'})) as f: return f.read()


def save(name, font):
    font.flavor = 'woff2'
    b = io.BytesIO(); font.save(b); b = b.getvalue()
    file = f'{name}.{md5(b)}.woff2'
    with open(os.path.join(OUT, file), 'wb') as f: f.write(b)
    print(f'{len(b):>8}  {file}')
    return '/assets/web-fonts/' + file


def face(family, woff2, ttf, only=''):
    # The old file stays as the second choice, for a browser that cannot read the first.
    return f'@font-face{{font-family:"{family}";src:url({woff2}) format("woff2"),url({ttf}) format("truetype");font-display:swap{only}}}'


os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
rules, where = [], {}
for f in sorted(x for x in os.listdir(FACES) if x.endswith('.ttf')):
    name, src = f[:-4], read('assets/fonts/' + f)
    where[name] = save(name, TTFont(io.BytesIO(src), recalcTimestamp=False))
    rules.append(face(name, where[name], f'/assets/assets/fonts/{name}.{md5(src)}.ttf'))

# The icons. Named: every icon name written between quotes anywhere in the app's code (one too many costs a few bytes).
glyphs = json.loads(read(ICONS + '/glyphmaps/Ionicons.json', 'r'))
code = ''
for top in ('app', 'src', 'routes'):
    for d, _, fs in os.walk(os.path.join(ROOT, top)):
        for x in fs:
            if x.endswith(('.ts', '.tsx')) and '.test.' not in x: code += read(os.path.join(d, x), 'r')
said = set(re.findall(r'''['"`]([a-z0-9][a-z0-9-]*)['"`]''', code))
src = read(ICONS + '/Fonts/Ionicons.ttf')
every = set(TTFont(io.BytesIO(src)).getBestCmap())
named = {glyphs[n] for n in said if n in glyphs} & every
ttf = f'/assets/{ICONS}/Fonts/Ionicons.{md5(src)}.ttf'
for part, codes in (('ionicons-named', named), ('ionicons-others', every - named)):
    o = subset.Options(); o.layout_features = ['*']; o.hinting = True; o.notdef_outline = True; o.name_IDs = ['*']; o.glyph_names = False
    t = TTFont(io.BytesIO(src), recalcTimestamp=False); s = subset.Subsetter(o); s.populate(unicodes=codes); s.subset(t)
    ranges, run = [], []
    for u in sorted(codes) + [None]:
        if run and (u is None or u != run[-1] + 1):
            ranges.append(f'U+{run[0]:X}' + (f'-{run[-1]:X}' if len(run) > 1 else '')); run = []
        if u is not None: run.append(u)
    rules.append(face('ionicons', save(part, t), ttf, ';unicode-range:' + ','.join(ranges)))

preload = ''.join(f'    <link rel="preload" as="font" type="font/woff2" crossorigin href="{where[n]}" />\n' for n in FIRST)
block = (f'<!-- web-fonts -->\n{preload}    <style id="expo-generated-fonts">\n      ' + '\n      '.join(rules) + '\n    </style>\n    <!-- /web-fonts -->')
page = read('public/index.html', 'r')
new, n = re.subn(r'<!-- web-fonts -->.*?<!-- /web-fonts -->', lambda m: block, page, flags=re.S)
assert n == 1, 'public/index.html has lost its web-fonts marks'
new = re.sub(r"font-family: SplashSerif; src: url\([^)]*\)", 'font-family: SplashSerif; src: url(' + where['TiroGurmukhi_400Regular'] + ')', new)
with open(os.path.join(ROOT, 'public', 'index.html'), 'w', encoding='utf-8', newline='\n') as f: f.write(new)
print(len(named), 'icons named,', len(every - named), 'others')
