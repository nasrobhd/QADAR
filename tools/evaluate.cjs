// Detector sees document text only; gold annotations are used exclusively below for scoring.
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),path=require('node:path')
const root=path.resolve(__dirname,'..'),data=path.join(root,'data/satr-bench-v1'),out=path.join(root,'evaluation')
const source=fs.readFileSync(path.join(root,'src/engine.js'),'utf8'),sandbox={}
vm.runInNewContext(source+'\nthis.detect=scan;',sandbox)
const digest=s=>crypto.createHash('sha256').update(s).digest('hex')
const manifest=JSON.parse(fs.readFileSync(path.join(data,'manifest.json'),'utf8'))
const labels=Object.keys(manifest.entity_counts.train)
const metric=([tp,fp,fn])=>{const precision=tp+fp?tp/(tp+fp):0,recall=tp+fn?tp/(tp+fn):0;return {tp,fp,fn,precision,recall,f1:2*tp+fp+fn?2*tp/(2*tp+fp+fn):0}}
function utility(s){
 s=s.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16))
 const op=s.match(/(?:Opération|العملية)\s*[:：]\s*([^;؛.\n]+)/iu)?.[1].trim()||null
 const n=re=>{const v=s.match(re)?.[1];return v===undefined?null:Number(v.replace(/ /g,''))}
 return {operation:op,amount_dzd:n(/(?:montant|المبلغ)\s*:\s*(\d[\d ]*)\s*(?:DZD|دج)/iu),duration_months:n(/(?:durée|المدة)\s*:\s*(\d+)\s*(?:mois|شهر)/iu)}
}
const results={schema_version:1,detector_sha256:digest(source),detector_bytes:Buffer.byteLength(source),node:process.version,platform:process.platform,
 dataset_manifest_sha256:digest(fs.readFileSync(path.join(data,'manifest.json'))),
 limitations:['Template-heavy generated fixtures; not independent evidence.','No test/challenge tuning performed.','Exact type and UTF-16 span only; RIB and RIP remain distinct gold labels.','No meaningful population confidence intervals for shared templates.','Timing is local wall time; heap samples are not peak RAM.','Utility is deterministic labelled operation/amount/duration extraction; no generated reply or human rubric.'],
 hybrid_ner:{status:'not_run',reason:'No reviewed local model, pinned artifact/license or independent annotations available.'},runs:[]}
const csv=['split,mode,documents,tp,fp,fn,precision,recall,f1,macro_f1,utility_original,utility_protected,utility_total,retention,p50_ms,p95_ms']
for(const split of ['train','dev','test','challenge']){
 const bytes=fs.readFileSync(path.join(data,split+'.jsonl'))
 if(digest(bytes)!==manifest.files[split+'.jsonl'].sha256)throw Error('Dataset hash mismatch')
 const rows=bytes.toString('utf8').trim().split('\n').map(JSON.parse)
 for(const mode of ['rules','balanced','strict']){
  const counts=Object.fromEntries(labels.map(t=>[t,[0,0,0]])),languages={},times=[],errors=[]
  const utilityCounts={original:0,protected:0,total:rows.length*3,missing:0,incorrect:0,fields:{}}
  const increment=(type,index,language)=>{(counts[type]??=[0,0,0])[index]++;(languages[language]??=[0,0,0])[index]++}
  const heapBefore=process.memoryUsage().heapUsed
  for(const row of rows){
   const start=performance.now(),r=sandbox.detect(row.text,mode);times.push(performance.now()-start)
   const gold=new Set(row.entities.map(e=>[e.start_utf16,e.end_utf16,e.label].join(':')))
   const predicted=new Set(r.hits.map(h=>[h.a,h.b,h.t].join(':')))
   for(const h of r.hits){const key=[h.a,h.b,h.t].join(':'),ok=gold.has(key);increment(h.t,ok?0:1,row.language);if(!ok)errors.push({id:row.id,kind:'FP',type:h.t,start_utf16:h.a,end_utf16:h.b})}
   for(const e of row.entities)if(!predicted.has([e.start_utf16,e.end_utf16,e.label].join(':'))){increment(e.label,2,row.language);errors.push({id:row.id,kind:'FN',type:e.label,start_utf16:e.start_utf16,end_utf16:e.end_utf16})}
   const before=utility(row.text),after=utility(r.out)
   for(const field of ['operation','amount_dzd','duration_months']){
    const f=utilityCounts.fields[field]??={original:0,protected:0,total:rows.length}
    if(before[field]===row.utility_gold[field]){utilityCounts.original++;f.original++}
    if(after[field]===row.utility_gold[field]){utilityCounts.protected++;f.protected++}
    else if(after[field]===null)utilityCounts.missing++;else utilityCounts.incorrect++
   }
  }
  const total=Object.values(counts).reduce((a,b)=>a.map((v,i)=>v+b[i]),[0,0,0]),metrics=metric(total)
  times.sort((a,b)=>a-b);utilityCounts.retention=utilityCounts.original?utilityCounts.protected/utilityCounts.original:null
  const perType=Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,metric(v)]))
  const run={split,mode,documents:rows.length,metrics,macro_f1:labels.reduce((sum,k)=>sum+perType[k].f1,0)/labels.length,per_type:perType,
   per_language:Object.fromEntries(Object.entries(languages).map(([k,v])=>[k,metric(v)])),utility:utilityCounts,
   latency_ms:{p50:times[Math.floor(times.length*.5)],p95:times[Math.floor(times.length*.95)],max:times.at(-1)},heap_bytes:{before:heapBefore,after:process.memoryUsage().heapUsed},errors}
  results.runs.push(run)
  csv.push([split,mode,rows.length,...['tp','fp','fn','precision','recall','f1'].map(k=>metrics[k]),run.macro_f1,utilityCounts.original,utilityCounts.protected,utilityCounts.total,utilityCounts.retention,run.latency_ms.p50,run.latency_ms.p95].join(','))
  console.log(split,mode,'TP/FP/FN',total.join('/'),'utility',utilityCounts.protected+'/'+utilityCounts.original)
 }
}
fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'benchmark.json'),JSON.stringify(results,null,2)+'\n');fs.writeFileSync(path.join(out,'benchmark.csv'),csv.join('\n')+'\n')
