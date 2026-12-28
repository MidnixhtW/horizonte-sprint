"""cutsheet: painted sheet (R x C figures on flat magenta, or with a real alpha channel) -> <out>.webp + <out>.json

  python tools/arte/cutsheet.py all [sheet ...]           the known sheets: tools/arte/art/src/<sheet>.png -> tools/arte/art/<sheet>.webp/.json
  python tools/arte/cutsheet.py IN.png --grid RxC --ids a,b,... --kind body|portrait|walk --out PATH_WITHOUT_EXTENSION [--cover x,y,w,h,#hex]

body: each figure 185 px high ("tall" keeps its height against the sheet's median, so a hat or a fruit bowl does not shrink the person).
portrait: 256 px high. walk: one scale for the sheet (the standing frames are 175 px high), equal cells, heads lined up, one foot line
("foot" = pixels between the foot line and the bottom of the cell).
A wrong number of figures, a figure far from its cell or a pink edge stops the run with exit code 1; nothing is written."""
import argparse, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ART = os.path.join(HERE, 'art')
SIZE = {'body': 185, 'portrait': 256, 'walk': 175}
A = 'lee shah walsh zhao grant kowalski romero kim ct_palenquera ct_vecina b129_t1 b129_t3'
B = 'cook torres brooks rollins mensah cole ortiz hale adeyemi ct_tintero ct_moto ct_coco'
C = 'ct_guia ct_muralista ct_pescador ct_sombrerero ct_champeta b129_t2 b129_t4 b129_t5 b129_t6 b129_t7 e2_pico164 e2_banco164'
D = 'e2_radio164 e2_domino164 e2_puesto164 st98_0 st98_1 st98_2 st98_3 st98_4 st98_5 st98_7 st98_8 st98_9'
WALK = ' '.join('%d_%d' % (r, c) for r in range(4) for c in range(4))
KNOWN = {}
for k, ids in zip('ABCD', (A, B, C, D)):
    KNOWN['npc' + k] = (2, 6, ids, 'body')
    KNOWN['port' + k] = (3, 4, ids, 'portrait')
KNOWN['heroWalk'] = KNOWN['emilyWalk'] = (4, 4, WALK, 'walk')
KNOWN['heroPort'] = KNOWN['emilyPort'] = (1, 2, 'neutral smile', 'portrait')
KNOWN['heroEmilyPort'] = (1, 2, 'emily hero', 'portrait')
COVER = {'npcB': ['584,176,18,17,#9a9da3']}  # the small mark on the laptop lid


class SheetError(Exception):
    pass


def grow(m, n=1):
    for _ in range(n):
        o = m.copy()
        o[1:] |= m[:-1]; o[:-1] |= m[1:]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]
        m = o
    return m


def share(m, of, r=9):
    """how much of the square around each pixel is m, counted over the pixels in of"""
    def box(a):
        s = np.cumsum(np.cumsum(np.pad(a.astype(np.float32), ((r + 1, r), (r + 1, r))), 0), 1)
        return s[2 * r + 1:, 2 * r + 1:] - s[:-2 * r - 1, 2 * r + 1:] - s[2 * r + 1:, :-2 * r - 1] + s[:-2 * r - 1, :-2 * r - 1]
    n = box(of)
    return np.where(n > 40, box(m) / np.maximum(n, 1), 0)


def components(mask):
    """8-connected parts from row runs: (label image, [(area, x0, y0, x1, y1, cx, cy)])"""
    h, w = mask.shape
    par, runs, prev = [], [], []

    def find(i):
        while par[i] != i:
            par[i] = par[par[i]]; i = par[i]
        return i
    for y in range(h):
        d = np.diff(np.concatenate(([0], mask[y].astype(np.int8), [0])))
        cur = []
        for a, b in zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1)):
            i = len(par); par.append(i)
            for (pa, pb, pi) in prev:
                if pa <= b and pb >= a:
                    ra, rb = find(i), find(pi)
                    if ra != rb: par[max(ra, rb)] = min(ra, rb)
            cur.append((a, b, i)); runs.append((y, a, b, i))
        prev = cur
    lab, ids, st = np.full((h, w), -1, np.int32), {}, []
    for y, a, b, i in runs:
        r = find(i)
        if r not in ids:
            ids[r] = len(st); st.append([0, w, h, 0, 0, 0., 0.])
        k = ids[r]; s = st[k]; n = b - a
        lab[y, a:b] = k
        s[0] += n; s[1] = min(s[1], a); s[2] = min(s[2], y); s[3] = max(s[3], b); s[4] = max(s[4], y + 1); s[5] += n * (a + b - 1) / 2; s[6] += n * y
    return lab, [(s[0], s[1], s[2], s[3], s[4], s[5] / s[0], s[6] / s[0]) for s in st]


