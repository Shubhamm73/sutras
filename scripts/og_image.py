#!/usr/bin/env python3
"""The picture a shared Sutras link shows (DATA-SPEC 3.22, item 2 of the 21 Dec review).

WhatsApp, iMessage, Telegram, Slack and X read the og:image named in index.html: data/og.png. This script draws it
from the day file, with the app's own fonts and icon, and no AI and no key: the name, the promise and the day's idea
(`one.t`, else the first news hook). import-day.yml runs it each time a day is published, so a link sent that day
shows that day's idea; the file name stays the same, so index.html never changes.

Usage: python3 scripts/og_image.py [DAY_FILE] [OUT]   (defaults: data/latest.json and data/og.png)
Needs: pip install pillow fonttools brotli (the fonts in fonts/ are woff2 and variable; fontTools makes the
static weights Pillow draws with).
"""
import io, json, os, sys, tempfile
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1200, 630
PROMISE = 'An ordinary thing, turned over. Ten minutes a day.'


def static_font(name, axes, size):
    """A static instance of one of the app's variable woff2 fonts, as a Pillow font."""
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    from PIL import ImageFont
    f = TTFont(os.path.join(ROOT, 'fonts', name + '.woff2'))
    if 'fvar' in f:
        have = {a.axisTag for a in f['fvar'].axes}
        f = instancer.instantiateVariableFont(f, {k: v for k, v in axes.items() if k in have})
    f.flavor = None
    buf = io.BytesIO()
    f.save(buf)
    buf.seek(0)
    return ImageFont.truetype(buf, size)


def wrap(draw, text, font, width, max_lines):
    words, lines, cur = text.split(), [], ''
    for w in words:
        nxt = (cur + ' ' + w).strip()
        if draw.textlength(nxt, font=font) > width and cur:
            lines.append(cur)
            cur = w
            if len(lines) == max_lines:
                break
        else:
            cur = nxt
    if len(lines) < max_lines and cur:
        lines.append(cur)
    if ' '.join(lines) != ' '.join(words):
        last = lines[-1]
        while last and draw.textlength(last + '…', font=font) > width:
            last = last.rsplit(' ', 1)[0] if ' ' in last else last[:-1]
        lines[-1] = last.rstrip(',;:') + '…'
    return lines


def plain(s):
    return ' '.join(str(s or '').replace('*', '').split())


def day_idea(day):
    if day.get('fmt') == 3:   # the first post: the ordinary side, never the turn (the link opens it)
        p = (day.get('posts') or [{}])[0]
        return 'Today', plain(p.get('top'))
    one = day.get('one') or {}
    if one.get('t'):
        return "Today's idea", plain(one['t'])
    for n in day.get('news') or []:
        if n.get('hook'):
            return 'Today', plain(n['hook'])
    return '', ''


def nice_date(iso):
    try:
        d = date.fromisoformat(iso)
        return d.strftime('%A ') + str(d.day) + d.strftime(' %B')
    except Exception:
        return ''


def draw(day, out):
    from PIL import Image, ImageDraw, ImageFilter
    img = Image.new('RGB', (W, H), (10, 12, 16))
    glow = Image.new('RGB', (W, H), (10, 12, 16))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((W - 560, -360, W + 360, 420), fill=(18, 58, 92))
    img = Image.blend(img, glow.filter(ImageFilter.GaussianBlur(120)), 0.9)
    d = ImageDraw.Draw(img)

    serif = static_font('fraunces-latin', {'wght': 700, 'opsz': 72, 'SOFT': 0, 'WONK': 0}, 54)
    sans_b = static_font('inter-latin', {'wght': 800, 'opsz': 32}, 34)
    sans_m = static_font('inter-latin', {'wght': 600, 'opsz': 20}, 25)
    sans_r = static_font('inter-latin', {'wght': 500, 'opsz': 20}, 30)

    icon = Image.open(os.path.join(ROOT, 'icon-512.png')).convert('RGBA').resize((84, 84), Image.LANCZOS)
    mask = Image.new('L', (84, 84), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, 83, 83), radius=20, fill=255)
    img.paste(icon, (72, 64), mask)
    d.text((176, 80), 'Sutras', font=sans_b, fill=(238, 242, 248))
    dt = nice_date(day.get('date', ''))
    if dt:
        d.text((178, 122), dt, font=sans_m, fill=(139, 152, 165))

    y = 210
    for line in wrap(d, PROMISE, serif, W - 144, 2):
        d.text((72, y), line, font=serif, fill=(238, 242, 248))
        y += 66

    label, idea = day_idea(day)
    if idea:
        y += 34
        d.rectangle((72, y, 132, y + 5), fill=(29, 155, 240))
        d.text((72, y + 20), label.upper(), font=sans_m, fill=(29, 155, 240))
        y += 62
        for line in wrap(d, idea, sans_r, W - 144, 2):
            d.text((72, y), line, font=sans_r, fill=(196, 201, 206))
            y += 40

    img.save(out, 'PNG', optimize=True)
    return os.path.getsize(out)


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'data', 'latest.json')
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'data', 'og.png')
    with open(src, encoding='utf-8') as f:
        day = json.load(f)
    size = draw(day, out)
    if size > 300 * 1024:
        print(f'og image is {size} bytes, over 300 KB', file=sys.stderr)
        sys.exit(1)
    print(f'{out}: {W}x{H}, {size} bytes')


if __name__ == '__main__':
    main()
