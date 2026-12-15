from pathlib import Path
import base64, hashlib, json, re, zipfile

root=Path(__file__).resolve().parents[1]
conf=json.loads((root/'vercel.json').read_text(encoding='utf-8'))
headers={h['key']:h['value'] for h in conf['headers'][0]['headers']}
csp=headers['Content-Security-Policy']
assert "connect-src 'none'" in csp and "frame-ancestors 'none'" in csp
script_policy=csp.split('script-src ',1)[1].split(';',1)[0]
assert 'unsafe-inline' not in script_policy and 'unsafe-eval' not in script_policy
for page in ['index','Satr','pitch','download']:
    text=(root/'public'/f'{page}.html').read_text(encoding='utf-8')
    scripts=re.findall(r'<script>([\s\S]*?)</script>',text)
    assert scripts, page
    for script in scripts:
        pin='sha256-'+base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
        assert pin in csp, page
assert headers['Cache-Control']=='no-store' and headers['Referrer-Policy']=='no-referrer'
with zipfile.ZipFile(root/'public/Satr-C4.zip') as archive:
    assert archive.read('Satr.html')==(root/'public/Satr.html').read_bytes()
    assert archive.read('HANDOFF.md')==(root/'HANDOFF.md').read_bytes()
    for name in ['MODEL_CARD.md','SECURITY.md','docs/RELEASE_CHECKLIST.md','evaluation/benchmark.csv']:
        assert archive.read(name)==(root/name).read_bytes()
with zipfile.ZipFile(root/'public/Satr-Guard-Extension.zip') as archive:
    assert archive.read('protect.js')==(root/'guard/extension/protect.js').read_bytes()
    assert archive.read('common.js')==(root/'guard/shared/common.js').read_bytes()
download=(root/'public/download.html').read_text(encoding='utf-8')
assert base64.b64decode(re.search(r'atob\("([^"]+)"\)',download)[1])==(root/'public/Satr-C4.zip').read_bytes()
print('PASS generated script hashes, no-egress CSP, headers, offline ZIP and Guard source consistency')
