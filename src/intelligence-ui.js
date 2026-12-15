// All state lives in the open page. Never restore into an export control.
{
  const pack = $('privacyPack'), destination = $('privacyDestination'), role = $('privacyRole')
  const approval = $('privacyApproved'), output = $('privacyOutput')
  let current, session, timer,approvalUntil=0,approvalKey='',approvalTimer
  const binding=()=>JSON.stringify({raw,manual,pack:pack.value,destination:destination.value,role:role.value,provider:SatrProvider.active,out:current?.out})
  const approved=()=>approval.checked&&Date.now()<approvalUntil&&approvalKey===binding()
  for (const name of SatrProtection.packs) pack.add(new Option(name.replaceAll('_',' '),name))

  function clearSession() {
    clearTimeout(timer)
    session?.clear()
    session = null
    $('reply').value = ''
    $('restoredResponse').textContent = ''
    $('responsePanel').hidden = true
  }
  function generate() {
    return SatrProtection.apply(raw,{pack:pack.value,role:role.value,destination:destination.value},manual)
  }
  function refresh() {
    approvalUntil=0;approvalKey='';clearTimeout(approvalTimer)
    clearSession()
    allowLocalExport=false
    $('copy').disabled=$('save').disabled=$('seal').disabled=true
    $('reviewed').checked=false
    output.textContent=''
    try {current = generate()} catch {current={status:'BLOCK',reason:'DETECTOR_UNAVAILABLE',out:'',hits:[],residual:[]}}
    const standard=pack.value==='BANKING_DEFAULT' && destination.value==='local_review'
    if(standard && current.status==='REQUIRE_REVIEW' && !kept.size){
      // A legacy mode can add masks but must cover every protected source span.
      let index=0
      allowLocalExport=current.hits.every(h=>{
        while(result.hits[index]?.b<=h.a)index++
        const visible=result.hits[index]
        return visible && visible.a<=h.a && visible.b>=h.b
      })
    }
    $('copy').disabled=$('save').disabled=$('seal').disabled=!allowLocalExport
    $('localExportStatus').textContent=allowLocalExport||!raw?'':'Workspace copy, export and vault sealing are paused. Review the policy result below.'
    taskBlock=current.status!=='REQUIRE_REVIEW'?current.reason:standard?'':'USE_SELECTED_POLICY'
    updatePolicyPreview()
    approval.checked = false
    approval.disabled = current.status !== 'REQUIRE_REVIEW'
    $('policyDownload').disabled = $('scopeTokens').disabled = true
    output.textContent = current.out
    const ctx = current.context || {}
    $('modelStatus').textContent=SatrNeural.version+' · '+SatrProtection.version+' · offline'
    const actions=new Map()
    for(const d of current.decisions||current.hits)actions.set(d.action,(actions.get(d.action)||0)+1)
    $('decisionSummary').textContent=Array.from(actions,([name,count])=>name+' × '+count).join(' · ')
    $('intelligenceStatus').textContent = raw ? [ctx.documentType,ctx.languages?.join(' / '),ctx.task,ctx.risk && "Input risk "+ctx.risk,current.status,current.reason,current.risk && "Output risk "+current.risk.level,...(current.risk?.recommendations||[]),...current.residual].filter(Boolean).join(' · ') : 'Choose a document to review.'
  }
  function updateActions() {
    $('policyDownload').disabled = !approved() || !current?.out
    $('scopeTokens').disabled = $('policyDownload').disabled || !!session || destination.value !== 'local_review' ||
      !current.hits.length || current.hits.some(h=>h.action !== 'PSEUDONYMIZE')
  }
  for (const control of [pack,destination,role]) control.onchange = refresh
  approval.onchange = ()=>{approvalUntil=approval.checked?Date.now()+300000:0;approvalKey=approval.checked?binding():'';clearTimeout(approvalTimer);if(approval.checked)approvalTimer=setTimeout(()=>{approval.checked=false;updateActions()},300000);updateActions()}
  $('scopeTokens').onclick = () => {
    if (!approved() || $('scopeTokens').disabled) return
    const checked=generate()
    if(checked.status!=='REQUIRE_REVIEW'||checked.out!==current.out)return refresh()
    try {
      session = SatrRestoration.create(raw,current.hits,{expectedText:current.out})
      output.textContent = session.text
      approval.checked = false
      updateActions()
      $('responsePanel').hidden = false
      timer = setTimeout(refresh,300000)
    } catch { refresh(); $('intelligenceStatus').textContent = 'Could not create a restoration session.' }
  }
  $('policyDownload').onclick = () => {
    const checked = generate()
    if (!approved() || checked.status !== 'REQUIRE_REVIEW' || checked.out !== current.out) return refresh()
    if(session && Date.now()>=session.expiresAt)return refresh()
    download(session?.text ?? checked.out,'satr-policy-protected.txt')
    approval.checked = false
    updateActions()
  }
  $('restoreResponse').onclick = () => {
    $('restoredResponse').textContent = ''
    try { $('restoredResponse').textContent = session.restore($('reply').value,{approved:true}) }
    catch { $('restoredResponse').textContent = 'Restoration refused. Check the tokens and session expiry.' }
  }
  $('reply').oninput = () => { $('restoredResponse').textContent = '' }
  $('endSession').onclick = refresh
  document.addEventListener('visibilitychange',()=>{if(document.hidden){$('restoredResponse').textContent='';approval.checked=false;approvalUntil=0;updateActions()}})
  addEventListener('pagehide',clearSession)
  addEventListener('pageshow',e=>{if(e.persisted)refresh()})
  document.addEventListener('satr-document-rendered',refresh)
  document.addEventListener('satr-detection-failed',()=>{clearSession();current=null;approval.checked=false;output.textContent='';$('policyDownload').disabled=$('scopeTokens').disabled=true})
  refresh()
}

