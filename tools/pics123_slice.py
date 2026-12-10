# usage: python tools/pics123_slice.py   (run from repo root)
import base64, io, json, os
from PIL import Image, ImageChops
SRC = "pics123src"
OUT = os.path.join(SRC, "cells")
os.makedirs(OUT, exist_ok=True)
S1 = ["tinto","arepa de huevo","limonada de coco","patacón","billete","moneda","mochila","sombrero vueltiao","lancha","iglesia","casa colonial","playa","calor","lluvia","dominó","sancocho de pescado"]
S2 = ["mango","raspao","jugo de corozo","mote de queso","pescado frito","ají","agua","pan","huevo","queso","limón","coco","plátano","aguacate","café","patilla"]
S3 = ["mototaxi","perro","gallo","abuela","palenquera","policía","llave","billetera","reloj","celular","sombrilla","calle","puerta","mesa","silla","regalo"]
S4 = ["¿Me regala un tinto?","¿Cuánto vale?","¿Dónde queda el muelle?","¡Qué calor!","¡Buen provecho!","¡Eche, mi llave!"]
S5 = ["Está lloviendo","Vamos a la playa","Siéntese, está en su casa","Me encanta la champeta","Ahorita vengo","¿Ya almorzó?"]
EN = {"tinto":"black coffee","arepa de huevo":"egg arepa","limonada de coco":"coconut limeade","patacón":"fried plantain","billete":"banknote","moneda":"coin","mochila":"backpack","sombrero vueltiao":"vueltiao hat","lancha":"motorboat","iglesia":"church","casa colonial":"colonial house","playa":"beach","calor":"heat","lluvia":"rain","dominó":"dominoes","sancocho de pescado":"fish stew",
"mango":"mango","raspao":"shaved ice","jugo de corozo":"corozo juice","mote de queso":"cheese and yam soup","pescado frito":"fried fish","ají":"chili pepper","agua":"water","pan":"bread","huevo":"egg","queso":"cheese","limón":"lime","coco":"coconut","plátano":"plantain","aguacate":"avocado","café":"coffee","patilla":"watermelon",
"mototaxi":"motorcycle taxi","perro":"dog","gallo":"rooster","abuela":"grandmother","palenquera":"palenquera fruit seller","policía":"police officer","llave":"key","billetera":"wallet","reloj":"watch","celular":"cell phone","sombrilla":"beach umbrella","calle":"street","puerta":"door","mesa":"table","silla":"chair","regalo":"gift",
"¿Me regala un tinto?":"Could I have a coffee?","¿Cuánto vale?":"How much is it?","¿Dónde queda el muelle?":"Where is the pier?","¡Qué calor!":"It's so hot!","¡Buen provecho!":"Enjoy your meal!","¡Eche, mi llave!":"Hey, my friend!",
"Está lloviendo":"It's raining","Vamos a la playa":"Let's go to the beach","Siéntese, está en su casa":"Sit down, make yourself at home","Me encanta la champeta":"I love champeta","Ahorita vengo":"I'll be right back","¿Ya almorzó?":"Have you had lunch yet?"}

def bbox(cell, thr=30, bgc=None):
    bgc = bgc or cell.getpixel((2, 2))
    bg = Image.new("RGB", cell.size, bgc)
    d = ImageChops.difference(cell, bg).convert("L").point(lambda v: 255 if v > thr else 0)
    # keep only the largest connected blob (on a coarse grid) so slivers of neighbours are ignored
    K = 6
    gw, gh = (d.width + K - 1) // K, (d.height + K - 1) // K
    px = d.load()
    g = [[any(px[x, y] for x in range(gx*K, min(d.width, gx*K+K)) for y in range(gy*K, min(d.height, gy*K+K))) for gx in range(gw)] for gy in range(gh)]
    seen = [[0]*gw for _ in range(gh)]
    best = None
    for sy in range(gh):
        for sx in range(gw):
            if g[sy][sx] and not seen[sy][sx]:
                st = [(sx, sy)]; seen[sy][sx] = 1; comp = []
                while st:
                    x, y = st.pop(); comp.append((x, y))
                    for dx in range(-2, 3):
                        for dy in range(-2, 3):
                            nx, ny = x+dx, y+dy
                            if 0 <= nx < gw and 0 <= ny < gh and g[ny][nx] and not seen[ny][nx]:
                                seen[ny][nx] = 1; st.append((nx, ny))
                if best is None or len(comp) > len(best): best = comp
    if not best: return (0, 0) + cell.size
    xs = [c[0] for c in best]; ys = [c[1] for c in best]
    return (min(xs)*K, min(ys)*K, min(d.width, (max(xs)+1)*K), min(d.height, (max(ys)+1)*K))

def cells(img, cols, rows):
    w, h = img.size
    for r in range(rows):
        for c in range(cols):
            yield img.crop((c * w // cols, r * h // rows, (c + 1) * w // cols, (r + 1) * h // rows))

data = {}
def add(key, im):
    p = os.path.join(OUT, "%s.png" % key.replace(" ", "_").replace("¿","").replace("?","").replace("¡","").replace("!","").replace(",",""))
    im.save(p, optimize=True)
    b = io.BytesIO(); im.save(b, "PNG", optimize=True)
    data[key] = "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()

for n, keys in ((1, S1), (2, S2), (3, S3)):
    img = Image.open("%s/sheet%d.png" % (SRC, n)).convert("RGB")
    BG = img.getpixel((6, 6))
    for key, cell in zip(keys, cells(img, 4, 4)):
        x0, y0, x1, y1 = bbox(cell, 30, BG); m = 4
        x0, y0 = max(0, x0 - m), max(0, y0 - m); x1, y1 = min(cell.width, x1 + m), min(cell.height, y1 + m)
        t = cell.crop((x0, y0, x1, y1)); s = max(t.size)
        sq = Image.new("RGB", (s, s), BG)
        sq.paste(t, ((s - t.width) // 2, (s - t.height) // 2))
        im = sq.resize((96, 96), Image.NEAREST).quantize(64, dither=Image.NONE)
        add(key, im)
for n, keys in ((4, S4), (5, S5)):
    img = Image.open("%s/sheet%d.png" % (SRC, n)).convert("RGB")
    for key, cell in zip(keys, cells(img, 3, 2)):
        t = cell.crop(bbox(cell, 30, img.getpixel((6, 6))))
        im = t.resize((192, 144), Image.LANCZOS).quantize(128, dither=Image.NONE)
        add(key, im)

assert len(data) == 60 or len(data) == 60, len(data)
js = "window.HZpics123 = " + json.dumps(data, ensure_ascii=False) + ";\nwindow.HZpics123en = " + json.dumps(EN, ensure_ascii=False) + ";\n"
open("tools/pics123_data.js", "w", encoding="utf-8").write(js)
print(len(data), "pictures", len(js), "bytes")
