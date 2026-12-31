# Writes src/sharecard/widths.ts: how wide each letter of the card's three fonts is (thousandths of the letter size), so a card's
# rows can be broken where they really fill the card. Run it again only when a font in assets/fonts changes: python3 scripts/sharecard/widths.py
from fontTools.ttLib import TTFont
import os
root = os.path.join(os.path.dirname(__file__), '..', '..')
SETS = {'gurbani': ('TiroGurmukhi_400Regular', [(0x20, 0x7e), (0x964, 0x965), (0xa01, 0xa76)]),
        'plain': ('MuktaMahee_400Regular', [(0x20, 0x7e), (0xa0, 0xff), (0x2010, 0x2026), (0x964, 0x965), (0xa01, 0xa76)]),
        'hindi': ('Mukta_400Regular', [(0x20, 0x7e), (0x900, 0x97f), (0x2010, 0x2026)])}
out = ['// Written by scripts/sharecard/widths.py from assets/fonts. Do not edit by hand.', '// Each run: the first letter\'s code, then the widths of the letters from there on, in thousandths of the size (-1: not in the font).']
for name, (font, ranges) in SETS.items():
    f = TTFont(os.path.join(root, 'assets/fonts', font + '.ttf')); cm = f.getBestCmap(); hm = f['hmtx']; em = f['head'].unitsPerEm
    runs = ', '.join('[%d, [%s]]' % (a, ','.join(str(round(hm[cm[c]][0] * 1000 / em)) if c in cm else '-1' for c in range(a, b + 1))) for a, b in ranges)
    out.append('export const %s: readonly (readonly [number, readonly number[]])[] = [%s];' % (name.upper(), runs))
open(os.path.join(root, 'src/sharecard/widths.ts'), 'w').write('\n'.join(out) + '\n')
