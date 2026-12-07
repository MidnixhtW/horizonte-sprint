import sys, re, os
src, out = sys.argv[1], sys.argv[2]
t = open(src, encoding='utf-8', errors='replace').read()
os.makedirs(out, exist_ok=True)
# strip base64 blobs
t2 = re.sub(r'data:[^"\')\s]{200,}', 'DATA', t)
t2 = re.sub(r'[A-Za-z0-9+/=]{400,}', 'B64', t2)
open(os.path.join(out, 'stripped.html'), 'w', encoding='utf-8').write(t2)
scripts = re.findall(r'<script[^>]*>(.*?)</script>', t, re.S)
for i, s in enumerate(scripts):
    open(os.path.join(out, f'script{i}.js'), 'w', encoding='utf-8').write(s)
    print(i, len(s), s[:150].replace('\n', ' '))
print('stripped len', len(t2))