def matte(im):
    """float RGB + alpha 0..1 with the background gone and its colour taken out of the edges"""
    px = np.asarray(im.convert('RGBA')).astype(np.float32)
    rgb, al = px[..., :3].copy(), px[..., 3] / 255
    if (al < .5).mean() > .05:  # a real alpha channel: drop the soft glow around the figures
        al = np.clip((al - .35) / .5, 0, 1)
        return rgb, al, None
    edge = np.concatenate([rgb[:3].reshape(-1, 3), rgb[-3:].reshape(-1, 3), rgb[:, :3].reshape(-1, 3), rgb[:, -3:].reshape(-1, 3)])
    pink = np.minimum(edge[:, 0], edge[:, 2]) - edge[:, 1]
    if (pink > 150).mean() < .4: raise SheetError('the border is not flat magenta and there is no alpha channel')
    bg = np.median(edge[pink > 150], axis=0)
    full = min(bg[0], bg[2]) - bg[1]
    key = (np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]) / full  # 1 = background, about 0 = paint
    near = np.abs(rgb - bg).max(axis=-1) < 48
    # background: anything close to the flat colour (also between arms and in hair gaps), then the strongly tinted pixels that touch it
    hard = near & (key > .8)
    for _ in range(3): hard |= grow(hard) & (key > .62)
    red, blue = rgb[..., 0], rgb[..., 2]
    # purple or wine cloth is real paint: away from the edge most of what is around it is purple too
    inner = ~grow(hard, 4)
    cloth = share((key > .07) & (key < .5) & (red < 200) & inner, inner) > .45
    cloth = grow(cloth, 6)
    # pin holes (an earring, a gap between curls) and see-through paint away from the edge: equal red and blue
    tint = (np.abs(red - blue) < 40) & (red > 90) & (key > .12) & ~cloth
    tint |= grow(hard, 9) & (red > 170) & (blue - rgb[..., 1] > 45) & ~cloth
    hard |= tint & (key > .6)
    zone = grow(hard, 4) & ~hard
    # near the background a pixel is paint + k x background: take the background out again
    k = np.where((zone | tint) & ~hard, np.clip(key, 0, .95), 0)
    k = np.where(cloth, np.where(grow(hard, 1), np.clip((key - .3) / .55, 0, .95), 0), k)
    al = np.where(hard, 0, np.where(grow(hard, 3), 1 - k, 1.)).astype(np.float32)
    al = np.clip((al - .12) / .8, 0, 1)
    rgb = np.clip((rgb - k[..., None] * bg) / (1 - k[..., None]), 0, 255).astype(np.float32)
    # where little paint was left the colour is a guess: use the nearest sure one
    dirty = hard | (k > .55)
    clean = ~dirty
    for _ in range(6):
        todo = dirty & grow(clean)
        if not todo.any(): break
        acc, n = np.zeros_like(rgb), np.zeros(clean.shape, np.float32)
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            c = np.roll(clean, (dy, dx), (0, 1)); acc += np.roll(rgb, (dy, dx), (0, 1)) * c[..., None]; n += c
        ok = todo & (n > 0)
        rgb[ok] = acc[ok] / n[ok][:, None]
        dirty &= ~ok; clean |= ok
    rgb[dirty] = 0
    return rgb, al, bg


