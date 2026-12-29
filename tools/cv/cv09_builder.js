/* Teaches the AppImage builder to bundle the app shell and to write a folder build.

   node tools/cv/cv09_builder.js [build_appimage.py]     default: the builder in Documents
   node tools/cv/cv09_builder.js --check [file]          says what it would do, writes nothing
   node tools/cv/cv09_builder.js --put-shell [folder]    copies the two shell scripts to <builder folder>/shell
   node tools/cv/cv09_builder.js --has-shell IMAGE       exit code 0 when IMAGE carries exactly these shell scripts

   The first run keeps the file as it was as <file>.before_cv09 and never overwrites that copy.
   A file that already carries the change is left alone.

   After the change:
     python build_appimage.py GAME.html OUT.AppImage                      with the scripts in the "shell" folder beside the
                                                                          builder; with no such folder as before, byte for byte
     python build_appimage.py GAME.html OUT.AppImage --shell tools/cv     with cv09_main.js and cv09_preload.js
     python build_appimage.py GAME.html OUT.AppImage --shell DIR --keep OLD.AppImage
                                                                          also copies the image being replaced to OLD, once
     python build_appimage.py GAME.html --dir FOLDER --shell DIR          the unpacked app with run.sh, for a Steam depot
     --plain                                                              the built-in start-up, whatever is in "shell"
   A shell folder that lacks either script stops the build before anything is written.
   With the shell, main.js tries shell.js and starts main_base.js (MAIN_JS, unchanged) if that throws.

   Shipping: the file watcher rebuilds the image in Downloads with two arguments whenever the page there changes, so
     1. --put-shell comes first, and only then is the new page copied to Downloads;
     2. when the watcher has finished ("exit code 0" in build.log), --has-shell is run on the image in Downloads. */
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');

const TARGET = 'C:/Users/Might/Documents/Horizonte AppImage Builder/build_appimage.py';
const PYTHON = process.env.HZ_PYTHON || 'C:/Python314/python.exe';
const DONE = 'def load_shell(folder):';

/* in the builder exactly once before the change; MAIN_JS is not edited, so the four that sit inside it only prove it is the one expected */
const ANCHORS = [
  'MAIN_JS = r"""const { app, BrowserWindow } = require(\'electron\');',
  "webPreferences: { backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' }",
  "win.loadFile(path.join(__dirname, 'index.html'));",
  "app.on('window-all-closed', () => app.quit());",
  'PACKAGE_JSON = \'{"name":"%s",',
  'def main(html_path, out_path):'
];

const A_USAGE = `Usage:
  python build_appimage.py GAME.html OUT.AppImage
`;
const B_USAGE = `Usage:
  python build_appimage.py GAME.html OUT.AppImage
  python build_appimage.py GAME.html OUT.AppImage [--shell DIR | --plain] [--keep OLD.AppImage]
  python build_appimage.py GAME.html --dir FOLDER [--shell DIR | --plain]
The app shell (cv09_main.js and cv09_preload.js) is taken from --shell DIR, or from the folder "shell" next to this
script when there is one; a folder that lacks either file stops the build. With neither, or with --plain, the
built-in start-up is used.
--keep copies the image that is about to be replaced to OLD.AppImage beside it, unless that copy is already there.
--dir writes the unpacked app with run.sh into an empty FOLDER (what a Steam depot takes) and no AppImage.
`;

