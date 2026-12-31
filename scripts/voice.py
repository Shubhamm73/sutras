"""How a post sounds, measured. Used by scripts/day3.py; run it on a day file to see the numbers:
  python3 scripts/voice.py /tmp/day.json

These are tripwires, not a style guide: each one catches a way of writing that no person would say aloud. The guide is
DAILY-EDITION.md and docs/GOLD.md. If a line you believe in is caught, say it another way; never bend a good sentence to
please a number. Nothing here sets a length for a line or asks for a word.
Standard library only.
"""
import json, re, sys

# the small words that hold spoken English together; headline writing drops them
SMALL = set('''a an the this that these those it its he him his she her they them their we us our you your i me my mine
who whom whose which what when where why how there here then than so and but or nor if because though although while until
as at by for from like most else in into of off on onto out over to up with without about after before again between through under down
is are was were be been being am do does did done has have had having can could will would shall should may might must
not no never only just even still also too very all any some every each both either one ones another other same such own
isn’t aren’t wasn’t weren’t don’t doesn’t didn’t hasn’t haven’t hadn’t can’t couldn’t won’t wouldn’t shouldn’t
it’s that’s there’s here’s what’s who’s he’s she’s they’re we’re you’re i’m i’ve you’ve we’ve they’ve he’d she’d they’d
you’d we’d i’d you’ll it’ll they’ll we’ll i’ll he’ll she’ll nobody somebody someone anyone everyone nothing something
anything everything everybody anybody yourself himself herself itself themselves'''.split())

# words that tie a sentence to the one before it
LINK = set('''it its it’s he he’s he’d his him she she’s she’d her they they’re they’d they’ve their them that that’s this these
those so but and or then there there’s because though still also only even you your you’re you’d you’ve you’ll we we’re we’d
we’ve our us what when if which who whoever why how nobody somebody somebody’s everyone one some most another both either
after before by until once now maybe again instead next later neither same such as all none not no never here i my me'''.split())

# verbs that headlines love and people don't say, when ideas or things are doing them
SHOUT = re.compile(r"\b(rattl(?:e|es|ed|ing)|unlock(?:s|ed|ing)|erases?|erased|erasing|blunt(?:s|ed|ing)|bend(?:s|ing) (?:excuses|minds)|spark(?:s|ed|ing)|"
                   r"ignit(?:e|es|ed|ing)|fuel(?:s|led|ling|ed|ing)|(?-i:stok(?:e|es|ed|ing))|spur(?:s|red|ring)|curb(?:s|ed|ing)?|soar(?:s|ed|ing)?|plung(?:e|es|ed|ing)|"
                   r"tumbl(?:e|es|ed|ing)|slam(?:s|med|ming)?|slash(?:es|ed|ing)?|sooth(?:es|ed|ing)|nudg(?:es|ed|ing)|reshap(?:e|es|ed|ing)|"
                   r"revers(?:es) course|scoop(?:s|ed) (?:double|units)|itch(?:es)? so|loosen(?:s|ing) their grip|loom(?:s|ed|ing)|unveil(?:s|ed|ing)?|"
                   r"grappl(?:e|es|ed|ing)|underscor(?:e|es|ed|ing)|highlight(?:s|ed|ing)?|showcas(?:e|es|ed|ing)|bolster(?:s|ed|ing)?|"
                   r"navigat(?:e|es|ing) the|embrac(?:e|es|ing) the|harness(?:es|ed|ing)?|supercharg(?:e|es|ed|ing)|sideswip\w+|upend(?:s|ed|ing)?|"
                   r"pivot(?:s|ed|ing)?|cement(?:s|ed|ing)|cloud(?:s|ed) the|snap(?:s|ped) up|shrug(?:s|ged) off|claw(?:s|ed) back)\b", re.I)

# phrases every machine reaches for, and phrases that promise instead of telling
STOCK = re.compile(r"(remains? to be seen|only time will tell|time will tell|rais(?:es|ed|ing) the stakes|game[- ]chang(?:er|ers)|send(?:s|ing) a (?:clear |strong )?message|"
                   r"at the end of the day|in a world where|in today’s (?:fast-paced |busy )?world|let that sink in|here’s the (?:thing|kicker|twist|catch)|"
                   r"the truth is|the real (?:story|question|reason|secret) is|(?:a |stark |powerful )reminder (?:that|of)|testament to|"
                   r"you won’t believe|the answer (?:may|might|will) surprise|read on\b|find out (?:why|how|what)(?! much)|here’s (?:why|how|what)\b|spoiler|"
                   r"think again|what if (?:i|we) told you|little did|not just (?:a|an|the|about)\b|more than just\b|isn’t just\b|aren’t just\b|wasn’t just\b|"
                   r"deep(?:er)? dive|dive into|delve|tapestry|landscape of|in essence|ultimately,|moreover|furthermore|additionally,|notably,|importantly,|"
                   r"it is (?:important|worth) (?:to note|noting)|it’s worth noting|plays? a (?:crucial|vital|key|pivotal) role|crucial\b|pivotal|"
                   r"wide-ranging implications|closely watched|all eyes (?:are )?on|being (?:closely )?watched|what happens next|stay tuned)", re.I)

