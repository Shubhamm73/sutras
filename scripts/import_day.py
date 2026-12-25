#!/usr/bin/env python3
"""Add one new day to data/ after it passes scripts/check_day.py.

Usage: python3 scripts/import_day.py <incoming-day.json> [--today YYYY-MM-DD] [--redo | --correct]
       python3 scripts/import_day.py <table.json> --markets YYYY-MM-DD

It refuses, and changes nothing, when:
- the incoming day fails the checker;
- a file for that date already exists (a past day is never overwritten);
- the date is not newer than the newest day already published;
- the date is not today or yesterday in India (IST), so a stale or future file never goes out.
--redo (a planned redo, DAILY-EDITION "Redo of today"): replaces the day only when it is today in India and the
newest published day. Its old entries leave data/index.json and data/history-YYYY-MM.json. A past day is still never replaced.
The recording costs the owner money, so a changed day never makes it again: it stays, without the parts whose words changed
(scripts/make_briefing.py: a day is recorded once).
--correct (AGENTS.md "If something breaks": a published day with a wrong fact): replaces any published day,
past or today, only when run by hand on the person's own ask, never by a workflow or the daily run. The corrected
day keeps every key the published day had (later days link to them), must pass the checker by its own date's
rules, and data/latest.json changes only when it is the newest day. The recording stays the same way. Then run
python3 scripts/check_day.py --all: every later day must still pass.
--markets: puts only the market table ({"rows": [...]}, docs/FORMAT.md) into a published format 3 day, row by row, by hand on the
person's own ask. The posts, the recording, the index and the history stay as they are.
A format 3 day (docs/FORMAT.md): a post that fails the checker, or whose source page is gone or doesn't hold its proof
(--live opens them), is left out with a warning and the rest is put in order again and published, as long as day3.MIN_LIVE
posts are left. `made` records the rules version, the checks, what was left out, whether the writer's second read was whole (`bar`:
"passed", or what is missing) and the mark of the words to be spoken (`text`). A weak `bar` never holds back a day, only its recording.
On success it writes data/day-DATE.json and data/latest.json (byte-identical), appends the day to
data/index.json and every non-world card to data/history-YYYY-MM.json, and prints "IMPORTED DATE".
Standard library only.
"""
import json, os, re, sys, glob
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_day  # noqa: E402

DATA = check_day.DATA
IST = timezone(timedelta(hours=5, minutes=30))
HIST_KIND = {'news': 'news', 'markets': 'markets', 'lessons': 'lesson', 'poems': 'poem', 'timeless': 'timeless'}


def fail(msg):
    print('REFUSED: ' + msg)
    sys.exit(1)


def compact(d):
    return json.dumps(d, ensure_ascii=False, separators=(',', ':'), sort_keys=True)


def without_pages(p, gone):
    """the same post without some of its source pages and the proofs that stood on them"""
    keep = [i for i, (_, u) in enumerate(p['s'], 1) if u not in gone]
    return {**p, 's': [p['s'][i - 1] for i in keep], 'proof': [[keep.index(n) + 1, q] for n, q in p['proof'] if n in keep]}


def fill_mkt(d, now=None):
    """the market table, row by row: a row that stands goes in, and in place of one that is missing or fails the check the
    last good one stays, with the day it closed on (`kept`). So one doubtful figure never empties the table"""
    import day3
    m = d.get('mkt')
    bad = day3.mkt_faults(m, d['date'], now) if 'mkt' in d else {'': 'is missing from the day file'}
    for l, x in bad.items():
        print(f'::warning title=Markets, {l or "the table"}::{x}')
    got = {} if '' in bad else {r['l']: r for r in m['rows'] if r['l'] not in bad}
    last = {}
    for f in sorted(glob.glob(os.path.join(DATA, 'day-*.json')), reverse=True):
        if os.path.basename(f)[4:14] < d['date']:
            q = (json.load(open(f, encoding='utf-8')).get('mkt') or {})
            for r in q.get('rows', []) if isinstance(q, dict) else []:
                if r.get('d'):
                    last.setdefault(r['l'], r)
        if len(last) == len(day3.MKT):
            break
    rows = []
    for l in day3.MKT:
        a, b = got.get(l), last.get(l)
        if b and (not a or a['d'] < b['d']):
            rows.append({**b, 'kept': True})
            print(f'Markets: {l} keeps its close of {b["d"]}')
        elif a:
            rows.append(a)
    d.pop('mkt', None)
    if rows:
        d['mkt'] = {'rows': rows}


def kind_of(x):
    """a fault of the day without its names, figures and quotes: the same fault before and after a post was left out"""
    return re.sub(r'“[^”]*”|\d+|\b[a-z0-9]+(?:-[a-z0-9]+)+\b|[^a-zA-Z ]', ' ', x).split(';')[0].split()[:9]


