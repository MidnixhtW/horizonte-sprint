"""cutsheet_test: magenta sheets composed from the owner's atlases go through cutsheet.py; the figures come back, wrong sheets are refused.
Known limit: half-transparent mesh (the fishing net in the synthetic sheet, error 5) keeps a slight tint; the painted sheets have none on magenta.
Usage: python tools/arte/cutsheet_test.py <folder with the raw atlases> <arte.js with the rects> <work folder>"""
import sys, os, re, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cutsheet as c, numpy as np
from PIL import Image
IMG, JS, T = sys.argv[1:4]
A = json.loads(re.search(r'window\.HZArteAssets=(\{.*?\});\s*\n', open(JS, encoding='utf8').read(), re.S).group(1))
os.makedirs(T, exist_ok=True)
fails = 0
def check(n, ok, info=''):
    global fails
    fails += not ok
    print('  ok  ' if ok else '  FAIL', n, info)
def sheet(atlas, ids, R, C, W, H, mult, jit=10, seed=1):
    at = Image.open(os.path.join(IMG, atlas + '.webp')).convert('RGBA'); r = random.Random(seed); o = Image.new('RGBA', (W, H), (251, 2, 252, 255))
    for i, k in enumerate(ids):
        x, y, w, h = A[atlas]['rects'][k]; f = at.crop((x, y, x + w, y + h)).resize((round(w * mult), round(h * mult)), Image.LANCZOS)
        cx = (i % C + .5) * W / C + r.randint(-jit, jit); cy = (i // C + .5) * H / R + r.randint(-jit, jit) // 2
        o.alpha_composite(f, (int(cx - f.width / 2), int(cy - f.height / 2)))
    a = np.array(o.convert('RGB')).astype(int) + np.random.RandomState(seed).randint(-3, 4, (H, W, 3))
    return Image.fromarray(np.clip(a, 0, 255).astype('uint8')), at
def run(name, atlas, ids, R, C, W, H, kind, mult):
    im, at = sheet(atlas, ids, R, C, W, H, mult); p = os.path.join(T, name); im.save(p + '.png'); s, r = c.cut(p + '.png', R, C, ids, kind, p); iou, err = [], []
    for k in ids if kind != 'walk' else []:
        x, y, w, h = A[atlas]['rects'][k]; o = at.crop((x, y, x + w, y + h)); b0 = Image.fromarray(np.uint8(np.asarray(o)[..., 3] > 128)).getbbox(); o = o.crop(b0); w, h = o.size; q = r[k]
        g = s.crop((q[0], q[1], q[0] + q[2], q[1] + q[3])).resize((w, h), Image.LANCZOS)
        plain = o.resize((round(w * mult), round(h * mult)), Image.LANCZOS).resize((q[2], q[3]), Image.LANCZOS).resize((w, h), Image.LANCZOS)  # the same resizing without any cutting
        a, b = np.asarray(o).astype(float), np.asarray(g).astype(float); m = (a[..., 3] > 200) & (b[..., 3] > 200)
        z = np.asarray(plain).astype(float); base = np.abs(a - z)[a[..., 3] > 200][:, :3].mean()
        iou.append(((a[..., 3] > 128) & (b[..., 3] > 128)).sum() / ((a[..., 3] > 128) | (b[..., 3] > 128)).sum()); err.append(min(np.abs(a - np.roll(b, (dy, dx), (0, 1)))[m & (np.roll(b, (dy, dx), (0, 1))[..., 3] > 200)][:, :3].mean() for dy in (-1, 0, 1) for dx in (-1, 0, 1)) - base)  # trimming may move a figure one pixel
    if err and max(err) >= 6: print({k: round(float(e), 1) for k, e in zip(ids, err)})
    if iou: check(name + ' shapes and colours survive', min(iou) > .97 and max(err) < 6, 'overlap %.3f, colour error beyond plain resizing %.1f' % (min(iou), max(err)))
    return im
ch = list(A['characters']['rects'])
im = run('synBody', 'characters', ch, 2, 6, 1280, 720, 'body', 1.6)
run('synPort', 'portraits', list(A['portraits']['rects']), 3, 4, 1280, 810, 'portrait', 1.)
run('synWalk', 'direction', list(A['direction']['rects']), 4, 4, 1024, 1024, 'walk', 1.2)
j = json.load(open(os.path.join(T, 'synWalk.json')))
check('walk cells are one size with a foot line', len({tuple(v[2:]) for v in j['rects'].values()}) == 1 and 'foot' in j, str(list(j['rects'].values())[0][2:]) + ' foot ' + str(j['foot']))
def bad(label, img, R, C, ids):
    img.save(os.path.join(T, 'bad.png'))
    try: c.cut(os.path.join(T, 'bad.png'), R, C, ids, 'body', os.path.join(T, 'bad')); check('refuses ' + label, False)
    except c.SheetError as e: check('refuses ' + label, not os.path.exists(os.path.join(T, 'bad.webp')), str(e))
a = im.copy(); a.paste((251, 2, 252), (0, 0, 210, 360)); bad('a missing figure', a, 2, 6, ch)
a = im.copy(); a.paste((10, 10, 10), (100, 150, 330, 210)); bad('two joined figures', a, 2, 6, ch)
bad('a repeated id', im, 2, 6, ch[:-1] + [ch[0]])
bad('a sheet without magenta', Image.new('RGB', (1280, 720), (90, 120, 90)), 2, 6, ch)
print('cutsheet_test: %d fail' % fails); sys.exit(1 if fails else 0)
