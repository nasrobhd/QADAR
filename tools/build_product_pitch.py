"""Create the local competition deck from actual product measurements and captures."""
from pathlib import Path
import base64, hashlib, html, json, shutil
root=Path(__file__).resolve().parents[1]
page=(root/'src/product-pitch.html').read_text(encoding='utf-8')
for token,name in [('NEXUS_SCREEN','nexus-en.png'),('WORKSPACE_SCREEN','workspace-en.png'),('TRUST_SCREEN','trust-en.png')]:
    p=root/'docs/product-evidence'/name
    if not p.exists(): raise SystemExit('Run tools/verify_product.py first: missing '+name)
    page=page.replace(token,'data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode())
measure=json.loads((root/'evaluation/product-measurements.json').read_text(encoding='utf-8'))
rows=[]
for c in measure['candidates']:
    score=c['integrity']
    reason={'PROHIBITED_FIELDS':'Forbidden fields','FINANCIAL_INTEGRITY':'Required facts missing','INTEGRITY_PASSED':'Required facts match'}[c['integrity']['reason']]
    cells=[c['strategy'].replace('_',' ').capitalize(),str(score['correct'])+' / '+str(score['required']),'Yes' if c['eligible'] else 'No',reason]
    rows.append('<tr'+(' class=chosen' if c['eligible'] else '')+'>'+''.join('<td>'+html.escape(s)+'</td>' for s in cells)+'</tr>')
page=page.replace('MEASURED_ROWS',''.join(rows))
script=page.split('<script>')[1].split('</script>')[0]
page=page.replace('PITCH_HASH',base64.b64encode(hashlib.sha256(script.encode()).digest()).decode())
(root/'public/nexus-pitch.html').write_text(page,encoding='utf-8')
shutil.copyfile(root/'docs/product-evidence/demo-nexus.webm',root/'public/demo-nexus.webm')
print('Built local Nexus pitch from measured product results and real screenshots.')