def clean3(d, live):
    """(the day without the posts that fail, the lines to report)"""
    import day3
    left_out, note, bar = [], 'sources not opened', day3.bar_faults(d)
    before = [kind_of(x) for x in day3.day_faults(d, live=True)]   # what was wrong with the day as it was handed in
    by, _ = day3.faults(d)
    if live:
        pages = {}
        def fetch(u):
            if u not in pages:
                pages[u] = day3.C.fetch_page(u)
            return pages[u]
        lb, note = day3.live_faults(d, fetch)
        print('Sources: ' + note)
        if day3.OPENED['ok'] < .4 * day3.OPENED['of']:
            fail(f'only {day3.OPENED["ok"]} of {day3.OPENED["of"]} source pages opened, so nothing could be checked and nothing was written. Run it again')
        for p in day3.posts_of(d):   # a page that is gone goes; the post stays when its other pages carry it
            f = lb.get(p.get('key')) or []
            gone = [u for _, u in p.get('s') or [] if pages.get(u, ('',))[0] == 'gone']
            if not gone or p['key'] in by:
                continue
            q = without_pages(p, gone)
            one = {'date': d['date'], 'posts': [q]}
            if q['s'] and q['proof'] and p['key'] not in day3.faults(one)[0] and not day3.live_faults(one, fetch)[0]:
                print(f'::warning title={p["key"]}: a source was left out::{", ".join(gone)} does not open; its other pages carry the post')
                p.update(q)
                lb.pop(p['key'])
        for k, f in lb.items():
            by.setdefault(k, []).extend(f)
    # a photo or a scene that fails costs the post only its photo or its scene: the app draws a fitting one
    for p in day3.posts_of(d):
        f = by.get(p.get('key'))
        for part, rx in (('ph', r'ph\b|this photo|the photo|with a photo'), ('scene', r'scene|a grim post uses scene')):
            if f and any(re.match(rx, x) for x in f):
                print(f'::warning title={p["key"]}: {part} left out::' + next(x for x in f if re.match(rx, x)))
                p.pop(part, None)
                f[:] = [x for x in f if not re.match(rx, x)]
        if f == []:
            by.pop(p['key'])
    for k, f in by.items():
        left_out.append([k, f[0]])
        for x in f:
            print(f'::warning title=Left out: {k}::{x}')
    keep = [p for p in day3.posts_of(d) if p.get('key') not in by]
    if len(keep) < day3.MIN_LIVE:
        fail(f'only {len(keep)} posts pass, and a day needs {day3.MIN_LIVE}; nothing was written, and readers keep the day before')
    d = {k: v for k, v in d.items() if k not in ('cut', 'made', 'read', 'raised')}
    d['posts'] = keep
    if day3.order_faults(keep):   # the order is the easiest thing to put right, so it never costs a morning
        d['posts'] = day3.arrange(keep)
    day = day3.day_faults(d, live=True)
    off = [x for x in day if x in day3.order_faults(d['posts'])]   # a kind that is missing is no reason to show yesterday
    day = [x for x in day if x not in off]
    for x in off:
        print('::warning::' + x)
    day = [x for x in day if not x.startswith('mkt')]   # a figure never costs the day, nor the other figures
    fill_mkt(d)
    # leaving a post out, and putting the rest in order, can set two alike side by side. That is ours, not the writer's, and never costs the day
    ours = [x for x in day if left_out and kind_of(x) not in before and 'same idea' not in x and 'share a key' not in x]
    day = [x for x in day if x not in ours]
    for x in ours:
        print('::warning::after leaving a post out: ' + x)
    d['made'] = {'rules': day3.RULES, 'at': datetime.now(IST).replace(microsecond=0).isoformat(),
                 'checks': ['format', 'voice', 'proofs copied', 'no repeats'] + ([note] if live else []),
                 'left_out': left_out, 'bar': bar or 'passed', 'text': day3.script_hash(d)}
    for x in bar:
        print(f'::warning title=Second read not whole, so this day will not be recorded::{x}')
    if day:
        for x in day:
            print('::error::' + x)
        fail('the day as a whole did not pass (above); nothing was written')
    print(f'PASS {d["date"]}: {len(d["posts"])} posts, {len(left_out)} left out, rules {day3.RULES}')
    return d


def write(path, text):
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(text)
    os.replace(tmp, path)


def later(prev, dd):
    """a later `updated` than the copy it replaces, still on its own day, so a phone that opened the earlier copy takes the new one"""
    end = datetime(dd.year, dd.month, dd.day, 23, 59, 59, tzinfo=IST)
    t = min(datetime.now(IST).replace(microsecond=0), end)
    try:
        t = max(t, min(datetime.fromisoformat(prev) + timedelta(seconds=1), end))
    except (TypeError, ValueError):
        pass
    return t.isoformat()