const A_PKG = `PACKAGE_JSON = '{"name":"%s","productName":"%s","version":"1.0.0","main":"main.js"}\\n' % (APP_ID, APP_NAME)
`;
const B_PKG = A_PKG + `
# main.js when the shell is bundled: the shell first, and the start-up above (as main_base.js) if it fails.
ENTRY_JS = """try {
  require('./shell.js');
} catch (e) {
  try { console.error('shell did not start:', e && e.stack || e); } catch (_) {}
  require('./main_base.js');
}
"""

SHELL_FILES = (("cv09_main.js", "shell.js"), ("cv09_preload.js", "preload.js"))

def shell_folder(asked=None, plain=False):
    """The folder the shell comes from: the one asked for, else "shell" next to this script if it exists, else None."""
    if plain:
        return None
    if asked is not None:
        return asked
    own = os.path.join(HERE, "shell")
    return own if os.path.isdir(own) else None

def load_shell(folder):
    """The app shell scripts from folder as {name in the app: bytes}; None when no folder is given."""
    if folder is None:
        return None
    out = {}
    for src, name in SHELL_FILES:
        p = os.path.join(folder, src)
        if not os.path.isfile(p):
            sys.exit("no %s in %s: nothing was built" % (src, folder))
        with open(p, "rb") as f:
            out[name] = f.read()
    return out
`;

const A_MAIN = `def main(html_path, out_path):
    electron_zip = os.path.join(HERE, "kit", "electron.zip")
    runtime_path = os.path.join(HERE, "kit", "runtime-x86_64")
`;
const B_MAIN = `def build_tree(html_path, shell=None):
    shell = load_shell(shell)
    electron_zip = os.path.join(HERE, "kit", "electron.zip")
`;

const A_ENTRY = `    add_file(root, app + "main.js", MAIN_JS.encode())
`;
const B_ENTRY = `    if shell:
        add_file(root, app + "main.js", ENTRY_JS.encode())
        add_file(root, app + "main_base.js", MAIN_JS.encode())
        for name, data in shell.items():
            add_file(root, app + name, data)
        print("bundled the app shell; main_base.js is the start-up it falls back to")
    else:
        add_file(root, app + "main.js", MAIN_JS.encode())
`;

const A_PACK = `    add_file(root, "usr/share/icons/hicolor/256x256/apps/" + APP_ID + ".png", icon)

    print("packing squashfs...", flush=True)
`;
const B_PACK = `    add_file(root, "usr/share/icons/hicolor/256x256/apps/" + APP_ID + ".png", icon)
    return root

def main_dir(html_path, folder, shell=None):
    """Write the app unpacked: electron/ and run.sh. Windows cannot store Linux file modes, so run.sh sets them."""
    if os.path.exists(folder) and os.listdir(folder):
        sys.exit("%s is not empty; give a new or empty folder" % folder)
    tree = build_tree(html_path, shell).children["electron"]
    files, runs = {}, []
    def collect(n, rel):
        if n.children is None:
            files[rel] = n.data
            if n.mode & 0o111:
                runs.append(rel)
        else:
            for c in n.children.values():
                collect(c, rel + "/" + c.name)
    collect(tree, "electron")
    files["run.sh"] = ("#!/bin/sh\\n"
                       'HERE="$(dirname "$(readlink -f "$0")")"\\n'
                       + "".join('chmod +x "$HERE/%s" 2>/dev/null\\n' % r for r in sorted(runs))
                       + 'exec "$HERE/electron/electron" --no-sandbox "$@"\\n').encode()
    for rel, data in files.items():
        p = os.path.join(folder, *rel.split("/"))
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "wb") as f:
            f.write(data)
    for rel, data in files.items():
        with open(os.path.join(folder, *rel.split("/")), "rb") as f:
            assert f.read() == data, rel
    print("wrote %d files (%.1f MB) to %s; start it with run.sh"
          % (len(files), sum(len(d) for d in files.values()) / 1e6, folder))

def main(html_path, out_path, shell=None, keep=None):
    runtime_path = os.path.join(HERE, "kit", "runtime-x86_64")
    root = build_tree(html_path, shell)

    print("packing squashfs...", flush=True)
`;

const A_PART = `    tmp = out_path + ".part"
    with open(tmp, "wb") as f:
        f.write(runtime); f.write(img)
`;
const B_PART = `    tmp = "%s.%d.part" % (out_path, os.getpid())  # its own name, so two builds at once cannot mix
    with open(tmp, "wb") as f:
        f.write(runtime); f.write(img)
`;