def figures(al, R, C):
    """one mask per grid cell, row by row"""
    H, W = al.shape
    solid = al > .5
    want = R * C

    def big(m):
        lab, st = components(m)
        if not st: raise SheetError('no figures found')
        top = sorted((s[0] for s in st), reverse=True)
        ref = float(np.median(top[:want]))
        return lab, st, [i for i, s in enumerate(st) if s[0] > max(400, ref * .3)]
    lab, st, main = big(solid)
    if len(main) < want and R > 1:  # neighbours that touch across a row edge: cut along the emptiest line there
        s2 = solid.copy(); rows = solid.sum(axis=1)
        for r in range(1, R):
            a, b = int(H * (r / R - .4 / R)), int(H * (r / R + .4 / R))
            y = a + int(np.argmin(rows[a:b])); s2[y] = False
        lab, st, main = big(s2)
    if len(main) != want: raise SheetError('found %d figures, expected %d (%d rows x %d columns)' % (len(main), want, R, C))
    main.sort(key=lambda i: st[i][4] + st[i][2])
    grid = [sorted(main[r * C:(r + 1) * C], key=lambda i: st[i][5]) for r in range(R)]
    for r, row in enumerate(grid):
        for c, i in enumerate(row):
            dx, dy = (st[i][5] - (c + .5) * W / C) / (W / C), ((st[i][2] + st[i][4]) / 2 - (r + .5) * H / R) / (H / R)
            if abs(dx) > .6 or abs(dy) > .6: raise SheetError('the figure for row %d column %d is not in its cell' % (r + 1, c + 1))
    order = [i for row in grid for i in row]
    own = {i: k for k, i in enumerate(order)}
    for i, s in enumerate(st):  # loose parts (a curl, a whistle) go to the closest figure; dust is dropped
        if i in own or s[0] < 6: continue
        dist = [max(st[j][1] - s[3], s[1] - st[j][3], 0) + max(st[j][2] - s[4], s[2] - st[j][4], 0) for j in order]
        k = int(np.argmin(dist))
        if dist[k] <= 14: own[i] = k
        elif s[0] > 150: raise SheetError('a loose part of %d px at %d,%d belongs to no figure' % (s[0], s[1], s[2]))
    out = []
    idx = np.full(len(st) + 1, -1);
    for i, k in own.items(): idx[i] = k
    who = idx[lab]
    for k in range(want):
        m = who == k
        out.append(m)
    # soft edge pixels belong to the figure they touch
    return [grow(m, 2) & ((who == k) | (who == -1)) for k, m in enumerate(out)]


def crop(rgb, al, m):
    a = np.where(m, al, 0)
    ys, xs = np.flatnonzero((a > .5).any(axis=1)), np.flatnonzero((a > .5).any(axis=0))
    y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
    px = np.dstack([rgb[y0:y1, x0:x1], a[y0:y1, x0:x1] * 255])
    return Image.fromarray(np.clip(px + .5, 0, 255).astype(np.uint8), 'RGBA'), (x0, y0, x1, y1)


def scale(im, w, h):
    return im.convert('RGBa').resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS).convert('RGBA')


