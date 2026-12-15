"""Final Member B checks. Synthetic data only. No host clipboard or publishing."""
from pathlib import Path
import subprocess,os,json,time,sys,shutil,hashlib,platform
root=Path(__file__).resolve().parents[1];os.chdir(root)
env=os.environ.copy();node=env.get('SATR_NODE') or shutil.which('node')
if not node:
 node=str(Path(env['LOCALAPPDATA'])/'Programs/Microsoft VS Code/Code.exe');env['ELECTRON_RUN_AS_NODE']='1'
baseline=json.loads((root/'evaluation/member-b-baseline.json').read_text())
commands=[[sys.executable,'build.py'],[sys.executable,'guard/build.py'],[sys.executable,'tools/final_fixtures.py']]
commands += [[node,n] for n in ['tools/utility_final.cjs','tools/final_browser.cjs','tools/final_security.cjs','verify.js','tools/product_test.cjs','tools/protection_test.cjs','tools/policy_test.cjs','tools/contracts_test.cjs','tools/completion_test.cjs','guard/consent_test.cjs','gateway/test.cjs','tools/browser_test.cjs','tools/product_browser.cjs','tools/completion_browser.cjs']]
commands += [[sys.executable,'tools/scan_secrets.py'],[sys.executable,'tools/package_check.py']]
report={'date':'2026-12-14','scope':'Member B final synthetic verification, no model retraining or live-site/host clipboard access','os':platform.platform(),'node':subprocess.check_output([node,'--version'],env=env,text=True).strip(),'checks':[]}
if '--resume' in sys.argv and (root/'evaluation/final-verification.json').exists():
 previous=json.loads((root/'evaluation/final-verification.json').read_text(encoding='utf8'))
 report['prior_failures']=previous.get('prior_failures',[])+[r for r in previous['checks'] if r['exit_code']]
 report['checks']=[r for r in previous['checks'] if not r['exit_code']]
 passed={r['command'] for r in report['checks']}
 commands=[c for c in commands if ('node' if c[0]==node else 'python')+' '+' '.join(c[1:]) not in passed]
code=0
for cmd in commands:
 start=time.monotonic()
 try:
  p=subprocess.run(cmd,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,encoding='utf8',errors='replace',timeout=180);code,output=p.returncode,p.stdout
 except subprocess.TimeoutExpired:code,output=124,'Timeout'
 name=('node' if cmd[0]==node else 'python')+' '+' '.join(cmd[1:]);report['checks'].append({'command':name,'exit_code':code,'seconds':round(time.monotonic()-start,2),'output':output.replace(str(root),'$REPO')})
 print(('PASS ' if code==0 else 'FAIL ')+name,flush=True)
 if code:print(output,flush=True);break
report['member_a_files_checked']=len(baseline)
report['member_a_files_unchanged']=all((root/name).is_file() and hashlib.sha256((root/name).read_bytes()).hexdigest()==digest for name,digest in baseline.items())
(root/'evaluation/final-verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
raise SystemExit(code or (0 if report['member_a_files_unchanged'] else 1))
