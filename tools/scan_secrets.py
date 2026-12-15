"""Local signature scan of worktree and every blob reachable from Git refs.
Never prints matching values. This is not an exhaustive secret-detection audit.
"""
from pathlib import Path
import subprocess,re,json,hashlib
root=Path(__file__).resolve().parents[1]
rules={
 'private-key':re.compile(rb'-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----'),
 'github-token':re.compile(rb'\b(?:gh[pousr]_[A-Za-z0-9]{36,255}|github_pat_[A-Za-z0-9_]{40,255})\b'),
 'openai-token':re.compile(rb'\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{32,255}\b'),
 'aws-access-id':re.compile(rb'\b(?:AKIA|ASIA)[A-Z0-9]{16}\b'),
 'slack-token':re.compile(rb'\bxox[baprs]-[0-9A-Za-z-]{24,255}\b')}
findings=[];worktree=0;blobs=0;unscanned=[]
def inspect(data,where):
 for rule,pattern in rules.items():
  if pattern.search(data):findings.append({'location':where,'rule':rule,'value':'REDACTED'})
excluded={'.git','node_modules','.tools','__pycache__','.venv','dist','test-results'}
for p in root.rglob('*'):
 if not p.is_file() or p.is_symlink() or any(part in excluded for part in p.relative_to(root).parts):continue
 if p.suffix.lower() in {'.zip','.pdf','.png','.mp4','.webm','.docx'}:continue
 inspect(p.read_bytes(),'worktree:'+p.relative_to(root).as_posix());worktree+=1
refs=subprocess.check_output(['git','rev-list','--objects','--all'],cwd=root).splitlines()
proc=subprocess.Popen(['git','cat-file','--batch'],cwd=root,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
for row in refs:
 oid=row.split(b' ',1)[0];proc.stdin.write(oid+b'\n');proc.stdin.flush();header=proc.stdout.readline().split()
 if len(header)!=3:unscanned.append(oid.decode());continue
 size=int(header[2]);data=proc.stdout.read(size);proc.stdout.read(1)
 if header[1]==b'blob':inspect(data,'git-blob:'+oid.decode());blobs+=1
proc.stdin.close();proc.wait()
report={'date':'2026-12-14','rules':list(rules),'working_files':worktree,'reachable_git_blobs':blobs,'refs_scope':'all local refs; unreachable/reflog-only objects and remote-only history not included','findings':findings,'unscanned_objects':unscanned,'limitations':'Signature scan only, not entropy analysis; excludes worktree binary artifacts and tool caches. Synthetic password fixtures are test-only; short/arbitrary/unknown credential formats may be missed.'}
(root/'evaluation/secret-scan.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
print(json.dumps({k:v for k,v in report.items() if k not in ('findings','limitations')}));print('Potential credential findings:',len(findings),'(values never printed)')
raise SystemExit(1 if findings or unscanned else 0)
