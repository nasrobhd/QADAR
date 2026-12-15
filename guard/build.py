from pathlib import Path
import shutil,zipfile,json
root=Path(__file__).resolve().parents[1]
import sys
sys.path.insert(0,str(root))
from bundle import engine_source
from brand import font_css, mark
g=root/'guard'
engine=engine_source()
for target in ['extension','desktop']:
 out=g/'dist'/target
 out.mkdir(exist_ok=True,parents=True)
 files={'common.js','guard.css','guard.html','icon.png','window.js'}
 for name in files:shutil.copy(g/'shared'/name,out/name)
 (out/'guard.css').write_text(font_css()+(g/'shared/guard.css').read_text(encoding='utf-8')+(root/'src/qadr-guard.css').read_text(encoding='utf-8'),encoding='utf-8')
 (out/'guard.html').write_text((g/'shared/guard.html').read_text(encoding='utf-8').replace('QADR_MARK',mark()),encoding='utf-8')
 for name in ['i18n.js','completion-i18n.js','common-i18n.js','guard-i18n.js','import-i18n.js']:
  shutil.copy(root/'src'/name,out/name)
  files.add(name)
 platform={'manifest.json','protect.js'} if target=='extension' else {'main.cjs','package.json','preload.cjs'}
 for name in platform:shutil.copy(g/target/name,out/name)
 (out/'engine.js').write_text(engine,encoding='utf-8')
 (out/'word.js').write_text((root/'src/import.js').read_text(encoding='utf-8').split('let importId=')[0],encoding='utf-8')
 if target=='desktop':
  (out/'local.cjs').write_text(engine+'\n'+(g/'shared/common.js').read_text(encoding='utf-8')+'\nmodule.exports={guardScan,summary,checkClipboardOutput}\n',encoding='utf-8')
 else:
  with zipfile.ZipFile(root/'public/Satr-Guard-Extension.zip','w',zipfile.ZIP_DEFLATED) as z:
   for name in sorted(files|platform|{'engine.js','word.js'}):z.write(out/name,name)