const A_SWAP = `    os.replace(tmp, out_path)  # swap in only a finished file
`;
const B_SWAP = `    if keep and os.path.exists(out_path):
        old = os.path.join(os.path.dirname(os.path.abspath(out_path)), os.path.basename(keep))
        if not os.path.exists(old):
            import shutil
            part = "%s.%d.part" % (old, os.getpid())
            shutil.copyfile(out_path, part)
            os.replace(part, old)
            print("kept the previous image as %s" % old)
    os.replace(tmp, out_path)  # swap in only a finished file
`;

const A_CLI = `if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
`;
const B_CLI = `def cli(argv):
    args, opt, plain = [], {"shell": None, "keep": None, "dir": None}, False
    i = 0
    while i < len(argv):
        if argv[i] == "--plain":
            plain = True
            i += 1
        elif argv[i] in ("--shell", "--keep", "--dir") and i + 1 < len(argv):
            opt[argv[i][2:]] = argv[i + 1]
            i += 2
        else:
            args.append(argv[i])
            i += 1
    if (plain and opt["shell"] is not None) or any(a.startswith("--") for a in args):
        sys.exit(__doc__)
    shell = shell_folder(opt["shell"], plain)
    if opt["dir"] and len(args) == 1 and not opt["keep"]:
        return main_dir(args[0], opt["dir"], shell)
    if len(args) == 2 and not opt["dir"]:
        return main(args[0], args[1], shell, opt["keep"])
    sys.exit(__doc__)

if __name__ == "__main__":
    cli(sys.argv[1:])
`;

const EDITS = [
  ['usage', A_USAGE, B_USAGE],
  ['entry script and shell loader', A_PKG, B_PKG],
  ['tree builder', A_MAIN, B_MAIN],
  ['main.js', A_ENTRY, B_ENTRY],
  ['folder build and main', A_PACK, B_PACK],
  ['name of the unfinished file', A_PART, B_PART],
  ['keep the old image', A_SWAP, B_SWAP],
  ['arguments', A_CLI, B_CLI]
];

const cnt = (s, a) => { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n };

/* text of the builder -> text with the change; throws unless every anchor is there exactly once */
function apply(src) {
  const crlf = src.includes('\r\n');
  let s = src.replace(/\r\n/g, '\n');
  if (s.includes(DONE)) return { text: src, changed: false };
  for (const a of ANCHORS) { const n = cnt(s, a); if (n !== 1) throw new Error('anchor found ' + n + 'x, want 1: ' + a) }
  const main = s.slice(s.indexOf('MAIN_JS = r"""'), s.indexOf('"""\n', s.indexOf('MAIN_JS = r"""') + 14));
  for (const [label, a, b] of EDITS) {
    const n = cnt(s, a);
    if (n !== 1) throw new Error(label + ': anchor found ' + n + 'x, want 1: ' + a.split('\n')[0]);
    s = s.replace(a, () => b);
  }
  if (!s.includes(main) || cnt(s, 'MAIN_JS = r"""') !== 1) throw new Error('MAIN_JS changed; it must stay word for word');
  return { text: crlf ? s.replace(/\n/g, '\r\n') : s, changed: true };
}

/* the result must be Python that parses; checked on a copy outside the builder's folder */
function parses(text) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hzb')), f = path.join(dir, 'b.py');
  try {
    fs.writeFileSync(f, text);
    const r = spawnSync(PYTHON, ['-I', '-c', 'import ast,sys;ast.parse(open(sys.argv[1],encoding="utf-8").read())', f], { encoding: 'utf8' });
    if (r.error) throw new Error('could not run ' + PYTHON + ': ' + r.error.message);
    if (r.status !== 0) throw new Error('the changed builder does not parse: ' + String(r.stderr).trim().split('\n').pop());
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
}

