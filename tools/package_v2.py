"""Local source handoff. Exclude dependencies, external weights, Git and machine settings."""
from pathlib import Path
import hashlib, json, zipfile

root = Path(__file__).resolve().parents[1]
target = root.parent/'SATR-V2.zip'
files = set()
for mask in ('*.md','*.py','*.json','verify.js','.gitattributes','.gitignore',
             'public/*.html','public/*.zip','public/*.pdf','public/*.docx',
             'src/*.js','src/ui','src/*.css','src/*.html','src/*.json','src/recognizers/*.js',
             'guard/*.py','guard/*.md','guard/*.cjs','guard/desktop/*.cjs','guard/desktop/package.json',
             'guard/shared/*','guard/extension/manifest.json','guard/extension/protect.js',
             'models/*.json','tools/*.py','tools/*.cjs','gateway/*.cjs','gateway/*.md',
             'gateway/openapi.yaml','evaluation/*.json','evaluation/*.csv',
             'docs/**/*.md','docs/workspace.png','data/*/*.jsonl','data/*/*.json',
             'data/*/*.py','data/*/*.md'):
    for f in root.glob(mask):
        if f.is_file() and not f.is_symlink() and f.name not in ('Satr.mp4',):
            files.add(f.relative_to(root).as_posix())
for asset in json.loads((root/'src/engine-bundle.json').read_text(encoding='utf-8')):
    assert 'src/'+asset in files
checks = json.loads((root/'evaluation/v2-integration.json').read_text(encoding='utf-8'))['checks']
assert checks and all(c['exit_code']==0 for c in checks)
assert checks[-1]['command']=='node tools/browser_test.cjs'
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED) as z:
    for name in sorted(files):
        z.write(root/name,'SATR-V2/'+name)
with zipfile.ZipFile(target) as z:
    assert z.testzip() is None
    for name in files:
        assert z.read('SATR-V2/'+name)==(root/name).read_bytes()
print(target.name,len(files),'files',hashlib.sha256(target.read_bytes()).hexdigest())
