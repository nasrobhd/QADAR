"""Existing regression suites; reports isolated from Member A evaluation results."""
from pathlib import Path
import hashlib, json, os, shutil, subprocess, sys
root = Path(__file__).resolve().parents[1]
os.chdir(root)
env = os.environ.copy()
node = env.get('SATR_NODE') or shutil.which('node')
if not node:
    node = str(Path(env['LOCALAPPDATA'])/'Programs/Microsoft VS Code/Code.exe')
    env['ELECTRON_RUN_AS_NODE'] = '1'
scripts = ['verify.js','tools/advanced_test.cjs','tools/protection_test.cjs','tools/policy_test.cjs','tools/contracts_test.cjs','tools/completion_test.cjs','guard/consent_test.cjs','gateway/test.cjs','tools/final_security.cjs','tools/chat_test.cjs','tools/chat_browser.cjs']
report = []
for script in scripts:
    try:
        p = subprocess.run([node,script],env=env,capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=180)
        entry = {'command':script,'exit_code':p.returncode,'output':p.stdout+p.stderr}
    except subprocess.TimeoutExpired:
        entry = {'command':script,'exit_code':124,'output':'TIMEOUT'}
    report.append(entry)
    print(('PASS ' if entry['exit_code']==0 else 'FAIL ')+script,flush=True)
    if entry['exit_code']: print(entry['output'],flush=True)
baseline = json.loads((root/'evaluation/member-b-baseline.json').read_text())
unchanged = all(hashlib.sha256((root/name).read_bytes()).hexdigest()==digest for name,digest in baseline.items())
(root/'test-results').mkdir(exist_ok=True)
(root/'test-results/chat-regression.json').write_text(json.dumps({'date':'2026-12-15','checks':report,'member_a_files_unchanged':unchanged,'member_a_files_checked':len(baseline)},ensure_ascii=False,indent=2),encoding='utf-8')
print('Member A files unchanged:',unchanged,flush=True)
raise SystemExit(0 if unchanged and all(r['exit_code']==0 for r in report) else 1)
