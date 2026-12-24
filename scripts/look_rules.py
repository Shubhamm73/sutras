"""The rules of the light-and-colour look (24 Dec 2026), used by scripts/check_day.py: the light of a post (`li`, DATA-SPEC 6.8) and
the voice it is told in (`vo`, DATA-SPEC 3.29). Standard library only. Try one day: python3 scripts/look_rules.py data/day-DATE.json"""
import glob, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import draw_lights as DL  # noqa: E402  (reads its own word lists; needs no picture library until it paints)

SECTIONS = ('duniya', 'paisa', 'kaise', 'sher', 'soch')
TEASE = re.compile(r"you won.t believe|here.s why|find out|the reason will|wait until you|guess what|this one (trick|thing)|what happened next|the answer (may|might|will) surprise", re.I)
LINKS = re.compile(r"\b(that|that.s|this|these|those|it|it.s|its|they|them|their|he|she|him|her|so|and|but|then|though|because|still|also|even|yet|which|there|same|both|one|other|another|instead|"
                   r"why|how|not|now|until|after|before|when|if|as|the two|all of|none|neither|next|once|only|here|what)\b", re.I)
W = lambda t: re.findall(r"[^\s]+", re.sub(r'[*{}|]', ' ', str(t or '')))
NUM = re.compile(r"\d[\d,]*(?:\.\d+)?")


def posts(d):
    return DL.cards(d)


def _today(d, A):
    ks = [str(k).replace('wow:', 'wow-') for k in d.get('today') or []]
    m = {k: (kd, c) for kd, k, c in A}
    return [(k,) + m[k] for k in ks if k in m]


def light_problems(d, before=()):
    """before: [(date, day)] of earlier days, newest last"""
    A, out, seen = posts(d), [], {}
    for kd, k, c in A:
        li, grim = c.get('li'), DL.tone(c) == 'grim'
        if not li:
            out.append((k, 'has no li: say which thing the story is lit by (DATA-SPEC 6.8; python3 scripts/draw_lights.py --things lists them)'))
            continue
        P = DL.li_problems(li, grim)
        out += [(k, p) for p in P]
        if P:
            continue
        if not 2 <= len(W(li.get('why'))) <= 14:
            out.append((k, 'li.why says in 2 to 14 words why this thing belongs to this story; a reader must be able to guess it'))
        if li['t'] in ('bars', 'share'):
            # the picture is a fact too: every figure it shows stands in the post itself
            nums = {round(abs(float(x.replace(',', ''))), 2) for x in re.findall(r'\d[\d,]*(?:\.\d+)?', _all_text(c))}
            for nm, x in li['v'][:1] if li['t'] == 'share' else li['v']:
                if round(abs(x), 2) not in nums:
                    out.append((k, f'li.v shows {nm} {x}, a figure that stands nowhere in the post'))
            if li['t'] == 'share' and len(li['v']) == 2 and round(li['v'][0][1] + li['v'][1][1], 1) != 100:
                out.append((k, 'the two parts of li.v do not add up to 100'))
            continue
        if li['t'] in seen:
            out.append((k, f"li.t {li['t']!r} is already used today by {seen[li['t']]}: one thing, one post"))
        seen[li['t']] = k
    full = lambda li: (li['t'], li.get('p') or DL.THINGS[li['t']]['p'], DL.hexof(li.get('c') or DL.THINGS[li['t']]['c']))
    old = {}
    kinds = lambda c: DL.SPECIAL_LOOK.get(c['li']['t']) or (c['li'].get('c') or DL.THINGS[c['li']['t']]['c'], c['li'].get('m') or DL.THINGS[c['li']['t']]['m'])
    for ds, o in list(before)[-7:]:
        for kd, k, c in posts(o):
            if c.get('li') and c['li'].get('t') in DL.THINGS:
                old[full(c['li'])] = f'{ds} {k}'
    for kd, k, c in A:
        li = c.get('li')
        if li and li.get('t') in DL.THINGS and full(li) in old:
            out.append((k, f'the same thing, place and light as {old[full(li)]}: change the place or the light'))
    T = [(k, c) for k, kd, c in _today(d, A) if c.get('li') and (c['li'].get('t') in DL.THINGS or c['li'].get('t') in DL.SPECIAL)]
    mv, col = lambda c: kinds(c)[1], lambda c: kinds(c)[0]
    for (a, x), (b, y) in zip(T, T[1:]):
        if 'grim' not in (DL.tone(x), DL.tone(y)) and not DL.apart(col(x), col(y)):
            out.append((b, f'its light {col(y)!r} is almost the same colour as the post before it in today ({a}, {col(x)!r}): neighbours differ'))
        if mv(x) == mv(y) and mv(x) != 'near':
            out.append((b, f'moves the same way ({mv(x)}) as the post before it in today ({a})'))
    if len(T) >= 8 and len({mv(c) for _, c in T}) < 4:
        out.append(('today', 'fewer than 4 kinds of movement in the Today run: choose things that move in other ways (pass, rise, fly, turn, swing, build)'))
    return out


def _all_text(c):
    return json.dumps({k: v for k, v in c.items() if k not in ('vo', 'li')}, ensure_ascii=False)


