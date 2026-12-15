// Deterministic local tasks. The identical extractor runs before and after protection.
const SatrUtility=(()=>{
 const tasks=Object.freeze(['banking','financing','understanding'])
 function extract(text,task='banking'){
  if(!tasks.includes(task))throw Error('Unknown utility task')
  const s=String(text).normalize('NFC').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16))
  const n=label=>{const m=s.match(new RegExp('(?:'+label+')\\s*[:：=]\\s*(\\d[\\d \\u00a0]*)','iu'));return m?Number(m[1].replace(/\s/g,'')):null}
  const choice=entries=>entries.find(([,re])=>re.test(s))?.[0]??null
  const operation=choice([['transfer',/virement|تحويل/iu],['withdrawal',/retrait|سحب/iu],['deposit',/dépôt|إيداع/iu],['financing',/financement|تمويل/iu]])
  if(task==='banking')return {operation,amount:n('montant|المبلغ'),currency:/\bDZD\b|\bDA\b|دج/iu.test(s)?'DZD':null,
   date:s.match(/(?:date de transaction|date du virement|تاريخ العملية|تاريخ التحويل)\s*[:：=]\s*(\d{2}\/\d{2}\/\d{4})/iu)?.[1]??null,
   status:choice([['pending',/en attente|قيد الانتظار/iu],['completed',/exécuté|منفذ/iu],['rejected',/rejeté|مرفوض/iu]]),
   reason:choice([['delay',/retard|تأخر/iu],['duplicate',/doublon|تكرار/iu],['unrecognized',/non reconnue|غير معروفة/iu]])}
  if(task==='financing')return {amount:n('montant demandé|requested amount|المبلغ المطلوب'),duration:n('durée|المدة'),income:n('revenu|الدخل'),expenses:n('charges|dépenses|المصاريف'),obligations:n('engagements|الالتزامات'),purpose:choice([['equipment',/équipement|تجهيز/iu],['housing',/logement|سكن/iu],['vehicle',/véhicule|مركبة/iu]])}
  return {category:choice([['complaint',/réclamation|شكوى/iu],['financing',/demande de financement|طلب تمويل/iu],['transfer',/ordre de virement|أمر تحويل/iu]]),
   intent:choice([['investigate',/vérifier l.opération|التحقق من العملية/iu],['assess',/étudier la capacité|دراسة القدرة/iu],['execute',/exécuter le transfert|تنفيذ التحويل/iu]]),
   action:choice([['contact',/contacter le service|الاتصال بالمصلحة/iu],['review',/transmettre au conseiller|إحالة إلى المستشار/iu],['confirm',/confirmer la réception|تأكيد الاستلام/iu]])}
 }
 function compare(original,protectedText,task='banking',gold){
  const before=extract(original,task),after=extract(protectedText,task),reference=gold||before
  const fields=Object.keys(reference).filter(k=>reference[k]!==null&&reference[k]!==undefined)
  const total=fields.length,original_correct=fields.filter(k=>before[k]===reference[k]).length,protected_correct=fields.filter(k=>after[k]===reference[k]).length
  return {before,after,reference,fields,total,original_correct,protected_correct,original_score:total?original_correct/total:null,protected_score:total?protected_correct/total:null,loss:total?(original_correct-protected_correct)/total:null,retention:original_correct?protected_correct/original_correct:null,reference_kind:gold?'annotated_gold':'original_extraction'}
 }
 return Object.freeze({version:'c4-utility-v1',tasks,extract,compare})
})()
if(typeof module!=='undefined'&&module.exports)module.exports=SatrUtility