def head(im):
    """middle of the head: the opaque pixels of the top quarter"""
    a = np.asarray(im)[..., 3] > 128
    a = a[:max(1, a.shape[0] // 4)]
    return float((np.flatnonzero(a.any(axis=0)).min() + np.flatnonzero(a.any(axis=0)).max() + 1) / 2)


def pack(cells, width=1024, pad=4):
    x = y = pad; line = 0; rects = {}
    for k, im in cells:
        if x + im.width + pad > width and x > pad: x = pad; y += line + pad; line = 0
        rects[k] = [x, y, im.width, im.height]; x += im.width + pad; line = max(line, im.height)
    W = max(r[0] + r[2] for r in rects.values()) + pad; H = y + line + pad
    sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for k, im in cells: sheet.paste(im, tuple(rects[k][:2]))
    return sheet, rects


def fringe(im):
    """share of the outline that still leans to the background colour"""
    p = np.asarray(im).astype(np.int16); a = p[..., 3] > 40
    rim = a & grow(~a, 2)
    pink = (np.minimum(p[..., 0], p[..., 2]) - p[..., 1] > 110) & (np.abs(p[..., 0] - p[..., 2]) < 60) & (p[..., 0] > 150)
    return float((rim & pink).sum()) / max(1, int(rim.sum()))


def cut(src, R, C, ids, kind, out, cover=()):
    ids = ids.split() if isinstance(ids, str) else ids
    if len(ids) != R * C or len(set(ids)) != R * C: raise SheetError('%d different ids needed, %d given' % (R * C, len(set(ids))))
    im = Image.open(src).convert('RGBA')
    for c in cover:
        x, y, w, h, col = c.split(','); x, y, w, h = map(int, (x, y, w, h))
        px = np.array(im); v = [int(col[i:i + 2], 16) for i in (1, 3, 5)]; px[y:y + h, x:x + w, :3] = v; im = Image.fromarray(px, 'RGBA')
    rgb, al, bg = matte(im)
    parts = [crop(rgb, al, m) for m in figures(al, R, C)]
    H, meta = SIZE[kind], {}
    if kind == 'walk':
        stand = [r * C + c for r in range(R) for c in range(0, C, 2)]
        k = H / float(np.median([parts[i][0].height for i in stand]))
        fr = [scale(p, p.width * k, p.height * k) for p, _ in parts]
        hx = [head(f) for f in fr]
        # height: the head stays level inside a row, the standing foot is the line
        half = int(np.ceil(max(max(h, f.width - h) for h, f in zip(hx, fr)))) + 1
        cells, feet = [], []
        for r in range(R):
            base = float(np.median([fr[r * C + c].height for c in range(0, C, 2)]))
            for c in range(C): feet.append(fr[r * C + c].height - base)
        up = max(int(np.ceil(H * 1.0)), int(max(f.height - d for f, d in zip(fr, feet))))
        down = max(0, int(np.ceil(max(feet))))
        for i, f in enumerate(fr):
            cell = Image.new('RGBA', (half * 2, up + down), (0, 0, 0, 0))
            cell.paste(f, (round(half - hx[i]), round(up + feet[i]) - f.height)); cells.append((ids[i], cell))
        meta['foot'] = down
    else:
        med = float(np.median([p.height for p, _ in parts]))
        cells = [(ids[i], scale(p, p.width * H / p.height, H)) for i, (p, _) in enumerate(parts)]
        if kind == 'body': meta['tall'] = {ids[i]: round(min(1.2, max(.88, p.height / med)), 3) for i, (p, _) in enumerate(parts)}
    sheet, rects = pack(cells)
    f = max(fringe(c) for _, c in cells)
    if bg is not None and f > .012: raise SheetError('pink edge left on %.1f%% of an outline' % (f * 100))
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    sheet.save(out + '.webp', lossless=True, quality=100, method=6)
    with open(out + '.json', 'w', encoding='utf8', newline='\n') as fh: json.dump({'rects': rects, **meta}, fh, separators=(',', ':'))
    print('%s: %d figures, %dx%d, %d KB, pink %.2f%%' % (os.path.basename(out), len(ids), sheet.width, sheet.height, os.path.getsize(out + '.webp') // 1024, f * 100))
    return sheet, rects


def main():
    if len(sys.argv) > 1 and sys.argv[1] == 'all':
        names = sys.argv[2:] or [k for k in KNOWN if os.path.exists(os.path.join(ART, 'src', k + '.png'))]
        bad = 0
        for k in names:
            try: cut(os.path.join(ART, 'src', k + '.png'), *KNOWN[k][:2], KNOWN[k][2], KNOWN[k][3], os.path.join(ART, k), COVER.get(k, ()))
            except SheetError as e: bad += 1; print('FAIL %s: %s' % (k, e), file=sys.stderr)
        sys.exit(1 if bad else 0)
    p = argparse.ArgumentParser()
    p.add_argument('src'); p.add_argument('--grid', required=True); p.add_argument('--ids', required=True)
    p.add_argument('--kind', choices=list(SIZE), default='body'); p.add_argument('--out', required=True); p.add_argument('--cover', action='append', default=[])
    a = p.parse_args(); R, C = map(int, a.grid.lower().split('x'))
    try: cut(a.src, R, C, a.ids.replace(',', ' ').split(), a.kind, a.out, a.cover)
    except SheetError as e: print('FAIL: %s' % e, file=sys.stderr); sys.exit(1)


if __name__ == '__main__':
    main()
