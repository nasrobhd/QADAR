// Bounded local intake. No archive relationships, URLs, macros or embedded objects execute.
function importFailure(code){return Error(code)}
async function readWord(file,{signal}={}){
 const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer)
 const ensure=(i,n)=>{if(i<0||i+n>bytes.length)throw importFailure('DOCX_INVALID')}
 const u16=i=>{ensure(i,2);return view.getUint16(i,true)},u32=i=>{ensure(i,4);return view.getUint32(i,true)}
 const decode=b=>new TextDecoder('utf-8',{fatal:true}).decode(b)
 const check=()=>{if(signal?.aborted)throw importFailure('IMPORT_CANCELLED')}
 check()
 if(bytes.length<22||bytes.length>5000000||u32(0)!==0x04034b50)throw importFailure('DOCX_INVALID')
 let end=bytes.length-22
 while(end>=Math.max(0,bytes.length-65557)&&u32(end)!==0x06054b50)end--
 if(end<0||u32(end)!==0x06054b50||u16(end+10)>2000||!u16(end+10))throw importFailure('DOCX_INVALID')
 if(u16(end+4)||u16(end+6)||u16(end+8)!==u16(end+10)||end+22+u16(end+20)!==bytes.length)throw importFailure('DOCX_INVALID')
 let pos=u32(end+16),expanded=0
 const directoryStart=pos,names=new Set(),parts=[]
 if(pos+u32(end+12)!==end)throw importFailure('DOCX_INVALID')
 for(let i=0;i<u16(end+10);i++){
  if(pos+46>end||u32(pos)!==0x02014b50)throw importFailure('DOCX_INVALID')
  const nameLen=u16(pos+28),next=pos+46+nameLen+u16(pos+30)+u16(pos+32)
  if(next>end)throw importFailure('DOCX_INVALID')
  const name=decode(bytes.slice(pos+46,pos+46+nameLen)),lower=name.toLowerCase()
  const plain=u32(pos+24),compressed=u32(pos+20),method=u16(pos+10),offset=u32(pos+42),flags=u16(pos+8)
  if(names.has(lower)||/\0|(?:^|\/)\.\.(?:\/|$)|\\|^\/|vbaproject|activex|embeddings\/|\.bin$/.test(lower))throw importFailure('DOCX_UNSUPPORTED')
  names.add(lower);expanded+=plain
  if(expanded>30000000||plain>Math.max(65536,compressed*250)||flags&0x41||u16(pos+34)||![0,8].includes(method))throw importFailure('DOCX_UNSUPPORTED')
  if(offset+30>directoryStart||u32(offset)!==0x04034b50||u16(offset+8)!==method||u16(offset+6)!==flags)throw importFailure('DOCX_INVALID')
  const start=offset+30+u16(offset+26)+u16(offset+28)
  if(start+compressed>directoryStart||decode(bytes.slice(offset+30,offset+30+u16(offset+26)))!==name)throw importFailure('DOCX_INVALID')
  if(/^(?:\[Content_Types\]\.xml|word\/(?:document|header\d*|footer\d*|footnotes|endnotes|comments)\.xml)$/.test(name)){
   if(plain>2000000)throw importFailure('IMPORT_LIMIT')
   parts.push({name,start,compressed,plain,method,crc:u32(pos+16)})
  }
  pos=next
 }
 if(pos!==end||!names.has('[content_types].xml')||!names.has('word/document.xml'))throw importFailure('DOCX_INVALID')
 const lines=[];let textLength=0,totalExpanded=0
 // Main body first; auxiliary text afterwards. Never preserve original ZIP entries on export.
 parts.sort((a,b)=>(a.name==='word/document.xml'?-1:0)-(b.name==='word/document.xml'?-1:0)||a.name.localeCompare(b.name))
 for(const part of parts){
  check();let data=bytes.slice(part.start,part.start+part.compressed)
  if(part.method===8){
   const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
   const cancel=()=>reader.cancel().catch(()=>{});signal?.addEventListener('abort',cancel,{once:true})
   try{
    const chunks=[];let length=0
    while(true){check();const {value,done}=await reader.read();if(done)break;length+=value.length;if(length>part.plain||length>2000000){await reader.cancel();throw importFailure('IMPORT_LIMIT')}chunks.push(value)}
    data=new Uint8Array(await new Blob(chunks).arrayBuffer())
   }finally{signal?.removeEventListener('abort',cancel)}
  }
  check();totalExpanded+=data.length
  if(totalExpanded>4000000||data.length!==part.plain)throw importFailure('IMPORT_LIMIT')
  let crc=0xffffffff
  for(const byte of data){crc^=byte;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  if((~crc>>>0)!==part.crc)throw importFailure('DOCX_INVALID')
  const xml=decode(data)
  if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw importFailure('DOCX_UNSUPPORTED')
  const doc=new DOMParser().parseFromString(xml,'application/xml')
  if(doc.querySelector('parsererror'))throw importFailure('DOCX_INVALID')
  if(part.name==='[Content_Types].xml'){
   if(/macroEnabled|vbaProject|activeX/i.test(xml))throw importFailure('DOCX_UNSUPPORTED')
   continue
  }
  const ns=doc.documentElement.namespaceURI
  if(!['http://schemas.openxmlformats.org/wordprocessingml/2006/main','http://purl.oclc.org/ooxml/wordprocessingml/main'].includes(ns))throw importFailure('DOCX_INVALID')
  const expected=part.name==='word/document.xml'?'document':/header/.test(part.name)?'hdr':/footer/.test(part.name)?'ftr':part.name.split('/').pop().split('.')[0]
  if(doc.documentElement.localName!==expected)throw importFailure('DOCX_INVALID')
  lines.push('\n')
  for(const node of doc.getElementsByTagNameNS(ns,'*')){
   if(['altChunk','object','pict'].includes(node.localName))throw importFailure('DOCX_UNSUPPORTED')
   // Reject tracked changes instead of silently choosing an old/new confidential version.
   if(['del','ins','moveFrom','moveTo'].includes(node.localName))throw importFailure('DOCX_REVISIONS')
   let value=node.localName==='t'?node.textContent:['p','br','cr'].includes(node.localName)?'\n':node.localName==='tab'?'\t':node.localName==='tc'?'\t':''
   textLength+=value.length;if(textLength>12000)throw importFailure('IMPORT_LIMIT');lines.push(value)
  }
 }
 return lines.join('').trim()
}
function readPdf(file,{signal}={}){
 if(typeof SATR_PDF_WORKER==='undefined'||typeof Worker==='undefined')return Promise.reject(importFailure('PDF_UNAVAILABLE'))
 return new Promise((resolve,reject)=>{
  let worker,url,timer,settled=false
  const finish=(error,text)=>{if(settled)return;settled=true;clearTimeout(timer);worker?.terminate();if(url)URL.revokeObjectURL(url);signal?.removeEventListener('abort',cancel);error?reject(importFailure(error)):resolve(text)}
  const cancel=()=>finish('IMPORT_CANCELLED')
  if(signal?.aborted)return cancel()
  signal?.addEventListener('abort',cancel,{once:true})
  timer=setTimeout(()=>finish('IMPORT_TIMEOUT'),8000)
  file.arrayBuffer().then(buffer=>{
   if(settled)return
   url=URL.createObjectURL(new Blob([SATR_PDF_WORKER],{type:'text/javascript'}));worker=new Worker(url)
   worker.onerror=e=>{e.preventDefault();finish('PDF_INVALID')}
   worker.onmessage=({data})=>finish(data.error, data.text)
   worker.postMessage(buffer,[buffer])
  }).catch(()=>finish('PDF_INVALID'))
 })
}
async function readLocalDocument(file,{signal}={}){
 const ext=file.name.split('.').pop().toLowerCase()
 const allowed={txt:['text/plain'],json:['application/json','text/json'],pdf:['application/pdf'],docx:['application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/zip']}
 if(!Object.hasOwn(allowed,ext))throw importFailure('IMPORT_FORMAT')
 if(file.type&&file.type!=='application/octet-stream'&&!allowed[ext].includes(file.type))throw importFailure('IMPORT_MIME')
 if(!file.size||file.size>(['docx','pdf'].includes(ext)?5000000:48000))throw importFailure('IMPORT_LIMIT')
 const controller=new AbortController(),cancel=()=>controller.abort();signal?.addEventListener('abort',cancel,{once:true})
 if(signal?.aborted)controller.abort()
 const parse=async()=>{
  if(controller.signal.aborted)throw importFailure('IMPORT_CANCELLED')
  if(ext==='docx')return readWord(file,{signal:controller.signal})
  if(ext==='pdf')return readPdf(file,{signal:controller.signal})
  const source=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
  if(source.includes('\0')||source.startsWith('%PDF-')||source.startsWith('PK\u0003\u0004'))throw importFailure('IMPORT_INVALID')
  if(ext==='txt')return source
  if(!/^\s*\{\s*"text"\s*:\s*"(?:[^"\\]|\\.)*"\s*\}\s*$/u.test(source))throw importFailure('IMPORT_JSON')
  try{return JSON.parse(source).text}catch{throw importFailure('IMPORT_JSON')}
 }
 let timer
 try{
  const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(importFailure('IMPORT_TIMEOUT'))},8500)})
  const text=await Promise.race([parse(),deadline])
  if(controller.signal.aborted)throw importFailure('IMPORT_CANCELLED')
  if(typeof text!=='string'||!text.trim()||text.length>12000||text.includes('\0'))throw importFailure('IMPORT_LIMIT')
  if(!text.isWellFormed())throw importFailure('IMPORT_INVALID')
  return text
 }catch(e){throw importFailure(/^(?:IMPORT|DOCX|PDF)_/.test(e.message)?e.message:'IMPORT_INVALID')}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel)}
}
let importId=0,importController
async function importText(f){
 if(!f)return
 importController?.abort();importController=new AbortController()
 const request=++importId,info=$('importInfo'),submit=$('form').querySelector('.primary')
 submit.disabled=true;info.textContent='Reading locally…'
 try{
  const word=/\.docx$/i.test(f.name)
  const content=await readLocalDocument(f,{signal:importController.signal})
  if(request!==importId)return
  if(!content.trim()||content.length>12000)throw Error('Choose a file with 1–12,000 text characters.')
  input.value=content
  info.textContent=content.length+' '+SatrI18n.t('importLoaded')+' '+SatrI18n.t('importReview')
 }catch(e){
  if(request===importId){input.value='';info.textContent=SatrI18n.t(e.message)}
 }finally{if(request===importId)submit.disabled=false}
}
