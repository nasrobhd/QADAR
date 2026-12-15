// Local structured export: no free-text passthrough, identity restoration or network.
const SatrPolicy=(()=>{
 const version='dz-banking-structured/1'
 const actions=Object.freeze(['ALLOW','TOKENIZE','REDACT','GENERALIZE','BLOCK','LOCAL_ONLY'])
 const purposes=Object.freeze({
  support_reply:{required:['operation','amount_dzd'],allow:['operation','amount_dzd']},
  financing_extract:{required:['amount_dzd','duration_months'],allow:['amount_dzd','duration_months','income_dzd']},
  aggregate_analytics:{required:['operation'],allow:['operation','amount_band']}
 })
 const identifiers=new Set('PERSON PHONE EMAIL RIB RIP CARD NIN NIF NIS CCP DOB ADDRESS ACCOUNT LONG MANUAL NUMBER RC PASSPORT CUSTOMER_ID CONTRACT_ID ORG IBAN CNAS CASNOS'.split(' '))
 function contextValid(c){
  return c&&typeof c==='object'&&!Array.isArray(c)&&
   Object.keys(c).sort().join(',')==='destination,purpose,role,version'&&
   c.version===version&&c.role==='analyst'&&Object.hasOwn(purposes,c.purpose)&&c.destination==='local_txt'
 }
 function decide(c,type){
  if(type==='SECRET'||type==='PIN'||type==='CVV')return {action:'BLOCK',reason:'MANDATORY_SECRET_DENY'}
  if(c?.destination==='local_review')return {action:'LOCAL_ONLY',reason:'NO_EXPORT_DESTINATION'}
  if(!contextValid(c))return {action:'BLOCK',reason:'UNKNOWN_CONTEXT'}
  if(purposes[c.purpose].allow.includes(type))return {action:type==='amount_band'?'GENERALIZE':'ALLOW',reason:'TASK_REQUIRED_FIELD'}
  if(identifiers.has(type))return {action:c.purpose==='aggregate_analytics'?'REDACT':'TOKENIZE',reason:'DIRECT_IDENTIFIER'}
  return {action:'BLOCK',reason:'UNDECLARED_DATA_TYPE'}
 }
 const asciiDigits=s=>s.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16)).replace(/\u00a0/g,' ')
 function extract(text){
  const s=asciiDigits(text),values={},ambiguous=[]
  const one=(key,list)=>{const unique=[...new Set(list)];if(unique.length===1)values[key]=unique[0];else if(unique.length>1)ambiguous.push(key)}
  const ops=[]
  for(const [op,re]of [['transfer',/\bvirement\b|تحويل/iu],['withdrawal',/\bretrait\b|سحب/iu],['deposit',/\bdépôt\b|إيداع/iu],['financing',/\bcrédit\b|\bfinancement\b|تمويل|قرض/iu]])if(re.test(s))ops.push(op)
  one('operation',ops)
  const numbers=re=>[...s.matchAll(re)].map(m=>Number(m[1].replace(/ /g,''))).filter(Number.isSafeInteger)
  one('amount_dzd',numbers(/(?:montant|المبلغ)\s*[:：=]?\s*(\d[\d ]{0,14})\s*(?:DZD\b|DA\b|دج)/giu))
  one('duration_months',numbers(/(?:durée|المدة)\s*[:：=]?\s*(\d{1,3})\s*(?:mois\b|شهر)/giu))
  one('income_dzd',numbers(/(?:revenu|الدخل)\s*[:：=]?\s*(\d[\d ]{0,14})\s*(?:DZD\b|DA\b|دج)/giu))
  if(values.duration_months!==undefined&&(values.duration_months<1||values.duration_months>600))ambiguous.push('duration_months')
  return {values,ambiguous}
 }
 function protect(text,c){
  const denied=reason=>({version,status:'BLOCK',reason,text:'',decisions:[]})
  if(!contextValid(c))return denied('UNKNOWN_CONTEXT')
  if(typeof text!=='string'||!text.trim()||text.length>12000)return denied('INPUT_LIMIT')
  if(/[\u200B\u202A-\u202E\u2066-\u2069\uFEFF]/u.test(text))return denied('UNSUPPORTED_FORMATTING_CONTROLS')
  if(/\b(?:PIN|CVV|CVC|password|secret|api[_ -]?key|token)\b|mot de passe|كلمة المرور|الرقم السري/iu.test(text))return denied('MANDATORY_SECRET_DENY')
  const {values,ambiguous}=extract(text),p=purposes[c.purpose]
  if(ambiguous.length)return denied('AMBIGUOUS_FIELDS')
  if(p.required.some(k=>values[k]===undefined))return denied('MISSING_REQUIRED_FIELD')
  if(values.amount_dzd!==undefined){const lower=Math.floor(values.amount_dzd/100000)*100000;values.amount_band=lower+'–'+(lower+99999)+' DZD'}
  const output={},decisions=[]
  for(const field of p.allow){
   if(values[field]===undefined)continue
   const d=decide(c,field);if(!['ALLOW','GENERALIZE'].includes(d.action))return denied('POLICY_DENY')
   output[field]=values[field];decisions.push({field,...d})
  }
  // Reusing a long or phone-like identifier as an amount must not bypass
  // masking through a labelled numeric field.
  for(const k of ['amount_dzd','income_dzd']){
   const number=values[k]
   if(number!==undefined && (number>=1e11 || /^[567]\d{8}$/.test(String(number))))return denied('AMBIGUOUS_IDENTIFIER')
  }
  // Residual validation uses a closed grammar, not absence of detector hits.
  for(const [key,value]of Object.entries(output)){
   if(key==='operation'&&!['transfer','withdrawal','deposit','financing'].includes(value))return denied('RESIDUAL_FINDING')
   if(key==='amount_band'&&!/^\d+–\d+ DZD$/.test(value))return denied('RESIDUAL_FINDING')
   if(!['operation','amount_band'].includes(key)&&(!Number.isSafeInteger(value)||value<0))return denied('RESIDUAL_FINDING')
  }
  return {version,status:'ALLOW',reason:'STRUCTURED_FIELDS_ONLY',text:JSON.stringify(output,null,2),decisions}
 }
 return Object.freeze({version,actions,decide,extract,protect})
})()
if(typeof module!=='undefined'&&module.exports)module.exports=SatrPolicy
