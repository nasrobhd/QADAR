"""Allowlisted local runtime distribution; never prints credentials or file contents."""
from pathlib import Path
import hashlib, io, json, os, re, zipfile

root = Path(__file__).resolve().parents[1]
target = root.parent / 'QADR-Chat-Local.zip'
key = os.environ.get('GEMINI_API_KEY', '')
env = root / '.env'
if env.exists():
    match = re.search(r'^\s*GEMINI_API_KEY\s*=\s*(.*?)\s*$', env.read_text(encoding='utf-8'), re.M)
    if match:
        key = match[1].strip().strip('\"\'')
if not key:
    raise SystemExit('Key scan unavailable: configure the local key first.')
secret = key.encode()
checked = 0

def inspect(name, data, depth=0):
    global checked
    checked += 1
    assert secret not in data, 'SECRET_SCAN_FAILED'
    if name.lower().endswith('.zip'):
        assert depth < 8, 'ARCHIVE_DEPTH_LIMIT'
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            assert archive.testzip() is None, 'ARCHIVE_INTEGRITY_FAILED'
            for item in archive.infolist():
                base = Path(item.filename).name.lower()
                assert not (base == '.env' or base.startswith('.env.') and base != '.env.example'), 'ENV_IN_ARCHIVE'
                inspect(item.filename, archive.read(item), depth + 1)

files = []
for folder in ('src', 'models', 'vendor', 'gateway'):
    for p in (root / folder).rglob('*'):
        if p.is_file() and not p.is_symlink() and '__pycache__' not in p.parts and p.suffix in {'.js', '.cjs', '.json', '.py', '.txt', '.md', '.woff2', '.woff', '.svg', '.png', '.html', '.css', '.wasm'}:
            files.append(p)
for name in ('README.md', '.env.example', 'build.py', 'brand.py', 'bundle.py', 'pdf_bundle.py',
             'tools/chat.py', 'tools/package_chat.py', 'docs/QADR_CHAT.md', 'docs/QADR_CHAT_CHECKPOINT.md',
             'public/Satr.html', 'public/index.html', 'public/welcome.html', 'public/Satr-C4.zip'):
    files.append(root / name)
manifest = {}
for p in sorted(set(files)):
    data = p.read_bytes()
    inspect(p.name, data)
    manifest[p.relative_to(root).as_posix()] = hashlib.sha256(data).hexdigest()
with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED) as archive:
    for name in manifest:
        archive.write(root / name, 'QADR-Chat/' + name)
    archive.writestr('QADR-Chat/SOURCE-SHA256.json', json.dumps(manifest, indent=2))
for p in [*root.parent.glob('*.zip'), *root.glob('public/*.zip')]:
    inspect(p.name, p.read_bytes())
for folder in ('test-results', 'public'):
    for p in (root / folder).rglob('*'):
        if p.is_file() and p.suffix != '.zip':
            inspect(p.name, p.read_bytes())
with zipfile.ZipFile(target) as archive:
    for name, digest in manifest.items():
        assert hashlib.sha256(archive.read('QADR-Chat/' + name)).hexdigest() == digest
digest = hashlib.sha256(target.read_bytes()).hexdigest()
target.with_suffix('.sha256').write_text(digest + '  ' + target.name + '\n', encoding='ascii')
(root / 'test-results').mkdir(exist_ok=True)
(root / 'test-results/chat-package.json').write_text(json.dumps({
    'passed': True, 'source_files': len(manifest), 'entries_scanned': checked,
    'exact_configured_key_absent': True, 'env_absent_from_archives': True,
    'sha256': digest, 'package': target.name,
    'scope': 'Allowlisted runtime, public files, test-results, root distribution ZIPs including nested ZIPs. Synthetic fixtures intentionally retained; not a generic personal-data classifier.'
}, indent=2), encoding='utf-8')
print(f'PASS runtime package integrity and private-key/archive scan; {len(manifest)} source files, {checked} entries')
