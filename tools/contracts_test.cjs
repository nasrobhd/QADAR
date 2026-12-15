const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const s={};vm.runInNewContext(fs.readFileSync('src/engine.js','utf8')+'\n'+fs.readFileSync('guard/shared/common.js','utf8')+'\nthis.scan=scan;this.guardScan=guardScan;',s)
for(const prefix of ['', '😀 ', 'é e\u0301 ', 'مرحبا ', '\u200f ', '𐐀 ', '[EMAIL_1] ']){
 const raw=prefix+'test@example.invalid / test@example.invalid',r=s.scan(raw,'rules')
 assert.equal(r.hits.length,2)
 for(const h of r.hits){assert.equal(raw.slice(h.a,h.b),'test@example.invalid');const cp=[...raw.slice(0,h.a)].length;assert.equal([...raw].slice(0,cp).join('').length,h.a)}
 assert.equal(r.hits[0].token,r.hits[1].token)
 assert.equal(r.out.includes('example.invalid'),false)
 if(prefix.includes('[EMAIL_1]'))assert.equal(r.hits[0].token,'[EMAIL_2]')
}
for(let n=0;n<50;n++){
 const raw='😀'.repeat(n)+' '.repeat(n)+'test@example.invalid ٠٥٥٠١٢٣٤٥٦'
 const r=s.scan(raw,'rules');assert.ok(r.hits.every((h,i)=>h.a>=0&&h.a<h.b&&h.b<=raw.length&&(!i||r.hits[i-1].b<=h.a)))
 assert.equal(r.hits[0].a,n*3)
}
assert.equal(s.scan('a@example.invalid').hits[0].token,s.scan('b@example.invalid').hits[0].token)
assert.throws(()=>s.guardScan('test\u202e@example.invalid'))
assert.throws(()=>s.guardScan('x'.repeat(12001)))
assert.throws(()=>s.guardScan(null))
console.log('PASS span round trips, surrogate/combining/RTL offsets, nonoverlap, token collision/repeats, scope reset and Guard input limits')
