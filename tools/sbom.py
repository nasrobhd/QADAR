"""Source-scope CycloneDX inventory, not a complete Electron runtime SBOM."""
from pathlib import Path
import hashlib,json,subprocess
from model_provision import REVISION,FILES
root=Path(__file__).resolve().parents[1]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
base=subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip() if (root/'.git').exists() else 'archive'
lock=json.loads((root/'browser-tools.lock.json').read_text(encoding='utf-8'))
components=[]
for folder in ['src','guard/desktop','guard/extension','guard/shared','gateway','models','vendor/pdfjs']:
    for p in sorted((root/folder).rglob('*')):
        if p.is_file():components.append({'type':'file','name':p.relative_to(root).as_posix(),'hashes':[{'alg':'SHA-256','content':sha(p)}]})
for name in ('model_infer.py','model_provision.py','model_train.cjs','offsets.py','local_api.py'):
    components.append({'type':'file','name':'tools/'+name,'hashes':[{'alg':'SHA-256','content':sha(root/'tools'/name)}]})
components += [
    {'type':'machine-learning-model','name':'Davlan/distilbert-base-multilingual-cased-ner-hrl','version':REVISION,'scope':'optional','licenses':[{'license':{'id':'AFL-3.0'}}],'hashes':[{'alg':'SHA-256','content':FILES['model.safetensors'][2]}]},
    {'type':'library','name':'numpy','scope':'optional','version':'2.5.5','purl':'pkg:pypi/numpy@2.5.5'},
    {'type':'library','name':'playwright-core','version':lock['version'],'scope':'excluded','purl':f"pkg:npm/playwright-core@{lock['version']}",'licenses':[{'license':{'id':'Apache-2.0'}}],'properties':[{'name':'satr:use','value':'test-only JS/resources; browser binaries omitted'}]},
    {'type':'framework','name':'electron','version':'45.7.0','scope':'optional','purl':'pkg:npm/electron@45.7.0','properties':[{'name':'satr:status','value':'declared upstream runtime; not installed or natively verified in this session; transitive inventory incomplete'}]}
]
pdf=json.loads((root/'vendor/pdfjs/provenance.json').read_text())
components.append({'type':'library','name':'pdfjs-dist','version':pdf['version'],'purl':'pkg:npm/pdfjs-dist@'+pdf['version'],'licenses':[{'license':{'id':'Apache-2.0'}}]})
bom={'bomFormat':'CycloneDX','specVersion':'1.5','version':1,'metadata':{'component':{'type':'application','name':'satr-c4','version':base+'-working-tree'},'properties':[{'name':'satr:scope','value':'source inventory plus declared tools; not full runtime/transitive SBOM'}]},'components':components}
(root/'sbom.cdx.json').write_text(json.dumps(bom,indent=2)+'\n',encoding='utf-8')
print(f'Wrote source-scope CycloneDX inventory: {len(components)} components')
