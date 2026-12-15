const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const root=path.resolve(__dirname,'..'),weights=fs.readFileSync(path.join(root,'src/neural-weights.js'))
const manifest=JSON.parse(fs.readFileSync(path.join(root,'models/neural-manifest.json'),'utf8'))
assert.equal(crypto.createHash('sha256').update(weights).digest('hex'),manifest.sha256)
const model=vm.runInNewContext(weights+'\n'+fs.readFileSync(path.join(root,'src/neural.js'),'utf8')+';SatrNeural',{atob})
for(const [text,name] of [['😀 Mme Véline Norviel a signé avec le directeur.','Véline Norviel'],['😀 أكّد السيد سيرمان الوهمي استلام الشيك.','سيرمان الوهمي']]){
  const results=model.predict(text)
  assert.ok(results.some(r=>r.type==='PERSON'&&text.slice(r.start,r.end)===name))
}
assert.deepEqual([...model.predict('')],[])
assert.throws(()=>model.predict('x'.repeat(12001)))
console.log('Model hash and CPU inference passed on two fictional names.')
