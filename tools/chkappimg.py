import importlib.util, sys
sys.stdout.reconfigure(encoding='utf-8')
spec = importlib.util.spec_from_file_location('b', r'C:\Users\Might\Documents\Horizonte AppImage Builder\build_appimage.py')
b = importlib.util.module_from_spec(spec); spec.loader.exec_module(b)
img = open(sys.argv[1] if len(sys.argv) > 1 else r'C:\Users\Might\Downloads\Horizonte_Sprint-x86_64.AppImage', 'rb').read()[944632:]
files = b.read_squashfs(img)
app = 'electron/resources/app/'
idx = files[app + 'index.html'][1].decode('utf-8')
aud = [p for p in files if p.startswith(app + 'audio/') and files[p][1]]
print('index.html MB', round(len(idx.encode()) / 1e6, 1), '| audio files', len(aud), '| MB', round(sum(len(files[p][1]) for p in aud) / 1e6, 1))
print('empty tags with data-src', idx.count('data-src="audio/'), '| loader patched', 'el.dataset.src' in idx, '| sections', 'HZ45ok' in idx, 'HZ46ok' in idx, 'HZ47ok' in idx, 'HZ48ok' in idx, 'HZ49ok' in idx, 'HZ50ok' in idx, 'HZ51ok' in idx, 'HZ52ok' in idx, 'HZ53ok' in idx, 'HZ54ok' in idx, 'HZ55ok' in idx, 'HZ56ok' in idx, 'HZ57ok' in idx, 'HZ58ok' in idx, 'HZ59ok' in idx, 'HZ60ok' in idx, 'HZ61ok' in idx, 'HZ62ok' in idx, 'HZ63ok' in idx, 'HZ64ok' in idx, 'HZ65ok' in idx, 'HZ67ok' in idx, 'HZ68ok' in idx, 'HZ69ok' in idx, 'HZ72ok' in idx, 'HZ81ok' in idx)
missing = [s for s in __import__('re').findall(r'data-src="(audio/[^"]+)"', idx) if app + s not in files]
print('missing files', missing[:5])
