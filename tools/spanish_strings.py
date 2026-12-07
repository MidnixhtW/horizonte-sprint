import re, sys, json
d = sys.argv[1]
hz = open(d + '/hz/script2.js', encoding='utf-8').read()
pfe = open(d + '/pfe/script2.js', encoding='utf-8').read()
lit = re.compile(r'"((?:[^"\\\n]|\\.){2,300})"')
pset = set(lit.findall(pfe))
sp = re.compile(r'[áéíóúñ¿¡]|\b(el|la|los|las|de|del|que|por|para|con|una|mi|tu|pues|parce|Doña|Don|Abuela|Padre|Dra|Profe|Tienda|Escuelita|Cafetería|Bodega|Sobremesa|Examen|Ruleta|Medallas|Tinto|Arepa|Pista|Truco|Xolo|barrio|potrero|Lecturas?|pesos)\b', re.I)
out = []
for s in dict.fromkeys(lit.findall(hz)):
    if s in pset: continue
    if not sp.search(s): continue
    if s.startswith('#') or '${' in s and len(s) > 200: pass
    out.append(s)
json.dump(out, open(d + '/es_strings.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(out))
