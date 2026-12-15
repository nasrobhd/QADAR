// Integrated product surfaces. Imported evidence and review state stay in page memory.
{
 const T=SatrI18n.t,make=(tag,key,parent)=>{const e=document.createElement(tag);if(key){e.dataset.t=key;e.textContent=T(key)}if(parent)parent.append(e);return e}
 const nativeAlert=window.alert.bind(window);window.alert=message=>nativeAlert(SatrCopy.t(message))
 const settings=make('article','',$('trust'));settings.className='panel';settings.id='runtimeSettings'
 make('h2','settings',settings);make('p','runtimeNote',settings)
 const providerSelect=make('select','',settings);providerSelect.id='providerSelect';providerSelect.setAttribute('aria-label',T('modelProvider'))
 function providerOptions(){providerSelect.replaceChildren();for(const p of SatrProvider.inventory())providerSelect.add(new Option(p.id==='embedded'?T('embeddedModel'):p.id==='rules'?T('rulesModel'):p.id,p.id));if(!SatrProvider.inventory().some(p=>p.id==='satr-ner-dz'))providerSelect.add(new Option(T('futureModel'),'satr-ner-dz'));providerSelect.value=SatrProvider.active}
 const modelRun=make('button','prepareModel',settings);modelRun.id='prepareModel'
 const modelStatus=make('p','',settings);modelStatus.id='providerStatus';modelStatus.setAttribute('role','status')
 function showModel(){modelStatus.textContent=T('modelProvider')+': '+SatrProvider.active+' · '+T('runtime_'+SatrProvider.status)}
 providerSelect.onchange=()=>{SatrProvider.select(providerSelect.value);$('mode').value='advanced';render();showModel()}
 modelRun.onclick=async()=>{modelRun.disabled=true;try{await SatrProvider.prepare(raw);render()}catch{render()}finally{modelRun.disabled=false;showModel()}}
 document.addEventListener('satr-provider-changed',()=>{providerOptions();showModel()})
 document.addEventListener('satr-session-cleared',()=>{SatrProvider.clear();showModel()})
 providerOptions();showModel()

 // One explicit review consent for existing Workspace copy/export. Other policy/vault approvals remain mandatory.
 const reviewPanel=make('article','',$('workspace'));reviewPanel.className='panel';reviewPanel.id='workspaceInspection'
 make('h2','inspectionTitle',reviewPanel);make('p','inspectionNote',reviewPanel)
 const inspectionList=make('ul','',reviewPanel);inspectionList.id='inspectionFindings'
 const reviewLabel=make('label','',reviewPanel);reviewLabel.className='consent'
 const consent=make('input','',reviewLabel);consent.type='checkbox';consent.id='workspaceReviewed';make('span','workspaceConsent',reviewLabel)
 const reviewStatus=make('p','',reviewPanel);reviewStatus.id='workspaceReviewStatus';reviewStatus.setAttribute('role','status')
 let approved='',expires=0,approvalTimer,inspection={blocked:true,findings:[]}
 const binding=()=>JSON.stringify({raw,out:result?.out,manual,kept:[...kept],mode:$('mode').value,pack:$('privacyPack').value,role:$('privacyRole').value,destination:$('privacyDestination').value,provider:SatrProvider.active,format:$('exportFormat')?.value||'txt'})
 function resetConsent(){approved='';expires=0;clearTimeout(approvalTimer);consent.checked=false}
 function inspectWorkspace(){
  resetConsent()
  inspection=SatrInspection.inspect({text:result?.out||'',original:raw,hits:result?.hits||[]})
  inspectionList.replaceChildren();for(const finding of inspection.findings){const li=make('li','',inspectionList);li.textContent=T(finding.code)+' · '+T(finding.severity==='block'?'fixBeforeExport':'reviewContext')}
  if(!inspection.findings.length)make('li','inspectionClear',inspectionList)
  consent.disabled=!allowLocalExport||inspection.blocked||!raw
  $('copy').disabled=$('save').disabled=true
  reviewStatus.textContent=T('reviewBeforeExport')
 }
 consent.onchange=()=>{const checked=consent.checked;resetConsent();$('copy').disabled=$('save').disabled=true;if(!checked||!allowLocalExport||inspection.blocked)return;consent.checked=true;approved=binding();expires=Date.now()+300000;$('copy').disabled=$('save').disabled=false;approvalTimer=setTimeout(inspectWorkspace,300000)}
 // Preserve unchecking as a revocation, including programmatic handlers.
 consent.addEventListener('click',()=>{if(!consent.checked){resetConsent();$('copy').disabled=$('save').disabled=true}})
 const copy=$('copy').onclick,save=$('save').onclick
 function canExport(){return consent.checked&&allowLocalExport&&!inspection.blocked&&approved===binding()&&Date.now()<expires}
 $('copy').onclick=async()=>{if(!canExport())return inspectWorkspace();await copy();inspectWorkspace()}
 $('save').onclick=()=>{if(!canExport())return inspectWorkspace();try{const exported=SatrExport.create(result.out,$('exportFormat')?.value||'txt');download(exported.content,exported.name)}catch{reviewStatus.textContent=T('EXPORT_FAILED')}finally{inspectWorkspace()}}
 for(const id of ['privacyPack','privacyDestination','privacyRole'])$(id).addEventListener('change',inspectWorkspace)
 document.addEventListener('satr-document-rendered',inspectWorkspace)
 document.addEventListener('satr-export-format',inspectWorkspace)
 document.addEventListener('satr-detection-failed',inspectWorkspace)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)inspectWorkspace()})
 inspectWorkspace()

 // Reviewer classifications annotate resolved detector spans; mandatory masking is never relaxed.
 function classificationControls(){
  const table=$('items').querySelector('table');if(!table)return
  for(const row of table.rows)while(row.cells.length>4)row.deleteCell(4)
  const th=document.createElement('th');th.textContent=T('reviewClassification');table.rows[0].append(th)
  Array.from(table.rows).slice(1).forEach((row,i)=>{
   const h=result.hits[i],key=h.a+':'+h.b,cell=row.insertCell(),select=document.createElement('select')
   select.setAttribute('aria-label',T('reviewClassification')+' '+(i+1))
   for(const type of SatrAdvanced.entityTypes)select.add(new Option(T('entity_'+type)===('entity_'+type)?type:T('entity_'+type),type))
   select.value=classifications.get(key)||h.t;select.disabled=h.t==='SECRET'
   select.onchange=()=>{snapshot();classifications.set(key,select.value);render();$('reviewed').checked=false;document.dispatchEvent(new Event('satr-review-changed'))}
   cell.append(select)
   if(h.reason_codes?.includes('TYPE_CONFLICT')){const note=document.createElement('p');note.textContent=T('overlapReview');cell.append(note)}
  })
 }
 document.addEventListener('satr-document-rendered',classificationControls)
 classificationControls()

 // Two sanitized aggregate reports can be compared without importing document-level records.
 let reports=[],labMessage='labImportNote',labJob=0
 function metricTable(parent,head,rows){const scroll=make('div','',parent);scroll.className='scroll';const table=make('table','',scroll),header=table.createTHead().insertRow();for(const key of head){const th=document.createElement('th');th.textContent=T(key);header.append(th)}const body=table.createTBody();for(const values of rows){const tr=body.insertRow();for(const v of values)tr.insertCell().textContent=v??T('unavailable')}return table}
 const percent=n=>n===null?T('unavailable'):(n*100).toFixed(2)+'%'
 function renderImports(){
  if($('benchmark').hidden)return
  $('importedLab')?.remove();const panel=make('article');panel.id='importedLab';panel.className='panel';$('benchmark').prepend(panel)
  make('h2','labImportTitle',panel);make('p','labImportNote',panel)
  const load=make('button','loadEvaluation',panel),file=make('input','',panel);file.id='labImport';file.type='file';file.accept='.json,application/json';file.hidden=true;load.onclick=()=>file.click()
  const clear=make('button','clearEvidence',panel);clear.id='labClear';clear.onclick=()=>{labJob++;reports=[];labMessage='labImportNote';renderImports()}
  const status=make('p','',panel);status.id='labStatus';status.setAttribute('role','status');status.textContent=T(labMessage)
  file.onchange=async()=>{const selected=file.files[0];if(!selected)return;const id=++labJob;try{if(selected.size>SatrLab.limit)throw Error('LAB_LIMIT');const report=SatrLab.parse(await selected.text());if(id!==labJob)return;reports=[...reports.slice(-1),report];labMessage='labImported'}catch(e){if(id!==labJob)return;labMessage=['LAB_LIMIT','LAB_INCONSISTENT'].includes(e.message)?e.message:'LAB_INVALID'}finally{if(id===labJob)renderImports()}}
  if(reports.length===2)make('p',SatrLab.comparable(...reports)?'labComparable':'labNotComparable',panel)
  for(const [index,report]of reports.entries()){
   const section=make('section','',panel);const title=make('h3','',section);title.textContent=T('evaluationReport')+' '+(index+1)
   const meta=make('p','',section);meta.className='report-meta';meta.textContent=T('modelProvider')+': '+report.model+' · '+T('dataset')+': '+report.dataset+' · '+T('methodology')+': '+report.methodology
   make('p','labLimitations',section)
   metricTable(section,['split','engine','documents','truePositive','falsePositive','falseNegative','precision','recall','f1','latency','utility'],report.runs.map(r=>[r.split,r.mode,r.documents,r.metrics.tp,r.metrics.fp,r.metrics.fn,percent(r.metrics.precision),percent(r.metrics.recall),percent(r.metrics.f1),r.latency?r.latency.p95.toFixed(2)+' ms (p95)':null,r.utility?percent(r.utility.retention):null]))
   for(const run of report.runs){const details=make('details','',section),summary=make('summary','',details);summary.textContent=run.split+' / '+run.mode+' · '+T('entityLanguageResults');for(const [kind,groups]of [['entity',run.per_type],['language',run.per_language],...Object.entries(run.per_type_language||{}).map(([language,groups])=>[language,groups])])metricTable(details,[kind,'truePositive','falsePositive','falseNegative','precision','recall','f1'],Object.entries(groups).map(([key,m])=>[T('entity_'+key)===('entity_'+key)?key:T('entity_'+key),m.tp,m.fp,m.fn,percent(m.precision),percent(m.recall),percent(m.f1)]))}
   make('p','labUnavailable',section)
  }
 }
 $('ev').addEventListener('click',renderImports)
 $('benchmark').addEventListener('click',e=>{if(e.target.id==='run')renderImports()})
 document.addEventListener('satr-session-cleared',()=>{labJob++;reports=[];labMessage='labImportNote';renderImports()})
 document.addEventListener('satr-language',()=>{providerOptions();showModel();inspectWorkspace();classificationControls();renderImports()})
}
