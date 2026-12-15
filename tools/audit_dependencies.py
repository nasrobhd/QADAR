"""Send only public package names/versions to OSV; no source or document content."""
from pathlib import Path
import datetime,json,urllib.request
root=Path(__file__).resolve().parents[1]
entries=[('playwright-core','1.58.2'),('electron','45.7.0'),('pdfjs-dist',json.loads((root/'vendor/pdfjs/provenance.json').read_text())['version'])]
report={'checked_at_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'source':'https://api.osv.dev/v1/query','complete_transitive_audit':False,'packages':[]}
for name,version in entries:
    payload={'package':{'name':name,'ecosystem':'npm'},'version':version}
    try:
        request=urllib.request.Request(report['source'],data=json.dumps(payload).encode(),headers={'Content-Type':'application/json'})
        with urllib.request.urlopen(request,timeout=30) as response:result=json.load(response)
        issues=[{'id':v['id'],'summary':v.get('summary',''),'severity':v.get('severity',[]),'references':v.get('references',[])} for v in result.get('vulns',[])]
        report['packages'].append({'name':name,'version':version,'status':'queried','advisories':issues})
        print(name,version,'advisories:',len(issues))
    except Exception as e:
        report['packages'].append({'name':name,'version':version,'status':'unavailable','error_type':type(e).__name__})
        print(name,version,'audit unavailable:',type(e).__name__)
(root/'evaluation/dependency-audit.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
