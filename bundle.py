"""Assemble the same local detector code in the web and Guard builds."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent

def engine_source():
    names = json.loads((ROOT/'src/engine-bundle.json').read_text(encoding='utf-8-sig'))
    digest = json.loads((ROOT/'models/neural-manifest.json').read_text(encoding='utf-8'))['sha256']
    parts = []
    for name in names:
        data = (ROOT/'src'/name).read_bytes()
        if name == 'neural-weights.js' and hashlib.sha256(data).hexdigest() != digest:
            raise ValueError('Embedded model digest mismatch')
        parts.append(data.decode('utf-8-sig').replace('\r\n','\n'))
    parts.append((ROOT/'src/provider.js').read_text(encoding='utf-8'))
    parts.append((ROOT/'src/model-runtime.js').read_text(encoding='utf-8'))
    return '\n'.join(parts)
