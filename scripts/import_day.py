#!/usr/bin/env python3
"""Add one new day to data/ after it passes scripts/check_day.py.

Usage: python3 scripts/import_day.py <incoming-day.json> [--today YYYY-MM-DD] [--redo | --correct]

It refuses, and changes nothing, when:
- the incoming day fails the checker;
- a file for that date already exists (a past day is never overwritten);
- the date is not newer than the newest day already published;
- the date is not today or yesterday in India (IST), so a stale or future file never goes out.
--redo (a planned redo, DAILY-EDITION "Redo of today"): replaces the day only when it is today in India and the
newest published day. Its old entries leave data/index.json and data/history-YYYY-MM.json and its old spoken
briefing (data/audio/brief-DATE.*) is removed, so the briefing is made again. A past day is still never replaced.
--correct (AGENTS.md "If something breaks": a published day with a wrong fact): replaces any published day,
past or today, only when run by hand on the person's own ask, never by a workflow or the daily run. The corrected
day keeps every key the published day had (later days link to them), must pass the checker by its own date's
rules, and data/latest.json changes only when it is the newest day. Its old spoken briefing is removed; make it
again with the workflow "Make the spoken briefing" (run it by hand with that date). Then run
python3 scripts/check_day.py --all: every later day must still pass.
On success it writes data/day-DATE.json and data/latest.json (byte-identical), appends the day to
data/index.json and every non-world card to data/history-YYYY-MM.json, and prints "IMPORTED DATE".
Standard library only.
"""
import json, os, sys, glob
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


def write(path, text):
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(text)
    os.replace(tmp, path)


def main(argv):
    if not argv:
        print(__doc__)
        return 2
    src = argv[0]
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
        gone = sorted({c['key'] for _, _, c in check_day.cards(old)} - {c.get('key') for _, _, c in check_day.cards(d)})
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
    idx.setdefault('days', []).append(dict(sorted({'date': ds, **{k: len(d.get(k) or []) for k in check_day.KINDS}}.items())))
    idx['days'].sort(key=lambda e: e.get('date', ''))
    # history
    hp = os.path.join(DATA, f'history-{ds[:7]}.json')
    hist = json.load(open(hp, encoding='utf-8')) if os.path.exists(hp) else {'month': ds[:7], 'entries': []}
    if redo or correct:
        hist['entries'] = [e for e in hist.get('entries', []) if e.get('d') != ds]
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
        for f in glob.glob(os.path.join(DATA, 'audio', f'brief-{ds}.*')):
            os.remove(f)
    # the one dictionary of terms (scripts/terms.py, DATA-SPEC 3.26) follows every import, correction and redo
    import subprocess
    subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'terms.py')], check=True)
    print(f'{"REDONE" if redo else "CORRECTED" if correct else "IMPORTED"} {ds}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
