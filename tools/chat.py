"""Start the loopback QADR workspace, without displaying credentials."""
from pathlib import Path
import os, shutil, subprocess, sys
root = Path(__file__).resolve().parents[1]
env = os.environ.copy()
env['QADR_PYTHON'] = sys.executable
env['PYTHONUTF8'] = '1'
node = env.get('SATR_NODE') or shutil.which('node')
if not node and os.name == 'nt':
    candidate = Path(env['LOCALAPPDATA'])/'Programs/Microsoft VS Code/Code.exe'
    if candidate.exists():
        node = str(candidate)
        env['ELECTRON_RUN_AS_NODE'] = '1'
if not node:
    raise SystemExit('Install Node 20+ or set SATR_NODE.')
mode = sys.argv[1] if len(sys.argv)>1 else 'serve'
scripts = {'serve':'gateway/chat-server.cjs','test':'tools/chat_test.cjs','smoke':'tools/chat_smoke.cjs','browser':'tools/chat_browser.cjs'}
if mode not in scripts:
    raise SystemExit('Usage: py tools/chat.py [serve|test|smoke|browser]')
try:
    with subprocess.Popen([node, scripts[mode]], cwd=root, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT) as proc:
        for line in proc.stdout:
            print(line.decode('utf-8', 'replace').rstrip(), flush=True)
        raise SystemExit(proc.wait())
except KeyboardInterrupt:
    raise SystemExit(130)
