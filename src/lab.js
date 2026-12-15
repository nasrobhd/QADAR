// Aggregate-only report adapter. Documents, per-record errors and arbitrary properties are discarded.
const SatrLab = (() => {
 const limit=2000000, id=/^[a-zA-Z0-9][a-zA-Z0-9_.:/-]{0,127}$/
 const identifier=value=>{if(typeof value!=='string'||!id.test(value))throw Error('LAB_INVALID');return value}
 const count=value=>{if(!Number.isSafeInteger(value)||value<0||value>100000000)throw Error('LAB_INVALID');return value}
 function metrics(m){
  if(!m||typeof m!=='object')throw Error('LAB_INVALID')
  const tp=count(m.tp),fp=count(m.fp),fn=count(m.fn)
  const precision=tp+fp?tp/(tp+fp):null,recall=tp+fn?tp/(tp+fn):null,f1=2*tp+fp+fn?2*tp/(2*tp+fp+fn):null
  for(const [key,value] of Object.entries({precision,recall,f1}))if(m[key]!==undefined&&m[key]!==null&&(!Number.isFinite(m[key])||Math.abs(m[key]-(value??0))>0.00001))throw Error('LAB_INCONSISTENT')
  return {tp,fp,fn,precision,recall,f1}
 }
 function groups(value,language=false){
  if(value===undefined)return {}
  if(!value||Array.isArray(value)||typeof value!=='object'||Object.keys(value).length>64)throw Error('LAB_INVALID')
  return Object.fromEntries(Object.entries(value).map(([key,m])=>{
   if(language?!['ar','fr','en','mixed','darija','unknown'].includes(key):!SatrAdvanced.entityTypes.includes(key))throw Error('LAB_INVALID')
   return [key,metrics(m)]
  }))
 }
 function parse(source){
  if(typeof source!=='string'||new TextEncoder().encode(source).length>limit)throw Error('LAB_LIMIT')
  let data;try{data=JSON.parse(source)}catch{throw Error('LAB_INVALID')}
  if(!data||![1,2].includes(data.schema_version)||!Array.isArray(data.runs)||!data.runs.length||data.runs.length>32)throw Error('LAB_INVALID')
  const legacy=data.schema_version===1
  if(legacy&&(!/^[a-f0-9]{64}$/.test(data.detector_sha256)||!/^[a-f0-9]{64}$/.test(data.dataset_manifest_sha256)))throw Error('LAB_INVALID')
  const model=identifier(legacy?data.detector_sha256:data.model_version),dataset=identifier(legacy?data.dataset_manifest_sha256:data.dataset_version)
  const methodology=legacy?'exact-type-utf16-span':identifier(data.methodology)
  const seen=new Set()
  const runs=data.runs.map(r=>{
   const split=identifier(r.split),mode=identifier(r.mode),key=split+'/'+mode
   if(seen.has(key))throw Error('LAB_INVALID');seen.add(key)
   const cross={}
   if(r.per_type_language!==undefined){if(!r.per_type_language||Array.isArray(r.per_type_language)||typeof r.per_type_language!=='object'||Object.keys(r.per_type_language).some(l=>!['ar','fr','en','mixed','darija','unknown'].includes(l)))throw Error('LAB_INVALID');for(const [l,g]of Object.entries(r.per_type_language))cross[l]=groups(g)}
   const result={per_type_language:cross,split,mode,documents:count(r.documents),metrics:metrics(r.metrics),per_type:groups(r.per_type),per_language:groups(r.per_language,true),latency:null,utility:null}
   if(r.groups_complete!==undefined&&typeof r.groups_complete!=='boolean')throw Error('LAB_INVALID')
   if(r.groups_complete===true){
    const sum=rows=>['tp','fp','fn'].every(k=>rows.reduce((n,m)=>n+m[k],0)===result.metrics[k]);
    if(!sum(Object.values(result.per_type))||!sum(Object.values(result.per_language))||!sum(Object.values(cross).flatMap(g=>Object.values(g))))throw Error('LAB_INCONSISTENT');
    for(const [l,m]of Object.entries(result.per_language))for(const k of ['tp','fp','fn'])if(Object.values(cross[l]||{}).reduce((n,v)=>n+v[k],0)!==m[k])throw Error('LAB_INCONSISTENT');
    for(const [t,m]of Object.entries(result.per_type))for(const k of ['tp','fp','fn'])if(Object.values(cross).reduce((n,g)=>n+(g[t]?.[k]||0),0)!==m[k])throw Error('LAB_INCONSISTENT');
   }
   if(r.latency_ms!==undefined){const l=r.latency_ms;if(!l||['p50','p95','max'].some(k=>!Number.isFinite(l[k])||l[k]<0||l[k]>3600000)||l.p50>l.p95||l.p95>l.max)throw Error('LAB_INVALID');result.latency={p50:l.p50,p95:l.p95,max:l.max}}
   if(r.utility!==undefined){const u=r.utility,original=count(u.original),protectedCount=count(u.protected),total=count(u.total);if(original>total||protectedCount>total)throw Error('LAB_INVALID');result.utility={original,protected:protectedCount,total,retention:original?protectedCount/original:null}}
   return result
  })
  return {schema:'satr-lab/1',model,dataset,methodology,runs,limitations:['IMPORTED_NOT_INDEPENDENTLY_VERIFIED','AGGREGATE_ONLY','NO_ANONYMITY_GUARANTEE']}
 }
 return Object.freeze({parse,limit,comparable:(a,b)=>a.dataset===b.dataset&&a.methodology===b.methodology})
})()
