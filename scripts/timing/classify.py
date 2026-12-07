"""What text a recording should have, from its heading, album and title. A wrong guess cannot be published: the
checks in qa.py fail a recording whose audio does not fit the text."""
import re

# (pattern, [BaniDB bani ids], group) tried in order against "title" first, then "album".
_BANIS = [
    (r'sukhman', [31], 'sggs'),
    (r'akaal? ust', [29], 'dasam'),
    (r'chandi ?(di|dee) ?v?[wa]+r', [13], 'dasam'),
    (r'chandi charit', [12], 'dasam'),
    (r'sh?astra? ?na+m', [19], 'dasam'),
    (r'shabad haz[a-z]* (pat[a-z]*|p[a-z]*shahi) ?(10|das)', [5], 'dasam'),
    (r'shabad haz', [3], 'sggs'),
    (r'(tav?|tva|twa|tv)[ -]?(a )?(pr?a?r?sh?a+d|prasaad).*(deenan)|deenan', [7], 'nitnem'),
    (r'(tav?|tva|twa|tv)[ -]?(a )?(par|pra|parsh|prash)[a-z]*|shudha? sawai', [6], 'nitnem'),
    (r'(chaupai|chaupaee|choupai|choupaee|choupi|chopay|chaupa|choupa|chapui)', [9], 'nitnem'),
    (r'\bja+p ?u?(ji|jee|j)\b|japji|japjee|japuji|\bjapu\b', [2], 'nitnem'),
    (r'\bja+p sahi', [4], 'nitnem'),
    (r'\ba+na+n?d sahi', [10], 'nitnem'),
    (r'r[ae]h?[ie]?ra+s', [21], 'nitnem'),
    (r'(sohil|sohel|shoil)', [23], 'nitnem'),
    (r'a+sa+ (di|ki|kee|dee) (va+r|wa+r)', [90], 'sggs'),
    (r'basant ki vaa?r', [104], 'sggs'),
    (r'jaitsri ki va+r', [96], 'sggs'),
    (r'ramkali (di|ki) va+r', [99, 100, 101], 'sggs'),
    (r'ba+van akhri', [33], 'sggs'),
    (r'ba+reh ma+h ma+jh', [27], 'sggs'),
    (r'dakhn?i? ?o[an]*kar|dakhn(h)?i o', [35], 'sggs'),
    (r'sidh go', [34], 'sggs'),
    (r'salok .*kabir', [77], 'sggs'),
    (r'salok .*farid', [78], 'sggs'),
    (r'salok mah[a-z]*la? (nouv|nauv|9)', [30], 'sggs'),
    (r'ra+g ?ma+la', [38], 'sggs'),
]
BANI_IDS = sorted({i for _, ids, _ in _BANIS for i in ids})
GROUP_RANK = {'nitnem': 1, 'sggs': 2, 'dasam': 3, 'kirtan': 4, 'other': 5}

TALK = re.compile(r'katha|viakhya|vyakhya|vichar|interview|lecture|speech', re.I)
PART = re.compile(r'\bpart\b|\bside\b|\bpt\b|\b\d+s?$|\bvol', re.I)


def _find_bani(text):
    for pattern, ids, group in _BANIS:
        if re.search(pattern, text):
            return ids, group
    return None


def classify(track):
    """-> dict(category, group, target) where target is None (blocked) or {'type': 'bani'|'shabad', ...}."""
    heading = track.get('heading') or ''
    title = (track.get('title') or '').lower()
    album = (track.get('album') or '').lower()
    both = f'{title} {album}'
    if heading == 'Sehaj Paath':  # sehaj.py: the title is an Ang range, and the text is those Angs
        target = dict(type='ang', mode='paath', partial=True, angs=track['angs'], shared=track['shared'])
        return dict(category='Guru Granth Sahib paath (by Ang)', group='sggs', target=target)
    # "Kirtan Sohila" is the bani's name, not a sung performance.
    kirtan_style = bool(re.search(r'kirtan|keertan|classical|simren|live', re.sub(r'k[ie]+r?ta+n +(so|sho)[a-z]*', '', both)))

    if heading == 'Katha and Vichar':
        return dict(category='katha', group='other', target=None, reason='no text: spoken katha has no transcript in the app')
    if heading == 'Nitnem and Paths':
        if TALK.search(both):
            return dict(category='katha', group='other', target=None, reason='no text: spoken katha has no transcript in the app')
        # The Santheya "Part 1/2" and "(Intro)" tracks name no bani.
        found = _find_bani(title) or (None if title.startswith('(') else _find_bani(album))
        if title.startswith('(') and _find_bani(title.strip('() ')):
            found = _find_bani(title.strip('() '))
        if not found:
            return dict(category='paath (unrecognised)', group='other', target=None, reason='no text: the title names no bani the app has')
        ids, group = found
        mode = 'kirtan' if kirtan_style or 90 in ids else 'paath'
        category = {'nitnem': 'Nitnem bani', 'sggs': 'Guru Granth Sahib bani', 'dasam': 'Dasam Granth bani'}[group]
        if mode == 'kirtan':
            category += ' (sung)'
        partial = bool(PART.search(title)) or bool(PART.search(album))
        return dict(category=category, group=group, target=dict(type='bani', ids=ids, mode=mode, partial=partial))
    if heading == 'Kirtan and Shabads':
        if TALK.search(title) and not re.search(r'vyakhya sahit|viakhya sahit', title):
            return dict(category='katha', group='other', target=None, reason='no text: spoken katha has no transcript in the app')
        return dict(category='kirtan', group='kirtan', target=dict(type='shabad', mode='kirtan'))
    if heading == 'Dhadi and Vaaran':
        return dict(category='dhadi and vaaran', group='other', target=None, reason='no text: dhadi ballads and talk are not in the app')
    return dict(category=heading.lower() or 'other', group='other', target=None, reason='no text in the app')
