const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const fixtures=require('./utility_fixtures.cjs'),utility=require('../src/utility.js');
const files=JSON.parse(fs.readFileSync('src/engine-bundle.json','utf8'));
const source=files.map(f=>fs.readFileSync('src/'+f,'utf8')).join('\n');
const engine=vm.runInNewContext(source+'\n;({scan,SatrAdvanced})',{TextEncoder,TextDecoder,console,atob});
for(const f of fixtures){assert.ok(!f.text.includes('?'),'Fixture encoding corrupted');if(f.language==='ar')assert.match(f.text,/[\u0600-\u06ff]/u)}
const runs=[];
for(const mode of ['rules','balanced','strict','advanced']){
 const rows=[],coverage=[],perTask={},perLanguage={};let sensitive=0,maskedSensitive=0,nonSensitive=0,overMasked=0,mentions=0,missedMentions=0;
 for(const f of fixtures){
  const goldSpans=[];for(const [value,type]of f.pii)for(let a=f.text.indexOf(value);a>=0;a=f.text.indexOf(value,a+value.length))goldSpans.push({a,b:a+value.length,type});
  const r=mode==='advanced'?engine.SatrAdvanced.scan(f.text):engine.scan(f.text,mode);
  assert.ok(r&&typeof r.out==='string');
  const expected=new Set(),masked=new Set();for(const h of goldSpans)for(let i=h.a;i<h.b;i++)expected.add(i);for(const h of r.hits)for(let i=h.a;i<h.b;i++)masked.add(i);
  sensitive+=expected.size;nonSensitive+=f.text.length-expected.size;maskedSensitive+=[...expected].filter(i=>masked.has(i)).length;overMasked+=[...masked].filter(i=>!expected.has(i)).length;
  coverage.push({id:f.id,language:f.language,labelled_mentions:goldSpans.length,missed_types:goldSpans.filter(h=>Array.from({length:h.b-h.a},(_,i)=>h.a+i).some(i=>!masked.has(i))).map(h=>h.type),over_masked_units:[...masked].filter(i=>!expected.has(i)).length});
  mentions+=goldSpans.length;missedMentions+=goldSpans.filter(h=>Array.from({length:h.b-h.a},(_,i)=>h.a+i).some(i=>!masked.has(i))).length;
  for(const [task,gold]of Object.entries(f.gold)){
   const c=utility.compare(f.text,r.out,task,gold),row={id:f.id,language:f.language,task,total:c.total,original_correct:c.original_correct,protected_correct:c.protected_correct,quality_original:c.original_score,quality_protected:c.protected_score,utility_loss:c.loss};rows.push(row);
   for(const group of [perTask[task]??=( {total:0,original:0,protected:0}),perLanguage[f.language]??=({total:0,original:0,protected:0})]){group.total+=c.total;group.original+=c.original_correct;group.protected+=c.protected_correct}
  }
 }
 const total=rows.reduce((n,r)=>n+r.total,0),original=rows.reduce((n,r)=>n+r.original_correct,0),protectedCount=rows.reduce((n,r)=>n+r.protected_correct,0);
 runs.push({mode,documents:fixtures.length,tasks:rows.length,quality:{total,original,protected:protectedCount,original_score:original/total,protected_score:protectedCount/total,utility_loss:(original-protectedCount)/total},over_masking:{unit:'UTF-16 code units',non_sensitive:nonSensitive,masked_non_sensitive:overMasked,rate:overMasked/nonSensitive},sensitive_coverage:{labelled_units:sensitive,masked_units:maskedSensitive,labelled_mentions:mentions,partially_or_fully_missed_mentions:missedMentions},per_task:perTask,per_language:perLanguage,coverage,rows});
}
const result={schema:'satr-product-utility/1',date:'2026-12-14',scope:'Member B synthetic product checks; identical deterministic task extraction before/after; not LLM response quality or independent NER accuracy',method:'Exact field equality against handwritten expected values, excluding explicitly null reference fields. Loss=(original correct-protected correct)/scored fields. Over-masking=masked code units outside marked sensitive spans/non-sensitive code units.',provenance:{origin:'tools/utility_fixtures.cjs; authored synthetic development scenarios, no real records, no AI dataset modification or training',license:'Project verification fixtures; no third-party data',preprocessing:'None; task extractor normalizes Arabic digits and NFC; detector uses original UTF-16 offsets',fixture_sha256:crypto.createHash('sha256').update(fs.readFileSync('tools/utility_fixtures.cjs')).digest('hex'),detector_sha256:crypto.createHash('sha256').update(source).digest('hex')},limitations:['Small development fixtures authored by the implementer, not a hidden independent holdout','Sensitive labels may be incomplete; character over-masking is diagnostic','Synthetic numeric identifiers are not asserted to be issued or checksum-valid','No real documents, online AI, model fitting or retraining','Task preservation cannot establish absence of identifying context'],runs};
fs.writeFileSync('evaluation/utility-final.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(runs.map(({mode,quality,over_masking,sensitive_coverage})=>({mode,quality,over_masking,sensitive_coverage})),null,2));
