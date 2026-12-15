"""Provision pinned multilingual NER assets before offline processing."""
import hashlib
import os
from pathlib import Path
import urllib.request

REVISION = 'd421f57d5b1d36b375408588669e9340f9b11a89'
URL = 'https://huggingface.co/Davlan/distilbert-base-multilingual-cased-ner-hrl/resolve/' + REVISION + '/'
ROOT = Path(__file__).resolve().parents[1] / '.tools' / 'davlan'
FILES = {
    'model.safetensors': (538976358, 'sha256', 'c702d2d069b66236f57552155c90b50b0b89a7762190b423ded3910ef953ac29'),
    'vocab.txt': (995526, 'git', 'e837bab60a5d204e29622d127c2dafe508aa0731'),
    'config.json': (876, 'git', '1fe646d02a16e9dd163879863abd96de2812eb8b'),
}

def verify(path):
    size, alg, digest = FILES[path.name]
    if not path.is_file() or path.stat().st_size != size:
        return False
    with path.open('rb') as f:
        h = hashlib.sha1(f'blob {size}\0'.encode()) if alg == 'git' else hashlib.sha256()
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest() == digest

def fetch_weights(target, size):
    from concurrent.futures import ThreadPoolExecutor
    from time import sleep
    import tempfile
    chunk_size = 8 << 20
    with tempfile.TemporaryDirectory(dir=ROOT) as temp:
        def fetch(start):
            end = min(start + chunk_size, size) - 1
            request = urllib.request.Request(URL + target.name, headers={'Range': f'bytes={start}-{end}'})
            for attempt in range(4):
                try:
                    with urllib.request.urlopen(request, timeout=30) as stream:
                        if stream.headers.get('Content-Range') != f'bytes {start}-{end}/{size}':
                            raise ValueError('Unexpected model range')
                        data = stream.read(chunk_size + 1)
                        if len(data) != end - start + 1:
                            raise ValueError('Incomplete range')
                    part = Path(temp) / str(start)
                    part.write_bytes(data)
                    return part
                except (OSError, ValueError):
                    if attempt == 3:
                        raise
                    sleep(1 + attempt)
        assembled = Path(temp) / target.name
        with ThreadPoolExecutor(max_workers=5) as pool, assembled.open('wb') as out:
            for part in pool.map(fetch, range(0, size, chunk_size)):
                out.write(part.read_bytes())
                part.unlink()
        if not verify(assembled):
            raise ValueError('Model integrity mismatch')
        os.replace(assembled, target)

def provision():
    ROOT.mkdir(parents=True, exist_ok=True)
    for name,(size,alg,digest) in FILES.items():
        target = ROOT / name
        if verify(target):
            continue
        if name == 'model.safetensors':
            fetch_weights(target, size)
            print('Verified', name, flush=True)
            continue
        temp = target.with_suffix('.part')
        try:
            with urllib.request.urlopen(URL + name + '?download=true', timeout=60) as stream, temp.open('wb') as out:
                count = 0
                for chunk in iter(lambda: stream.read(1 << 20), b''):
                    count += len(chunk)
                    if count > size:
                        raise ValueError('Model download exceeds expected size')
                    out.write(chunk)
            with temp.open('rb') as f:
                h = hashlib.sha1(f'blob {size}\0'.encode()) if alg == 'git' else hashlib.sha256()
                for chunk in iter(lambda: f.read(1 << 20), b''):
                    h.update(chunk)
            if count != size or h.hexdigest() != digest:
                raise ValueError('Model integrity mismatch')
            os.replace(temp,target)
            print('Verified', name, flush=True)
        finally:
            temp.unlink(missing_ok=True)

if __name__ == '__main__':
    provision()
