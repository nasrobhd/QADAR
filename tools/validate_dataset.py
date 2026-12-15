"""Validate the supplied fixtures without modifying or training on them."""
from pathlib import Path
import collections, hashlib, json, re

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data' / 'satr-bench-v1'
LABELS = set('PERSON ADDRESS PHONE EMAIL DOB ACCOUNT CARD RIB RIP CCP NIF NIN NIS RC PASSPORT CUSTOMER_ID CONTRACT_ID ORG IBAN CNAS CASNOS SECRET'.split())

def validate(directory=DATA):
    manifest = json.loads((directory / 'manifest.json').read_text(encoding='utf-8'))
    ids, texts, templates, report = set(), {}, {}, {}
    for split in ('train', 'dev', 'test', 'challenge'):
        path = directory / (split + '.jsonl')
        raw = path.read_bytes()
        assert hashlib.sha256(raw).hexdigest() == manifest['files'][path.name]['sha256'], f'{split}: hash'
        rows = [json.loads(line) for line in raw.decode('utf-8').splitlines()]
        assert len(rows) == manifest['files'][path.name]['rows'], f'{split}: rows'
        counts, duplicate_count, overlap = collections.Counter(), 0, 0
        for row in rows:
            assert row['synthetic'] is True and row['split'] == split
            assert row['id'] not in ids and row['id'].startswith(split + '-')
            assert row['language'] in {'fr', 'ar', 'mixed', 'darija'}
            ids.add(row['id'])
            text = row['text']; end = 0
            for span in row['entities']:
                a, b = span['start'], span['end']
                assert type(a) is int and type(b) is int and end <= a < b <= len(text)
                assert span['label'] in LABELS and text[a:b] == span['value']
                assert len(text[:a].encode('utf-16-le')) // 2 == span['start_utf16']
                assert len(text[:b].encode('utf-16-le')) // 2 == span['end_utf16']
                end = b; counts[span['label']] += 1
            # Remove provenance banner and annotations from overlap comparison.
            body = text.split('\n', 1)[-1]
            digest = hashlib.sha256(body.encode()).hexdigest()
            duplicate_count += digest in texts
            texts.setdefault(digest, split)
            template = text
            for span in reversed(row['entities']):
                template = template[:span['start']] + '{' + span['label'] + '}' + template[span['end']:]
            template = re.sub(r'\d+', '#', template.split('\n', 1)[-1])
            signature = hashlib.sha256(template.encode()).hexdigest()
            overlap += signature in templates and templates[signature] != split
            templates.setdefault(signature, split)
        assert dict(counts) == manifest['entity_counts'][split], f'{split}: entity counts'
        report[split] = {'rows': len(rows), 'entities': sum(counts.values()),
                         'duplicate_body_count_against_prior_rows': duplicate_count,
                         'duplicate_body_rate': duplicate_count / len(rows),
                         'template_overlap_with_prior_splits': overlap,
                         'template_overlap_rate': overlap / len(rows)}
    return {'status': 'passed', 'unique_ids': len(ids), 'labels': sorted(LABELS), 'splits': report,
            'overlap_method': 'Remove first provenance line; replace gold spans with label, digits with #. Order: train/dev/test/challenge. No semantic similarity claim.'}

if __name__ == '__main__':
    result = validate()
    out = ROOT / 'evaluation'; out.mkdir(exist_ok=True)
    (out / 'dataset-validation.json').write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(result, indent=2))
