"""Verify and package local Member B deliverables. Never publishes or installs."""
from pathlib import Path
import datetime, hashlib, json, os, shutil, subprocess, sys, time, zipfile
root=Path(__file__).resolve().parents[1]
os.chdir(root)
env=os.environ.copy()
node=env.get('SATR_NODE') or shutil.which('node')
if not node and os.name=='nt':
    p=Path(env['LOCALAPPDATA'])/'Programs/Microsoft VS Code/Code.exe'
    if p.exists(): node=str(p);env['ELECTRON_RUN_AS_NODE']='1'
if not node: raise SystemExit('Set SATR_NODE to an existing Node runtime.')
commands=[[sys.executable,'tools/verify_product.py'],[sys.executable,'tools/build_product_pitch.py'],[node,'tools/render_product_pitch.cjs'],
          [sys.executable,'tools/sbom.py'],[sys.executable,'build.py'],[sys.executable,'tools/package_check.py']]
receipt={'date_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':'local Member B source, demo and presentation delivery; no publication','checks':[]}
for cmd in commands:
    start=time.monotonic()
    try:
        p=subprocess.run(cmd,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,encoding='utf-8',errors='replace',timeout=300)
        code,output=p.returncode,p.stdout
    except subprocess.TimeoutExpired:
        code,output=124,'Timeout after 300 seconds.'
    name=('node' if cmd[0]==node else 'python')+' '+' '.join(cmd[1:])
    receipt['checks'].append({'command':name,'exit_code':code,'seconds':round(time.monotonic()-start,3),'output':output.replace(str(root),'$REPO')})
    print(('FAIL ' if code else 'PASS ')+name,flush=True)
    if code:
        (root/'evaluation/product-delivery.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
        print(output,flush=True);raise SystemExit(code)
(root/'evaluation/product-delivery.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
excluded={'.git','.tools','node_modules','__pycache__','.venv','dist','test-results'}
suffixes={'.md','.py','.json','.js','.cjs','.html','.css','.yaml','.yml','.csv','.png','.pdf','.webm','.docx','.zip'}
files=[p for p in root.rglob('*') if p.is_file() and not p.is_symlink() and not any(part in excluded for part in p.relative_to(root).parts)
       and (p.suffix in suffixes or p.name in ('ui','.gitignore','.gitattributes'))]
manifest={p.relative_to(root).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(files)}
target=root.parent/'SATR-MemberB.zip'
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED) as archive:
    for p in sorted(files):archive.write(p,'SATR-MemberB/'+p.relative_to(root).as_posix())
    archive.writestr('SATR-MemberB/SOURCE-SHA256.json',json.dumps(manifest,indent=2)+'\n')
with zipfile.ZipFile(target) as archive:
    assert archive.testzip() is None
    for name,digest in manifest.items():assert hashlib.sha256(archive.read('SATR-MemberB/'+name)).hexdigest()==digest
digest=hashlib.sha256(target.read_bytes()).hexdigest()
target.with_suffix('.sha256').write_text(digest+'  '+target.name+'\n',encoding='ascii')
print('PASS source archive integrity: '+target.name+'; '+str(len(files))+' files; SHA-256 '+digest,flush=True)
