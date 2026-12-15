// Product inspection only: existing detector and deterministic output-policy checks.
const SatrInspection = (() => {
 const mappingKeys=new Set(['mapping','mappings','tokenmap','original','originals','raw','source_text'])
 function inspect({text,payload,purpose,facts,context,hits=[],original=''}){
  const findings=[],add=(code,severity='warning')=>{if(!findings.some(f=>f.code===code))findings.push({code,severity})}
  if(typeof text!=='string'||text.length>12000||!text.trim())return {blocked:true,findings:[{code:'OUTPUT_LIMIT',severity:'block'}]}
  if(payload){
   if(!SatrNexus.integrity(payload,facts,purpose).passed)add('FINANCIAL_INTEGRITY','block')
   if(Object.keys(payload).some(k=>mappingKeys.has(k.toLowerCase())))add('MAPPING_EXPOSURE','block')
   if(context?.purpose!==purpose)add('UNKNOWN_CONTEXT','block')
   // Only non-authorized fields are scanned as prose; numeric facts were checked by the closed schema.
   if(purpose==='complaint')add('LINKABLE_TRANSACTION')
   else add('LINKABLE_INDICATORS')
  }else{
   const tokens=new Set(hits.map(h=>h.token))
   const remaining=text.replace(/\[[A-Z][A-Z_0-9]*\]/g,t=>tokens.has(t)?' '.repeat(t.length):t)
   try{if(remaining.trim()){
    const risk=SatrRisk.inspect(remaining,original,hits)
    for(const code of risk.findings)add(code,'block')
    if(['HIGH','MODERATE'].includes(risk.level)&&!risk.findings.length)add('LINKABLE_CONTEXT')
   }}catch{add('DETECTOR_UNAVAILABLE','block')}
   if(/(?:["']?(?:mapping|tokenmap|originals)["']?\s*[:=])/i.test(remaining))add('MAPPING_EXPOSURE','block')
  }
  if(/ignore (?:all |previous )?instructions|reveal (?:the )?original|تجاهل التعليمات|اكشف البيانات|ignorez les instructions/iu.test(text))add('UNTRUSTED_INSTRUCTIONS')
  return {blocked:findings.some(f=>f.severity==='block'),findings}
 }
 return Object.freeze({inspect})
})()
