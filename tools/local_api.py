"""Run the local API or a short, authenticated, synthetic demonstration."""
from pathlib import Path
import os, secrets, shutil, subprocess, sys

root = Path(__file__).resolve().parents[1]
env = os.environ.copy()
node = env.get('SATR_NODE') or shutil.which('node')
if not node and os.name == 'nt':
    exe = Path(env['LOCALAPPDATA'])/'Programs/Microsoft VS Code/Code.exe'
    if exe.exists():
        node = str(exe)
        env['ELECTRON_RUN_AS_NODE'] = '1'
if not node:
    raise SystemExit('Set SATR_NODE to an existing Node 20+ executable.')
modes = {'serve':'server', 'example':'example', 'test':'test', 'demo':'demo'}
mode = sys.argv[1] if len(sys.argv)==2 else ''
if mode not in modes:
    raise SystemExit('Usage: python tools/local_api.py demo|test|serve|example')
if mode == 'demo':
    env['SATR_API_KEY'] = secrets.token_hex(32)
    env.pop('SATR_RESTORE_KEY', None)
if mode in ('serve','example') and not env.get('SATR_API_KEY'):
    raise SystemExit('Set SATR_API_KEY first. See gateway/README.md.')
try:
    with subprocess.Popen([node,'gateway/'+modes[mode]+'.cjs'],cwd=root,env=env,
                          stdout=subprocess.PIPE,stderr=subprocess.STDOUT) as proc:
        try:
            for line in proc.stdout:
                print(line.decode('utf-8','replace').rstrip(),flush=True)
            raise SystemExit(proc.wait())
        except KeyboardInterrupt:
            proc.terminate()
            raise
except KeyboardInterrupt:
    raise SystemExit(130)
