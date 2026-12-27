#!/usr/bin/env python3
"""The last look before the site changes: what may stop it, and what may not (Shubham, 27 Dec 2026: "make sure this should never happen again").

That morning a finished edition, recorded and on main, stayed off the site: the last check knew only weekdays, and it was the first Sunday.

Usage: python3 scripts/last_look.py [--root dist]          run by .github/workflows/deploy.yml, after tools/publish.mjs. Exit 0: put it on the site

1. The part `opens`: the page opens at phone, tablet and laptop size, holds the day's posts with their words, and a post opens. Then every tap, at the
   same sizes. Each failure is looked at twice. Both clean: it goes.
2. Something fails, and nothing a reader waits for is held back (only the app changed): it stops, and the site stays as it is.
3. Something fails, and there are posts, a recording or a correction to bring: they go, with the app the site has now. The new app stays back.
   When the app is the one the site has already, the fault is the check's or a small one readers have today: it goes as it is.
4. But `opens` must be clean in the folder that goes. A fault in the posts themselves stops the day here, as it should.
The run then goes red at its end, after the day is live, so that nobody misses the fault (held=yes)."""
import json, os, subprocess, sys, urllib.request

SITE = 'https://sutras.singh-shubhamm73.workers.dev/'
APP = ['index.html', 'sw.js', 'manifest.webmanifest', 'privacy.html', 'signed-in.html']   # what readers run; the pictures and the library only ever grow
BRINGS = ['data', 'lib']


def decide(opens, full, live, app_same, brings, old_app):
    """(go, held, why). opens() and full() look at the folder; old_app() puts the site's own app in it. Each is called only when it is needed"""
    fine = opens()
    if fine and full():
        return True, False, 'every tap is right'
    if not live:
        return False, True, 'the look fails, and which app the site has is not known'
    if not brings:
        return False, True, 'the look fails and only the app changed: the site stays as it is'
    if not app_same:
        fine = old_app() and opens()
    if not fine:
        return False, True, 'the page itself does not open rightly with these posts'
    return True, True, 'the posts go live' + ('' if app_same else ' with the app the site has now; the new app stays back')


def ok(*a, **k):
    return subprocess.run(a, **k).returncode == 0


def main(root):
    day = subprocess.run("grep -l '\"fmt\": *3' data/day-*.json | sort | tail -1", shell=True, capture_output=True, text=True).stdout.strip() or 'scripts/fixtures/sample-day.json'
    check = lambda part, out: ['node', 'scripts/app_check.mjs', '--root', root, '--part', part, '--size', '412x915,1024x768,1300x800', '--day-file', day, '--out', out]

    def twice(part, out):   # it is timed on a shared machine: a real fault fails both times
        return ok(*check(part, out)) or (print(f'::warning::The check ({part}) failed once; looking again.', flush=True) or ok(*check(part, out)))

    live = ''
    try:
        with urllib.request.urlopen(urllib.request.Request(SITE + 'app.txt', headers={'cache-control': 'no-cache', 'user-agent': 'sutras'}), timeout=20) as r:
            live = r.read(80).decode().strip()
        if len(live) != 40 or not ok('git', 'fetch', '-q', '--depth=1', 'origin', live):
            live = ''
    except Exception as e:
        print(f'::notice::The site does not say which app it has ({str(e)[:80]}).')
    same = lambda what: bool(live) and ok('git', 'diff', '--quiet', live, '--', *what)

    def old_app():
        return ok('git', 'checkout', '-q', live, '--', *APP) and ok('node', 'tools/publish.mjs', env={**os.environ, 'APP_SHA': live})

    current = ok('node', 'tools/build.mjs', '--check')
    go, held, why = decide(lambda: twice('opens', 'opens-check'), lambda: current and twice('taps', 'layout-check'), live, current and same(APP), not live or not same(BRINGS), old_app)
    print(f'::{"notice" if go and not held else "warning" if go else "error"}::{"Live" if go else "Not live"}: {why}.')
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
            f.write(f'held={"yes" if held else "no"}\n')
    return 0 if go else 1


def test():
    """every way it can go, with nothing real behind it"""
    Y, N, no = lambda: True, lambda: False, lambda: sys.exit('asked for what it does not need')
    then = lambda *x: (lambda i: lambda: next(i))(iter(x))
    T = [('all is well', (Y, Y, 'x', True, True, no), (True, False)),
         ('27 December: the check is wrong, the app is the same, a day waits', (then(True), N, 'x', True, True, no), (True, True)),
         ('a tap of the new app is wrong and a day waits: the day goes with the old app', (Y, N, 'x', False, True, Y), (True, True)),
         ('the new app does not open and a day waits: the same', (then(False, True), no, 'x', False, True, Y), (True, True)),
         ('only the new app is wrong', (Y, N, 'x', False, False, no), (False, True)),
         ('the posts are broken', (N, no, 'x', True, True, no), (False, True)),
         ('the posts are broken with the old app too', (N, no, 'x', False, True, Y), (False, True)),
         ('the old app cannot be brought back', (Y, N, 'x', False, True, N), (False, True)),
         ('the site does not say what it has', (Y, N, '', False, True, no), (False, True))]
    bad = [n for n, a, w in T if decide(*a)[:2] != w]
    print('FAIL ' + ', '.join(bad) if bad else f'ok    last_look: {len(T)} ways, each as it should be')
    return 1 if bad else 0


if __name__ == '__main__':
    a = sys.argv[1:]
    sys.exit(test() if '--test' in a else main(a[a.index('--root') + 1] if '--root' in a else 'dist'))
