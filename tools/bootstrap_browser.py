"""Fetch pinned Playwright JS only; no browser/runtime binaries or install scripts."""
from pathlib import Path
import base64, hashlib, io, json, tarfile, urllib.request

root = Path(__file__).resolve().parents[1]
version = '1.58.2'
lock_path = root / 'browser-tools.lock.json'
if lock_path.exists():
    lock = json.loads(lock_path.read_text(encoding='utf-8'))
else:
    with urllib.request.urlopen(f'https://registry.npmjs.org/playwright-core/{version}', timeout=30) as r:
        meta = json.load(r)
    lock = {'name': 'playwright-core', 'version': version, 'license': meta['license'], **meta['dist']}
    lock_path.write_text(json.dumps(lock, indent=2) + '\n', encoding='utf-8')
assert lock['version'] == version
assert lock['tarball'] == f'https://registry.npmjs.org/playwright-core/-/playwright-core-{version}.tgz'
with urllib.request.urlopen(lock['tarball'], timeout=30) as r:
    data = r.read(20_000_001)
assert len(data) <= 20_000_000
assert lock['integrity'] == 'sha512-' + base64.b64encode(hashlib.sha512(data).digest()).decode()
dest = root / 'node_modules' / 'playwright-core'
dest.mkdir(parents=True, exist_ok=True)
count = 0
with tarfile.open(fileobj=io.BytesIO(data), mode='r:gz') as archive:
    for item in archive:
        parts = Path(item.name).parts
        if not item.isfile() or parts[0] != 'package' or '..' in parts:
            continue
        target = dest.joinpath(*parts[1:]).resolve()
        assert target.is_relative_to(dest.resolve()) and item.size < 20_000_000
        if 'bin' in parts or target.suffix.lower() in {'.exe', '.dll', '.node', '.so', '.dylib'}:
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(archive.extractfile(item).read())
        count += 1
print(f'Prepared {count} pinned JavaScript/resource files; no runtimes installed.')
