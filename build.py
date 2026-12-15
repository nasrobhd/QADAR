from bundle import engine_source
from pdf_bundle import pdf_source
from brand import application_css, font_css, mark
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import re,base64,json
def source(names):
 return ''.join((Path('src')/f).read_text(encoding='utf-8') for f in names.split())
import hashlib
script='\n'+pdf_source()+engine_source()+'\n'+source('data.js utility.js import.js export.js review.js app.js vault.js policy-ui.js intelligence-ui.js nexus.js trust.js disclosure.js inspection.js lab.js requests.js i18n.js completion-i18n.js common-i18n.js guard-i18n.js product-ui.js completion-ui.js legacy-i18n.js import-i18n.js final-ui.js qadr-ui.js chat.js workspace-ui.js')
digest=base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
app=source('ui').rstrip().replace('VAULTCSS',source('vault.css')+source('product.css')).replace('VAULT',source('vault.html')).replace('</main>',source('product.html')+'</main>').replace('SCRIPT_HASH',digest).replace('QADRCSS',application_css()).replace('QADR_MARK',mark())+script+'</script></html>'
for f in ['index.html','Satr.html']: (Path('public')/f).write_text(app,encoding='utf-8')
Path('verify.js').write_text(source('engine.js data.js checks.js'))
# Each page pins its own script. The server also limits every page to known scripts.
import json
welcome=source('welcome.html').replace('QADR_FONTS',font_css()).replace('QADR_MARK',mark()).replace('QADR_WELCOME_CALM',source('qadr-welcome-calm.css'))
welcome_script=welcome.split('<script>')[1].split('</script>')[0]
welcome_hash=base64.b64encode(hashlib.sha256(welcome_script.encode()).digest()).decode()
Path('public/welcome.html').write_text(welcome.replace('WELCOME_HASH',welcome_hash),encoding='utf-8')
hashes=[digest,welcome_hash]
for name in ['pitch']+(['nexus-pitch'] if Path('public/nexus-pitch.html').exists() else [])+['download']:
 if name=='download':
  with ZipFile('public/Satr-C4.zip','w',ZIP_DEFLATED) as z:
   files=['public/Satr.html','public/welcome.html','public/pitch.html','public/Satr-Pitch.pdf','public/sample.docx','README.md','HANDOFF.md','docs/workspace.png','verify.js','fixtures.json',
          'models/neural-manifest.json','DATASET_CARD.md','MODEL_CARD.md','SECURITY.md','sbom.cdx.json','data/satr-bench-v1/DATASET_CARD.md',
          'evaluation/benchmark.csv','evaluation/dataset-validation.json']
   files += [str(p).replace('\\','/') for p in sorted(Path('src/brand/fonts').glob('*-OFL.txt'))]
   files += ['vendor/pdfjs/LICENSE','vendor/pdfjs/provenance.json']
   files += [str(p).replace('\\','/') for p in sorted(Path('evaluation').glob('*final*.json')) if p.name!='final-package.json']
   files += ['evaluation/secret-scan.json','evaluation/dependency-audit.json']
   files += [str(p).replace('\\','/') for p in sorted(Path('docs').rglob('*.md'))]
   files += [str(p).replace('\\','/') for p in sorted(Path('docs').rglob('*.mmd'))]
   files += [str(p).replace('\\','/') for p in [Path('public/nexus-pitch.html'),Path('public/demo-nexus.webm'),Path('public/Satr-Nexus-Pitch.pdf'),Path('evaluation/product-measurements.json')] if p.exists()]
   for f in files:z.write(f,Path(f).name if f.startswith('public/') else f)
  p=Path('public/download.html')
  p.write_text(re.sub(r'atob\("[^"]+"\)','atob("'+base64.b64encode(Path('public/Satr-C4.zip').read_bytes()).decode()+'")',p.read_text(encoding='utf-8')))
 p=Path('public/'+name+'.html')
 html=p.read_text(encoding='utf-8')
 js=html.split('<script>')[1].split('</script>')[0]
 h=base64.b64encode(hashlib.sha256(js.encode()).digest()).decode()
 hashes.append(h)
 if name in ['pitch','nexus-pitch']:p.write_text(re.sub(r"script-src 'sha256-[^']+'","script-src 'sha256-"+h+"'",html))
path=Path('vercel.json')
conf=json.loads(path.read_text(encoding='utf-8'))
for h in conf['headers'][0]['headers']:
 if h['key']=='Content-Security-Policy':
  h['value']="default-src 'none'; script-src "+' '.join("'sha256-"+v+"'" for v in hashes)+"; style-src 'unsafe-inline'; font-src data:; img-src data:; media-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'none'; worker-src blob:"
path.write_text(json.dumps(conf,indent=2)+'\n')
