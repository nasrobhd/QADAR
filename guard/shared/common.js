const guardScan=(value,pack='BANKING_DEFAULT')=>{
 if(typeof value!=='string')throw Error('Expected plain text.')
 const s=value
 if(/[\u200B\u202A-\u202E\u2066-\u2069\uFEFF]/u.test(s))throw Error('Invisible formatting controls require manual review. No text was changed.')
 if(!s.trim()||s.length>12000)throw Error('Use 1–12,000 characters. Paste smaller sections separately.')
 const result=SatrProtection.apply(s,{pack,role:'analyst',destination:'local_review'})
 if(result.status!=='REQUIRE_REVIEW')throw Error('Protection stopped · '+result.reason)
 return result
}
async function inspectFile(file,options){
 try{return guardScan(await readLocalDocument(file,options))}catch(e){throw Error(typeof SatrI18n!=='undefined'?SatrI18n.t(e.message):e.message)}
}
function checkEditedOutput(text,review){
 if(!review||!text.trim()||text.length>12000)throw Error('Review the text first.')
 if(review.reason==='ONLY_TASK_FIELDS' && text!==review.out)throw Error('Scan the document again before changing approved fields.')
 const permitted=new Set(review.hits.map(hit=>hit.token))
 const remaining=text.replace(/\[[A-Z][A-Z_]*_\d+\]/g,token=>permitted.has(token)?' '.repeat(token.length):token)
 if(!remaining.trim())return
 const risk=SatrRisk.inspect(remaining)
 if(risk.findings.length || risk.level==='UNKNOWN')throw Error('Sensitive details remain. Mask and review again. · راجع البيانات المتبقية')
}
// A second check for untrusted renderer IPC. Mask only the syntax of local
// placeholders. No document or original-value map is passed to the renderer here.
function checkClipboardOutput(text){
 if(typeof text!=='string'||text.length>12000||!text.trim()||/[\u200B\u202A-\u202E\u2066-\u2069\uFEFF]/u.test(text))return false
 const remaining=text.replace(/\[(?:SATR_[A-F0-9]{24}_)?[A-Z][A-Z_]*_\d{1,5}\]/g,t=>' '.repeat(t.length))
 if(!remaining.trim())return true
 const risk=SatrRisk.inspect(remaining)
 return risk.level!=='UNKNOWN'&&!risk.findings.length
}
function summary(r){
 const counts={}
 for(const h of r.hits)counts[h.t]=(counts[h.t]||0)+1
 return Object.entries(counts).map(([k,v])=>(types[k]||k)+' × '+v).join('  ·  ')||'No matches. Check for missed data.'
}
function saveCopy(s){
 const url=URL.createObjectURL(new Blob([s],{type:'text/plain;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download='satr-protected.txt';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),3000)
}