function install(file, o) {
  o = o || {};
  const src = fs.readFileSync(file, 'utf8'), r = apply(src);
  const backup = file + '.before_cv09';
  if (!r.changed) {
    if (fs.existsSync(backup) && apply(fs.readFileSync(backup, 'utf8')).text !== src) throw new Error(file + ' carries a different version of the change; put ' + path.basename(backup) + ' back first');
    return { file, changed: false, note: 'already carries the change' };
  }
  parses(r.text);
  if (o.check) return { file, changed: false, note: 'would change it and keep ' + path.basename(backup) };
  if (!fs.existsSync(backup)) fs.copyFileSync(file, backup, fs.constants.COPYFILE_EXCL);
  fs.writeFileSync(file, r.text);
  return { file, changed: true, backup, note: 'changed; the file as it was is ' + path.basename(backup) };
}

/* The folder the builder looks in when it is called without --shell. It appears complete or not at all; the scripts
   it held before are kept as shell.before, the first ones only. */
const SHELL = ['cv09_main.js', 'cv09_preload.js'];
function putShell(folder) {
  const to = path.join(folder, 'shell'), part = to + '.' + process.pid + '.part', old = to + '.before';
  if (!fs.existsSync(path.join(folder, 'build_appimage.py'))) throw new Error('no build_appimage.py in ' + folder);
  fs.mkdirSync(part);
  for (const f of SHELL) fs.copyFileSync(path.join(__dirname, f), path.join(part, f));
  if (fs.existsSync(to)) {
    if (fs.existsSync(old)) fs.rmSync(to, { recursive: true }); else fs.renameSync(to, old);
  }
  fs.renameSync(part, to);
  return to;
}

/* reads the image with the builder's own reader; '' when it carries these scripts, otherwise what is wrong */
const PY_HAS = `import importlib.util,sys,os
sp=importlib.util.spec_from_file_location("b",sys.argv[1]);b=importlib.util.module_from_spec(sp);sp.loader.exec_module(b)
img=open(sys.argv[2],"rb").read()
files=b.read_squashfs(img[os.path.getsize(os.path.join(sys.argv[4],"runtime-x86_64")):])
app="electron/resources/app/"
want=b.load_shell(sys.argv[3]);want["main.js"]=b.ENTRY_JS.encode();want["main_base.js"]=b.MAIN_JS.encode()
bad=[n for n in sorted(want) if files.get(app+n,(0,None))[1]!=want[n]]
print("RESULT "+", ".join(("other " if app+n in files else "no ")+n for n in bad))
`;
function hasShell(image, builder) {
  builder = builder || TARGET;
  const r = spawnSync(PYTHON, ['-I', '-B', '-c', PY_HAS, builder, image, __dirname, path.join(path.dirname(TARGET), 'kit')], { encoding: 'utf8' });
  const m = /^RESULT (.*)$/m.exec(r.stdout || '');
  return m ? m[1].trim() : 'could not be read: ' + String(r.stderr || r.error).trim().split('\n').pop();
}

module.exports = { apply, install, parses, putShell, hasShell, ANCHORS, EDITS, TARGET, DONE };

if (require.main === module) {
  const a = process.argv.slice(2), check = a.includes('--check'), file = a.find(x => !x.startsWith('--'));
  try {
    if (a.includes('--put-shell')) console.log('the shell is in ' + putShell(path.resolve(file || path.dirname(TARGET))));
    else if (a.includes('--has-shell')) {
      if (!file) throw new Error('which image?');
      const wrong = hasShell(path.resolve(file));
      if (wrong) throw new Error(file + ': ' + wrong);
      console.log(file + ': carries the shell');
    } else { const r = install(path.resolve(file || TARGET), { check }); console.log(r.file + ': ' + r.note) }
  }
  catch (e) { console.error('FAIL ' + e.message); process.exit(1) }
}
