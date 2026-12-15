"""Member B build and product verification. Does not train or change AI datasets."""
from pathlib import Path
import datetime, hashlib, json, os, platform, shutil, subprocess, sys, time
root=Path(__file__).resolve().parents[1]
os.chdir(root)
env=os.environ.copy()
node=env.get('SATR_NODE') or shutil.which('node')
if not node and os.name=='nt':
    p=Path(env['LOCALAPPDATA'])/'Programs/Microsoft VS Code/Code.exe'
    if p.exists(): node=str(p);env['ELECTRON_RUN_AS_NODE']='1'
if not node: raise SystemExit('Set SATR_NODE to an existing Node 20+ runtime.')
owned=[]
for folder in ('data','models','src/recognizers'):
    owned.extend(p for p in (root/folder).rglob('*') if p.is_file())
owned.extend(root/'src'/name for name in ('engine.js','advanced.js','neural.js','neural-weights.js','engine-bundle.json'))
before={p.relative_to(root).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in owned}
evidence={'date_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'os':platform.platform(),'python':platform.python_version(),
          'node':subprocess.check_output([node,'--version'],env=env,text=True).strip(),'scope':'Member B product; synthetic fixtures; no clipboard, live sites, training or AI performance evaluation','checks':[]}
commands=[[sys.executable,'build.py'],[sys.executable,'guard/build.py'],[node,'verify.js'],[node,'tools/product_test.cjs'],
          [node,'tools/protection_test.cjs'],[node,'tools/policy_test.cjs'],[node,'tools/contracts_test.cjs'],[node,'guard/consent_test.cjs'],
          [node,'gateway/test.cjs'],[node,'tools/browser_test.cjs'],[node,'tools/product_browser.cjs'],[sys.executable,'tools/package_check.py']]
failed=False
for command in commands:
    start=time.monotonic()
    try:
        p=subprocess.run(command,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,encoding='utf-8',errors='replace',timeout=180)
        code,output=p.returncode,p.stdout
    except subprocess.TimeoutExpired:
        code,output=124,'Timed out after 180 seconds.'
    name=('node' if command[0]==node else 'python')+' '+' '.join(command[1:])
    evidence['checks'].append({'command':name,'exit_code':code,'seconds':round(time.monotonic()-start,3),'output':output.replace(str(root),'$REPO')[:16000]})
    print(('FAIL ' if code else 'PASS ')+name,flush=True)
    if code: print(output,flush=True);failed=True;break
evidence['member_a_files_unchanged']=all(hashlib.sha256((root/name).read_bytes()).hexdigest()==digest for name,digest in before.items())
evidence['member_a_files_checked']=len(before)
(root/'evaluation/product-integration.json').write_text(json.dumps(evidence,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
raise SystemExit(1 if failed or not evidence['member_a_files_unchanged'] else 0)
