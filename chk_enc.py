import importlib.util, sys
sys.stdout.reconfigure(encoding='utf-8')
spec = importlib.util.spec_from_file_location('b', r'C:\Users\Might\Documents\Horizonte AppImage Builder\build_appimage.py')
b = importlib.util.module_from_spec(spec); spec.loader.exec_module(b)
img = open(r'C:\Users\Might\Downloads\Horizonte_Sprint-x86_64.AppImage', 'rb').read()[944632:]
files = b.read_squashfs(img)
raw = files['electron/resources/app/index.html'][1]
idx = raw.decode('utf-8')
print('charset meta:', '<meta charset="utf-8">' in idx.lower() or 'charset=utf-8' in idx.lower())
print('real compass:', idx.count('\U0001F9ED'), ' mojibake (Ã°Å¸ or ð\x9f):', idx.count('\u00f0\u009f') + idx.count('\u00f0\u0178'))