def markets(src, ds):
    import day3
    out = os.path.join(DATA, f'day-{ds}.json')
    if not re.fullmatch(r'\d{4}-\d\d-\d\d', ds) or not os.path.exists(out):
        fail(f'{ds} is not published')
    d, m = json.load(open(out, encoding='utf-8')), json.load(open(src, encoding='utf-8'))
    if d.get('fmt') != 3:
        fail(f'{ds} is from before format 3 and stays as it is')
    bad = day3.mkt_faults(m, ds)
    if bad or not m['rows']:
        fail('; '.join(f'{k or "the table"}: {x}' for k, x in bad.items()) or 'the table has no rows')
    d['mkt'] = m
    fill_mkt(d)
    d['updated'] = later(d.get('updated'), datetime.strptime(ds, '%Y-%m-%d'))
    write(out, compact(d))
    lp = os.path.join(DATA, 'latest.json')
    if json.load(open(lp, encoding='utf-8')).get('date') == ds:
        write(lp, compact(d))
    print(f'MARKETS {ds}')
    return 0


def keep_recording(d, ds):
    """a paid recording outlives a correction: the parts whose words are still the day's stay, the others leave the list, and
    the app passes over a post that has no part"""
    import make_briefing as M
    jp = os.path.join(DATA, 'audio', f'brief-{ds}.json')
    if not os.path.exists(jp):
        return
    j = json.load(open(jp, encoding='utf-8'))
    now = {}
    for p in M.script(d):
        k = (p['ch'], p.get('to'))
        now[k] = f'{now[k]} {p["say"]}' if k in now else p['say']
    parts = [p for p in j.get('parts') or [] if p.get('ch') in ('hello', 'bye') or now.get((p.get('ch'), p.get('to'))) == p.get('say')]
    gone = [p.get('to') or p.get('ch') for p in j.get('parts') or [] if p not in parts]
    if gone:
        j['parts'] = parts
        write(jp, json.dumps(j, ensure_ascii=False, separators=(',', ':')))
        print(f'::warning title=The recording no longer says these::{", ".join(gone)}. It is not made again by itself: a second one is paid for, only on the owner\'s word')