NEG = re.compile(r"(\b(?:not|never|no|nobody|nothing|neither)\b|n’t\b)", re.I)
QUOTED = re.compile(r'“[^”]*”')
WORDS = re.compile(r"[A-Za-z\u00C0-\u024F]+(?:[’'-][A-Za-z\u00C0-\u024F]+)*|[₹$€£]?\d[\d,.:]*%?")
TERM = re.compile(r'\{([^|{}]+)\|([^{}]+)\}')
YOU = re.compile(r"\b(you|your|yours|you’re|you’d|you’ve|you’ll|yourself|we|us|our|ours|we’re|we’d|we’ve|we’ll)\b", re.I)


TEXTBOOK = re.compile(r"\b(?:\w+[ -]){1,3}(?:effect|bias|principle|paradox|fallacy|heuristic|theorem|hypothesis|theory|dilemma|syndrome|illusion)\b", re.I)


def norm(t):
    return re.sub(r'\s+', ' ', TERM.sub(r'\1', str(t or '')).replace("'", '’')).strip()


def words(t):
    return WORDS.findall(norm(t))


def sents(t):
    """sentences; a full stop inside a number, an initial or 'p.m.' does not end one"""
    t = re.sub(r'\b(a|p)\.m\.', r'\1m', norm(t), flags=re.I)
    t = re.sub(r'\b(Dr|Mr|Mrs|Ms|St|No|vs|U\.S|U\.K|U\.N|[A-Z])\.(?=\s)', r'\1', t)
    return [x.strip() for x in re.split(r'(?<=[.!?])[”’)]*\s+(?=[“‘(]?[A-Z0-9₹$\u0900-\u097F])', t) if re.search(r'\w', x)]


def small_share(t):
    w = [x.lower() for x in words(t) if not re.match(r'[₹$€£]?\d', x)]
    return sum(x in SMALL for x in w) / len(w) if w else 1.0


def linked_share(ss):
    """how many sentences after the first lean on what came before (one of their first five words, or a 'you')"""
    if len(ss) < 2:
        return 1.0
    n = 0
    for s in ss[1:]:
        w = [x.lower() for x in words(s)]
        n += any(x in LINK for x in w[:5]) or any(x in ('so', 'but', 'because', 'too', 'though', 'then', 'they', 'you', 'your', 'that’s') for x in w)
    return n / (len(ss) - 1)


def flips(text):
    """'It isn't X. It's Y', 'not X but Y', 'X isn't Y, it's Z': the one shape a reader starts to hear"""
    out, ss = [], sents(QUOTED.sub('“…”', norm(text)))
    for s in ss:
        if re.search(r"(?:n’t|\bnot|\bnever|\bless)\b[^.;:?!]{2,60}(?:,|;|:|\s[–-])\s*(?:it’s|it is|it was|they’re|they are|he’s|he was|she’s|you’re|but (?:to|the|a|an|because|about|for|what|from|by|with|in|on|out)\b)", s, re.I) \
                or re.search(r"\bnot (?:because|for|to|about|a|the|by|from) [^.;?!]{2,50}\bbut\b", s, re.I) or re.search(r"^not [^.;?!]{2,50}\bbut\b", s, re.I):
            out.append(s)
    for a, b in zip(ss, ss[1:]):
        wa, wb = [x.lower() for x in words(a)], [x.lower() for x in words(b)]
        if not wa or not wb or len(wa) > 18 or len(wb) > 18 or not NEG.search(a) or NEG.search(' '.join(wb[:6])):
            continue
        fa, fb = re.sub(r'’.*', '', wa[0]), re.sub(r'’.*', '', wb[0])
        be = re.search(r"\b(is|are|was|were|do|does|did|has|have|can|will)n’t\b|\b(is|are|was|were|has|have|will|did|do|does) (?:not|never|no)\b", a, re.I)
        if be and fa == fb and fa in ('it', 'they', 'he', 'she', 'you', 'we'):
            out.append(a + ' ' + b)
        elif be and (fa == fb or fb in ('it', 'they', 'he', 'she', 'that')) and re.search(r"(’s|’re|\b(?:is|are|was|were|did|does|do|run|went|need|needs|wants?)\b)", ' '.join(wb[:4])):
            out.append(a + ' ' + b)
    return out


def ings(s):
    """a sentence that ends in ', turning ...' or ', lowering ...': the tail of a news wire"""
    if len(words(s.rsplit(',', 1)[0])) < 6:
        return None
    return re.search(r",\s+(?!including|depending|according|beginning|starting|speaking|counting)(?:\w+ly )?[a-z]{3,}ing\b[^,.;?!]{3,}[.!?]?$", s)


