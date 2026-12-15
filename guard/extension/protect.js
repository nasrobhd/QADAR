(()=>{
 // Cancel the original event synchronously. Only a reviewed replacement may be dispatched.
 const siteEditors=new Map([
  ['chatgpt.com','#prompt-textarea'],['claude.ai','.ProseMirror'],
  ['gemini.google.com','rich-textarea [contenteditable=true]'],
  ['copilot.microsoft.com','[role=textbox][contenteditable=true]'],
  ['chat.deepseek.com','[role=textbox][contenteditable=true]'],
  ['www.perplexity.ai','[data-lexical-editor=true]']
 ])
 const editorSelector=[siteEditors.get(location.hostname),'[contenteditable=true]','[contenteditable=""]','[contenteditable=plaintext-only]'].filter(Boolean).join(',')
 const own=new WeakSet(),waiting=new WeakSet()
 let current=null,serial=0
 function close(){
  serial++
  if(current){current.controller?.abort();clearTimeout(current.timer);current.stopTranslation?.();current.host.remove();current=null}
 }
 function show(title,info,result,apply){
  close()
  const host=document.createElement('div'),root=host.attachShadow({mode:'closed'})
  const el=(name,text,container=root)=>{
   const x=document.createElement(name);x.textContent=text;container.append(x);return x
  }
  const panel=el('dialog','')
  el('style',`dialog{font:15px/1.5 Arial,sans-serif;padding:23px;color:#113534;background:white;border:1px solid #c3ded4;border-radius:18px;box-shadow:0 20px 70px #001d2477;width:min(460px,84vw);max-height:86vh;box-sizing:border-box}dialog::backdrop{background:#09282688}h2{font-size:22px;margin:10px 0 4px}b{color:#00775d}p{margin:9px 0}textarea{box-sizing:border-box;width:100%;height:155px;padding:12px;color:#183335;background:#eff8f4;border:1px solid #b7d7cc;border-radius:9px;font:15px/1.55 Arial}button{border:1px solid #bdcdc7;border-radius:8px;padding:10px 13px;color:#183335;background:white;margin:6px 6px 0 0;font-weight:bold;cursor:pointer}button:first-child{background:#08735d;color:white}small{display:block;color:#476261;margin:9px 0}`)
  el('b','Satr Guard   /   محلي على جهازك',panel)
  el('h2',title,panel);el('p',info,panel)
  let edit
  if(result){
   el('p',summary(result),panel)
   edit=el('textarea',result.out,panel);edit.dir='auto';edit.spellcheck=false;edit.maxLength=12000
   edit.setAttribute('aria-label','Review protected text')
   el('small','راجع النص قبل الموافقة. Check for missed names. Only this text will be used.',panel)
  }
  const warning=el('small','',panel)
  warning.setAttribute('role','alert')
  function reviewed(){
   try{checkEditedOutput(edit.value,result);return true}
   catch(err){warning.textContent=err.message;return false}
  }
  const actions=el('div','',panel)
  function button(label,fn){el('button',label,actions).onclick=e=>{if(e.isTrusted)fn()}}
  if(!result&&apply)button(apply.label,()=>{close();apply.send()})
  if(result){
   if(apply)button(apply.label,()=>{if(!reviewed())return;const value=edit.value;close();apply.send(value)})
   button('Save TXT',()=>{if(reviewed())saveCopy(edit.value)})
   button('Copy',async()=>{if(!reviewed())return;const id=serial;try{await navigator.clipboard.writeText(edit.value);if(serial===id)close()}catch{warning.textContent='Copy unavailable.'}})
  }
  button('Cancel · إلغاء',close)
  panel.oncancel=close
  document.documentElement.append(host)
  current={host,timer:setTimeout(close,120000)}
  if(typeof SatrCopy!=='undefined'){
   const label=el('label','العربية / FR / EN ',panel),language=el('select','',label)
   language.setAttribute('aria-label','Interface language')
   for(const [value,text]of [['en','English'],['fr','Français'],['ar','العربية']])language.add(new Option(text,value))
   language.value=SatrI18n.language;language.onchange=()=>SatrI18n.set(language.value,root)
   current.stopTranslation=SatrCopy.observe(root);SatrI18n.set(language.value,root)
  }
  panel.showModal()
 }
 const fail=msg=>show('Stopped · توقّف الإرسال',msg)
 function stop(e){e.preventDefault();e.stopImmediatePropagation()}
 function fire(target,event){own.add(event);return target.dispatchEvent(event)}
 function attach(target,s){
  if(!target.isConnected||target.type!=='file'||target.files.length)return show('Choose a new attachment','The original picker closed. Save this TXT and attach it manually.',{out:s,hits:[]})
  const dt=new DataTransfer()
  dt.items.add(new File([s],'satr-protected.txt',{type:'text/plain'}))
  target.files=dt.files
  for(const name of ['input','change'])fire(target,new Event(name,{bubbles:true,composed:true}))
 }
 function files(list,target){
  if(list.length!==1)return fail('Choose one TXT, JSON or DOCX at a time.')
  if(!/\.(txt|docx|json)$/i.test(list[0].name))return fail('Unsupported file. Select TXT, JSON or DOCX. Images and PDFs cannot be reviewed.')
  show('File paused · رفع الملف متوقّف','توافق نفحص الملف محليًا قبل الرفع؟ Allow a local scan? Only a reviewed TXT copy can be attached.',null,{label:'Scan locally · موافق',send:()=>readFiles(list,target)})
 }
 async function readFiles(list,target){
  show('Scanning locally · فحص محلي','The file is being read locally. Cancel to discard this scan. Nothing has been attached.')
  const id=serial,controller=new AbortController();current.controller=controller
  if(list.length!==1)return fail('Choose one TXT, JSON or DOCX at a time. No files were forwarded by Satr.')
  try{
   const r=await inspectFile(list[0],{signal:controller.signal})
   if(id!==serial)return
   show(r.hits.length?'Sensitive file · بيانات حساسة':'Review attachment · راجع الملف',
    target?'Approve to attach a plain TXT copy. The original stays unchanged.':'Save or copy the reviewed text, then attach or paste it manually.',r,
    target?{label:'Attach TXT · إرفاق',send:s=>attach(target,s)}:null)
  }catch(e){if(id===serial)fail(e.message)}
 }
 function onFile(e){
  const t=e.composedPath()[0]
  if(own.has(e)||!(t instanceof HTMLInputElement)||t.type!=='file')return
  const list=Array.from(t.files||[])
  if(!list.length){if(waiting.has(t))stop(e);return}
  stop(e);waiting.add(t);t.value=''
  files(list,t)
 }
 for(const event of ['input','change'])window.addEventListener(event,onFile,true)
 function paste(e){
  if(own.has(e)||current?.host===e.target)return
  const d=e.clipboardData||e.dataTransfer
  if(!d)return
  if(d.files.length||Array.from(d.types).includes('Files')){stop(e);files(Array.from(d.files));return}
  const s=d.getData('text/plain')
  if(!s)return
  const t=e.composedPath()[0]
  if(t instanceof HTMLInputElement&&t.type==='password')return
  let r
  try{r=guardScan(s)}catch(err){stop(e);fail(err.message);return}
  if(!r.hits.length&&r.out===s)return
  stop(e)
  const simple=t instanceof HTMLTextAreaElement||t instanceof HTMLInputElement
  const editor=simple?t:t.closest?.(editorSelector)
  const range=!simple&&getSelection()?.rangeCount?getSelection().getRangeAt(0).cloneRange():null
  const start=simple?t.selectionStart:0,end=simple?t.selectionEnd:0
  const before=simple?t.value:editor?.textContent
  show('Paste paused · بيانات حساسة','The original paste was stopped. Review the replacement.',r,editor&&e.type==='paste'?{label:'Paste masked · لصق',send:value=>{
   const fallback=()=>show('Paste manually','The editor changed or refused insertion. Copy the reviewed text.',{...r,out:value})
   if(!editor.isConnected||(simple?t.value:editor.textContent)!==before)return fallback()
   editor.focus()
   try{
    if(simple){if(start==null)return fallback();t.setSelectionRange(start,end)}
    else{
     if(!range||!editor.contains(range.commonAncestorContainer))return fallback()
     const sel=getSelection();sel.removeAllRanges();sel.addRange(range)
    }
    if(!document.execCommand('insertText',false,value))fallback()
   }catch{fallback()}
  }}:null)
 }
 window.addEventListener('paste',paste,true)
 window.addEventListener('drop',paste,true)
 window.addEventListener('pagehide',close)
})()
