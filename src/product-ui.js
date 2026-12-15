// Product state is session-local. No storage, original-value logging or forwarding.
{
 const T=SatrI18n.t, fields=['income','debt','expenses','proposed']
 const nav=document.querySelector('nav')
 nav.querySelector('a[href="pitch.html"]').href='nexus-pitch.html'
 for(const [id,label] of [['nxTab','Nexus'],['trustTab','Trust']]){const b=document.createElement('button');b.id=id;b.textContent=label;nav.insertBefore(b,$('ev'))}
 const languageLabel=document.createElement('label');languageLabel.className='language-control';languageLabel.textContent='العربية / FR / EN '
 const language=document.createElement('select');language.id='language';language.setAttribute('aria-label','Interface language / لغة الواجهة')
 for(const [value,name]of [['en','English'],['fr','Français'],['ar','العربية']])language.add(new Option(name,value))
 languageLabel.append(language);nav.append(languageLabel);language.onchange=()=>SatrI18n.set(language.value)
 const skip=document.createElement('a');skip.href='#workspace';skip.className='skip-link';skip.dataset.t='skip';document.body.prepend(skip)
 for(const key of fields){
  const row=document.createElement('div');row.className='financial-row'
  const label=document.createElement('label'),caption=document.createElement('span'),input=document.createElement('input');caption.dataset.t=key;input.id='nx_'+key;input.inputMode='decimal';input.autocomplete='off';label.append(caption,input)
  const currency=document.createElement('select');currency.id='nx_'+key+'Currency'
  for(const c of SatrNexus.currencies)currency.add(new Option(c,c))
  const period=document.createElement('select');period.id='nx_'+key+'Period'
  for(const p of ['monthly','annual']){const option=new Option('',p);option.dataset.t=p;period.add(option)}
  row.append(label,currency,period);$('nxFinancial').append(row)
 }
 let current=null,currentRevision=0,passport=null,approvalTime=0,approvalTimer,runId=0,active='workspace',lastReason='ready'
 const disclosure=SatrDisclosure.createSession()
 const requests=SatrRequests.createSession(),revealedFields=new Set()
 let revealed=0
 function reviewReady(){
  if(!current?.selected||revealed!==Object.keys(current.selected.payload).length)return false
  const risk=disclosure.assess(current)
  return !risk.blocked&&(!risk.needsReview||$('nxMosaicAck').checked)
 }
 function resetDisclosure(){revealed=0;revealedFields.clear();requests.clear();$('nxMosaicAck').checked=false}
 function renderDisclosure(){
  const risk=current?.selected?disclosure.assess(current):null
  $('nxReveal').disabled=!current?.selected||revealed>=Object.keys(current.selected.payload).length
  $('nxProgress').textContent=current?.selected?T('revealed')+': '+revealed+' / '+Object.keys(current.selected.payload).length:''
  $('nxMosaic').textContent=risk?T(risk.blocked?'mosaicLimit':risk.needsReview?'mosaicReview':'mosaicFirst'):''
  $('nxMosaicConsent').hidden=!risk?.needsReview||risk.blocked
  $('nxApprove').disabled=!reviewReady()
  $('mosaicView').textContent=JSON.stringify({...disclosure.snapshot(),...(risk?{nextExport:{fields: risk.combinedFields,purposes:risk.combinedPurposes}}:{})},null,2)
  $('nxRequestField').replaceChildren();for(const key of Object.keys(current?.selected?.payload||{}))if(!revealedFields.has(key))$('nxRequestField').add(new Option(T(key),key))
  $('nxRequest').disabled=!$('nxRequestField').options.length
  $('nxRequestApprove').disabled=!requests.snapshot()
  $('nxRequestView').textContent=requests.snapshot()?JSON.stringify(requests.snapshot(),null,2):''
  const summary=disclosure.snapshot();$('mosaicSummary').replaceChildren()
  for(const group of summary.groups){const p=document.createElement('p');p.textContent=T(group.purpose)+' · '+T(group.recipient==='local-runtime'?'local':'external')+' · '+group.exports+' '+T('exportsCount')+' · '+Object.entries(group.exposures).map(([k,v])=>T(k)+' × '+v).join(' / ');$('mosaicSummary').append(p)}
 }
 const ctx=()=>({purpose:$('nxPurpose').value,documentType:$('nxDocument').value,role:$('nxRole').value,institution:$('nxInstitution').value,destination:$('nxDestination').value,recipient:$('nxDestination').value==='local_model'?'local-runtime':'approved-provider-demo'})
 function facts(){const result={duration_months:$('nxDuration').value};for(const key of fields)result[key]={amount:$('nx_'+key).value,currency:$('nx_'+key+'Currency').value,period:$('nx_'+key+'Period').value};result.transaction={operation:$('nxOperation').value,amount:$('nxAmount').value,currency:$('nxCurrency').value,date:$('nxDate').value};return result}
 const binding=()=>JSON.stringify({raw,manual,kept:[...kept],context:ctx(),facts:facts(),revision:currentRevision,provider:SatrProvider.active})
 let reviewedBinding=''
 function clearApproval(){clearTimeout(approvalTimer);approvalTime=0;$('nxApprove').checked=false;$('nxExport').disabled=true;passport=null;$('passportView').textContent='';$('passportSummary').replaceChildren();$('nxPassport').disabled=true}
 function invalidate(clearFacts=false){
  currentRevision++;runId++;current=null;reviewedBinding='';clearApproval();resetDisclosure();$('nxApprove').disabled=true;$('nxReconciled').checked=false
  $('nxOutput').textContent='';$('nxCandidates').replaceChildren();$('nxIndicators').replaceChildren();$('nxTiming').textContent='';$('nxDecision').textContent='';$('trustRisk').textContent='';$('routerState').textContent=T('REQUIRE_REVIEW')
  if(clearFacts){for(const key of fields)$('nx_'+key).value='';$('nxAmount').value='';$('nxDate').value='';$('nxDuration').value=''}
  lastReason='changed';$('nxStatus').textContent=T(lastReason);renderLab();renderDisclosure()
 }
 function switchPage(name){
  if(name!=='vault')cleanVault();for(const id of ['workspace','benchmark','vault','nexus','trust'])$(id).hidden=id!==name
  for(const [id,section]of [['ws','workspace'],['ev','benchmark'],['security','vault'],['nxTab','nexus'],['trustTab','trust']]){$(id).classList.toggle('active',section===name);$(id).setAttribute('aria-current',section===name?'page':'false')}
  active=name;window.scrollTo(0,0)
 }
 $('nxTab').onclick=()=>switchPage('nexus');$('trustTab').onclick=()=>switchPage('trust')
 for(const [id,name]of [['ws','workspace'],['ev','benchmark'],['security','vault'],['back','workspace']])$(id).addEventListener('click',()=>{switchPage(name);if(name==='benchmark')renderLab()})
 // Existing benchmark links can return to Workspace without using a navigation button.
 $('benchmark').addEventListener('click',e=>{if(e.target.id?.startsWith('case'))switchPage('workspace');else if(e.target.id==='run')renderLab()})
 function layout(){const complaint=$('nxPurpose').value==='complaint';$('nxTransaction').hidden=!complaint;$('nxFinancial').hidden=complaint;$('nxDurationRow').hidden=$('nxPurpose').value!=='repayment'}
 for(const el of $('nexus').querySelectorAll('input,select')){
  if(['nxApprove','nxReconciled','nxMosaicAck','nxRequestField'].includes(el.id))continue
  el.addEventListener('input',()=>{invalidate();layout()})
 }
 $('nxReconciled').onchange=()=>{if(!$('nxReconciled').checked){invalidate();layout()}}
 function demo(complaint=false){
  sample.value='custom'
  loadDoc(complaint?'Exemple fictif. Client : Marilou Démo. Email : fictional@example.invalid.\nVirement ; montant : 48500 DZD ; date : 2026-12-10.':
   'Dossier fictif de financement. Client : Marilou Démo. Email : fictional@example.invalid.\nRevenu net mensuel : 120000 DZD. Échéances existantes : 30000 DZD par mois.\nDépenses hors dette : 40000 DZD par mois. Échéance envisagée : 10000 DZD par mois.')
  $('nxPurpose').value=$('nxDocument').value=complaint?'complaint':'financing';$('nxRole').value='analyst';$('nxDestination').value='external_ai';$('nxInstitution').value='standard';$('nxDuration').value='36'
  fields.forEach((key,i)=>{$('nx_'+key).value=['120000','30000','40000','10000'][i];$('nx_'+key+'Currency').value='DZD';$('nx_'+key+'Period').value='monthly'})
  $('nxOperation').value='transfer';$('nxAmount').value='48500';$('nxCurrency').value='DZD';$('nxDate').value='2026-12-10';layout();invalidate();lastReason='ready';$('nxStatus').textContent=T(lastReason)
 }
 $('nxDemo').onclick=()=>demo();$('nxComplaintDemo').onclick=()=>demo(true)
 function renderRows(target){
  target.replaceChildren();for(const c of current?.candidates||[]){const tr=document.createElement('tr');if(c===current.selected)tr.className='selected-candidate'
   for(const [index,text] of [T(c.strategy),T(c.eligible?'eligible':'rejected'),c.integrity.correct+' / '+c.integrity.required+' · '+Math.round(c.utility*100)+'%',c.disclosureCost,T(c.reason)+(c.inspection?.findings.length?' · '+c.inspection.findings.map(f=>T(f.code)).join(' / '):'')].entries()){const cell=tr.insertCell();cell.textContent=text;if(index===2||index===3)cell.dir='ltr'}
   target.append(tr)
  }
 }
 function renderCurrent(){
  $('nxStatus').textContent=T(lastReason)
  $('nxDecision').textContent=current?T(current.reason):'';$('routerState').textContent=T(approvalTime?'APPROVED':current?.status||'REQUIRE_REVIEW')
  renderRows($('nxCandidates'));$('nxIndicators').replaceChildren()
  if(current?.calculation)for(const key of ['debt_ratio_pct','expense_ratio_pct','remaining_income','remaining_after_proposed']){
   const box=document.createElement('div'),label=document.createElement('span'),value=document.createElement('strong');box.className='metric';label.textContent=T(key);value.textContent=current.calculation[key]+(key.endsWith('_pct')?'%':' '+current.calculation.currency);box.append(label,value);$('nxIndicators').append(box)
  }
  $('nxOutput').textContent=current?.selected&&revealed?JSON.stringify(Object.fromEntries(Object.entries(current.selected.payload).filter(([key])=>revealedFields.has(key))),null,2):''
  $('nxTiming').textContent=current?T('latency')+': '+current.latencyMs.toFixed(2)+' ms':''
  $('trustRisk').textContent=current?.selected?[...(current.selected.inspection?.findings||[]).map(f=>T(f.code)),T('notCertification')].join(' · '):''
  for(const key of fields){$('nx_'+key+'Currency').setAttribute('aria-label',T(key)+' · '+T('currency'));$('nx_'+key+'Period').setAttribute('aria-label',T(key)+' · '+T('monthly')+' / '+T('annual'))}
  renderLab();renderDisclosure()
 }
 async function updatePassport(){
  if(!current?.selected||!reviewReady())return
  const expectedBinding=reviewedBinding,expectedApproval=approvalTime,expectedResult=current
  try{const generated=await SatrTrust.passport(current,{approved:!!approvalTime,revision:currentRevision})
   if(current!==expectedResult||expectedBinding!==binding()||approvalTime!==expectedApproval)return
   passport=generated;$('passportView').textContent=JSON.stringify(passport,null,2);$('nxPassport').disabled=false
   $('passportSummary').replaceChildren()
   for(const [label,value]of [['purpose',T(passport.purpose)],['destination',T(passport.destination==='local_model'?'local':'external')],['policy',passport.policy],['modelProvider',passport.detector.version],['approve',T(passport.review==='human-approved'?'reviewApproved':'reviewPending')],['integrityStatus',T(passport.financialIntegrity?'INTEGRITY_PASSED':'FINANCIAL_INTEGRITY')]]){const p=document.createElement('p'),strong=document.createElement('strong');strong.textContent=T(label)+': ';p.append(strong,value);$('passportSummary').append(p)}
  }catch{$('passportView').textContent=T('DETECTOR_UNAVAILABLE')}
 }
 $('nxRun').onclick=async()=>{
  if(!$('nxReconciled').checked){lastReason='reconcileFirst';renderCurrent();return}
  clearApproval();resetDisclosure();current=null;reviewedBinding='';renderDisclosure();$('nxApprove').disabled=true;$('nxOutput').textContent='';$('nxCandidates').replaceChildren();$('nxIndicators').replaceChildren()
  const id=++runId,snapshot=binding();lastReason='working';$('nxStatus').textContent=T(lastReason);$('nxRun').disabled=true
  await new Promise(resolve=>setTimeout(resolve,0))
  try{if(id!==runId||snapshot!==binding())return;current=SatrNexus.optimize({raw,facts:facts(),context:ctx()});reviewedBinding=snapshot;lastReason=current.selected?'REQUIRE_REVIEW':current.reason;$('nxApprove').disabled=!current.selected;renderCurrent();await updatePassport()}
  catch{lastReason='DETECTOR_UNAVAILABLE';current=null;renderCurrent()}
  finally{$('nxRun').disabled=false}
 }
 $('nxApprove').onchange=async()=>{
  if(!$('nxApprove').checked){clearApproval();renderCurrent();await updatePassport();return}
  if(!reviewReady()||reviewedBinding!==binding()||!$('nxReconciled').checked){invalidate();return}
  clearTimeout(approvalTimer);approvalTime=Date.now();$('nxExport').disabled=false
  approvalTimer=setTimeout(()=>{clearApproval();renderCurrent();updatePassport()},300000)
  renderCurrent();await updatePassport()
 }
 $('nxExport').onclick=()=>{
  if(!approvalTime||Date.now()-approvalTime>=300000||!$('nxApprove').checked||reviewedBinding!==binding()||!reviewReady()){invalidate();return}
  const checked=SatrNexus.optimize({raw,facts:facts(),context:ctx()})
  if(!checked.selected||JSON.stringify(checked.selected.payload)!==JSON.stringify(current.selected.payload)){invalidate();return}
  disclosure.record(checked,$('nxMosaicAck').checked)
  try{download(JSON.stringify(current.selected.payload,null,2),'satr-nexus-protected.json');lastReason='exported'}catch{lastReason='EXPORT_FAILED'}
  clearApproval();$('nxMosaicAck').checked=false;renderCurrent();updatePassport()
 }
 $('nxReveal').onclick=async()=>{if(!current?.selected||reviewedBinding!==binding()){invalidate();return}const next=Object.keys(current.selected.payload).find(k=>!revealedFields.has(k));if(next)revealedFields.add(next);revealed=revealedFields.size;requests.cancel();clearApproval();renderCurrent();await updatePassport()}
 $('nxRequest').onclick=()=>{if(!current?.selected||reviewedBinding!==binding()){invalidate();return}clearApproval();requests.issue(current,[$('nxRequestField').value],binding(),currentRevision);renderCurrent()}
 $('nxRequestApprove').onclick=async()=>{try{for(const key of requests.approve(binding()))revealedFields.add(key);revealed=revealedFields.size;clearApproval();renderCurrent();await updatePassport()}catch{requests.cancel();lastReason='REQUEST_EXPIRED';renderCurrent()}}
 $('nxRequestCancel').onclick=()=>{requests.cancel();clearApproval();renderCurrent()}
 $('nxMosaicAck').onchange=async()=>{clearApproval();renderCurrent();await updatePassport()}
 $('nxPassport').onclick=()=>{if(passport&&current?.selected&&reviewedBinding===binding()){try{download(JSON.stringify(passport,null,2),'satr-privacy-passport.json')}catch{lastReason='EXPORT_FAILED';renderCurrent()}}else invalidate()}
 function renderLab(){
  if($('benchmark').hidden)return
  let panel=$('productLab');if(!panel){panel=document.createElement('article');panel.id='productLab';panel.className='panel';$('benchmark').prepend(panel)}
  panel.replaceChildren();const h=document.createElement('h2'),note=document.createElement('p');h.textContent=T('productLab');note.textContent=T('labNote');panel.append(h,note)
  if(current?.candidates.length){const scroll=document.createElement('div'),table=document.createElement('table'),body=document.createElement('tbody'),head=table.createTHead().insertRow();scroll.className='scroll';for(const key of ['strategy','policyResult','utility','disclosure','reason']){const th=document.createElement('th');th.textContent=T(key);head.append(th)}renderRows(body);table.append(body);scroll.append(table);panel.append(scroll)}else{const empty=document.createElement('p');empty.textContent=T('labEmpty');panel.append(empty)}
 }
 // Public source references only; no remote content is loaded.
 const compliance=[
  ['18-07 · art. 9','purpose','tools/product_test.cjs','Institutional purpose / retention approval','https://www.joradp.dz/FTP/JO-FRANCAIS/2018/F2018034.pdf'],
  ['18-07 · art. 38–39','localOnly','tools/browser_test.cjs','Independent audit / managed devices','https://www.joradp.dz/FTP/JO-FRANCAIS/2018/F2018034.pdf'],
  ['18-07 · art. 44–45','router','connect-src none','ANPDP transfer basis / authorization','https://www.joradp.dz/FTP/JO-FRANCAIS/2018/F2018034.pdf'],
  ['25-11 · art. 4–5','passport','src/trust.js','DPO / processing register / impact assessment','https://www.joradp.dz/FTP/JO-FRANCAIS/2025/F2025048.pdf'],
  ['23-09 · art. 133','approve','guard/consent_test.cjs','Banking secrecy / institutional authorization','https://www.bank-of-algeria.dz/stoodroa/2023/08/Loi-monetaire-et-bancaire.pdf']
 ]
 function complianceRows(){const body=$('complianceRows');body.replaceChildren();for(const [law,key,evidence,gap,url] of compliance){const row=body.insertRow(),link=document.createElement('a');link.textContent=law;link.href=url;link.target='_blank';link.rel='noopener noreferrer';row.insertCell().append(link);row.insertCell().textContent=T(key);row.insertCell().textContent=evidence;row.insertCell().textContent=SatrCopy.t(gap)}}
 document.addEventListener('satr-document-rendered',()=>invalidate(true))
 document.addEventListener('satr-session-cleared',()=>{disclosure.clear();invalidate(true)})
 document.addEventListener('satr-detection-failed',()=>invalidate(true))
 document.addEventListener('satr-provider-changed',()=>invalidate(true))
 document.addEventListener('satr-review-changed',()=>invalidate())
 document.addEventListener('satr-language',()=>{renderCurrent();complianceRows()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){requests.cancel();clearApproval();renderCurrent()}})
 addEventListener('pagehide',()=>invalidate(true));addEventListener('pageshow',e=>{if(e.persisted)invalidate(true)})
 // Existing workspace idle clear emits satr-document-rendered, clearing all product facts too.
 SatrI18n.apply();layout();renderCurrent();complianceRows()
}
