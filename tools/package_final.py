"""Local-only final package; consumes passing evidence without rerunning suites."""
from pathlib import Path
import hashlib, json, os, subprocess, sys, zipfile

root=Path(__file__).resolve().parents[1]
os.chdir(root)
receipt=json.loads((root/'evaluation/final-verification.json').read_text(encoding='utf8'))
required={'node '+n for n in ('tools/final_browser.cjs','tools/final_security.cjs','tools/utility_final.cjs','guard/consent_test.cjs','gateway/test.cjs','tools/browser_test.cjs')}
assert required.issubset({c['command'] for c in receipt['checks'] if c['exit_code']==0})
assert all(c['exit_code']==0 for c in receipt['checks'])
baseline=json.loads((root/'evaluation/member-b-baseline.json').read_text())
assert all(hashlib.sha256((root/n).read_bytes()).hexdigest()==h for n,h in baseline.items())
for name in ('tools/scan_secrets.py','tools/sbom.py','build.py','tools/package_check.py'):
    subprocess.run([sys.executable,name],check=True)
excluded={'.git','.tools','node_modules','__pycache__','.venv','dist','test-results'}
suffixes={'.md','.py','.json','.jsonl','.js','.cjs','.mjs','.html','.css','.yaml','.yml','.csv','.png','.pdf','.webm','.docx','.zip'}
files=[p for p in root.rglob('*') if p.is_file() and not p.is_symlink()
       and not any(part in excluded for part in p.relative_to(root).parts)
       and p.name not in {'participant-guide_ENG_FINAL.pdf','final-package.json'}
       and (p.suffix in suffixes or p.name in {'ui','.gitignore','.gitattributes','LICENSE'})]
manifest={p.relative_to(root).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(files)}
target=root.parent/'SATR-C4-Final-MemberB.zip'
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED) as archive:
    for p in sorted(files):archive.write(p,'SATR-C4-Final-MemberB/'+p.relative_to(root).as_posix())
    archive.writestr('SATR-C4-Final-MemberB/SOURCE-SHA256.json',json.dumps(manifest,indent=2)+'\n')
with zipfile.ZipFile(target) as archive:
    assert archive.testzip() is None
    for name,digest in manifest.items():assert hashlib.sha256(archive.read('SATR-C4-Final-MemberB/'+name)).hexdigest()==digest
digest=hashlib.sha256(target.read_bytes()).hexdigest()
target.with_suffix('.sha256').write_text(digest+'  '+target.name+'\n',encoding='ascii')
output={'date':'2026-12-14','scope':'Local source and offline packaging only; no push/deploy/publish',
        'source_package':target.name,'sha256':digest,'source_files':len(files),
        'member_a_files_unchanged':True,'member_a_files_checked':len(baseline),
        'offline_package_sha256':hashlib.sha256((root/'public/Satr-C4.zip').read_bytes()).hexdigest(),
        'all_source_archive_hashes_verified':True,
        'guide':'User-supplied guide retained locally unchanged; excluded from redistribution'}
(root/'evaluation/final-package.json').write_text(json.dumps(output,indent=2)+'\n',encoding='utf8')
print('PASS final source/offline package integrity; '+str(len(files))+' files; '+digest)