def main(argv):
    if not argv:
        print(__doc__)
        return 2
    src = argv[0]
    if '--markets' in argv:
        return markets(src, (argv[argv.index('--markets') + 1:] or [''])[0])
    today = datetime.now(IST).date()
    if '--today' in argv:
        today = datetime.strptime(argv[argv.index('--today') + 1], '%Y-%m-%d').date()
    try:
        raw = open(src, encoding='utf-8').read().strip()
        d = json.loads(raw)
    except Exception as ex:
        fail(f'the incoming file is not valid JSON ({ex})')
    ds = d.get('date') if isinstance(d, dict) else None
    if not isinstance(ds, str):
        fail('the incoming day has no date')
    out = os.path.join(DATA, f'day-{ds}.json')
    redo = '--redo' in argv
    correct = '--correct' in argv
    if redo and correct:
        fail('use --redo or --correct, not both')
    days = sorted(glob.glob(os.path.join(DATA, 'day-*.json')))
    newest = os.path.basename(days[-1])[4:14] if days else '0000-00-00'
    try:
        dd = datetime.strptime(ds, '%Y-%m-%d').date()
    except ValueError:
        fail(f'date {ds!r} is not YYYY-MM-DD')
    if correct:
        if not os.path.exists(out):
            fail(f'{ds} is not published; --correct only replaces a published day')
        old = json.load(open(out, encoding='utf-8'))
        keys = lambda x: {p.get('key') for p in x.get('posts') or []} | {c.get('key') for _, _, c in check_day.cards(x)}
        gone = sorted(keys(old) - keys(d)) if d.get('fmt') == 3 else sorted({c['key'] for _, _, c in check_day.cards(old)} - {c.get('key') for _, _, c in check_day.cards(d)})
        if gone:
            fail(f'a correction keeps every key of the published day; missing: {", ".join(gone[:6])}')
    elif redo:
        if dd != today:
            fail(f'a redo replaces only today in India ({today}); {ds} is a past day and is never overwritten')
        if not os.path.exists(out) or ds != newest:
            fail(f'a redo replaces a published today; {ds} is not the newest published day ({newest})')
    else:
        if os.path.exists(out):
            fail(f'{ds} is already published; a past day is never overwritten (a planned redo of today uses --redo)')
        if ds <= newest:
            fail(f'{ds} is not newer than the newest published day {newest}')
        if not (today - timedelta(days=1) <= dd <= today):
            fail(f'{ds} is not today or yesterday in India ({today})')
    if (redo or correct) and os.path.exists(out):
        # a correction or a redo always carries a later `updated` than the copy it replaces, still on its own day, so a
        # phone that opened the earlier copy of today takes the new one when the network brings it (app: 25-start, __drNet)
        prev = json.load(open(out, encoding='utf-8')).get('updated', '')
        end = datetime(dd.year, dd.month, dd.day, 23, 59, 59, tzinfo=IST)
        now = datetime.now(IST).replace(microsecond=0)
        cand = min(now, end)
        try:
            pv = datetime.fromisoformat(prev)
            if cand <= pv:
                cand = min(pv + timedelta(seconds=1), end)
        except ValueError:
            pass
        if str(d.get('updated', '')) <= cand.isoformat():
            d['updated'] = cand.isoformat()
    fmt3 = d.get('fmt') == 3
    if fmt3:
        d = clean3(d, '--live' in argv)
        if correct:   # a published day keeps the rules it was made under
            d['made']['rules'] = (old.get('made') or {}).get('rules') or d['made']['rules']
            if (old.get('made') or {}).get('bar') == 'passed':   # one corrected fact doesn't undo the writer's second read
                d['made']['bar'] = 'passed'
        text = compact(d)
    else:
        text = compact(d)
        D = check_day.check(out, text)
        if not check_day.report(D):
            fail('the day did not pass the checker; nothing was written')

    # index.json
    ip = os.path.join(DATA, 'index.json')
    idx = json.load(open(ip, encoding='utf-8'))
    if redo or correct:
        idx['days'] = [e for e in idx.get('days', []) if e.get('date') != ds]
    if any(e.get('date') == ds for e in idx.get('days', [])):
        fail(f'index.json already lists {ds}')
    if fmt3:
        idx.setdefault('days', []).append({'date': ds, 'fmt': 3, 'posts': len(d['posts'])})
    else:
        idx.setdefault('days', []).append(dict(sorted({'date': ds, **{k: len(d.get(k) or []) for k in check_day.KINDS}}.items())))
    idx['days'].sort(key=lambda e: e.get('date', ''))
    # history
    hp = os.path.join(DATA, f'history-{ds[:7]}.json')
    hist = json.load(open(hp, encoding='utf-8')) if os.path.exists(hp) else {'month': ds[:7], 'entries': []}
    if redo or correct:
        hist['entries'] = [e for e in hist.get('entries', []) if e.get('d') != ds]
    for p in d.get('posts') or []:
        e = {'k': p['key'], 'kind': 'post', 'tp': p['sub'], 't': p['top'], 'fp': check_day.fingerprint(p['top']), 'i': p['idea'],
             'c': ' '.join(p['turn'])[:160], 'l': p['line'], 'd': ds, 'lv': 1}
        for a, b in (('corner', 'cn'), ('shelf', 'sh'), ('do', 'do')):
            if p.get(a):
                e[b] = p[a]
        if p.get('who') and p.get('work') and p['sub'] in ('book', 'thinkers'):
            e['wk'] = check_day.work_id({'a': p['who'], 'w': p['work']})
            e['wa'] = ' '.join(sorted(check_day.idea_stems(p['who'])))
        hist['entries'].append(e)
    for kind, i, c in check_day.all_cards(d):
        if kind == 'world':
            continue
        e = {'k': c['key'], 'kind': HIST_KIND[kind], 'tp': c['tp'], 't': c['t'],
             'fp': check_day.fingerprint(c['t']), 'c': str(c.get('b', ''))[:160], 'd': ds,
             'lv': c.get('lv', 1), 'fx': c.get('fx', '')}
        if c.get('by'):
            e['by'] = c['by']
        if kind == 'lessons':  # what the no-repeat rule compares against (check_day.check_lessons_deep)
            if c.get('idea'):
                e['i'] = c['idea']
            if c.get('fs'):
                e['fs'] = c['fs']
            if isinstance(c.get('wk'), dict):
                e['wk'] = check_day.work_id(c['wk'])
                e['wa'] = ' '.join(sorted(check_day.idea_stems(c['wk'].get('a', ''))))
                e['wkk'] = c['wk'].get('k')
        hist['entries'].append(e)

    write(out, text)
    if ds >= newest:
        write(os.path.join(DATA, 'latest.json'), text)
    write(ip, json.dumps(idx, ensure_ascii=False))
    write(hp, json.dumps(hist, ensure_ascii=False))
    if redo or correct:
        keep_recording(d, ds)
    # the one dictionary of terms (scripts/terms.py, DATA-SPEC 3.26) follows every import, correction and redo
    import subprocess
    subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'terms.py')], check=True)
    print(f'{"REDONE" if redo else "CORRECTED" if correct else "IMPORTED"} {ds}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
