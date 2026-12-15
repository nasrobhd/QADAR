"""Reproducible local checks; does not access clipboard or install binaries."""
from pathlib import Path
import datetime,json,os,platform,shutil,subprocess,sys,time
root=Path(__file__).resolve().parents[1]
os.chdir(root)
env=os.environ.copy()
node=env.get('SATR_NODE') or shutil.which('node')
if not node and os.name=='nt':
    candidate=Path(env['LOCALAPPDATA'])/'Programs/Microsoft VS Code/Code.exe'
    if candidate.exists():node=str(candidate);env['ELECTRON_RUN_AS_NODE']='1'
if not node:raise SystemExit('Set SATR_NODE to an existing Node 20+ executable.')
version=subprocess.check_output([node,'--version'],env=env,text=True).strip()
evidence={'date_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'os':platform.platform(),'python':platform.python_version(),'node':version,'node_host':Path(node).name,
 'base_commit':subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip() if (root/'.git').exists() else None,
 'branch':subprocess.check_output(['git','branch','--show-current'],text=True).strip() if (root/'.git').exists() else 'archive',
 'scope':'local synthetic browser mocks and fake clipboard only; no native Electron/MV3/live-site validation','checks':[]}
commands=[
 [sys.executable,'tools/sbom.py'],[sys.executable,'build.py'],[sys.executable,'guard/build.py'],
 [node,'verify.js'],[node,'tools/model_smoke.cjs'],[node,'tools/advanced_test.cjs'],[node,'gateway/test.cjs'],[node,'tools/protection_test.cjs'],[node,'guard/consent_test.cjs'],[node,'tools/contracts_test.cjs'],[node,'tools/policy_test.cjs'],
 [sys.executable,'tools/validate_dataset.py'],[sys.executable,'tools/package_check.py'],[node,'tools/browser_test.cjs']]
failed=False
for command in commands:
    start=time.monotonic();p=subprocess.run(command,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,encoding='utf-8',errors='replace',timeout=180)
    name=('node' if command[0]==node else 'python')+' '+' '.join(command[1:])
    output=p.stdout.replace(str(root),'$REPO')[:12000]
    evidence['checks'].append({'command':name,'exit_code':p.returncode,'seconds':round(time.monotonic()-start,3),'output':output})
    print(('PASS ' if p.returncode==0 else 'FAIL ')+name,flush=True)
    if p.returncode:print(output,flush=True);failed=True;break
(root/'evaluation').mkdir(exist_ok=True)
(root/'evaluation/v2-integration.json').write_text(json.dumps(evidence,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
raise SystemExit(1 if failed else 0)
