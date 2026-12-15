const $=id=>document.getElementById(id),desk=window.satrDesktop,area=$('text')
let proposal=null, session=null, expiry
function endSession(){
 $('newSession').onclick=null
 clearTimeout(expiry)
 session?.clear()
 session=null
 $('response').value=''
 $('sensitiveReply').textContent=''
 $('responseReview').hidden=$('responseTools').hidden=true
}
let pending=0,reviewing=0,job=0,fileController
function clear(){
 fileController?.abort();endSession();proposal=null;job++;reviewing=0;area.value='';$('file').value='';$('output').hidden=true
 $('msg').textContent='';$('title').textContent='Review text';$('counts').textContent='Use fictional data only · بيانات تجريبية فقط'
}
function render(r,id=0){
 clear();proposal=r;reviewing=id;area.value=r.out
 $('title').textContent='Review proposed text';$('counts').textContent=summary(r)
 $('output').hidden=false;$('apply').textContent=id?'Approve replacement · موافق':'Copy reviewed text'
 $('msg').textContent='Check for remaining sensitive details before approving.'
}
$('clear').onclick=()=>{if(reviewing)desk?.dismiss(reviewing);clear()}
window.addEventListener('pagehide',clear)
document.addEventListener('visibilitychange',()=>{if(document.hidden)$('sensitiveReply').textContent=''})
function scanEditor(text){
 const result=guardScan(text,$('guardPolicy').value)
 render(result,reviewing)
 if(!reviewing && result.hits.length && result.hits.every(h=>h.action==='PSEUDONYMIZE')){
  $('responseTools').hidden=false
  $('newSession').hidden=false
  $('newSession').onclick=()=>{
   if(proposal!==result||area.value!==result.out)return
   try{
    session=SatrRestoration.create(text,result.hits,{expectedText:result.out})
    area.value=session.text
    $('newSession').hidden=true
    $('newSession').onclick=null
    $('responseReview').hidden=false
    expiry=setTimeout(clear,300000)
   }catch{$('msg').textContent='Cannot issue unambiguous tokens for this text.'}
  }
 }
}
$('guardPolicy').onchange=()=>{if(proposal)clear()}
$('scan').onclick=()=>{try{scanEditor(area.value)}catch(e){$('msg').textContent=e.message}}
$('response').oninput=()=>{$('sensitiveReply').textContent=''}
$('reveal').onclick=()=>{
 try{$('sensitiveReply').textContent=session.restore($('response').value,{approved:true})}
 catch{$('sensitiveReply').textContent='Unknown token or expired session.'}
}
function checkEditor(){
 if(session){
  if(Date.now()>=session.expiresAt||area.value!==session.text)throw Error('Review expired or changed. Start a new scan.')
 }else checkEditedOutput(area.value,proposal)
}
$('pick').onclick=()=>$('file').click()
$('file').onchange=async()=>{
 const f=$('file').files[0];if(!f)return
 clear();fileController=new AbortController();const id=job
 try{const text=await readLocalDocument(f,{signal:fileController.signal});if(id===job)scanEditor(text)}
 catch(e){if(id===job)$('msg').textContent=SatrI18n.t(e.message)}
}
$('save').onclick=()=>{try{checkEditor();saveCopy(area.value)}catch(e){$('msg').textContent=e.message}}
$('apply').onclick=async()=>{
 if(!area.value.trim())return
 try{
  checkEditor()
  if(desk){
   const ok=await desk.copy(area.value,reviewing)
   if(!ok){$('msg').textContent='Clipboard changed. Nothing replaced. Review the latest alert.';return}
  }else await navigator.clipboard.writeText(area.value)
  if(!session)clear()
  $('msg').textContent='Reviewed text copied · تم النسخ'
 }catch(e){$('msg').textContent=e.message||'Copy refused.'}
}
if(desk){
 $('status').textContent='Clipboard monitoring paused'
 $('monitorLabel').hidden=false
 $('monitorConsent').onchange=async()=>{
  const enabled=$('monitorConsent').checked
  clear();$('notice').hidden=true
  const ok=await desk.monitor(enabled)
  if(!ok)$('monitorConsent').checked=false
  $('status').textContent=enabled&&ok?'Clipboard monitoring active · المراقبة شغّالة':'Clipboard monitoring paused'
 }
 $('scope').textContent='New plain text is checked locally while this app is open, even minimized. Changes require approval. Close to quit. Install the browser extension to pause chat uploads.'
 desk.onAlert(data=>{
  if(reviewing)clear()
  pending=data?.id||0;$('notice').hidden=!pending
  if(!pending)return
  $('warn').textContent=data.valid?'Sensitive clipboard · بيانات حساسة':'Clipboard not checked'
  $('reason').textContent=data.message
  $('inspect').hidden=!data.valid
 })
 $('inspect').onclick=async()=>{
  const request=++job,id=pending,r=await desk.review(id)
  if(r&&request===job&&id===pending){render(r,id);$('notice').hidden=true}
 }
 $('dismiss').onclick=()=>{job++;desk.dismiss(pending);$('notice').hidden=true}
}
let timeout
function reset(){clearTimeout(timeout);timeout=setTimeout(clear,300000)}
for(const e of ['input','pointerdown','keydown'])document.addEventListener(e,reset)
reset()
if(typeof SatrCopy!=='undefined'){
 $('guardLanguage').onchange=()=>SatrI18n.set($('guardLanguage').value)
 SatrCopy.observe(document.body)
}