def voice_problems(d):
    A, out = posts(d), []
    opens, asks, qopen = {}, 0, 0
    T = _today(d, A)
    inT = {k for k, _, _ in T}
    for kd, k, c in A:
        v, bad = c.get('vo'), lambda m, k=k: out.append((k, m))
        small, grim = kd in ('memes', 'wow'), DL.tone(c) == 'grim'
        if not isinstance(v, dict):
            bad('has no vo: write the post as someone talking (DATA-SPEC 3.29)')
            continue
        extra = set(v) - {'w', 'f', 'b', 'm', 'r', 'k'}
        if extra:
            bad(f'vo has unknown fields {sorted(extra)}')
        f, b, m = v.get('f'), v.get('b'), v.get('m')
        if not isinstance(f, str) or not isinstance(b, list) or not isinstance(m, list) or not all(isinstance(x, str) for x in b) \
                or not all(isinstance(x, str) or isinstance(x, dict) and set(x) == {'q', 'a'} and all(isinstance(y, str) for y in x.values()) for x in m):
            bad('vo needs f (a line), b (1 or 2 lines) and m (messages: text, or {"q": ..., "a": ...})')
            continue
        if v.get('w') and v['w'] not in SECTIONS:
            bad(f"vo.w is one of {', '.join(SECTIONS)}")
        n = len(W(f))
        if not 5 <= n <= 30 or len(f) > 165:
            bad(f'vo.f has {n} words and {len(f)} letters: 5 to 30 words, at most 165 letters')
        nb = sum(len(W(x)) for x in b)
        if not 1 <= len(b) <= 2 or not (10 if small else 16) <= nb <= 85:
            bad(f'vo.b has {len(b)} lines and {nb} words: 1 or 2 lines, {10 if small else 16} to 85 words together')
        lo, hi = (1, 4) if small else (2, 4) if grim else (3, 6)
        if not lo <= len(m) <= hi:
            bad(f'vo.m has {len(m)} messages: {lo} to {hi}')
        Q = [x for x in m if isinstance(x, dict)]
        for x in m:
            t = x['a'] if isinstance(x, dict) else x
            if not 8 <= len(W(t)) <= 60:
                bad(f'a message of {len(W(t))} words ("{t[:40]}..."): 8 to 60')
            if isinstance(x, dict) and (not x['q'].strip().endswith('?') or len(W(x['q'])) > 14):
                bad(f"vo.m question {x['q'][:50]!r} ends with ? and has at most 14 words")
        if len(Q) > 1:
            bad('more than one question for the reader to tap')
        if Q and (grim or c.get('qt')):
            bad('no tappable question on a sad story or a quote')
        asks += bool(Q) and k in inT
        op = (c.get('q') or {}).get('o') or (c.get('ask') or {}).get('o') or (c.get('gs') or {}).get('o') or []
        r = v.get('r')
        if op and not grim and (not isinstance(r, list) or len(r) != len(op) or not all(isinstance(x, str) and 1 <= len(W(x)) <= 16 for x in r)):
            bad(f'vo.r answers each of the {len(op)} options in 1 to 16 words, in the same order')
        if not 3 <= len(W(v.get('k'))) <= 18:
            bad('vo.k is the one line to keep, 3 to 18 words')
        txt = ' '.join([f, *b, *(x if isinstance(x, str) else x['q'] + ' ' + x['a'] for x in m), *(r or []), str(v.get('k') or '')])
        if '\u2014' in txt or ' - ' in txt:
            bad('no dashes in the voice: use a comma or a new sentence')
        if TEASE.search(txt):
            bad(f'a teaser ({TEASE.search(txt)[0]!r}): the first line gives the news')
        if grim and '!' in txt:
            bad('no exclamation mark on a sad story')
        src = {re.sub(r',', '', x).rstrip('.') for x in NUM.findall(_all_text(c))}
        new = sorted({x for x in (re.sub(r',', '', y).rstrip('.') for y in NUM.findall(txt)) if x not in src and not re.fullmatch(r'[1-9]|10', x)})
        if new:
            bad(f"figures that the card's own text and sources don't hold: {', '.join(new[:5])}")
        line = [x if isinstance(x, str) else x['a'] for x in m]
        lone = [t for t in [b[0] if b else ''] + line if t and not LINKS.search(' '.join(W(t)[:9]))]
        if not small and len(lone) > 1 + len(line) // 3:
            bad(f'reads like separate facts: {len(lone)} lines lean on nothing before them (first: "{lone[0][:50]}...")')
        if k in inT:
            o = ' '.join(W(f)[:2]).lower()
            if o in opens:
                bad(f'opens with the same words as {opens[o]} ({o!r})')
            opens[o] = k
            qopen += f.strip().endswith('?')
    if len(T) >= 8:
        if qopen > 2:
            out.append(('today', f'{qopen} posts of the Today run open with a question: at most 2'))
        if not 3 <= asks <= 8:
            out.append(('today', f'{asks} posts of the Today run hold a question to tap: 3 to 8'))
    return out


def before_of(date):
    fs = [f for f in sorted(glob.glob(os.path.join(DL.DATA, 'day-*.json'))) if os.path.basename(f)[4:14] < date][-7:]
    return [(os.path.basename(f)[4:14], json.load(open(f, encoding='utf-8'))) for f in fs]


if __name__ == '__main__':
    d = json.load(open(sys.argv[1], encoding='utf-8'))
    P = light_problems(d, before_of(d['date'])) + voice_problems(d)
    for k, m in P:
        print(f'{k}: {m}')
    print(f'{len(P)} problems')
    sys.exit(1 if P else 0)