def face_faults(p):
    """what is wrong with how one post's face (top, turn, line) sounds; [] when nothing trips"""
    out = []
    top, turn, line = norm(p.get('top')), ' '.join(norm(x) for x in p.get('turn') or []), norm(p.get('line'))
    grim, sh = p.get('mood') == 'grim', p.get('sub') == 'shayari'
    face = f'{top} {turn} {line}'
    ts = sents(turn)
    for name, t, lo in (('top', top, .14), ('turn', turn, .43), ('line', line, .33)):
        w = words(t)
        if len(w) >= (9 if name == 'line' else 7) and small_share(t) < lo and not (name == 'top' and '“' in t):   # one word tips a very short line
            out.append(f'{name} reads like a headline: only {round(100 * small_share(t))}% of its words are the small words people use when they talk '
                       f'(the, it, you, so, because). Say it to a friend and write down what you said: “{t[:90]}”')
    if len(ts) >= 3 and linked_share(ts) < .4:
        out.append(f'turn is separate sentences side by side: only {round(100 * linked_share(ts))}% of them lean on the one before. Each sentence '
                   'should need the last one (it, that, so, but, because, then, you)')
    short = [s for s in ts if len(words(s)) <= 5]
    if len(ts) >= 4 and len(short) / len(ts) > .55:
        out.append(f'turn is chopped up: {len(short)} of its {len(ts)} sentences have five words or fewer. Join them into sentences a person would say')
    for f, t in (('top', top), ('turn', turn), ('line', line)):
        for s in sents(t):
            n = len(words(s))
            if n > 34:
                out.append(f'{f} has a sentence of {n} words; nobody can say it in one breath: “{s[:80]}…”')
            if ings(s) and (f != 'turn' or sum(bool(ings(x)) for x in ts) > 1):
                out.append(f'{f} ends a sentence like a news wire (“…{s[-60:]}”). Give the last part its own sentence')
        m = SHOUT.search(t)
        if m:
            out.append(f'{f} uses “{m.group(0)}”, a word from headlines. What would you say aloud?')
    if not grim and not YOU.search(face) and not _person(p, face):
        out.append('nobody is in it: no “you”, no “we”, no person with a name. Who does this happen to?')
    if re.match(r"(how|why|what|which|can|could|do|does|did|is|are|will|who|where|when)\b[^.!]*\?$", top, re.I) and not sh:
        out.append('top only asks a question. Open with the thing itself: what somebody does, says or sees')
    m = TEXTBOOK.search(f'{top} {turn}')
    if m:
        out.append(f'the face says “{m.group(0)}”, the name from the textbook. Tell what happens to people; the name can come in more')
    if any(len(words(x)) >= 5 and x and _run(x, turn) for x in (line,)):
        out.append('line repeats the turn’s own words. It should be the thing the reader could not have said a minute ago')
    return out


def all_faults(p):
    """stock phrases and dashes anywhere the reader sees"""
    out = []
    bits = [('top', p.get('top')), ('line', p.get('line'))] + [('turn', x) for x in p.get('turn') or []]
    for x in p.get('more') or []:
        bits += [('more', x)] if isinstance(x, str) else [('more', x.get('q')), ('more', x.get('a'))] if isinstance(x, dict) else []
    for f, t in bits:
        t = norm(t)
        m = STOCK.search(t)
        if m:
            out.append(f'{f} says “{m.group(0)}”, which everybody’s machine says. Cut it or say the real thing')
        if re.search(r'[—]|\s–\s', t):
            out.append(f'{f} has a dash. Use a full stop, a comma or “and”: “{t[:70]}”')
        if re.search(r'!(?!”)', t):
            out.append(f'{f} has an exclamation mark; let the reader be the one who is surprised')
    ms = [x if isinstance(x, str) else str((x or {}).get('a', '')) for x in p.get('more') or []]
    mt = ' '.join(ms)
    if len(words(mt)) >= 40 and small_share(mt) < .42:
        out.append(f'more reads like a report ({round(100 * small_share(mt))}% small words). It is the same person still talking')
    face = ' '.join([norm(p.get('top'))] + [norm(x) for x in p.get('turn') or []])
    if ms and _run(mt, face, 8):
        out.append(f'more says again what the face already said (“{_run(mt, face, 8)}”). Start from what the reader now knows')
    return out


def _run(a, b, n=5):
    wa, wb = [x.lower() for x in words(a)], [x.lower() for x in words(b)]
    g = {tuple(wb[i:i + n]) for i in range(len(wb) - n + 1)}
    for i in range(len(wa) - n + 1):
        if tuple(wa[i:i + n]) in g:
            return ' '.join(wa[i:i + n])
    return ''


def _person(p, face):
    return bool(p.get('who') or (p.get('verse') or {}).get('by') or re.search(r"(?<=[a-z,] )(?:[A-Z][a-z]+ ){1,2}[A-Z][a-z]+", face)
                or re.search(r"\b(he|she|her|his|him|mother|father|friend|people|men|women|child|children)\b", face, re.I))


if __name__ == '__main__':
    d = json.load(open(sys.argv[1], encoding='utf-8'))
    for p in d['posts']:
        turn = ' '.join(p['turn'])
        print(f"{p['key'][:30]:30} small top {small_share(p['top']):.2f} turn {small_share(turn):.2f} line {small_share(p['line']):.2f} "
              f"linked {linked_share(sents(turn)):.2f} flips {len(flips(turn + ' ' + p['line']))}")
        for x in face_faults(p) + all_faults(p):
            print('    -', x)
