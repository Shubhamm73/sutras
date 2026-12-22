#!/usr/bin/env python3
"""One dictionary for the whole app (his item 4, 22 Dec; DATA-SPEC 3.26).

Builds data/terms.json from every published day in data/ and the starter library lib/timeless.json: each card's gloss
[term, meaning, example] and its expert terms xp.terms [term, meaning]. The app underlines the first use of any of these
terms in a story (text, quiz and Expert alike) so a tap gives its meaning; words the reader has already opened stop
being underlined. Nothing here is written by hand: import_day.py runs this after each import.

Run: python3 scripts/terms.py          (writes data/terms.json)
     python3 scripts/terms.py --check  (fails when data/terms.json is out of date)
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data', 'terms.json')
KINDS = ('news', 'markets', 'world', 'lessons', 'timeless', 'poems', 'wow', 'memes')
BAD = re.compile(r'[<>"`\\]')
# A term is underlined across the app ("a": 1) only when it can't be an everyday word or a phrase of one story. A card's gloss
# often explains a phrase in its own words ("all said no", "too expensive", "available"); those stay on the card that defines
# them. So "a" is 1 for: an acronym; a word or phrase with an accent (Sanskrit, Hindi); a single word written as a concept
# (capitalised, 5+ letters) that is not an ordinary English word (AUTO_STOP); and a phrase of two to four words with no small
# or everyday word in it (FUNC), written as a concept (capitalised) or chosen by an expert layer (xp.terms). Others (real,
# lock, salt, cloud, already spent) are underlined only on the card that defines them, so a common word never gets a wrong
# meaning.
AUTO_STOP = set('''contrast feedback frequency interface screening endurance alignment refrain booster decider seeding layering
erasure diction jamming rackets barcode anarchy arousal metaphor couplet republic dissent extinction displacement consolidation
signalling streamline interception meditations respiration legitimacy normalization sterilisation siddhartha starship sorbonne
reciprocity ultimatum redaction symbology hallucination falsification personification
superposition protectorate fraternisation antithesis density rhythm brine partition haircut molasses cynicism outlier
latency dystopia rhythm enzyme chromosome deflation liquidity'''.split())
FUNC = set('''a an the all by how it its did not none no were was is are one two three four five six seven eight nine ten many from
they them with your you to look more less fewer clearly different broadly closer nothing making made what who why when this that
these those be been do does can could will would should if or and but so as at on in into out up down over under than then there
their our we us i me my he she his her very just only also already too slightly straight quiet patient week weeks day days month
months year years kept likely secret offensive series lead'''.split())


def auto_ok(t, expert=False):
    if re.search(r'[^\x00-\x7f]', t):
        return 1
    if re.fullmatch(r'[A-Z0-9/&.\-]{2,8}', t) and sum(ch.isupper() for ch in t) >= 2:
        return 1
    ws = t.split()
    if len(ws) == 1:
        if '-' in t:
            return 1 if (t[:1].isupper() or expert) and not any(w.lower() in FUNC for w in t.split('-')) else 0
        return 1 if t[:1].isupper() and len(t) >= 5 and t.lower() not in AUTO_STOP else 0
    if len(ws) > 4 or any(w.lower().strip("’'") in FUNC for w in re.split(r'[\s-]+', t)):
        return 0
    return 1 if (t[:1].isupper() or expert) else 0


def cards(d):
    for k in KINDS:
        v = d.get(k)
        if isinstance(v, list):
            for c in v:
                if isinstance(c, dict):
                    yield c


def build():
    found = {}

    def add(term, meaning, example, day, expert=False):
        if not (isinstance(term, str) and isinstance(meaning, str)):
            return
        t, m = term.strip(), meaning.strip()
        if not (2 <= len(t) <= 40 and 8 <= len(m) <= 160) or BAD.search(t + m):
            return
        if re.fullmatch(r'[\d.,+%₹$€£−–\- ]+', t):
            return
        k = t.lower()
        e = example.strip() if isinstance(example, str) and not BAD.search(example) else ''
        old = found.get(k)
        # a gloss with an example beats an expert term without one; otherwise the newest meaning wins
        if old and old[2] and not e:
            old[4] = old[4] or expert
            return
        found[k] = [t, m, e[:140], day, expert or bool(old and old[4])]

    days = sorted(glob.glob(os.path.join(ROOT, 'data', 'day-*.json')))
    lib = os.path.join(ROOT, 'lib', 'timeless.json')
    srcs = [(lib, 'starter')] if os.path.exists(lib) else []
    srcs += [(f, os.path.basename(f)[4:14]) for f in days]
    for f, day in srcs:
        try:
            d = json.load(open(f, encoding='utf-8'))
        except Exception:
            continue
        items = d if isinstance(d, list) else list(cards(d))
        if isinstance(d, dict) and isinstance(d.get('cards'), list):
            items = d['cards']
        for c in items:
            if not isinstance(c, dict):
                continue
            for g in c.get('gloss') or []:
                if isinstance(g, list) and len(g) >= 2:
                    add(g[0], g[1], g[2] if len(g) > 2 else '', day)
            xp = c.get('xp')
            if isinstance(xp, dict):
                for t in xp.get('terms') or []:
                    if isinstance(t, list) and len(t) >= 2:
                        add(t[0], t[1], '', day, True)
    terms = [found[k][:3] + [auto_ok(found[k][0], found[k][4])] for k in sorted(found)]
    return json.dumps({'v': 1, 'terms': terms}, ensure_ascii=False, separators=(',', ':'))


def main(argv):
    text = build()
    if '--check' in argv:
        cur = open(OUT, encoding='utf-8').read() if os.path.exists(OUT) else ''
        if cur != text:
            print('data/terms.json is out of date: run python3 scripts/terms.py')
            return 1
        print('data/terms.json is up to date')
        return 0
    open(OUT, 'w', encoding='utf-8').write(text)
    print(f'wrote data/terms.json: {len(json.loads(text)["terms"])} terms, {len(text)} bytes')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
