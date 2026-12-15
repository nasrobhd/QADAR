// Local structured requests only. No external messages, document values or mappings.
const SatrRequests=(()=>{
 function createSession(){
  let session=crypto.randomUUID(),pending=null
  function clear(){session=crypto.randomUUID();pending=null}
  function issue(result,fields,binding,revision){
   pending=null
   const profile=SatrNexus.profiles[result?.context?.purpose]
   if(!profile||!result.selected?.integrity.passed||result.status!=='REQUIRE_REVIEW'||result.version!==SatrNexus.version||
      !Array.isArray(fields)||!fields.length||new Set(fields).size!==fields.length||fields.some(f=>!profile.allowed.includes(f)||!Object.hasOwn(result.selected.payload,f)))throw Error('PROHIBITED_FIELDS')
   pending={binding,request:{id:crypto.randomUUID(),session,purpose:result.context.purpose,recipient:result.context.recipient,
    policy:result.version,revision,fields:[...fields],expires:Date.now()+300000,status:'pending-local-review'}}
   return snapshot()
  }
  function snapshot(){return pending?JSON.parse(JSON.stringify(pending.request)):null}
  function approve(binding){
   const p=pending;pending=null
   if(!p||p.binding!==binding||p.request.session!==session||Date.now()>=p.request.expires)throw Error('REQUEST_EXPIRED')
   return [...p.request.fields]
  }
  return Object.freeze({issue,snapshot,approve,clear,cancel:()=>{pending=null}})
 }
 return Object.freeze({createSession})
})()
